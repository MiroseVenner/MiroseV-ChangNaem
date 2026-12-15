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
        if (!c || typeof c !== 'object') return '';
        const name = String(c.name || c.id || '').trim();
        if (!name) return '';
        const aliases = Array.isArray(c.aliases) ? c.aliases.filter(Boolean).slice(0, 8) : [];
        const mode = String(c.mode || 'auto');
        const role = String(c.role || 'extra');
        const bodyTags = String(c.bodyTags || '').trim();
        const appearanceTags = String(c.appearanceTags || c.tags || c.prompt || '').trim();
        const accessoryTags = String(c.accessoryTags || '').trim();
        const activeSlot = String(c.activeOutfitSlot || 'everyday');

        const outfitParts = [];
        if (c.outfits && typeof c.outfits === 'object') {
          for (const [sid, slot] of Object.entries(c.outfits)) {
            const tags = typeof slot === 'string' ? slot.trim() : String(slot?.tags || '').trim();
            if (!tags) continue;
            const lbl = typeof slot === 'object' && slot?.label ? String(slot.label).trim() : sid;
            outfitParts.push(`${sid}(${lbl}): ${tags}`);
          }
        }

        const header =
          `- Name: ${name}` +
          (aliases.length ? ` | aliases: [${aliases.join(', ')}]` : '') +
          ` | role: ${role} | mode: ${mode} | defaultOutfit: ${activeSlot}`;
        const lines = [header];
        if (bodyTags) lines.push(`  bodyTags: ${bodyTags}`);
        if (appearanceTags) lines.push(`  appearanceTags: ${appearanceTags}`);
        if (accessoryTags) lines.push(`  accessoryTags: ${accessoryTags}`);
        if (outfitParts.length) lines.push(`  outfits: ${outfitParts.join(' ; ')}`);
        return lines.join('\n');
      })
      .filter(Boolean)
      .join('\n') || '없음';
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

  function naiPriorityRuleText(promptPriority) {
    if (promptPriority === 'danbooru_only') {
      return (
        'STRICT TAG PRIORITY (danbooru_only): Output 100% comma-separated English Danbooru tags ONLY across all tag/prompt fields. ' +
        'Do NOT write natural English prose sentences. NEVER output Korean or any non-English text.'
      );
    }
    return (
      'STRICT TAG PRIORITY (danbooru_first): ' +
      'Priority 1) Standard comma-separated English Danbooru tags. ' +
      'Priority 2) NovelAI v4.5~v5 emphasis syntax (`1.2::tag::`, `0.8::tag::`) when emphasizing key focal elements. ' +
      'Priority 3) Concise English natural phrases ONLY when needed for complex spatial relations, multi-subject actions, or camera framing that Danbooru tags alone cannot express. ' +
      'NEVER output Korean or any non-English prose in any prompt/tag field.'
    );
  }

  function naiBuildAuxConvertPrompt({
    slots = [],
    windowContext = '',
    responseText = '',
    recentMessages = [],
    botCharacters = [],
    promptPriority = 'danbooru_first'
  } = {}) {
    const priorityRule = naiPriorityRuleText(promptPriority);
    const system =
      'You are an expert NovelAI Diffusion V4.5/V5 Danbooru tagger and prompt engineer for the ChangNaem in-chat UI plugin.\n' +
      'Convert each Korean/mixed image slot description into structured English Danbooru tags faithfully grounded in [Window Context] (post title, body, AND all comments/replies or messenger chat).\n' +
      'Rules:\n' +
      '1. Output ONLY a valid JSON array. No markdown code fences, thinking text, or commentary outside JSON.\n' +
      '2. Each element MUST have this exact structure:\n' +
      '   {"slotKey": string, "subjectCount": string, "framing": string, "setting": string, "sceneTags": string, "prompt": string, "negative": string, "ratioHint": "square"|"portrait"|"tall"|"mild_wide"|"wide", "characters": [{"name": string, "outfitSlot": string|null, "outfitOverride": boolean, "tags": string, "x": number, "y": number}]}\n' +
      `3. ${priorityRule}\n` +
      '4. FRAMING & PROPS CONTINUITY: Inspect [Window Context] carefully (title, body, AND every comment/reply). ' +
      'If body or comments mention body parts or framing cues (e.g., waist, hips, thighs, legs, shoes, full body), enforce matching framing tags (`cowboy shot`, `thighs up`, `knees up`, `full body`, `wide shot`) in "framing" and add contradicting framing (`close-up`, `portrait`, `upper body`) to "negative". ' +
      'Include EVERY mentioned background object/prop (e.g., shampoo bottle, toothbrush holder, bathroom mirror, desk items, food, furniture) in "setting".\n' +
      '5. CHARACTERS & OUTFIT SLOTS: Match appearing characters against [Known Characters] (including aliases; if an anonymous/selfie post has a `default_selfie` character and shows a person, match that character). ' +
      'Pick the matching `outfitSlot` ID from that character\'s registered `outfits` (e.g., `everyday`, `underwear`, `swimwear`, `sleepwear`, `formal`, `business`, `athletic`, `outerwear`, or a custom slot ID). ' +
      'Set `"outfitOverride": true` ONLY when the scene explicitly specifies an outfit different from the registered slots (or nude/towel/special costume), and put those scene outfit tags in that character\'s `"tags"`. Otherwise set `"outfitOverride": false` and put only pose/expression/action tags in `"tags"`. ' +
      'Set `x` and `y` in 0.1~0.9 (0.5, 0.5 for single character; distinct horizontal centers like 0.3 / 0.7 for 2+ characters).\n' +
      '6. STRICTLY FORBIDDEN in prompts: NEVER include UI, chat overlay, comment box, browser window, smartphone bezel/frame, HUD, status bar, text, subtitles, logos, watermarks, username tags, or split-screen interface elements (ChangNaem renders the UI frame around the pure illustration).\n' +
      '7. Do NOT add artist/quality boilerplate tags (the user style preset is applied separately).';

    const slotList = Array.isArray(slots) ? slots : [];
    const slotLines = slotList.map((s, i) => {
      const baseLine = `${i + 1}. slotKey=${JSON.stringify(s.slotKey || ('slot_' + i))} | platform=${s.platform || 'default'} | caption=${JSON.stringify(String(s.caption || s.rawPrompt || '').slice(0, 320))}`;
      const perWin = typeof s.windowContext === 'string' && s.windowContext.trim()
        ? `\n   slotWindowContext: ${s.windowContext.trim().slice(0, 2200)}`
        : '';
      return baseLine + perWin;
    }).join('\n');

    const topWinCtx = String(windowContext || '').trim() || (!slotList.some((s) => s && s.windowContext) ? String(responseText || '').trim() : '');
    const winSection = topWinCtx
      ? `[Window Context]\n${topWinCtx.slice(0, 2200)}\n\n`
      : '';

    const user =
      `[Known Characters]\n${naiFormatBotCharactersContext(botCharacters)}\n\n` +
      winSection +
      `[Recent Context]\n${naiFormatRecentMessages(recentMessages)}\n\n` +
      `[Slots To Convert]\n${slotLines || '(none)'}\n\n` +
      'Return ONLY the JSON array matching every exact slotKey above.';

    return [
      { role: 'system', content: system },
      { role: 'user', content: user }
    ];
  }

  function naiBuildAuxAutoPrompt({
    windows = [],
    windowContext = '',
    responseText = '',
    recentMessages = [],
    botCharacters = [],
    maxSlots = 4,
    promptPriority = 'danbooru_first'
  } = {}) {
    const cap = Math.max(1, Math.min(6, Number(maxSlots) || 4));
    const priorityRule = naiPriorityRuleText(promptPriority);
    const winList = Array.isArray(windows) ? windows : [];
    const windowLines = winList.map((w, i) => {
      const sk = String(w?.slotKey || '').trim();
      const plat = String(w?.platform || w?.platformId || 'general').trim();
      const sum = String(w?.summary || '').replace(/\s+/g, ' ').trim().slice(0, 240);
      return `${i + 1}. slotKey=${JSON.stringify(sk)} | platform=${plat} | summary=${JSON.stringify(sum)}`;
    }).join('\n');

    const system =
      'You are an expert NovelAI Diffusion V4.5/V5 illustration director and Danbooru tagger for the ChangNaem in-chat UI plugin.\n' +
      `Inspect the detected ChangNaem windows in [WINDOWS] and pick ONLY the windows (0 to ${cap}) where an embedded illustration genuinely improves visual immersion (e.g., live stream broadcast scenes, shortform video moments, SNS photo posts, lockscreen wallpapers, CCTV/TV news feeds, messenger photos, or vivid community meme/photo posts). Skip pure text lists, tables, or mundane system/text windows where an image adds no value.\n` +
      'Rules:\n' +
      '1. Output ONLY a valid JSON array (return [] if 0 windows need an image). No markdown commentary outside JSON.\n' +
      '2. Each element MUST have:\n' +
      '   {"slotKey":"cnimg_auto_...","subjectCount":"1girl|...","framing":"...","setting":"...","sceneTags":"...","prompt":"...","negative":"...","ratioHint":"wide|tall|square|mild_wide|portrait","caption":"짧은 한국어 장면 요약","characters":[{"name":"...","outfitSlot":"everyday|...|null","outfitOverride":false,"tags":"...","x":0.5,"y":0.5}]}\n' +
      '3. You MUST copy the EXACT "slotKey" string from [WINDOWS]. Never invent or alter a slotKey.\n' +
      `4. ${priorityRule} (Note: only "caption" may be short Korean; all prompt/tag fields MUST be English.)\n` +
      '5. FRAMING & PROPS CONTINUITY: Reflect framing cues (waist/hips/legs/full body -> cowboy shot / thighs up / full body; add contradicting close-up/portrait to negative) and every background prop mentioned in the post/comments into "setting".\n' +
      '6. STRICTLY FORBIDDEN in prompts: NEVER include UI, chat, text, subtitles, logos, watermarks, HUD, browser/smartphone frames, or interface elements.\n' +
      '7. Do NOT include artist/quality boilerplate (style preset is appended automatically). Match [Known Characters] and select appropriate `outfitSlot` or `outfitOverride`.';

    const winCtxBlock = String(windowContext || '').trim()
      ? `[Window Context]\n${String(windowContext).trim().slice(0, 2200)}\n\n`
      : '';

    const user =
      `[Known Characters]\n${naiFormatBotCharactersContext(botCharacters)}\n\n` +
      winCtxBlock +
      `[Recent Context]\n${naiFormatRecentMessages(recentMessages)}\n\n` +
      `[WINDOWS]\n${windowLines || '(none)'}\n\n` +
      `[Latest Response]\n${String(responseText || '').slice(0, 2600)}\n\n` +
      `Select 0 to ${cap} windows from [WINDOWS] and return ONLY the JSON array using their exact slotKey values.`;

    return [
      { role: 'system', content: system },
      { role: 'user', content: user }
    ];
  }

  function naiBuildCharExtractPrompt({
    botName = '',
    description = '',
    personality = '',
    scenario = '',
    lorebookSamples = [],
    personaText = ''
  } = {}) {
    const slotGuide = (typeof NAI_DEFAULT_OUTFIT_SLOTS !== 'undefined' && Array.isArray(NAI_DEFAULT_OUTFIT_SLOTS))
      ? NAI_DEFAULT_OUTFIT_SLOTS.map((s) => `"${s.id}" (${s.label}; e.g. ${s.hint})`).join(', ')
      : '"everyday", "underwear", "swimwear", "sleepwear", "formal", "business", "athletic", "outerwear"';

    const system =
      'You are an expert NovelAI Diffusion V4.5/V5 character appearance tagger.\n' +
      'Extract key visual characters (main heroine/protagonist, user persona if described, and recurring supporting characters; up to 8 total) from the provided RPG bot card, lorebook, and persona text.\n' +
      'Rules:\n' +
      '1. Output ONLY a valid JSON array. No markdown fences or commentary outside JSON.\n' +
      '2. Each element MUST have:\n' +
      '   {"role":"main|persona|extra","name":"canonical character name","aliases":["nickname","handle"],"mode":"auto|always|default_selfie","bodyTags":"english danbooru body/gender/build tags","appearanceTags":"english danbooru permanent hair/eye/face/skin tags","accessoryTags":"english danbooru recurring accessories","negative":"optional english danbooru negative tags","activeOutfitSlot":"everyday","outfits":{"everyday":"","underwear":"","swimwear":"","sleepwear":"","formal":"","business":"","athletic":"","outerwear":""}}\n' +
      `3. Sims 4 outfit slots: ${slotGuide}. Fill each slot with concise comma-separated English Danbooru tags ONLY if described or strongly implied; otherwise leave as "".\n` +
      '4. ALL tag fields (`bodyTags`, `appearanceTags`, `accessoryTags`, `negative`, `outfits.*`) MUST be 100% English Danbooru tags (comma-separated). NEVER output Korean or full prose sentences in tag fields.\n' +
      '5. Set `"mode":"default_selfie"` for the primary character who posts selfies/SNS/community posts (usually the main bot character), `"role":"persona"` for the user persona if present, and `"mode":"auto"` for others.';

    const loreText = Array.isArray(lorebookSamples)
      ? lorebookSamples.filter(Boolean).map((x, i) => `(${i + 1}) ${String(x).trim()}`).join('\n').slice(0, 2600)
      : String(lorebookSamples || '').trim().slice(0, 2600);

    const user =
      `[Bot Name]\n${String(botName || '(unknown)').trim().slice(0, 120)}\n\n` +
      `[Description]\n${String(description || '').trim().slice(0, 2600) || '(none)'}\n\n` +
      `[Personality]\n${String(personality || '').trim().slice(0, 1000) || '(none)'}\n\n` +
      `[Scenario]\n${String(scenario || '').trim().slice(0, 1000) || '(none)'}\n\n` +
      `[Lorebook Samples]\n${loreText || '(none)'}\n\n` +
      `[User Persona]\n${String(personaText || '').trim().slice(0, 1000) || '(none)'}\n\n` +
      'Return ONLY the JSON array of extracted characters.';

    return [
      { role: 'system', content: system },
      { role: 'user', content: user }
    ];
  }

  async function naiExtractBotCharactersWithAuxLlm(characterObj, opts = {}) {
    try {
      const ch = characterObj && typeof characterObj === 'object' ? characterObj : {};
      const botName = String(opts.botName ?? ch.name ?? '').trim();
      const description = String(opts.description ?? ch.desc ?? ch.description ?? '').trim();
      const personality = String(opts.personality ?? ch.personality ?? '').trim();
      const scenario = String(opts.scenario ?? ch.scenario ?? '').trim();
      const personaText = String(opts.personaText ?? '').trim();

      let lorebookSamples = Array.isArray(opts.lorebookSamples) ? opts.lorebookSamples : null;
      if (!lorebookSamples) {
        const rawLore = Array.isArray(ch.globalLore) ? ch.globalLore : [];
        lorebookSamples = [];
        for (const entry of rawLore) {
          if (!entry || typeof entry !== 'object') continue;
          const content = String(entry.content || '').trim();
          if (!content) continue;
          const title = String(entry.comment || entry.key || '').trim();
          if (/창냄|changnaem|cnui|icui/i.test(title)) continue;
          lorebookSamples.push((title ? `[${title}] ` : '') + content.replace(/\s+/g, ' ').slice(0, 320));
          if (lorebookSamples.length >= 12) break;
        }
      }

      if (!botName && !description && !personality && !scenario && !lorebookSamples.length && !personaText) {
        return { ok: false, characters: [], error: '추출할 봇 설명이나 로어북 내용이 없습니다.' };
      }

      const naiCfg = (opts.naiConfig && typeof opts.naiConfig === 'object')
        ? opts.naiConfig
        : ((typeof config !== 'undefined' && config?.nai) ? config.nai : {});
      const providerId = opts.providerId || naiCfg.auxProvider || 'host';
      const authObj = opts.auth && typeof opts.auth === 'object' ? opts.auth : null;
      const resolvedApiKey = String(
        opts.apiKey
        || (authObj?.auxKeys && authObj.auxKeys[providerId])
        || authObj?.auxApiKey
        || ''
      ).trim();
      const msgs = naiBuildCharExtractPrompt({
        botName,
        description,
        personality,
        scenario,
        lorebookSamples,
        personaText
      });
      const raw = await naiCallAuxLlm(msgs, {
        providerId,
        model: opts.model ?? naiCfg.auxModel ?? '',
        endpoint: opts.endpoint ?? naiCfg.auxEndpoint ?? '',
        location: opts.location ?? naiCfg.auxLocation ?? 'us-central1',
        project: opts.project ?? naiCfg.auxProject ?? '',
        apiKey: resolvedApiKey,
        temperature: Number.isFinite(Number(opts.temperature)) ? Number(opts.temperature) : 0.2,
        maxTokens: Number.isFinite(Number(opts.maxTokens)) ? Number(opts.maxTokens) : 1800
      });
      const parsed = naiParseLlmJsonArray(raw);
      if (!parsed.length) {
        return { ok: false, characters: [], error: '보조 AI가 유효한 캐릭터 JSON을 반환하지 않았습니다.' };
      }

      const characters = parsed
        .filter((item) => item && typeof item === 'object' && String(item.name || '').trim())
        .slice(0, 12)
        .map((item, idx) => (
          typeof normalizeNaiCharacter === 'function'
            ? normalizeNaiCharacter(item, idx)
            : item
        ));
      if (!characters.length) {
        return { ok: false, characters: [], error: '추출된 캐릭터에 이름이 포함된 항목이 없습니다.' };
      }
      return { ok: true, characters, error: '' };
    } catch (err) {
      return { ok: false, characters: [], error: String(err?.message || err) };
    }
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
