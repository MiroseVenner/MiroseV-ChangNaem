  // Phase 6 (v0.7.0): NovelAI Sequential Illustration Pipeline, Style Cascade, Bot Profile Binding, Floating Progress Pill & Chat Delegation.
  const NAI_SETTLE_MS = 1200;
  const NAI_PILL_ATTR = 'x-cnui-nai-pill';
  const NAI_PILL_STYLE_ATTR = 'x-cnui-nai-pill-style';

  const NAI_HEADER_PLATFORM_RULES = [
    ['ytshorts', /^(?:유튜브\s*쇼츠|YouTube\s*Shorts?|YT\s*Shorts?|쇼츠)$/i],
    ['tiktok', /^(?:틱톡|TikTok)/i],
    ['chzzkclip', /^(?:치지직\s*(?:클립|숏폼)|CHZZK\s*(?:Clips?|Short))/i],
    ['soopclip', /^(?:(?:SOOP|숲)\s*(?:클립|캐치|숏폼)|SOOP\s*(?:Clips?|Catch|Short))/i],
    ['chzzk', /^(?:치지직|CHZZK)/i],
    ['soop', /^(?:SOOP|숲|아프리카)/i],
    ['twitch', /^(?:트위치|Twitch)/i],
    ['ytlive', /^(?:유튜브\s*라이브|YouTube\s*Live)/i],
    ['ytvideo', /^(?:유튜브|YouTube)/i],
    ['kick', /^(?:킥|Kick)/i],
    ['dcminor', /^(?:디시인사이드|디시|DC\s*Inside)/i],
    ['arca', /^(?:아카라이브|아카|Arca)/i],
    ['fm', /^(?:에펨코리아|펨코|FMKorea)/i],
    ['naver', /^(?:네이버\s*카페|Naver\s*Cafe)/i],
    ['ruli', /^(?:루리웹|Ruliweb)/i],
    ['blind', /^(?:블라인드|Blind)/i],
    ['everytime', /^(?:에브리타임|에타|Everytime)/i],
    ['theqoo', /^(?:더쿠|Theqoo)/i],
    ['pann', /^(?:네이트판|판|Pann)/i],
    ['inven', /^(?:인벤|Inven)/i],
    ['bobae', /^(?:보배드림|보배)/i],
    ['clien', /^(?:클리앙|Clien)/i],
    ['ppomppu', /^(?:뽐뿌|Ppomppu)/i],
    ['reddit', /^(?:Reddit|레딧)/i],
    ['fourchan', /^(?:4chan|포챈)/i],
    ['achan', /^(?:A챤네루|2ch|5ch)/i],
    ['instagram', /^(?:인스타그램|인스타|Instagram)(?!\s*DM)/i],
    ['instagramdm', /^(?:인스타그램\s*DM|인스타\s*DM|Instagram\s*DM)/i],
    ['xdm', /^(?:X\s*DM|트위터\s*DM|Twitter\s*DM)/i],
    ['x', /^(?:X|Twitter|트위터)$/i],
    ['weverse', /^(?:위버스|Weverse)/i],
    ['threads', /^(?:스레드|Threads)/i],
    ['bluesky', /^(?:블루스카이|Bluesky)/i],
    ['blog', /^(?:네이버\s*블로그|티스토리|브런치|블로그|Blog|Brunch)/i],
    ['creator', /^(?:포스타입|픽시브|Postype|Pixiv|BOOTH|AO3)/i],
    ['patreon', /^(?:Patreon|페트리온)/i],
    ['rplay', /^(?:알플레이|RPlay)/i],
    ['pornhub', /^(?:Pornhub|폰헙)/i],
    ['onlyfans', /^(?:OnlyFans|온리팬즈)/i],
    ['kakao', /^(?:카카오톡|카톡|KakaoTalk)/i],
    ['line', /^(?:라인|LINE)/i],
    ['telegram', /^(?:텔레그램|Telegram)/i],
    ['iosmsg', /^(?:iOS\s*문자|아이메시지|iMessage)/i],
    ['androidmsg', /^(?:안드로이드\s*문자|문자|SMS)/i],
    ['discord', /^(?:디스코드|Discord)/i],
    ['karrotchat', /^(?:당근\s*채팅|Karrot\s*Chat)/i],
    ['bubble', /^(?:버블|Bubble)/i],
    ['lockscreen', /^(?:잠금화면|푸시알림|Lockscreen)/i],
    ['karrot', /^(?:당근|Karrot)/i],
    ['coupang', /^(?:쿠팡|Coupang)/i],
    ['navershop', /^(?:네이버\s*쇼핑|스마트스토어)/i],
    ['musinsa', /^(?:무신사|MUSINSA)/i],
    ['namuwiki', /^(?:나무위키|위키백과|Wikipedia|Namuwiki)/i],
    ['news', /^(?:포털\s*뉴스|네이버\s*뉴스|뉴스|속보|News)/i],
    ['steam', /^(?:스팀|Steam)/i],
    ['webtoon', /^(?:웹툰|웹소설|네이버\s*웹툰|Webtoon)/i],
    ['ott', /^(?:넷플릭스|OTT|Netflix|티빙|왓챠)/i],
    ['videocall', /^(?:화상통화|Zoom|Meet|영통|영상통화)/i],
    ['music', /^(?:멜론|Spotify|음원|음악|플레이어)/i],
    ['cctv', /^(?:CCTV|블랙박스|바디캠|Dashcam)/i],
    ['tvnews', /^(?:TV\s*뉴스|TV\s*생방송|속보\s*자막)/i],
    ['mobileid', /^(?:모바일\s*신분증|신분증|학생증|사원증)/i],
    ['dating', /^(?:틴더|위피|Pairs|데이팅|Tinder)/i],
    ['novelimage', /^(?:NovelAI\s*이미지|노벨AI\s*이미지|NAI\s*이미지)/i]
  ];

  const naiKnownSlots = new Map();
  const naiWindowStyleCache = new Map();
  let naiSettleTimer = null;
  let naiPendingOutputText = '';
  let naiLastObservedText = '';
  let naiPendingRetries = 0;
  let naiLastSettledSig = '';
  let naiPipelineInflight = false;
  let naiQueue = [];
  let naiQueueRunning = false;
  let naiAbortRequested = false;
  let naiQueueTotal = 0;
  let naiQueueCompleted = 0;
  let naiDelegationCleanup = null;
  let naiUnloaded = false;
  let naiPillNode = null;
  let naiPillStyleNode = null;

  function naiHasUnclosedThinkingBlock(text) {
    if (typeof text !== 'string' || !text) return false;
    const opens = text.match(/<(think|thinking|thoughts|reasoning)(?:\s[^>]*)?>/gi) || [];
    const closes = text.match(/<\/(think|thinking|thoughts|reasoning)\s*>/gi) || [];
    return opens.length > closes.length;
  }

  function naiDetectHeaderPlatform(line) {
    const trimmed = String(line || '').trim();
    const m = /^[\[［]([^\[\]［］\r\n|｜]+)/.exec(trimmed);
    if (!m) return null;
    const head = m[1].trim();
    if (!head || head.startsWith('🖼') || head.startsWith('/')) return null;
    for (const [pid, re] of NAI_HEADER_PLATFORM_RULES) {
      if (re.test(head)) return pid;
    }
    return null;
  }

  function naiDefaultRatioForPlatform(platformId, kind) {
    if (kind === '방송화면') return 'wide';
    if (kind === '배경') return 'tall';
    if (typeof NAI_PLATFORM_RATIO_MAP !== 'undefined' && NAI_PLATFORM_RATIO_MAP[platformId]) {
      return NAI_PLATFORM_RATIO_MAP[platformId];
    }
    if (['ytshorts', 'tiktok', 'chzzkclip', 'soopclip', 'lockscreen'].includes(platformId)) return 'tall';
    if (['chzzk', 'soop', 'twitch', 'ytlive', 'ytvideo', 'kick', 'cctv', 'tvnews', 'steam', 'ott'].includes(platformId)) return 'wide';
    if (['instagram', 'kakao', 'line', 'telegram', 'iosmsg', 'androidmsg', 'discord', 'karrotchat', 'bubble', 'instagramdm', 'xdm', 'karrot', 'coupang', 'navershop', 'musinsa', 'music', 'novelimage'].includes(platformId)) return 'square';
    if (['webtoon', 'dating', 'mobileid'].includes(platformId)) return 'portrait';
    return 'mild_wide';
  }

  function naiScanResponseSlots(text) {
    const raw = String(text ?? '');
    if (!raw || !raw.includes('🖼')) return [];
    const tags = typeof extractCnuiIllustTags === 'function' ? extractCnuiIllustTags(raw) : [];
    if (!tags.length) return [];

    // Build header position map for platform context detection
    const headers = [];
    const lines = raw.split(/\r?\n/);
    let offset = 0;
    for (let i = 0; i < lines.length; i++) {
      const pid = naiDetectHeaderPlatform(lines[i]);
      if (pid) headers.push({ pos: offset, platformId: pid, winIdx: headers.length });
      offset += lines[i].length + 1;
    }

    const windowOrdinals = new Map();
    const slots = [];
    for (const tag of tags) {
      let platformId = 'general';
      let windowKey = 'general:0';
      for (let h = headers.length - 1; h >= 0; h--) {
        if (headers[h].pos <= tag.index) {
          platformId = headers[h].platformId;
          windowKey = `${platformId}:${headers[h].winIdx}`;
          break;
        }
      }
      const ord = windowOrdinals.get(windowKey) || 0;
      windowOrdinals.set(windowKey, ord + 1);
      const slotKey = typeof cnuiIllustSlotKey === 'function'
        ? cnuiIllustSlotKey(platformId, tag.desc, ord)
        : ('cnimg_' + ord);
      const defaultRatio = tag.ratioOverride || naiDefaultRatioForPlatform(platformId, tag.kind);
      const slot = {
        slotKey,
        platformId,
        windowKey,
        rawTag: tag.raw,
        parsed: {
          kind: tag.kind,
          desc: tag.desc,
          ratioOverride: tag.ratioOverride,
          characters: tag.characters || [],
          directPrompt: tag.directPrompt || ''
        },
        defaultRatio,
        ordinal: ord
      };
      slots.push(slot);
      naiKnownSlots.set(slotKey, slot);
    }
    return slots;
  }

  function naiGetAllStyles() {
    const builtins = Array.isArray(NAI_BUILTIN_STYLES) ? NAI_BUILTIN_STYLES : [];
    const customs = Array.isArray(config?.nai?.customStyles) ? config.nai.customStyles : [];
    return [...builtins, ...customs];
  }

  function naiFindStyleById(styleId) {
    const all = naiGetAllStyles();
    return all.find((s) => s && s.id === styleId) || all.find((s) => s && s.id === 'naia_new_one') || all[0] || {
      id: 'default',
      name: '기본',
      positive: '',
      negative: '',
      params: null
    };
  }

  function naiResolveGroupKeyForPlatform(platformId) {
    const item = typeof PLATFORM_INDEX !== 'undefined' ? PLATFORM_INDEX[platformId] : null;
    if (item && item.route) return item.route.split('/')[0];
    return '';
  }

  function naiResolveStyleForSlot(platformId, windowKey) {
    const naiCfg = config?.nai || {};
    const groupKey = naiResolveGroupKeyForPlatform(platformId);
    const target =
      (naiCfg.platformStyleMap && naiCfg.platformStyleMap[platformId]) ||
      (groupKey && naiCfg.groupStyleMap && naiCfg.groupStyleMap[groupKey]) ||
      naiCfg.defaultStyleId ||
      'naia_new_one';

    let chosenId = target;
    if (typeof target === 'string' && target.startsWith('group:')) {
      const gid = target.slice(6);
      const grp = (Array.isArray(naiCfg.styleGroups) ? naiCfg.styleGroups : []).find((g) => g && g.id === gid);
      const pool = grp && Array.isArray(grp.styleIds) ? grp.styleIds.filter(Boolean) : [];
      if (pool.length) {
        const scope = naiCfg.randomScope === 'per_window' ? 'per_window' : 'per_image';
        const cacheKey = `${windowKey || platformId}::${gid}`;
        if (scope === 'per_window' && naiWindowStyleCache.has(cacheKey)) {
          chosenId = naiWindowStyleCache.get(cacheKey);
        } else {
          chosenId = pool[Math.floor(Math.random() * pool.length)];
          if (scope === 'per_window') naiWindowStyleCache.set(cacheKey, chosenId);
        }
      } else {
        chosenId = naiCfg.defaultStyleId || 'naia_new_one';
      }
    }
    return naiFindStyleById(chosenId);
  }

  function naiBuildFinalNegative(styleNeg, extraNeg) {
    const parts = [];
    if (styleNeg) parts.push(String(styleNeg).trim());
    if (extraNeg) parts.push(String(extraNeg).trim());
    if (config?.nai?.uiExclusionNegative !== false) {
      const customExcl = String(config?.nai?.uiExclusionCustom || '').trim();
      parts.push(customExcl || NAI_UI_EXCLUSION_NEGATIVE);
    }
    const joined = parts.filter(Boolean).join(', ');
    return typeof naiCleanNegativeTags === 'function' ? naiCleanNegativeTags(joined) : joined;
  }

  function naiMatchBotCharacters(botProfile, descText, extraNames) {
    const chars = Array.isArray(botProfile?.characters) ? botProfile.characters : [];
    if (!chars.length) return [];
    const hay = String(descText || '').toLowerCase();
    const hintSet = new Set((Array.isArray(extraNames) ? extraNames : []).map((n) => String(n || '').trim().toLowerCase()).filter(Boolean));
    const matched = [];
    for (const ch of chars) {
      if (!ch || !ch.name) continue;
      if (ch.mode === 'always') {
        matched.push(ch);
        continue;
      }
      const names = [ch.name, ...(Array.isArray(ch.aliases) ? ch.aliases : [])]
        .map((n) => String(n || '').trim().toLowerCase())
        .filter((n) => n.length >= 1);
      const hit = names.some((n) => hintSet.has(n) || hay.includes(n));
      if (hit) matched.push(ch);
    }
    return matched;
  }

  function naiCombinePrompt(stylePositive, scenePrompt) {
    const a = String(scenePrompt || '').trim();
    const b = String(stylePositive || '').trim();
    if (a && b) return `${a}, ${b}`;
    return a || b;
  }

  // Active-only Floating Progress Pill on host document (Zero-Flicker, x- attrs only, NO setInterval)
  async function naiUpdateProgressPill(text, showAbort = true) {
    if (naiUnloaded || !API || typeof API.getRootDocument !== 'function') return;
    try {
      const rootDoc = await API.getRootDocument();
      if (!rootDoc) return;
      if (!text) {
        await naiUnmountProgressPill();
        return;
      }
      if (!naiPillStyleNode) {
        const existingStyle = await rootDoc.querySelector(`[${NAI_PILL_STYLE_ATTR}]`);
        if (existingStyle) {
          naiPillStyleNode = existingStyle;
        } else {
          const st = await rootDoc.createElement('style');
          await st.setAttribute(NAI_PILL_STYLE_ATTR, '1');
          await st.setTextContent(
            `/* ${PLUGIN_COMMENT_TAG} | CNUI-NAI-PILL-BEGIN | v${VERSION} */\n` +
            `[${NAI_PILL_ATTR}]{position:fixed;right:14px;bottom:14px;z-index:99990;display:flex;align-items:center;gap:8px;padding:7px 12px;border-radius:999px;background:#1b1f27;color:#f1f4f8;border:1px solid #376dd4;font:600 12px/1.3 system-ui,sans-serif;box-shadow:0 4px 10px rgba(0,0,0,.35)}` +
            `[${NAI_PILL_ATTR}] [x-cnui-nai-abort]{padding:3px 8px;border-radius:999px;border:1px solid #7f3c44;background:#2b1619;color:#ffc4c8;font-size:11px;font-weight:700;cursor:pointer}\n` +
            `/* CNUI-NAI-PILL-END v${VERSION} | ${PLUGIN_COMMENT_TAG} */`
          );
          const head = await rootDoc.querySelector('head') || await rootDoc.querySelector('body');
          if (head) {
            await head.appendChild(st);
            naiPillStyleNode = st;
          }
        }
      }
      if (!naiPillNode) {
        const existing = await rootDoc.querySelector(`[${NAI_PILL_ATTR}]`);
        if (existing) {
          naiPillNode = existing;
        } else {
          const box = await rootDoc.createElement('div');
          await box.setAttribute(NAI_PILL_ATTR, '1');
          const lbl = await rootDoc.createElement('span');
          await lbl.setAttribute('x-cnui-nai-label', '1');
          await box.appendChild(lbl);
          const btn = await rootDoc.createElement('button');
          await btn.setAttribute('x-cnui-nai-abort', '1');
          await btn.setAttribute('type', 'button');
          await btn.setTextContent('중단');
          await btn.addEventListener('click', () => {
            naiAbortRequested = true;
            naiQueue = [];
            naiUnmountProgressPill().catch(() => {});
          });
          await box.appendChild(btn);
          const body = await rootDoc.querySelector('body');
          if (body) {
            await body.appendChild(box);
            naiPillNode = box;
          }
        }
      }
      if (naiPillNode) {
        const lbl = await naiPillNode.querySelector('[x-cnui-nai-label]');
        if (lbl) await lbl.setTextContent(text);
        const btn = await naiPillNode.querySelector('[x-cnui-nai-abort]');
        if (btn) await btn.setStyle('display', showAbort ? 'inline-block' : 'none');
      }
    } catch { /* host sandbox may restrict rootDoc; silently ignore */ }
  }

  async function naiUnmountProgressPill() {
    try {
      if (naiPillNode && typeof naiPillNode.remove === 'function') {
        await naiPillNode.remove();
      }
    } catch { /* ignore */ }
    naiPillNode = null;
  }

  async function naiTriggerChatRefresh() {
    if (typeof invalidateDisplayCache === 'function') invalidateDisplayCache();
    // Best-effort lightweight host refresh without full display reload
    try {
      if (API && typeof API.getRootDocument === 'function') {
        const rootDoc = await API.getRootDocument();
        if (!rootDoc) return;
        const placeholders = await rootDoc.querySelectorAll('[data-cnui-slot]');
        if (Array.isArray(placeholders)) {
          for (const el of placeholders) {
            const sk = await el.getAttribute('data-cnui-slot');
            if (!sk) continue;
            const view = typeof naiLookupSlotView === 'function' ? naiLookupSlotView(sk) : null;
            if (!view || view.status !== 'done' || !view.dataUri) continue;
            const hasImg = await el.querySelector('img');
            if (!hasImg) {
              const img = await rootDoc.createElement('img');
              await img.setAttribute('class', 'cnui-nai-img x-risu-cnui-nai-img');
              await img.setAttribute('src', view.dataUri);
              await img.setAttribute('alt', String(view.meta?.desc || ''));
              await el.setInnerHTML('');
              await el.appendChild(img);
            }
          }
        }
      }
    } catch { /* ignore */ }
  }

  async function naiProcessSingleJob(job) {
    const { slot, promptText, negExtra, charNames, botProfile, seedOverride } = job;
    const naiCfg = config?.nai || {};
    const spec = getNaiModelSpec(naiCfg.model || 'NAID5F');
    const style = naiResolveStyleForSlot(slot.platformId, slot.windowKey);
    const ratioKey = job.ratioKey || slot.defaultRatio || 'mild_wide';
    const [width, height] = resolveNaiDimensions(ratioKey, naiCfg.resolutionTier || 'opus_free');

    const matchedChars = naiMatchBotCharacters(botProfile, `${slot.parsed.desc} ${promptText}`, [
      ...(slot.parsed.characters || []),
      ...(charNames || [])
    ]);

    const charCaptions = [];
    const charNegCaptions = [];
    const references = [];
    for (const ch of matchedChars) {
      if (ch.prompt && ch.prompt.trim()) {
        charCaptions.push({ char_caption: ch.prompt.trim(), centers: [{ x: 0.5, y: 0.5 }] });
        charNegCaptions.push({ char_caption: String(ch.negative || '').trim(), centers: [{ x: 0.5, y: 0.5 }] });
      }
      if (spec.supportsCr && Array.isArray(ch.references)) {
        for (const ref of ch.references) {
          if (!ref || !ref.dataUri) continue;
          const refType = ref.preferSameOutfit && ref.type === 'character' ? 'character&style' : ref.type;
          references.push({
            image: ref.dataUri,
            type: refType || 'character&style',
            strength: ref.strength,
            fidelity: ref.fidelity
          });
        }
      }
    }

    const finalPrompt = naiCombinePrompt(style.positive, promptText || slot.parsed.desc);
    const finalNegative = naiBuildFinalNegative(style.negative, negExtra);
    const p = { ...(style.params || {}), ...(naiCfg.params || {}) };

    naiSetSlotRuntimeState(slot.slotKey, { status: 'generating', error: '' });

    const res = await naiGenerateImage({
      modelKey: spec.key,
      prompt: finalPrompt,
      negative: finalNegative,
      width,
      height,
      steps: p.steps ?? 24,
      scale: p.cfgScale ?? 4.0,
      cfgRescale: p.cfgRescale ?? 0.5,
      sampler: p.sampler || 'k_euler_ancestral',
      scheduler: p.scheduler || 'karras',
      varPlus: p.varPlus !== false,
      seed: seedOverride,
      charCaptions,
      charNegCaptions,
      references,
      storageFormat: naiCfg.storageFormat || 'webp',
      webpQuality: naiCfg.webpQuality ?? 0.88
    });

    await naiSaveGeneratedImage({
      slotKey: slot.slotKey,
      modelKey: res.modelKey,
      styleId: style.id,
      styleName: style.name,
      prompt: finalPrompt,
      negative: finalNegative,
      width: res.width,
      height: res.height,
      seed: res.seed,
      format: res.format,
      mime: res.mime,
      byteLength: res.byteLength,
      platform: slot.platformId,
      desc: slot.parsed.desc,
      ratioKey,
      characters: matchedChars.map((c) => c.name)
    }, res.bytes, res.dataUri);

    if (naiCfg.maxLogCount > 0 && typeof naiPruneVault === 'function') {
      naiPruneVault(naiCfg.maxLogCount).catch(() => {});
    }
    await naiTriggerChatRefresh();
  }

  async function naiRunQueueLoop() {
    if (naiQueueRunning) return;
    naiQueueRunning = true;
    naiAbortRequested = false;
    try {
      while (naiQueue.length > 0 && !naiAbortRequested && !naiUnloaded) {
        const job = naiQueue.shift();
        if (!job) continue;
        const idx = naiQueueCompleted + 1;
        await naiUpdateProgressPill(`🎨 삽화 생성 중 (${idx}/${Math.max(idx, naiQueueTotal)}) · ${job.slot.platformId}`, true);
        try {
          await naiProcessSingleJob(job);
        } catch (err) {
          console.warn('[CNUI NAI] Generation failed for slot', job.slot.slotKey, err);
          naiSetSlotRuntimeState(job.slot.slotKey, {
            status: 'error',
            error: String(err?.message || err).slice(0, 140)
          });
          await naiTriggerChatRefresh();
        }
        naiQueueCompleted += 1;
      }
    } finally {
      naiQueueRunning = false;
      naiQueueTotal = 0;
      naiQueueCompleted = 0;
      await naiUnmountProgressPill();
    }
  }

  function naiEnqueueJobs(jobs) {
    if (!Array.isArray(jobs) || !jobs.length) return;
    for (const j of jobs) {
      naiSetSlotRuntimeState(j.slot.slotKey, { status: 'queued', error: '' });
      naiQueue.push(j);
      naiQueueTotal += 1;
    }
    naiRunQueueLoop().catch(() => {});
  }

  async function naiReadCurrentBotProfileOnce() {
    try {
      const ch = typeof API.getCharacter === 'function' ? await API.getCharacter() : null;
      if (!ch) return { botId: '', botProfile: null, recentMessages: [] };
      const botId = typeof botIdentity === 'function' ? botIdentity(ch) : String(ch.chaId || ch.id || ch.name || '');
      const botProfile = (config?.nai?.botProfiles && config.nai.botProfiles[botId]) || null;
      const activeChat = Array.isArray(ch.chats) ? ch.chats[ch.chatPage] : null;
      const msgs = Array.isArray(activeChat?.message) ? activeChat.message.slice(-4) : [];
      return { botId, botProfile, recentMessages: msgs };
    } catch {
      return { botId: '', botProfile: null, recentMessages: [] };
    }
  }

  async function naiOrchestrateTurn(responseText) {
    if (!cnuiNaiRuntimeEnabled() || naiUnloaded) return;
    const naiCfg = config.nai;
    const mode = naiCfg.promptMode || 'aux_convert';
    const maxPerTurn = Number.isFinite(Number(naiCfg.maxPerTurn)) ? Number(naiCfg.maxPerTurn) : 4;

    const { botProfile, recentMessages } = await naiReadCurrentBotProfileOnce();
    const botChars = Array.isArray(botProfile?.characters) ? botProfile.characters : [];
    const auxOpts = {
      providerId: naiCfg.auxProvider || 'host',
      model: naiCfg.auxModel || '',
      endpoint: naiCfg.auxEndpoint || '',
      location: naiCfg.auxLocation || 'us-central1',
      project: naiCfg.auxProject || ''
    };

    if (mode === 'aux_auto') {
      const cap = maxPerTurn > 0 ? Math.min(6, maxPerTurn) : 4;
      await naiUpdateProgressPill('🎨 보조 AI가 삽화 장면을 분석 중...', true);
      try {
        const msgs = naiBuildAuxAutoPrompt({ responseText, recentMessages, botCharacters: botChars, maxSlots: cap });
        const raw = await naiCallAuxLlm(msgs, auxOpts);
        const items = naiParseLlmJsonArray(raw).slice(0, cap);
        const jobs = items.map((item, idx) => {
          const desc = String(item?.targetHint || item?.prompt || '').trim();
          const slotKey = cnuiIllustSlotKey('general', desc, idx);
          const slot = {
            slotKey,
            platformId: 'general',
            windowKey: `general:${idx}`,
            rawTag: `[🖼삽화: ${desc}]`,
            parsed: { kind: '삽화', desc, ratioOverride: item?.ratioHint || null, characters: item?.characters || [], directPrompt: '' },
            defaultRatio: item?.ratioHint || 'mild_wide',
            ordinal: idx
          };
          naiKnownSlots.set(slotKey, slot);
          return {
            slot,
            promptText: String(item?.prompt || desc),
            negExtra: String(item?.negative || ''),
            charNames: Array.isArray(item?.characters) ? item.characters : [],
            ratioKey: item?.ratioHint || slot.defaultRatio,
            botProfile
          };
        });
        if (jobs.length) naiEnqueueJobs(jobs);
        else await naiUnmountProgressPill();
      } catch (err) {
        console.warn('[CNUI NAI] aux_auto failed', err);
        await naiUnmountProgressPill();
      }
      return;
    }

    const allSlots = naiScanResponseSlots(responseText);
    if (!allSlots.length) return;

    // Filter out already generated slots
    const pendingSlots = allSlots.filter((s) => {
      const view = naiLookupSlotView(s.slotKey);
      return !(view && (view.status === 'done' || view.status === 'stored' || view.status === 'generating' || view.status === 'queued'));
    });
    if (!pendingSlots.length) return;

    const toRun = maxPerTurn > 0 ? pendingSlots.slice(0, maxPerTurn) : pendingSlots;
    const skipped = maxPerTurn > 0 ? pendingSlots.slice(maxPerTurn) : [];
    for (const sk of skipped) {
      naiSetSlotRuntimeState(sk.slotKey, { status: 'skipped_limit', error: '' });
    }

    if (mode === 'main_direct') {
      const jobs = toRun.map((slot) => ({
        slot,
        promptText: slot.parsed.directPrompt || slot.parsed.desc,
        negExtra: '',
        charNames: slot.parsed.characters || [],
        ratioKey: slot.defaultRatio,
        botProfile
      }));
      naiEnqueueJobs(jobs);
      return;
    }

    // Default: aux_convert (1 batched aux LLM call)
    await naiUpdateProgressPill(`🎨 보조 AI 프롬프트 변환 중 (${toRun.length}장)...`, true);
    let convertedMap = new Map();
    try {
      const msgs = naiBuildAuxConvertPrompt({
        slots: toRun.map((s) => ({ slotKey: s.slotKey, platform: s.platformId, caption: s.parsed.desc })),
        recentMessages,
        botCharacters: botChars
      });
      const raw = await naiCallAuxLlm(msgs, auxOpts);
      const arr = naiParseLlmJsonArray(raw);
      for (let i = 0; i < arr.length; i++) {
        const it = arr[i];
        if (!it || typeof it !== 'object') continue;
        const k = it.slotKey || toRun[i]?.slotKey;
        if (k) convertedMap.set(k, it);
      }
    } catch (err) {
      console.warn('[CNUI NAI] aux_convert failed, falling back to raw caption', err);
    }

    const jobs = toRun.map((slot) => {
      const conv = convertedMap.get(slot.slotKey) || {};
      return {
        slot,
        promptText: String(conv.prompt || slot.parsed.directPrompt || slot.parsed.desc),
        negExtra: String(conv.negative || ''),
        charNames: Array.isArray(conv.characters) ? conv.characters : (slot.parsed.characters || []),
        ratioKey: slot.parsed.ratioOverride || conv.ratioHint || slot.defaultRatio,
        botProfile
      };
    });
    naiEnqueueJobs(jobs);
  }

  async function naiFlushPendingOutput() {
    naiSettleTimer = null;
    if (naiUnloaded || !cnuiNaiRuntimeEnabled()) return;
    if (naiPipelineInflight) {
      if (naiPendingRetries < 15) {
        naiPendingRetries += 1;
        naiSettleTimer = setTimeout(() => { naiFlushPendingOutput().catch(() => {}); }, 700);
      }
      return;
    }
    try {
      if (typeof API.isDoingChat === 'function' && (await API.isDoingChat()) && naiPendingRetries < 15) {
        naiPendingRetries += 1;
        naiSettleTimer = setTimeout(() => { naiFlushPendingOutput().catch(() => {}); }, 900);
        return;
      }
      const candidate = String(naiPendingOutputText || '');
      if (!candidate.trim()) return;
      const narrative = naiStripThinkingBlocks(candidate);
      if ((naiHasUnclosedThinkingBlock(candidate) || !narrative) && naiPendingRetries < 15) {
        naiPendingRetries += 1;
        naiLastObservedText = candidate;
        naiSettleTimer = setTimeout(() => { naiFlushPendingOutput().catch(() => {}); }, 1000);
        return;
      }
      if (candidate !== naiLastObservedText && naiPendingRetries < 4) {
        naiLastObservedText = candidate;
        naiPendingRetries += 1;
        naiSettleTimer = setTimeout(() => { naiFlushPendingOutput().catch(() => {}); }, 750);
        return;
      }
      const sig = `${narrative.length}:${cnuiIllustHash(narrative.slice(-300))}`;
      if (sig === naiLastSettledSig) {
        naiPendingRetries = 0;
        return;
      }
      naiPipelineInflight = true;
      naiPendingRetries = 0;
      naiLastObservedText = candidate;
      try {
        await naiOrchestrateTurn(narrative);
        naiLastSettledSig = sig;
      } finally {
        naiPipelineInflight = false;
      }
    } catch (err) {
      console.warn('[CNUI NAI] Output settle failed', err);
    }
  }

  // Output script handler: ZERO IPC when NAI is disabled or no active key!
  function naiOutputHandler(content) {
    if (naiUnloaded || !cnuiNaiRuntimeEnabled()) return content;
    if (typeof content !== 'string' || !content.trim()) return content;
    if (config.nai.promptMode !== 'aux_auto' && !content.includes('🖼')) return content;
    naiPendingOutputText = content;
    if (naiSettleTimer) {
      clearTimeout(naiSettleTimer);
      naiSettleTimer = null;
    }
    naiPendingRetries = 0;
    naiSettleTimer = setTimeout(() => { naiFlushPendingOutput().catch(() => {}); }, NAI_SETTLE_MS);
    return content;
  }

  async function naiRegenerateSlot(slotKey, { platformId = 'general', ratioKey = '' } = {}) {
    if (!cnuiNaiRuntimeEnabled()) return false;
    let slot = naiKnownSlots.get(slotKey) || null;
    let savedPrompt = '';
    const logs = typeof naiListLogs === 'function' ? naiListLogs() : [];
    const logHit = logs.find((l) => l && l.slotKey === slotKey);
    if (!slot && logHit) {
      slot = {
        slotKey,
        platformId: logHit.platform || platformId || 'general',
        windowKey: `${logHit.platform || platformId || 'general'}:0`,
        rawTag: `[🖼삽화: ${logHit.desc || logHit.prompt || ''}]`,
        parsed: { kind: '삽화', desc: logHit.desc || logHit.prompt || '', ratioOverride: ratioKey || logHit.ratioKey || null, characters: logHit.characters || [], directPrompt: logHit.prompt || '' },
        defaultRatio: ratioKey || logHit.ratioKey || naiDefaultRatioForPlatform(logHit.platform || platformId || 'general', '삽화'),
        ordinal: 0
      };
      savedPrompt = logHit.prompt || '';
    }
    if (!slot) return false;
    const { botProfile } = await naiReadCurrentBotProfileOnce();
    naiEnqueueJobs([{
      slot,
      promptText: savedPrompt || slot.parsed.directPrompt || slot.parsed.desc,
      negExtra: '',
      charNames: slot.parsed.characters || [],
      ratioKey: ratioKey || slot.defaultRatio,
      botProfile
    }]);
    return true;
  }

  async function naiRegenerateLogById(logId) {
    if (!cnuiNaiRuntimeEnabled()) return false;
    const logs = typeof naiListLogs === 'function' ? naiListLogs() : [];
    const log = logs.find((l) => l && l.id === logId);
    if (!log) return false;
    return naiRegenerateSlot(log.slotKey, { platformId: log.platform || 'general', ratioKey: log.ratioKey || '' });
  }

  async function naiInitChatDelegation() {
    if (naiDelegationCleanup || !API || typeof API.getRootDocument !== 'function') return;
    try {
      const rootDoc = await API.getRootDocument();
      if (!rootDoc) return;
      const chatRoot = await rootDoc.querySelector('.risu-chat') || await rootDoc.querySelector('body');
      if (!chatRoot || typeof chatRoot.addEventListener !== 'function') return;
      const onClick = async (ev) => {
        try {
          if (!cnuiNaiRuntimeEnabled()) return;
          const target = ev?.target;
          if (!target || typeof target.closest !== 'function') return;
          const actEl = await target.closest('[data-cnui-img-action]');
          if (!actEl) return;
          const action = await actEl.getAttribute('data-cnui-img-action');
          const slotKey = await actEl.getAttribute('data-cnui-slot');
          if (!slotKey || (action !== 'gen' && action !== 'regen')) return;
          const holder = await target.closest('[data-cnui-platform]');
          const pid = holder ? (await holder.getAttribute('data-cnui-platform')) : 'general';
          const ratio = holder ? (await holder.getAttribute('data-cnui-ratio')) : '';
          await naiRegenerateSlot(slotKey, { platformId: pid || 'general', ratioKey: ratio || '' });
        } catch { /* ignore */ }
      };
      await chatRoot.addEventListener('click', onClick);
      naiDelegationCleanup = async () => {
        try {
          if (typeof chatRoot.removeEventListener === 'function') {
            await chatRoot.removeEventListener('click', onClick);
          }
        } catch { /* ignore */ }
      };
    } catch { /* ignore */ }
  }

  function naiCleanupPipeline() {
    naiUnloaded = true;
    naiAbortRequested = true;
    naiQueue = [];
    if (naiSettleTimer) {
      clearTimeout(naiSettleTimer);
      naiSettleTimer = null;
    }
    naiUnmountProgressPill().catch(() => {});
    if (naiDelegationCleanup) {
      const fn = naiDelegationCleanup;
      naiDelegationCleanup = null;
      fn().catch(() => {});
    }
  }
