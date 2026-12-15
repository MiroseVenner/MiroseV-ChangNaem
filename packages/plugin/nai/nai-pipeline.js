  // Phase 6 (v0.7.0): NovelAI Sequential Illustration Pipeline, Style Cascade, Bot Profile Binding, Floating Progress Pill & Chat Delegation.
  const NAI_SETTLE_MS = 1200;
  const NAI_PILL_ATTR = 'x-cnui-nai-pill';
  const NAI_PILL_STYLE_ATTR = 'x-cnui-nai-pill-style';
  const NAI_LEGACY_TAG_HINT_RE = /[\[［]\s*(?:장면|사진|이미지|짤방|방송화면|화면|영상|배경|포스터|썸네일|앨범)(?=\s*[|｜:：])/i;
  const NAI_RATIO_CSS_MAP = Object.freeze({
    square: '1/1',
    tall: '9/16',
    portrait: '2/3',
    mild_wide: '3/2',
    wide: '16/9'
  });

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
  let naiPillFlashTimer = null;
  let naiPaintDebounceTimer = null;
  let naiRefreshInflight = false;
  let naiRefreshQueued = false;
  const naiPendingPaintKeys = new Set();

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
    if (!raw) return [];
    const includeLegacy = typeof cnuiNaiShouldUpgradeLegacy === 'function' && cnuiNaiShouldUpgradeLegacy();
    if (!raw.includes('🖼') && !(includeLegacy && NAI_LEGACY_TAG_HINT_RE.test(raw))) return [];
    const tags = typeof extractCnuiIllustTags === 'function'
      ? extractCnuiIllustTags(raw, { includeLegacy })
      : [];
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
    const seenKeys = new Set();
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
      const legacyKey = typeof cnuiLegacyIllustSlotKey === 'function'
        ? cnuiLegacyIllustSlotKey(platformId, tag.desc, ord)
        : '';
      const defaultRatio = tag.ratioOverride || naiDefaultRatioForPlatform(platformId, tag.kind);
      const slot = {
        slotKey,
        legacyKey,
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
      naiKnownSlots.set(slotKey, slot);
      if (!seenKeys.has(slotKey)) {
        seenKeys.add(slotKey);
        slots.push(slot);
      }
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

  const NAI_WINDOW_CLOSE_RE = /^\s*[\[［]\s*\/\s*(?:게시글|글|포스트|창|방송|채팅|스레드|기사|문서)[^\]］]*[\]］]/i;
  const NAI_ANON_OR_SELFIE_RE = /ㅇㅇ\s*(?:\([^)]*\))?|익명|글쓴이|작성자|유동|고닉|셀카|거울\s*샷|거울샷|전신\s*샷|전신샷|selfie|mirror\s*selfie|인증샷|착샷|오늘\s*코디|내\s*(?:사진|얼굴|방|몸|코디|옷)/i;

  function naiSplitTagSegments(str) {
    const s = String(str || '').trim();
    if (!s) return [];
    const out = [];
    let buf = '';
    let inWeight = false;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === ':' && s[i + 1] === ':') {
        inWeight = !inWeight;
        buf += '::';
        i += 1;
        continue;
      }
      if (ch === ',' && !inWeight) {
        const seg = buf.trim();
        if (seg) out.push(seg);
        buf = '';
      } else {
        buf += ch;
      }
    }
    const tail = buf.trim();
    if (tail) out.push(tail);
    return out;
  }

  function naiDedupeTagParts(parts) {
    const seen = new Set();
    const out = [];
    for (const part of parts) {
      if (!part) continue;
      const items = Array.isArray(part) ? part : [part];
      for (const item of items) {
        for (const seg of naiSplitTagSegments(item)) {
          const norm = seg.toLowerCase().replace(/\s+/g, ' ').trim();
          if (!norm || seen.has(norm)) continue;
          seen.add(norm);
          out.push(seg);
        }
      }
    }
    return out.join(', ');
  }

  function naiExtractWindowContext(responseText, slot) {
    const raw = String(responseText || '');
    if (!raw.trim()) return '';
    const rawTag = typeof slot === 'string' ? slot : String(slot?.rawTag || '').trim();
    const desc = typeof slot === 'string' ? slot : String(slot?.parsed?.desc || '').trim();

    let pos = -1;
    if (rawTag) pos = raw.indexOf(rawTag);
    if (pos === -1 && desc) pos = raw.indexOf(desc);
    if (pos === -1 && desc && desc.length > 16) pos = raw.indexOf(desc.slice(0, 16));
    if (pos === -1) return raw.trim().slice(0, 2200);

    const lines = raw.split(/\r?\n/);
    let offset = 0;
    let slotLine = 0;
    for (let i = 0; i < lines.length; i++) {
      const nextOffset = offset + lines[i].length + 1;
      if (pos >= offset && pos < nextOffset) {
        slotLine = i;
        break;
      }
      offset = nextOffset;
    }

    let startLine = Math.max(0, slotLine - 25);
    for (let i = slotLine; i >= 0; i--) {
      if (naiDetectHeaderPlatform(lines[i]) !== null) {
        startLine = i;
        break;
      }
      if (i < slotLine && NAI_WINDOW_CLOSE_RE.test(lines[i])) {
        startLine = Math.min(slotLine, i + 1);
        break;
      }
    }

    let endLine = Math.min(lines.length - 1, slotLine + 60);
    for (let i = slotLine + 1; i < lines.length; i++) {
      if (NAI_WINDOW_CLOSE_RE.test(lines[i])) {
        endLine = i;
        break;
      }
      if (naiDetectHeaderPlatform(lines[i]) !== null) {
        endLine = i - 1;
        break;
      }
    }

    return lines.slice(startLine, endLine + 1).join('\n').trim().slice(0, 2200);
  }

  function naiComposeStructuredPrompt(conv) {
    if (!conv || typeof conv !== 'object') return '';
    return naiDedupeTagParts([
      conv.subjectCount,
      conv.framing,
      conv.setting,
      conv.sceneTags,
      conv.prompt
    ]);
  }

  function naiNormalizeConvCharacters(rawChars) {
    if (!Array.isArray(rawChars)) return [];
    const out = [];
    for (const item of rawChars) {
      if (typeof item === 'string') {
        const name = item.trim();
        if (name) {
          out.push({ name, outfitSlot: null, outfitOverride: false, tags: '', x: 0.5, y: 0.5 });
        }
      } else if (item && typeof item === 'object') {
        const name = String(item.name || '').trim();
        const tags = String(item.tags || item.char_caption || item.caption || '').trim();
        if (!name && !tags) continue;
        const rawX = Number(item.x);
        const rawY = Number(item.y);
        out.push({
          name,
          outfitSlot: typeof item.outfitSlot === 'string' && item.outfitSlot.trim() ? item.outfitSlot.trim() : null,
          outfitOverride: Boolean(item.outfitOverride),
          tags,
          x: Number.isFinite(rawX) ? Math.min(0.95, Math.max(0.05, rawX)) : 0.5,
          y: Number.isFinite(rawY) ? Math.min(0.95, Math.max(0.05, rawY)) : 0.5
        });
      }
    }
    return out;
  }

  function naiResolveCharacterCaption(ch, { outfitSlot = null, outfitOverride = false, dynamicTags = '' } = {}) {
    if (!ch || typeof ch !== 'object') return String(dynamicTags || '').trim();
    const bodyTags = String(ch.bodyTags || '').trim();
    const appearanceTags = String(ch.appearanceTags || ch.prompt || '').trim();
    const accessoryTags = String(ch.accessoryTags || '').trim();

    let outfitTags = '';
    if (!outfitOverride && ch.outfits && typeof ch.outfits === 'object') {
      const readSlot = (sid) => {
        if (!sid) return '';
        const entry = ch.outfits[sid];
        return typeof entry === 'string' ? entry.trim() : String(entry?.tags || '').trim();
      };
      outfitTags = readSlot(outfitSlot)
        || readSlot(ch.activeOutfitSlot)
        || readSlot('everyday');
    }

    const dyn = String(dynamicTags || '').trim();
    return naiDedupeTagParts([bodyTags, appearanceTags, accessoryTags, outfitTags, dyn]);
  }

  function naiMatchBotCharacters(botProfile, descText, extraNames, windowContext = '') {
    const chars = Array.isArray(botProfile?.characters) ? botProfile.characters : [];
    if (!chars.length) return [];
    const hay = String(descText || '').toLowerCase();
    const hintSet = new Set(
      (Array.isArray(extraNames) ? extraNames : [])
        .map((n) => String(typeof n === 'object' && n ? (n.name || '') : (n || '')).trim().toLowerCase())
        .filter(Boolean)
    );
    const matched = [];
    const matchedIds = new Set();
    const pushUnique = (ch) => {
      const key = ch.id || ch.name;
      if (matchedIds.has(key)) return;
      matchedIds.add(key);
      matched.push(ch);
    };

    for (const ch of chars) {
      if (!ch || !ch.name) continue;
      if (ch.mode === 'always') {
        pushUnique(ch);
        continue;
      }
      const names = [ch.name, ...(Array.isArray(ch.aliases) ? ch.aliases : [])]
        .map((n) => String(n || '').trim().toLowerCase())
        .filter((n) => n.length >= 1);
      const hit = names.some((n) => hintSet.has(n) || hay.includes(n));
      if (hit) pushUnique(ch);
    }

    const hasNamedMatch = matched.some((c) => c.mode !== 'always');
    if (!hasNamedMatch && !/\bno\s+humans\b/i.test(hay)) {
      const ctxHay = `${String(windowContext || '')}\n${String(descText || '')}`;
      if (NAI_ANON_OR_SELFIE_RE.test(ctxHay)) {
        const selfieChar =
          chars.find((c) => c && c.name && c.mode === 'default_selfie')
          || chars.find((c) => c && c.name && c.role === 'main');
        if (selfieChar) pushUnique(selfieChar);
      }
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
    if (naiPillFlashTimer) {
      clearTimeout(naiPillFlashTimer);
      naiPillFlashTimer = null;
    }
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
    } catch (err) {
      console.warn('[CNUI NAI] Progress pill update failed', err);
    }
  }

  function naiFlashProgressPill(text, ms = 3500) {
    if (naiUnloaded || !text) return;
    naiUpdateProgressPill(text, false).then(() => {
      if (naiPillFlashTimer) clearTimeout(naiPillFlashTimer);
      naiPillFlashTimer = setTimeout(() => {
        naiPillFlashTimer = null;
        if (!naiQueueRunning) naiUnmountProgressPill().catch(() => {});
      }, ms);
    }).catch(() => {});
  }

  async function naiUnmountProgressPill() {
    if (naiPillFlashTimer) {
      clearTimeout(naiPillFlashTimer);
      naiPillFlashTimer = null;
    }
    try {
      if (naiPillNode && typeof naiPillNode.remove === 'function') {
        await naiPillNode.remove();
      }
    } catch { /* ignore */ }
    naiPillNode = null;
  }

  // Real-time DOM feedback for queued / generating / error slot states (1-slot targeted update)
  async function naiUpdateSlotDomState(slotKey, status, detail = '') {
    if (!slotKey || naiUnloaded || !API || typeof API.getRootDocument !== 'function') return;
    try {
      const rootDoc = await API.getRootDocument();
      if (!rootDoc) return;
      const nodes = await naiUnwrapSafeNodes(
        await rootDoc.querySelectorAll(`.cnui-slot-${slotKey}, .x-risu-cnui-slot-${slotKey}, [data-cnui-slot="${slotKey}"]`)
      );
      if (!nodes.length) return;
      const statusText = status === 'generating'
        ? '삽화 생성 중...'
        : status === 'queued'
          ? '삽화 생성 대기 중...'
          : status === 'error'
            ? (detail ? `생성 실패: ${String(detail).slice(0, 120)}` : '삽화 생성 실패')
            : '';
      if (!statusText) return;
      const isLoading = status === 'generating' || status === 'queued';
      const isError = status === 'error';
      for (const el of nodes) {
        try {
          if (typeof el.addClass === 'function' && typeof el.removeClass === 'function') {
            if (isLoading) {
              await el.addClass('x-risu-is-loading');
              await el.addClass('is-loading');
              await el.removeClass('x-risu-is-error');
              await el.removeClass('is-error');
            } else if (isError) {
              await el.removeClass('x-risu-is-loading');
              await el.removeClass('is-loading');
              await el.addClass('x-risu-is-error');
              await el.addClass('is-error');
            }
          }
          const stEl = await el.querySelector('.cnui-nai-status, .x-risu-cnui-nai-status, .cnui-nai-bg-status span, .x-risu-cnui-nai-bg-status span');
          if (stEl && typeof stEl.setTextContent === 'function') {
            await stEl.setTextContent(statusText);
          }
        } catch { /* ignore */ }
      }
    } catch { /* ignore */ }
  }

  async function naiUnwrapSafeNodes(rawList) {
    if (!rawList) return [];
    if (Array.isArray(rawList)) return rawList;
    if (typeof cnuiFastUnwrapSafeArray === 'function') {
      return cnuiFastUnwrapSafeArray(rawList);
    }
    if (typeof cnuiUnwrapSafeArray === 'function') {
      return cnuiUnwrapSafeArray(rawList);
    }
    if (API && typeof API.unwarpSafeArray === 'function') {
      try {
        const arr = await API.unwarpSafeArray(rawList);
        if (Array.isArray(arr)) return arr;
      } catch { /* ignore */ }
    }
    try {
      if (typeof rawList[Symbol.iterator] === 'function') return Array.from(rawList);
    } catch { /* ignore */ }
    return [];
  }

  async function naiReadSafeClass(el) {
    if (!el) return '';
    try {
      if (typeof el.getClassName === 'function') {
        const c = await el.getClassName();
        if (typeof c === 'string') return c;
      }
    } catch { /* ignore */ }
    try {
      if (typeof el.getAttribute === 'function') {
        const c = await el.getAttribute('class');
        if (typeof c === 'string') return c;
      }
    } catch { /* ignore */ }
    if (typeof el.className === 'string') return el.className;
    return '';
  }

  async function naiReadSafeAttr(el, name) {
    if (!el || typeof el.getAttribute !== 'function') return '';
    try {
      const v = await el.getAttribute(name);
      return typeof v === 'string' ? v : '';
    } catch {
      return '';
    }
  }

  async function naiApplySafeStyleAttr(el, cssText) {
    if (!el) return;
    if (typeof el.setStyleAttribute === 'function') {
      await el.setStyleAttribute(cssText);
    } else if (typeof cnuiSetSafeStyle === 'function') {
      await cnuiSetSafeStyle(el, cssText);
    } else if (typeof el.setAttribute === 'function') {
      await el.setAttribute('style', cssText);
    }
  }

  function naiRatioCssFromKeyOrClass(ratioKey, cls) {
    if (ratioKey && NAI_RATIO_CSS_MAP[ratioKey]) return NAI_RATIO_CSS_MAP[ratioKey];
    const mRk = /(?:^|\s)(?:x-risu-)?cnui-rk-(square|tall|portrait|mild_wide|wide)(?=\s|$)/.exec(cls || '');
    if (mRk && NAI_RATIO_CSS_MAP[mRk[1]]) return NAI_RATIO_CSS_MAP[mRk[1]];
    const mRatio = /(?:^|\s)(?:x-risu-)?cnui-nai-ratio-(square|tall|portrait|mild-wide|wide)(?=\s|$)/.exec(cls || '');
    if (mRatio) {
      const norm = mRatio[1] === 'mild-wide' ? 'mild_wide' : mRatio[1];
      if (NAI_RATIO_CSS_MAP[norm]) return NAI_RATIO_CSS_MAP[norm];
    }
    return '3/2';
  }

  // Display-side paint request: only the slot keys actually present in freshly rendered HTML
  // are painted (O(visible slots) IPC, 0 IPC when none of them has a ready image).
  function naiScheduleChatPaint(keys = null, delayMs = 260) {
    if (naiUnloaded || !cnuiNaiRuntimeEnabled()) return;
    let added = 0;
    if (keys && typeof keys[Symbol.iterator] === 'function') {
      for (const k of keys) {
        if (!k || naiPendingPaintKeys.has(k)) continue;
        const slotInfo = naiKnownSlots.get(k);
        const view = typeof naiLookupSlotView === 'function' ? naiLookupSlotView(k, slotInfo?.legacyKey || '') : null;
        if (!view || view.status !== 'done' || !view.dataUri) continue;
        naiPendingPaintKeys.add(k);
        added += 1;
      }
    }
    if (!added && !naiPendingPaintKeys.size) return;
    if (naiPaintDebounceTimer) clearTimeout(naiPaintDebounceTimer);
    naiPaintDebounceTimer = setTimeout(() => {
      naiPaintDebounceTimer = null;
      const onlyKeys = Array.from(naiPendingPaintKeys);
      naiPendingPaintKeys.clear();
      if (!onlyKeys.length) return;
      naiTriggerChatRefresh({ invalidateCache: false, onlyKeys }).catch(() => {});
    }, delayMs);
  }

  async function naiResetPaintedSlotDom(slotKey) {
    if (!slotKey || !API || typeof API.getRootDocument !== 'function') return;
    try {
      const rootDoc = await API.getRootDocument();
      if (!rootDoc) return;
      const nodes = await naiUnwrapSafeNodes(
        await rootDoc.querySelectorAll(`.cnui-slot-${slotKey}, .x-risu-cnui-slot-${slotKey}, [data-cnui-slot="${slotKey}"]`)
      );
      for (const el of nodes) {
        try { await el.setAttribute('x-cnui-painted', '0'); } catch { /* ignore */ }
        try {
          const liveChild = await el.querySelector('[x-cnui-nai-live="1"]');
          if (liveChild && typeof liveChild.remove === 'function') await liveChild.remove();
        } catch { /* ignore */ }
      }
      if (slotKey.startsWith('cnimg_auto_')) {
        const autoPainted = await naiUnwrapSafeNodes(
          await rootDoc.querySelectorAll(`[x-cnui-auto-painted="${slotKey}"]`)
        );
        for (const p of autoPainted) {
          try { if (typeof p.remove === 'function') await p.remove(); } catch { /* ignore */ }
        }
      }
    } catch { /* ignore */ }
  }

  async function naiTriggerChatRefresh({ invalidateCache = true, onlyKeys = null } = {}) {
    if (invalidateCache && typeof invalidateDisplayCache === 'function') invalidateDisplayCache();
    if (naiUnloaded || !API || typeof API.getRootDocument !== 'function') return;
    if (naiRefreshInflight) {
      // Do not drop a refresh requested mid-pass (e.g. a job finished): rerun once afterwards.
      if (Array.isArray(onlyKeys)) {
        for (const k of onlyKeys) if (k) naiPendingPaintKeys.add(k);
      } else {
        naiRefreshQueued = true;
      }
      return;
    }

    // Collect active/recent slotKeys with done dataUri in memory (0 IPC when none are ready)
    const candidateKeys = [];
    const seen = new Set();
    if (Array.isArray(onlyKeys)) {
      for (const sk of onlyKeys) {
        if (sk && !seen.has(sk)) {
          seen.add(sk);
          candidateKeys.push(sk);
        }
      }
    } else {
      for (const sk of naiKnownSlots.keys()) {
        if (sk && !seen.has(sk)) {
          seen.add(sk);
          candidateKeys.push(sk);
        }
      }
      const recentLogs = typeof naiListLogs === 'function' ? naiListLogs({ limit: 36 }) : [];
      for (const l of recentLogs) {
        const sk = l && l.slotKey ? String(l.slotKey) : '';
        if (sk && !seen.has(sk)) {
          seen.add(sk);
          candidateKeys.push(sk);
        }
      }
    }
    const readyEntries = [];
    for (const sk of candidateKeys) {
      const slotInfo = naiKnownSlots.get(sk);
      const view = typeof naiLookupSlotView === 'function'
        ? naiLookupSlotView(sk, slotInfo?.legacyKey || '')
        : null;
      if (view && view.status === 'done' && view.dataUri && /^data:image\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=\s]+$/i.test(view.dataUri)) {
        readyEntries.push({ sk, view });
      }
    }
    if (!readyEntries.length) return;

    naiRefreshInflight = true;
    try {
      const rootDoc = await API.getRootDocument();
      if (!rootDoc) return;

      // 1-IPC early exit when no ChangNaem NAI slot/window exists in current chat DOM
      const anySlot = await rootDoc.querySelector('[class*="cnui-slot-"], [class*="cnui-autoslot-"], [data-cnui-slot]');
      if (!anySlot) return;

      for (const { sk, view } of readyEntries) {
        const safeUri = String(view.dataUri).replace(/[\r\n"()\\]/g, '');
        const metaRatio = view.meta?.ratioKey || naiKnownSlots.get(sk)?.defaultRatio || '';
        const exactDimRatio = (Number(view.meta?.width) > 0 && Number(view.meta?.height) > 0)
          ? `${Math.round(Number(view.meta.width))}/${Math.round(Number(view.meta.height))}`
          : '';

        // 1) Normal & hydrated slots (.cnui-slot-sk / .x-risu-cnui-slot-sk / [data-cnui-slot="sk"])
        const slotEls = await naiUnwrapSafeNodes(
          await rootDoc.querySelectorAll(`.cnui-slot-${sk}, .x-risu-cnui-slot-${sk}, [data-cnui-slot="${sk}"]`)
        );
        for (const el of slotEls) {
          if ((await naiReadSafeAttr(el, 'x-cnui-painted')) === '1') continue;
          const cls = await naiReadSafeClass(el);

          // If this is outer <figure class="cnui-nai-box"> containing an inner .cnui-nai-frame, let the inner frame paint so <details class="cnui-nai-meta"> stays intact
          if (/(?:^|\s)(?:x-risu-)?cnui-nai-box(?=\s|$)/.test(cls)) {
            const innerFrame = await el.querySelector('.cnui-nai-frame, .x-risu-cnui-nai-frame');
            if (innerFrame) {
              await el.setAttribute('x-cnui-painted', '1');
              continue;
            }
          }

          // Already rendered natively via {{inlay::id}} — never overwrite or delete!
          if (/(?:^|\s)(?:x-risu-)?cnui-has-inlay(?=\s|$)/.test(cls)) {
            await el.setAttribute('x-cnui-painted', '1');
            continue;
          }

          // Background layer (.cnui-nai-bg-layer for lockscreen / shortform)
          if (/(?:^|\s)(?:x-risu-)?cnui-nai-bg-layer(?=\s|$)/.test(cls)) {
            const imgChild = await el.querySelector('img');
            if (imgChild) {
              await el.setAttribute('x-cnui-painted', '1');
              continue;
            }
            const bgStatus = await el.querySelector('.cnui-nai-bg-status, .x-risu-cnui-nai-bg-status');
            if (bgStatus && typeof bgStatus.remove === 'function') {
              try { await bgStatus.remove(); } catch { /* ignore */ }
            }
            await naiApplySafeStyleAttr(
              el,
              `position:absolute;inset:0;z-index:0;padding:0;background-image:url("${safeUri}");background-size:cover;background-position:center;background-repeat:no-repeat;`
            );
            await el.setAttribute('x-cnui-painted', '1');
            continue;
          }

          // Standard inline / frame / placeholder slot — never call getAttribute('src') (RisuAI x- only)
          const existingImg = await el.querySelector('img');
          if (existingImg) {
            await el.setAttribute('x-cnui-painted', '1');
            continue;
          }

          const existingLive = await el.querySelector('[x-cnui-nai-live="1"]');
          if (existingLive && typeof existingLive.remove === 'function') {
            try { await existingLive.remove(); } catch { /* ignore */ }
          }

          const ratioCss = exactDimRatio || naiRatioCssFromKeyOrClass(metaRatio, cls);
          const paint = await rootDoc.createElement('div');
          await paint.setAttribute('x-cnui-nai-live', '1');
          await naiApplySafeStyleAttr(
            paint,
            `width:100%;height:auto;max-height:none;min-height:180px;aspect-ratio:${ratioCss};background-image:url("${safeUri}");background-size:contain;background-position:center;background-repeat:no-repeat;border-radius:10px;display:block;`
          );

          // Clear placeholder status/button children cleanly before appending live paint div
          if (/(?:^|\s)(?:x-risu-)?cnui-nai-placeholder(?=\s|$)/.test(cls)) {
            try {
              if (typeof el.setInnerHTML === 'function') await el.setInnerHTML('');
            } catch { /* ignore */ }
            await naiApplySafeStyleAttr(el, 'padding:0;border:1px solid #334155;overflow:hidden;background:#0b1019;aspect-ratio:auto;max-height:none;height:auto;');
          }
          await el.appendChild(paint);
          await el.setAttribute('x-cnui-painted', '1');
        }

        // 2) Aux-Auto window containers (.cnui-autoslot-cnimg_auto_...) when no inner .cnui-slot-sk was rendered yet
        if (sk.startsWith('cnimg_auto_')) {
          const autoWins = await naiUnwrapSafeNodes(
            await rootDoc.querySelectorAll(`.cnui-autoslot-${sk}, .x-risu-cnui-autoslot-${sk}`)
          );
          const autoRatioCss = exactDimRatio || NAI_RATIO_CSS_MAP[metaRatio] || '3/2';
          for (const winEl of autoWins) {
            const alreadyInside = await winEl.querySelector(
              `[x-cnui-auto-painted="${sk}"], .cnui-slot-${sk}, .x-risu-cnui-slot-${sk}`
            );
            if (alreadyInside) continue;
            const autoDiv = await rootDoc.createElement('div');
            await autoDiv.setAttribute('x-cnui-auto-painted', sk);
            await naiApplySafeStyleAttr(
              autoDiv,
              `width:100%;height:auto;max-height:none;aspect-ratio:${autoRatioCss};margin-top:8px;border-radius:10px;background-image:url("${safeUri}");background-size:contain;background-position:center;background-repeat:no-repeat;border:1px solid #334155;display:block;`
            );
            await winEl.appendChild(autoDiv);
          }
        }
      }
    } catch { /* ignore */ } finally {
      naiRefreshInflight = false;
      if (!naiUnloaded) {
        if (naiRefreshQueued) {
          naiRefreshQueued = false;
          setTimeout(() => { naiTriggerChatRefresh({ invalidateCache: false }).catch(() => {}); }, 0);
        } else if (naiPendingPaintKeys.size) {
          naiScheduleChatPaint(null, 0);
        }
      }
    }
  }

  async function naiProcessSingleJob(job) {
    const {
      slot,
      promptText,
      negExtra,
      charNames,
      convCharacters,
      windowContext,
      auxStatus,
      botProfile,
      seedOverride
    } = job;
    const naiCfg = config?.nai || {};
    const spec = getNaiModelSpec(naiCfg.model || 'NAID5F');
    const style = naiResolveStyleForSlot(slot.platformId, slot.windowKey);
    const ratioKey = job.ratioKey || slot.defaultRatio || 'mild_wide';
    const dim = resolveNaiDimensions(ratioKey, naiCfg.resolutionTier || 'opus_free');
    const width = Array.isArray(dim) ? dim[0] : dim?.width;
    const height = Array.isArray(dim) ? dim[1] : dim?.height;

    const normConvChars = naiNormalizeConvCharacters(
      Array.isArray(convCharacters) && convCharacters.length ? convCharacters : charNames
    );
    const matchedChars = naiMatchBotCharacters(
      botProfile,
      `${slot.parsed.desc} ${promptText}`,
      [...(slot.parsed.characters || []), ...normConvChars],
      windowContext || ''
    );

    const usedConvIdx = new Set();
    const findConvForChar = (ch) => {
      const names = [ch.name, ...(Array.isArray(ch.aliases) ? ch.aliases : [])]
        .map((n) => String(n || '').trim().toLowerCase())
        .filter(Boolean);
      for (let i = 0; i < normConvChars.length; i++) {
        if (usedConvIdx.has(i)) continue;
        const cn = String(normConvChars[i].name || '').trim().toLowerCase();
        if (cn && names.includes(cn)) {
          usedConvIdx.add(i);
          return normConvChars[i];
        }
      }
      if (matchedChars.length === 1 && normConvChars.length === 1 && !usedConvIdx.has(0)) {
        usedConvIdx.add(0);
        return normConvChars[0];
      }
      return null;
    };

    const charCaptions = [];
    const charNegCaptions = [];
    const references = [];
    for (const ch of matchedChars) {
      const convCh = findConvForChar(ch);
      const caption = naiResolveCharacterCaption(ch, {
        outfitSlot: convCh?.outfitSlot || null,
        outfitOverride: Boolean(convCh?.outfitOverride),
        dynamicTags: convCh?.tags || ''
      });
      const cx = Number.isFinite(Number(convCh?.x)) ? Number(convCh.x) : 0.5;
      const cy = Number.isFinite(Number(convCh?.y)) ? Number(convCh.y) : 0.5;
      if (caption) {
        charCaptions.push({ char_caption: caption, centers: [{ x: cx, y: cy }] });
        charNegCaptions.push({ char_caption: String(ch.negative || '').trim(), centers: [{ x: cx, y: cy }] });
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
    for (let i = 0; i < normConvChars.length; i++) {
      if (usedConvIdx.has(i)) continue;
      const extra = normConvChars[i];
      if (extra && extra.tags) {
        charCaptions.push({ char_caption: extra.tags, centers: [{ x: extra.x, y: extra.y }] });
        charNegCaptions.push({ char_caption: '', centers: [{ x: extra.x, y: extra.y }] });
      }
    }

    const finalPrompt = naiCombinePrompt(style.positive, promptText || slot.parsed.desc);
    const finalNegative = naiBuildFinalNegative(style.negative, negExtra);
    const p = { ...(style.params || {}), ...(naiCfg.params || {}) };

    naiSetSlotRuntimeState(slot.slotKey, { status: 'generating', error: '' });
    await naiUpdateSlotDomState(slot.slotKey, 'generating');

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
      auxStatus: auxStatus || 'direct',
      characters: matchedChars.map((c) => c.name)
    }, res.bytes, res.dataUri);

    if (naiCfg.maxLogCount > 0 && typeof naiPruneVault === 'function') {
      naiPruneVault(naiCfg.maxLogCount).catch(() => {});
    }
    await naiTriggerChatRefresh({ invalidateCache: true, onlyKeys: [slot.slotKey] });
  }

  async function naiRunQueueLoop() {
    if (naiQueueRunning) return;
    naiQueueRunning = true;
    naiAbortRequested = false;
    let lastErrMsg = '';
    try {
      while (naiQueue.length > 0 && !naiAbortRequested && !naiUnloaded) {
        const job = naiQueue.shift();
        if (!job) continue;
        const idx = naiQueueCompleted + 1;
        await naiUpdateProgressPill(`🎨 삽화 생성 중 (${idx}/${Math.max(idx, naiQueueTotal)}) · ${job.slot.platformId}`, true);
        try {
          await naiProcessSingleJob(job);
        } catch (err) {
          lastErrMsg = String(err?.message || err).slice(0, 140);
          console.warn('[CNUI NAI] Generation failed for slot', job.slot.slotKey, err);
          naiSetSlotRuntimeState(job.slot.slotKey, {
            status: 'error',
            error: lastErrMsg
          });
          await naiUpdateSlotDomState(job.slot.slotKey, 'error', lastErrMsg);
        }
        naiQueueCompleted += 1;
      }
    } finally {
      naiQueueRunning = false;
      naiQueueTotal = 0;
      naiQueueCompleted = 0;
      if (lastErrMsg && !naiAbortRequested && !naiUnloaded) {
        naiFlashProgressPill(`⚠️ 삽화 생성 실패: ${lastErrMsg.slice(0, 60)}`, 4000);
      } else {
        await naiUnmountProgressPill();
      }
    }
  }

  function naiEnqueueJobs(jobs) {
    if (!Array.isArray(jobs) || !jobs.length) return;
    for (const j of jobs) {
      naiSetSlotRuntimeState(j.slot.slotKey, { status: 'queued', error: '' });
      naiUpdateSlotDomState(j.slot.slotKey, 'queued').catch(() => {});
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
      const maskedText = typeof hoistLargeDataUris === 'function' ? hoistLargeDataUris(responseText).text : String(responseText || '');
      let trialHtml = '';
      if (typeof renderCnuiMainPipeline === 'function') {
        trialHtml = renderCnuiMainPipeline(maskedText);
      } else if (typeof renderMerged === 'function' && typeof tagCnuiRootWindows === 'function') {
        trialHtml = tagCnuiRootWindows(renderMerged(maskedText));
      }
      const detectedWindows = [];
      const seenAutoKeys = new Set();
      if (trialHtml && trialHtml.includes('cnui-win') && typeof cnuiMapRootWinBlocks === 'function' && typeof cnuiAutoWindowSlotKey === 'function') {
        cnuiMapRootWinBlocks(trialHtml, (winHtml, openTag) => {
          if (/\bcnui-nai-standalone\b|\bcnui-nai-stream-stage\b/.test(openTag)) return winHtml;
          const slotKey = cnuiAutoWindowSlotKey(winHtml);
          if (!slotKey || seenAutoKeys.has(slotKey)) return winHtml;
          seenAutoKeys.add(slotKey);
          const platformId = typeof cnuiDetectWinPlatformFromBlock === 'function'
            ? cnuiDetectWinPlatformFromBlock(winHtml)
            : 'general';
          const summary = winHtml
            .replace(/<style\b[\s\S]*?<\/style\s*>/gi, ' ')
            .replace(/<[^>]*>/g, ' ')
            .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code) || 32))
            .replace(/&quot;/g, '"')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 180);
          if (summary) {
            detectedWindows.push({ slotKey, platform: platformId, platformId, summary });
          }
          return winHtml;
        });
      }
      if (!detectedWindows.length) return;

      const pendingWindows = detectedWindows.filter((w) => {
        const view = naiLookupSlotView(w.slotKey);
        return !(view && (view.status === 'done' || view.status === 'inlay_ready' || view.status === 'generating' || view.status === 'queued' || (view.status === 'stored' && Boolean(view.meta?.assetId))));
      });
      if (!pendingWindows.length) return;

      const pendingMap = new Map(pendingWindows.map((w) => [w.slotKey, w]));
      await naiUpdateProgressPill('🎨 보조 AI가 창별 삽화 장면을 분석 중...', true);
      try {
        const msgs = naiBuildAuxAutoPrompt({
          windows: pendingWindows,
          responseText,
          recentMessages,
          botCharacters: botChars,
          maxSlots: cap,
          promptPriority: naiCfg.promptPriority || 'danbooru_first'
        });
        const raw = await naiCallAuxLlm(msgs, auxOpts);
        const items = naiParseLlmJsonArray(raw);
        const jobs = [];
        const queuedAutoKeys = new Set();
        for (let idx = 0; idx < items.length && jobs.length < cap; idx++) {
          const item = items[idx];
          if (!item || typeof item !== 'object') continue;
          const sk = String(item.slotKey || '').trim();
          const win = pendingMap.get(sk);
          if (!win || queuedAutoKeys.has(sk)) continue;
          const promptStr = naiComposeStructuredPrompt(item) || String(item.prompt || '').trim();
          if (!promptStr) continue;
          queuedAutoKeys.add(sk);
          const convChars = naiNormalizeConvCharacters(item.characters);
          const charNamesList = convChars.map((c) => c.name).filter(Boolean);
          const desc = String(item.caption || win.summary.slice(0, 80)).trim();
          const validRatio = typeof _cnuiNormalizeIllustRatio === 'function'
            ? _cnuiNormalizeIllustRatio(item.ratioHint)
            : null;
          const defaultRatio = validRatio || naiDefaultRatioForPlatform(win.platformId, '삽화');
          const slot = {
            slotKey: sk,
            legacyKey: '',
            platformId: win.platformId,
            windowKey: `${win.platformId}:auto_${idx}`,
            rawTag: `[🖼삽화: ${desc}]`,
            parsed: {
              kind: '자동',
              desc,
              ratioOverride: validRatio,
              characters: charNamesList,
              directPrompt: promptStr
            },
            defaultRatio,
            ordinal: idx
          };
          naiKnownSlots.set(sk, slot);
          jobs.push({
            slot,
            promptText: promptStr,
            negExtra: String(item.negative || ''),
            charNames: charNamesList,
            convCharacters: convChars,
            windowContext: String(responseText || '').slice(0, 2200),
            auxStatus: 'ok',
            ratioKey: defaultRatio,
            botProfile
          });
        }
        if (jobs.length) {
          if (typeof invalidateDisplayCache === 'function') invalidateDisplayCache();
          naiEnqueueJobs(jobs);
        } else {
          await naiUnmountProgressPill();
        }
      } catch (err) {
        console.warn('[CNUI NAI] aux_auto failed', err);
        await naiUnmountProgressPill();
      }
      return;
    }

    const allSlots = naiScanResponseSlots(responseText);
    if (!allSlots.length) return;

    // Filter out already generated slots (including v0.9.0 legacy keys)
    const pendingSlots = allSlots.filter((s) => {
      const view = naiLookupSlotView(s.slotKey, s.legacyKey || '');
      return !(view && (view.status === 'done' || view.status === 'inlay_ready' || view.status === 'generating' || view.status === 'queued' || (view.status === 'stored' && Boolean(view.meta?.assetId))));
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
        convCharacters: [],
        windowContext: naiExtractWindowContext(responseText, slot),
        auxStatus: 'direct',
        ratioKey: slot.defaultRatio,
        botProfile
      }));
      naiEnqueueJobs(jobs);
      return;
    }

    // Default: aux_convert (1 batched aux LLM call)
    await naiUpdateProgressPill(`🎨 보조 AI 프롬프트 변환 중 (${toRun.length}장)...`, true);
    const slotWinCtxMap = new Map();
    const uniqueWinCtxs = [];
    const seenWinCtx = new Set();
    for (const s of toRun) {
      const wctx = naiExtractWindowContext(responseText, s);
      slotWinCtxMap.set(s.slotKey, wctx);
      if (wctx && !seenWinCtx.has(wctx)) {
        seenWinCtx.add(wctx);
        uniqueWinCtxs.push(wctx);
      }
    }
    const combinedWinCtx = uniqueWinCtxs.join('\n\n---\n\n').slice(0, 2200);
    const auxFailPolicy = naiCfg.auxFailPolicy === 'fallback_warn' ? 'fallback_warn' : 'abort';

    let convertedMap = new Map();
    let auxErrorMsg = '';
    try {
      const msgs = naiBuildAuxConvertPrompt({
        slots: toRun.map((s) => ({
          slotKey: s.slotKey,
          platform: s.platformId,
          caption: s.parsed.desc,
          windowContext: toRun.length > 1 ? (slotWinCtxMap.get(s.slotKey) || '') : ''
        })),
        windowContext: combinedWinCtx,
        responseText,
        recentMessages,
        botCharacters: botChars,
        promptPriority: naiCfg.promptPriority || 'danbooru_first'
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
      auxErrorMsg = String(err?.message || err);
      console.warn('[CNUI NAI] aux_convert failed', err);
    }

    const jobs = [];
    let abortedCount = 0;
    let firstAbortErr = '';
    for (const slot of toRun) {
      const conv = convertedMap.get(slot.slotKey) || null;
      const composed = conv ? naiComposeStructuredPrompt(conv) : '';
      const wctx = slotWinCtxMap.get(slot.slotKey) || '';
      if (composed) {
        const convChars = naiNormalizeConvCharacters(conv.characters);
        jobs.push({
          slot,
          promptText: composed,
          negExtra: String(conv.negative || ''),
          charNames: convChars.length ? convChars.map((c) => c.name).filter(Boolean) : (slot.parsed.characters || []),
          convCharacters: convChars,
          windowContext: wctx,
          auxStatus: 'ok',
          ratioKey: slot.parsed.ratioOverride || conv.ratioHint || slot.defaultRatio,
          botProfile
        });
      } else if (auxFailPolicy === 'fallback_warn') {
        console.warn('[CNUI NAI] aux_convert fallback_warn for slot', slot.slotKey, auxErrorMsg);
        jobs.push({
          slot,
          promptText: String(slot.parsed.directPrompt || slot.parsed.desc),
          negExtra: '',
          charNames: slot.parsed.characters || [],
          convCharacters: [],
          windowContext: wctx,
          auxStatus: 'fallback',
          ratioKey: slot.parsed.ratioOverride || slot.defaultRatio,
          botProfile
        });
      } else {
        const errMsg = `보조 AI 프롬프트 변환 실패: ${auxErrorMsg || '유효한 영어 태그 JSON을 받지 못했습니다.'}`;
        if (!firstAbortErr) firstAbortErr = errMsg;
        abortedCount += 1;
        naiSetSlotRuntimeState(slot.slotKey, { status: 'error', error: errMsg });
        await naiUpdateSlotDomState(slot.slotKey, 'error', errMsg);
      }
    }
    if (jobs.length) {
      naiEnqueueJobs(jobs);
    } else if (abortedCount > 0) {
      naiFlashProgressPill(`⚠️ ${firstAbortErr.slice(0, 72)}`, 4500);
    } else {
      await naiUnmountProgressPill();
    }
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
      // v0.9.4: removed non-existent API.isDoingChat() (RisuAI V3 Proxy threw on every call).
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
        naiSettleTimer = setTimeout(() => { naiFlushPendingOutput().catch(() => {}); }, 800);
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

  // Primary auto-generation trigger (RisuAI V3 addRisuChatListener('output')): fires once reply is saved.
  async function naiChatOutputListener(arg) {
    if (naiUnloaded || !cnuiNaiRuntimeEnabled()) return;
    try {
      const msgs = Array.isArray(arg?.chat?.message) ? arg.chat.message : [];
      const idx = Number.isInteger(arg?.messageIndex) ? arg.messageIndex : (msgs.length - 1);
      const msg = msgs[idx];
      if (!msg || msg.role === 'user') return;
      const text = String(msg.data ?? msg.content ?? '');
      if (!text.trim()) return;
      if (config.nai.promptMode !== 'aux_auto') {
        const hasExplicit = text.includes('🖼');
        const hasLegacy = !hasExplicit
          && typeof cnuiNaiShouldUpgradeLegacy === 'function'
          && cnuiNaiShouldUpgradeLegacy()
          && NAI_LEGACY_TAG_HINT_RE.test(text);
        if (!hasExplicit && !hasLegacy) return;
      }
      if (naiSettleTimer) {
        clearTimeout(naiSettleTimer);
        naiSettleTimer = null;
      }
      const narrative = naiStripThinkingBlocks(text);
      if (!narrative || naiHasUnclosedThinkingBlock(text)) return;
      const sig = `${narrative.length}:${cnuiIllustHash(narrative.slice(-300))}`;
      if (sig === naiLastSettledSig || naiPipelineInflight) return;
      naiPipelineInflight = true;
      naiPendingRetries = 0;
      naiLastObservedText = text;
      try {
        await naiOrchestrateTurn(narrative);
        naiLastSettledSig = sig;
      } finally {
        naiPipelineInflight = false;
      }
    } catch (err) {
      console.warn('[CNUI NAI] Chat output listener failed', err);
    }
  }

  // Output script handler: ZERO IPC when NAI is disabled or no active key!
  function naiOutputHandler(content) {
    if (naiUnloaded || !cnuiNaiRuntimeEnabled()) return content;
    if (typeof content !== 'string' || !content.trim()) return content;
    if (config.nai.promptMode !== 'aux_auto') {
      const hasExplicit = content.includes('🖼');
      const hasLegacy = !hasExplicit
        && typeof cnuiNaiShouldUpgradeLegacy === 'function'
        && cnuiNaiShouldUpgradeLegacy()
        && NAI_LEGACY_TAG_HINT_RE.test(content);
      if (!hasExplicit && !hasLegacy) return content;
    }
    naiPendingOutputText = content;
    if (naiSettleTimer) {
      clearTimeout(naiSettleTimer);
      naiSettleTimer = null;
    }
    naiPendingRetries = 0;
    naiSettleTimer = setTimeout(() => { naiFlushPendingOutput().catch(() => {}); }, NAI_SETTLE_MS);
    return content;
  }

  async function naiRecoverSlotDescFromDom(slotKey) {
    if (!slotKey || !API || typeof API.getRootDocument !== 'function') return '';
    try {
      const rootDoc = await API.getRootDocument();
      if (!rootDoc) return '';
      const slotEls = await naiUnwrapSafeNodes(
        await rootDoc.querySelectorAll(`.cnui-slot-${slotKey}, .x-risu-cnui-slot-${slotKey}, [data-cnui-slot="${slotKey}"]`)
      );
      for (const slotEl of slotEls) {
        const descEl = await slotEl.querySelector('.cnui-nai-desc, .x-risu-cnui-nai-desc');
        if (!descEl) continue;
        let txt = '';
        if (typeof cnuiReadSafeText === 'function') txt = (await cnuiReadSafeText(descEl)).trim();
        else if (typeof descEl.getTextContent === 'function') txt = String((await descEl.getTextContent()) || '').trim();
        else if (typeof descEl.textContent === 'function') txt = String((await descEl.textContent()) || '').trim();
        else if (typeof descEl.textContent === 'string') txt = descEl.textContent.trim();
        if (txt) return txt;
      }
    } catch { /* ignore */ }
    return '';
  }

  async function naiRegenerateSlot(slotKey, { platformId = 'general', ratioKey = '', seedOverride = undefined } = {}) {
    if (!cnuiNaiRuntimeEnabled() || !slotKey) return false;
    await naiResetPaintedSlotDom(slotKey);
    let slot = naiKnownSlots.get(slotKey) || null;
    let savedPrompt = '';
    const logs = typeof naiListLogs === 'function' ? naiListLogs() : [];
    const logHit = logs.find((l) => l && l.slotKey === slotKey);
    if (!slot && logHit) {
      const pid = logHit.platform || platformId || 'general';
      slot = {
        slotKey,
        legacyKey: '',
        platformId: pid,
        windowKey: `${pid}:0`,
        rawTag: `[🖼삽화: ${logHit.desc || logHit.prompt || ''}]`,
        parsed: {
          kind: '삽화',
          desc: logHit.desc || logHit.prompt || '',
          ratioOverride: ratioKey || logHit.ratioKey || null,
          characters: logHit.characters || [],
          directPrompt: logHit.prompt || ''
        },
        defaultRatio: ratioKey || logHit.ratioKey || naiDefaultRatioForPlatform(pid, '삽화'),
        ordinal: 0
      };
      naiKnownSlots.set(slotKey, slot);
      savedPrompt = logHit.prompt || '';
    }
    if (!slot) {
      const domDesc = await naiRecoverSlotDescFromDom(slotKey);
      if (!domDesc) return false;
      const pid = platformId || 'general';
      const defRatio = ratioKey || naiDefaultRatioForPlatform(pid, '삽화');
      slot = {
        slotKey,
        legacyKey: '',
        platformId: pid,
        windowKey: `${pid}:0`,
        rawTag: `[🖼삽화: ${domDesc}]`,
        parsed: {
          kind: '삽화',
          desc: domDesc,
          ratioOverride: ratioKey || null,
          characters: [],
          directPrompt: ''
        },
        defaultRatio: defRatio,
        ordinal: 0
      };
      naiKnownSlots.set(slotKey, slot);
    }

    const { botProfile, recentMessages } = await naiReadCurrentBotProfileOnce();
    let windowContext = '';
    const searchDesc = String(slot.parsed.desc || '').trim();
    const searchNeedle = searchDesc.length > 16 ? searchDesc.slice(0, 16) : searchDesc;
    for (let i = recentMessages.length - 1; i >= 0; i--) {
      const msgText = String(recentMessages[i]?.data ?? recentMessages[i]?.content ?? '');
      if (!msgText) continue;
      if ((slot.rawTag && msgText.includes(slot.rawTag)) || (searchNeedle && msgText.includes(searchNeedle))) {
        windowContext = naiExtractWindowContext(msgText, slot);
        break;
      }
    }

    let promptText = savedPrompt || slot.parsed.directPrompt || '';
    let negExtra = '';
    let charNames = slot.parsed.characters || [];
    let convCharacters = [];
    let resolvedRatio = ratioKey || slot.defaultRatio;
    let auxStatus = 'direct';

    if (!promptText && (config?.nai?.promptMode || 'aux_convert') !== 'main_direct') {
      const naiCfg = config.nai || {};
      const auxFailPolicy = naiCfg.auxFailPolicy === 'fallback_warn' ? 'fallback_warn' : 'abort';
      let auxErr = '';
      try {
        await naiUpdateProgressPill('🎨 보조 AI 프롬프트 변환 중 (1장)...', true);
        const msgs = naiBuildAuxConvertPrompt({
          slots: [{ slotKey: slot.slotKey, platform: slot.platformId, caption: slot.parsed.desc }],
          windowContext,
          recentMessages,
          botCharacters: Array.isArray(botProfile?.characters) ? botProfile.characters : [],
          promptPriority: naiCfg.promptPriority || 'danbooru_first'
        });
        const raw = await naiCallAuxLlm(msgs, {
          providerId: naiCfg.auxProvider || 'host',
          model: naiCfg.auxModel || '',
          endpoint: naiCfg.auxEndpoint || '',
          location: naiCfg.auxLocation || 'us-central1',
          project: naiCfg.auxProject || ''
        });
        const conv = naiParseLlmJsonArray(raw)[0];
        if (conv && typeof conv === 'object') {
          const composed = naiComposeStructuredPrompt(conv);
          if (composed) {
            promptText = composed;
            auxStatus = 'ok';
          }
          if (conv.negative) negExtra = String(conv.negative);
          const normChars = naiNormalizeConvCharacters(conv.characters);
          if (normChars.length) {
            convCharacters = normChars;
            charNames = normChars.map((c) => c.name).filter(Boolean);
          }
          if (!ratioKey && conv.ratioHint) resolvedRatio = conv.ratioHint;
        }
      } catch (err) {
        auxErr = String(err?.message || err);
        console.warn('[CNUI NAI] Manual slot aux_convert failed', err);
      }

      if (!promptText) {
        if (auxFailPolicy === 'fallback_warn') {
          auxStatus = 'fallback';
        } else {
          const errMsg = `보조 AI 프롬프트 변환 실패: ${auxErr || '유효한 영어 태그 JSON을 받지 못했습니다.'}`;
          naiSetSlotRuntimeState(slot.slotKey, { status: 'error', error: errMsg });
          await naiUpdateSlotDomState(slot.slotKey, 'error', errMsg);
          naiFlashProgressPill(`⚠️ ${errMsg.slice(0, 72)}`, 4500);
          return false;
        }
      }
    }

    naiEnqueueJobs([{
      slot,
      promptText: promptText || slot.parsed.desc,
      negExtra,
      charNames,
      convCharacters,
      windowContext,
      auxStatus,
      ratioKey: resolvedRatio,
      botProfile,
      seedOverride
    }]);
    return true;
  }

  async function naiRegenerateLogById(logId, { keepSeed = false } = {}) {
    if (!cnuiNaiRuntimeEnabled()) return false;
    const logs = typeof naiListLogs === 'function' ? naiListLogs() : [];
    const log = logs.find((l) => l && l.id === logId);
    if (!log) return false;
    return naiRegenerateSlot(log.slotKey, {
      platformId: log.platform || 'general',
      ratioKey: log.ratioKey || '',
      seedOverride: keepSeed ? log.seed : undefined
    });
  }

  // v0.9.4 (Carbon-style): RisuAI V3 addEventListener omits event.target and sends coordinates only.
  // Desktop fast path uses :hover (1 IPC) + rect check; touch fallback checks visible action buttons in parallel.
  async function naiInitChatDelegation() {
    if (naiDelegationCleanup || !API || typeof API.getRootDocument !== 'function') return;
    try {
      const rootDoc = await API.getRootDocument();
      if (!rootDoc) return;
      const delegateRoot = await rootDoc.querySelector('body') || await rootDoc.querySelector('.risu-chat');
      if (!delegateRoot || typeof delegateRoot.addEventListener !== 'function') return;
      const onClick = async (ev) => {
        try {
          if (naiUnloaded || !cnuiNaiRuntimeEnabled()) return;
          if ((ev?.button ?? 0) !== 0) return;
          const x = Number(ev?.clientX);
          const y = Number(ev?.clientY);
          if (!Number.isFinite(x) || !Number.isFinite(y)) return;
          const inside = (r) => r && r.width > 0 && r.height > 0 && x >= r.left - 4 && x <= r.right + 4 && y >= r.top - 4 && y <= r.bottom + 4;

          // 1) Desktop 1-IPC fast path via :hover
          let hit = null;
          try {
            hit = await rootDoc.querySelector('.x-risu-cnui-nai-act:hover, .cnui-nai-act:hover, [data-cnui-img-action]:hover');
            if (hit && !inside(await hit.getBoundingClientRect())) hit = null;
          } catch { hit = null; }

          // 2) Mobile / touch fallback: parallel bounding rect hit-test on action buttons
          if (!hit) {
            const btns = await naiUnwrapSafeNodes(
              await rootDoc.querySelectorAll('.x-risu-cnui-nai-act, .cnui-nai-act, [data-cnui-img-action]')
            );
            if (!btns.length) return;
            const rects = await Promise.all(btns.map((b) => (
              typeof b?.getBoundingClientRect === 'function' ? b.getBoundingClientRect().catch(() => null) : Promise.resolve(null)
            )));
            for (let i = btns.length - 1; i >= 0; i--) {
              if (inside(rects[i])) {
                hit = btns[i];
                break;
              }
            }
          }
          if (!hit) return;

          const cls = await naiReadSafeClass(hit);
          const mAct = /(?:^|\s)(?:x-risu-)?cnui-act-(regen|gen)(?=\s|$)/.exec(cls);
          const mSlot = /(?:^|\s)(?:x-risu-)?cnui-act-slot-(cnimg_[a-z0-9_]+)(?=\s|$)/.exec(cls)
            || /(?:^|\s)(?:x-risu-)?cnui-slot-(cnimg_[a-z0-9_]+)(?=\s|$)/.exec(cls);
          const mPlat = /(?:^|\s)(?:x-risu-)?cnui-(?:act-plat|plat)-([a-z0-9_-]+)(?=\s|$)/.exec(cls);
          const mRatio = /(?:^|\s)(?:x-risu-)?cnui-(?:act-ratio|rk)-([a-z0-9_-]+)(?=\s|$)/.exec(cls);

          const action = mAct ? mAct[1] : '';
          const slotKey = mSlot ? mSlot[1] : '';
          const pid = mPlat ? mPlat[1] : 'general';
          const ratio = mRatio ? mRatio[1] : '';
          if (!slotKey || (action !== 'gen' && action !== 'regen')) return;

          const curView = typeof naiLookupSlotView === 'function' ? naiLookupSlotView(slotKey) : null;
          if (curView && (curView.status === 'generating' || curView.status === 'queued')) return;

          await naiUpdateSlotDomState(slotKey, 'queued');
          await naiUpdateProgressPill('🎨 삽화 생성 요청됨...', true);
          const ok = await naiRegenerateSlot(slotKey, { platformId: pid, ratioKey: ratio });
          if (!ok) {
            await naiUpdateSlotDomState(slotKey, 'error', '장면 묘사를 찾지 못했습니다.');
            naiFlashProgressPill('⚠️ 장면 묘사를 찾지 못해 생성할 수 없습니다.', 3500);
          }
        } catch (err) {
          console.warn('[CNUI NAI] Chat action click handler error', err);
        }
      };
      const listenerId = await delegateRoot.addEventListener('click', onClick);
      naiDelegationCleanup = async () => {
        try {
          if (typeof delegateRoot.removeEventListener === 'function' && listenerId) {
            await delegateRoot.removeEventListener('click', listenerId);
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
    if (naiPaintDebounceTimer) {
      clearTimeout(naiPaintDebounceTimer);
      naiPaintDebounceTimer = null;
    }
    if (naiPillFlashTimer) {
      clearTimeout(naiPillFlashTimer);
      naiPillFlashTimer = null;
    }
    naiUnmountProgressPill().catch(() => {});
    if (naiDelegationCleanup) {
      const fn = naiDelegationCleanup;
      naiDelegationCleanup = null;
      fn().catch(() => {});
    }
  }
