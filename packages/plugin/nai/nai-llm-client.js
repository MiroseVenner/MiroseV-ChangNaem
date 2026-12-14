  // Auxiliary LLM client for NovelAI prompt conversion & auto-illustration (RisuAI/PocketRisu compatible).
  const NAI_LLM_PROVIDERS = Object.freeze({
    host: Object.freeze({
      id: 'host',
      label: '호스트 내장 보조 모델 (기본)',
      shortLabel: '내장 보조 모델',
      isExternal: false,
      editableEndpoint: false,
      fixedEndpoint: '',
      defaultModel: '',
      placeholderModel: '',
      keyLabel: ''
    }),
    openai: Object.freeze({
      id: 'openai',
      label: 'OpenAI',
      shortLabel: 'OpenAI',
      isExternal: true,
      editableEndpoint: false,
      fixedEndpoint: 'https://api.openai.com/v1/chat/completions',
      defaultModel: 'gpt-4o-mini',
      placeholderModel: 'gpt-4o-mini',
      keyLabel: 'OpenAI API 키'
    }),
    gemini: Object.freeze({
      id: 'gemini',
      label: 'Google AI Studio (Gemini)',
      shortLabel: 'Gemini',
      isExternal: true,
      editableEndpoint: false,
      fixedEndpoint: 'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',
      defaultModel: 'gemini-2.0-flash',
      placeholderModel: 'gemini-2.0-flash',
      keyLabel: 'Google AI Studio API 키'
    }),
    vertex: Object.freeze({
      id: 'vertex',
      label: 'Google Vertex AI',
      shortLabel: 'Vertex AI',
      isExternal: true,
      editableEndpoint: false,
      fixedEndpoint:
        'https://{location}-aiplatform.googleapis.com/v1/projects/{project}/locations/{location}/publishers/google/models/{model}:generateContent',
      defaultLocation: 'us-central1',
      defaultModel: 'gemini-2.0-flash',
      placeholderModel: 'gemini-2.0-flash',
      keyLabel: 'Vertex AI 액세스 토큰 (또는 API 키)'
    }),
    anthropic: Object.freeze({
      id: 'anthropic',
      label: 'Anthropic (Claude)',
      shortLabel: 'Anthropic',
      isExternal: true,
      editableEndpoint: false,
      fixedEndpoint: 'https://api.anthropic.com/v1/messages',
      defaultModel: 'claude-3-5-haiku-latest',
      placeholderModel: 'claude-3-5-haiku-latest',
      keyLabel: 'Anthropic API 키'
    }),
    openrouter: Object.freeze({
      id: 'openrouter',
      label: 'OpenRouter',
      shortLabel: 'OpenRouter',
      isExternal: true,
      editableEndpoint: false,
      fixedEndpoint: 'https://openrouter.ai/api/v1/chat/completions',
      defaultModel: 'google/gemini-2.0-flash-001',
      placeholderModel: 'google/gemini-2.0-flash-001',
      keyLabel: 'OpenRouter API 키'
    }),
    custom: Object.freeze({
      id: 'custom',
      label: '기타 OpenAI 호환 (직접 입력)',
      shortLabel: '기타 모델',
      isExternal: true,
      editableEndpoint: true,
      fixedEndpoint: '',
      defaultModel: 'gpt-4o-mini',
      placeholderModel: '사용할 모델 이름',
      keyLabel: '외부 AI API 키 (선택)'
    })
  });

  function naiStripThinkingBlocks(text) {
    if (typeof text !== 'string' || !text) return '';
    return text
      .replace(/<(think|thinking|thoughts|reasoning)(?:\s[^>]*)?>[\s\S]*?<\/\1\s*>/gi, ' ')
      .replace(/<(think|thinking|thoughts|reasoning)(?:\s[^>]*)?>[\s\S]*$/gi, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  async function naiExtractHostLlmResult(rawRes) {
    if (typeof rawRes === 'string') return rawRes;
    if (!rawRes) return '';
    if (typeof rawRes.result === 'string') return rawRes.result;
    if (rawRes.result && typeof rawRes.result.getReader === 'function') {
      const reader = rawRes.result.getReader();
      let acc = '';
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (typeof value === 'string') acc += value;
          else if (value && typeof value['0'] === 'string') acc = value['0'];
        }
      } finally {
        reader.releaseLock();
      }
      return acc;
    }
    return String(rawRes.message || rawRes.content || '');
  }

  async function naiCallHostLlm(messages, useMainModel = false) {
    if (!API || typeof API.runLLMModel !== 'function') {
      throw new Error('호스트 내장 AI 호출 API(runLLMModel)를 지원하지 않는 환경입니다.');
    }
    const primaryMode = useMainModel ? 'model' : 'submodel';
    let res = await API.runLLMModel({
      mode: primaryMode,
      messages,
      allowPlugins: true
    });
    if (res && res.type === 'fail' && !useMainModel) {
      res = await API.runLLMModel({
        mode: 'otherAx',
        messages,
        allowPlugins: true
      });
    }
    if (res && res.type === 'fail') {
      throw new Error(`호스트 보조 모델 호출 실패: ${res.result || res.message || 'unknown'}`);
    }
    return naiExtractHostLlmResult(res);
  }

  async function naiParseFetchJsonResponse(res) {
    const text = await naiReadFetchText(res);
    let json = null;
    try { json = text ? JSON.parse(text) : null; } catch { json = null; }
    return { ok: Boolean(res?.ok), status: Number(res?.status || 0), text, json };
  }

  async function naiCallAuxLlm(messages, opts = {}) {
    if (!naiAuthCache) await naiLoadAuth();
    const pid = NAI_LLM_PROVIDERS[opts.providerId] ? opts.providerId : 'host';
    const meta = NAI_LLM_PROVIDERS[pid];
    const temperature = Number.isFinite(Number(opts.temperature)) ? Number(opts.temperature) : 0.25;
    const maxTokens = Number.isFinite(Number(opts.maxTokens)) ? Number(opts.maxTokens) : 900;

    if (pid === 'host') {
      return naiCallHostLlm(messages, Boolean(opts.useMainModel));
    }

    if (!API || typeof API.nativeFetch !== 'function') {
      throw new Error('외부 보조 LLM 호출을 위한 API.nativeFetch가 없습니다.');
    }

    const model = String(opts.model || '').trim() || meta.defaultModel;
    const apiKey = String(opts.apiKey || '').trim() || naiGetAuxApiKey(pid);

    if (pid === 'openai' || pid === 'openrouter' || pid === 'custom') {
      const url = pid === 'custom' ? String(opts.endpoint || '').trim() : meta.fixedEndpoint;
      if (!url) {
        throw new Error(`${meta.label} 호출 주소가 비어 있습니다.`);
      }
      const headers = { 'Content-Type': 'application/json' };
      if (pid === 'openrouter') headers['X-Title'] = 'Project ChangNaem';
      if (apiKey) headers.Authorization = 'Bearer ' + apiKey;

      const rawRes = await API.nativeFetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model,
          messages,
          temperature,
          max_tokens: maxTokens
        })
      });
      const res = await naiParseFetchJsonResponse(rawRes);
      if (!res.ok) {
        throw new Error(`${meta.label} API 오류 (HTTP ${res.status})`);
      }
      const content = res.json?.choices?.[0]?.message?.content;
      return typeof content === 'string' ? content : res.text || '';
    }

    if (pid === 'gemini' || pid === 'vertex') {
      const isVertex = pid === 'vertex';
      let url;
      if (isVertex) {
        const project = String(opts.project || '').trim();
        if (!project) {
          throw new Error('Google Vertex AI 프로젝트 ID가 비어 있습니다.');
        }
        const location = String(opts.location || '').trim() || meta.defaultLocation || 'us-central1';
        url = `https://${encodeURIComponent(location)}-aiplatform.googleapis.com/v1/projects/${encodeURIComponent(project)}/locations/${encodeURIComponent(location)}/publishers/google/models/${encodeURIComponent(model)}:generateContent`;
      } else {
        url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      }

      const sysMsg = messages.find((m) => m.role === 'system');
      const usrMsgs = messages.filter((m) => m.role !== 'system');
      const headers = { 'Content-Type': 'application/json' };
      if (apiKey) {
        if (isVertex && !/^AIza/i.test(apiKey)) {
          headers.Authorization = /^Bearer\s+/i.test(apiKey) ? apiKey : ('Bearer ' + apiKey);
        } else {
          headers['x-goog-api-key'] = apiKey;
        }
      }

      const rawRes = await API.nativeFetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          systemInstruction: sysMsg ? { parts: [{ text: String(sysMsg.content || '') }] } : undefined,
          contents: usrMsgs.map((m) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: String(m.content || '') }]
          })),
          generationConfig: {
            temperature,
            maxOutputTokens: maxTokens
          }
        })
      });
      const res = await naiParseFetchJsonResponse(rawRes);
      if (!res.ok) {
        throw new Error(`${meta.label} API 오류 (HTTP ${res.status})`);
      }
      const parts = res.json?.candidates?.[0]?.content?.parts;
      if (Array.isArray(parts)) {
        return parts.map((p) => (p && typeof p.text === 'string' ? p.text : '')).join('');
      }
      return res.text || '';
    }

    if (pid === 'anthropic') {
      const sysMsg = messages.find((m) => m.role === 'system');
      const chatMsgs = messages
        .filter((m) => m.role !== 'system')
        .map((m) => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: String(m.content || '')
        }));
      const headers = {
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01'
      };
      if (apiKey) headers['x-api-key'] = apiKey;

      const rawRes = await API.nativeFetch(meta.fixedEndpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model,
          system: sysMsg ? String(sysMsg.content || '') : undefined,
          messages: chatMsgs.length ? chatMsgs : [{ role: 'user', content: '' }],
          temperature,
          max_tokens: maxTokens
        })
      });
      const res = await naiParseFetchJsonResponse(rawRes);
      if (!res.ok) {
        throw new Error(`Anthropic API 오류 (HTTP ${res.status})`);
      }
      const blocks = Array.isArray(res.json?.content) ? res.json.content : [];
      if (blocks.length) {
        return blocks.map((b) => (b && typeof b.text === 'string' ? b.text : '')).join('');
      }
      return res.text || '';
    }

    return naiCallHostLlm(messages, false);
  }

  function naiFormatBotCharactersContext(botCharacters) {
    if (!Array.isArray(botCharacters) || !botCharacters.length) return '없음';
    return botCharacters
      .slice(0, 12)
      .map((c) => {
        if (typeof c === 'string') return '- ' + c;
        const name = String(c.name || c.id || '').trim();
        const tags = String(c.appearanceTags || c.tags || c.prompt || '').trim();
        return tags ? `- ${name}: ${tags}` : `- ${name}`;
      })
      .join('\n');
  }

  function naiFormatRecentMessages(recentMessages) {
    if (!Array.isArray(recentMessages) || !recentMessages.length) return '없음';
    return recentMessages
      .slice(-4)
      .map((m, idx) => {
        const role = m?.role === 'user' ? 'USER' : 'CHAR';
        const txt = String(m?.data ?? m?.content ?? '').replace(/\s+/g, ' ').trim().slice(0, 450);
        return `[${idx + 1}:${role}] ${txt}`;
      })
      .join('\n');
  }

  function naiBuildAuxConvertPrompt({ slots = [], recentMessages = [], botCharacters = [] } = {}) {
    const system =
      'You are an expert NovelAI Diffusion V5 Danbooru prompt engineer for the ChangNaem in-chat UI plugin.\n' +
      'Translate each Korean/mixed image slot description into high-quality English Danbooru tags combined with concise NovelAI V5 natural descriptive phrases.\n' +
      'Rules:\n' +
      '1. Output ONLY a valid JSON array. No markdown code fences or commentary outside JSON.\n' +
      '2. Each element must have: {"slotKey": string, "prompt": string, "negative": string, "characters": string[], "charCaptions": [{"char_caption": string, "x": number, "y": number}], "ratioHint": "square"|"portrait"|"tall"|"mild_wide"|"wide"}.\n' +
      '3. Faithfully translate Korean details of camera angle/framing (e.g. POV, close-up, from above, wide shot, Dutch angle), subject count, pose/action, facial expression/gaze, outfit/accessories, lighting/atmosphere, and indoor/outdoor setting into precise NovelAI V5 Danbooru tags + natural English phrases.\n' +
      '4. STRICTLY FORBIDDEN in "prompt": NEVER include any UI, chat overlay, comment box, browser window, smartphone bezel/frame, HUD, status bar, text, subtitles, logos, watermarks, username tags, or split-screen interface elements (ChangNaem renders the platform UI frame around the pure illustration).\n' +
      '5. Do NOT add artist/quality boilerplate tags (the user style preset is applied separately).\n' +
      '6. If known characters from [Known Characters] appear, weave their canonical appearance tags into "prompt" (and "charCaptions" when multi-character) and list their exact names in "characters".';

    const slotLines = (Array.isArray(slots) ? slots : []).map((s, i) => {
      return `${i + 1}. slotKey=${JSON.stringify(s.slotKey || ('slot_' + i))} | platform=${s.platform || 'default'} | caption=${JSON.stringify(String(s.caption || s.rawPrompt || '').slice(0, 320))}`;
    }).join('\n');

    const user =
      `[Known Characters]\n${naiFormatBotCharactersContext(botCharacters)}\n\n` +
      `[Recent Context]\n${naiFormatRecentMessages(recentMessages)}\n\n` +
      `[Slots To Convert]\n${slotLines || '(none)'}\n\n` +
      'Return ONLY the JSON array matching every exact slotKey above.';

    return [
      { role: 'system', content: system },
      { role: 'user', content: user }
    ];
  }

  function naiBuildAuxAutoPrompt({ windows = [], responseText = '', recentMessages = [], botCharacters = [], maxSlots = 4 } = {}) {
    const cap = Math.max(1, Math.min(6, Number(maxSlots) || 4));
    const winList = Array.isArray(windows) ? windows : [];
    const windowLines = winList.map((w, i) => {
      const sk = String(w?.slotKey || '').trim();
      const plat = String(w?.platform || w?.platformId || 'general').trim();
      const sum = String(w?.summary || '').replace(/\s+/g, ' ').trim().slice(0, 200);
      return `${i + 1}. slotKey=${JSON.stringify(sk)} | platform=${plat} | summary=${JSON.stringify(sum)}`;
    }).join('\n');

    const system =
      'You are an expert NovelAI Diffusion V5 illustration director and Danbooru prompt engineer for the ChangNaem in-chat UI plugin.\n' +
      `Inspect the detected ChangNaem windows in [WINDOWS] and pick ONLY the windows (0 to ${cap}) where an embedded illustration genuinely improves visual immersion (e.g., live stream broadcast scenes, shortform video moments, SNS photo posts, lockscreen wallpapers, CCTV/TV news feeds, messenger photos, or vivid community meme/photo posts). Skip pure text lists, tables, or mundane system/text windows where an image adds no value.\n` +
      'Rules:\n' +
      '1. Output ONLY a valid JSON array (return [] if 0 windows need an image). No markdown commentary outside JSON.\n' +
      '2. Each element MUST have: {"slotKey":"cnimg_auto_...","prompt":"english danbooru tags","negative":"extra negative tags","characters":["name"],"ratioHint":"wide|tall|square|mild_wide|portrait","caption":"짧은 한국어 장면 요약"}.\n' +
      '3. You MUST copy the EXACT "slotKey" string from [WINDOWS]. Never invent or alter a slotKey.\n' +
      '4. In "prompt", write rich NovelAI V5 English Danbooru tags + natural phrases describing camera angle, pose, expression, outfit, lighting, and setting.\n' +
      '5. STRICTLY FORBIDDEN in "prompt": NEVER include UI, chat, text, subtitles, logos, watermarks, HUD, browser/smartphone frames, or interface elements.\n' +
      '6. Do NOT include artist/quality boilerplate (style preset is appended automatically). If known characters appear, include their canonical appearance tags and list their names in "characters".';

    const user =
      `[Known Characters]\n${naiFormatBotCharactersContext(botCharacters)}\n\n` +
      `[Recent Context]\n${naiFormatRecentMessages(recentMessages)}\n\n` +
      `[WINDOWS]\n${windowLines || '(none)'}\n\n` +
      `[Latest Response]\n${String(responseText || '').slice(0, 2400)}\n\n` +
      `Select 0 to ${cap} windows from [WINDOWS] and return ONLY the JSON array using their exact slotKey values.`;

    return [
      { role: 'system', content: system },
      { role: 'user', content: user }
    ];
  }

  function naiParseLlmJsonArray(rawText) {
    const cleaned = naiStripThinkingBlocks(String(rawText || ''))
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```\s*$/i, '')
      .trim();
    if (!cleaned) return [];

    // Direct parse attempt
    try {
      const direct = JSON.parse(cleaned);
      if (Array.isArray(direct)) return direct;
      if (direct && typeof direct === 'object') return [direct];
    } catch { /* fall through to balanced extraction */ }

    const startIdx = cleaned.indexOf('[');
    if (startIdx !== -1) {
      let depth = 0;
      let inStr = false;
      let esc = false;
      for (let i = startIdx; i < cleaned.length; i++) {
        const ch = cleaned[i];
        if (esc) { esc = false; continue; }
        if (ch === '\\' && inStr) { esc = true; continue; }
        if (ch === '"') { inStr = !inStr; continue; }
        if (inStr) continue;
        if (ch === '[') depth += 1;
        else if (ch === ']') {
          depth -= 1;
          if (depth === 0) {
            try {
              const parsed = JSON.parse(cleaned.slice(startIdx, i + 1));
              return Array.isArray(parsed) ? parsed : [];
            } catch {
              break;
            }
          }
        }
      }
    }

    const objStart = cleaned.indexOf('{');
    const objEnd = cleaned.lastIndexOf('}');
    if (objStart !== -1 && objEnd > objStart) {
      try {
        const obj = JSON.parse(cleaned.slice(objStart, objEnd + 1));
        if (obj && typeof obj === 'object') return [obj];
      } catch { /* ignore */ }
    }
    return [];
  }
