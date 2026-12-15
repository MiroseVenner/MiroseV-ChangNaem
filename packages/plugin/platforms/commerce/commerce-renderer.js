  // Phase 5 (v0.4.0): Commerce & Karrot Renderer
  // Karrot (Used-goods List/Detail + Neighborhood Life List/Detail) & Shopping Malls 3 (Coupang, Naver Shopping, Musinsa: Product Detail+Reviews & Order/Delivery History)
  // Pure PNG sprites + Zero-Lag <details> + formatWithForeignEmbeds() + consumeForeignEmbedLines() + Mobile/PC Dual Layout.
  const comEsc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const comText = s => formatWithForeignEmbeds(s, seg => comEsc(seg).replace(/\r?\n/g, '<br>'));
  const comInline = s => formatWithForeignEmbeds(s, seg => comEsc(seg));

  const COM_PLATFORM_PATTERNS = [
    ['karrot-life', 'karrot', /^(?:당근\s*동네생활|당근마켓\s*동네생활|동네생활|Karrot\s*Life)$/i],
    ['karrot', 'karrot', /^(?:당근|당근마켓|Karrot|메루카리|Mercari|직방|다방)$/i],
    ['coupang', 'coupang', /^(?:쿠팡|Coupang|아마존|Amazon)$/i],
    ['navershop', 'navershop', /^(?:네이버\s*쇼핑|네이버\s*스마트스토어|스마트스토어|Naver\s*Shopping)$/i],
    ['musinsa', 'musinsa', /^(?:무신사|MUSINSA)$/i],
  ];
  const COM_QUICK_RE = /[\[［](?:당근\s*동네생활|당근마켓\s*동네생활|동네생활|Karrot\s*Life|당근|당근마켓|Karrot|메루카리|Mercari|직방|다방|쿠팡|Coupang|아마존|Amazon|네이버\s*쇼핑|네이버\s*스마트스토어|스마트스토어|Naver\s*Shopping|무신사|MUSINSA)(?:\||｜|]|］)/i;
  const COM_OTHER_HEADER_RE = /^[\[［](?:치지직|CHZZK|SOOP|숲|Twitch|트위치|YouTube|유튜브|Kick|킥|TikTok|틱톡|디시인사이드|아카라이브|에펨코리아|펨코|네이버카페|루리웹|Reddit|4chan|A챤네루|X[|｜]|Twitter[|｜]|인스타그램|Instagram|Patreon|알플레이|Pornhub|OnlyFans|ChatGPT|Gemini|Claude|Grok|비너스|블라인드|Blind|에브리타임|에타|더쿠|네이트판|판|인벤|보배드림|클리앙|뽐뿌)/i;

  function parseCommerceHeader(line) {
    const clean = cnuiUnwrapLine(line);
    const m = /^(?:\[([^\[\]［］\r\n]+)\]|［([^\[\]［］\r\n]+)］)$/.exec(clean);
    if (!m) return null;
    const raw = (m[1] ?? m[2] ?? '').trim();
    const fields = raw.split(/[|｜]/).map(x => x.trim()).filter(Boolean);
    if (!fields.length) return null;
    const head = fields[0];
    let kind = null, cfgKey = null;
    for (const [k, ck, re] of COM_PLATFORM_PATTERNS) {
      if (re.test(head)) { kind = k; cfgKey = ck; break; }
    }
    if (!kind) return null;
    let restFields = fields.slice(1);
    if (kind === 'karrot' && restFields.length && /^동네생활$/i.test(restFields[0])) {
      kind = 'karrot-life';
      restFields = restFields.slice(1);
    }
    return { kind, cfgKey, head, fields: restFields, raw };
  }

  function comKV(fields) {
    const opts = {};
    const flags = new Set();
    const rest = [];
    let theme = '';
    for (const f of fields) {
      if (/^(?:다크|어두움|dark|night)$/i.test(f)) { theme = 'dark'; continue; }
      if (/^(?:라이트|밝음|화이트|light|day)$/i.test(f)) { theme = 'light'; continue; }
      if (/^(?:제안가능|가격제안가능|가격제안)$/i.test(f)) { flags.add('offer'); continue; }
      if (/^(?:제안불가|가격제안불가)$/i.test(f)) { flags.add('nooffer'); continue; }
      if (/^(?:로켓배송|로켓와우|로켓프레시|로켓직구|Prime|프라임)$/i.test(f)) { flags.add('rocket'); opts._rocketLabel = f; continue; }
      if (/^(?:네이버페이|N페이|NPay|페이)$/i.test(f)) { flags.add('npay'); continue; }
      if (/^(?:무료배송|오늘출발|내일도착|무신사\s*직배송)$/i.test(f)) { flags.add('freeship'); opts._shipLabel = f; continue; }
      if (/^(?:나눔|무료나눔)$/i.test(f)) { flags.add('free'); continue; }
      const kv = /^([^=:：]+?)\s*[=:：]\s*(.+)$/.exec(f);
      if (kv) {
        opts[kv[1].trim().replace(/\s+/g, '').toLowerCase()] = kv[2].trim();
      } else {
        rest.push(f);
      }
    }
    return { opts, flags, rest, theme };
  }

  function comParseWon(str) {
    const s = String(str || '').replace(/,/g, '').trim();
    if (!s) return NaN;
    const man = /^(\d+(?:\.\d+)?)\s*만(?:\s*(\d+)\s*천)?/.exec(s);
    if (man) return Math.round(Number(man[1]) * 10000 + (man[2] ? Number(man[2]) * 1000 : 0));
    const num = /(\d+)/.exec(s);
    return num ? Number(num[1]) : NaN;
  }

  function comStatusInfo(rawStatus, isFreeFlag) {
    const s = String(rawStatus || (isFreeFlag ? '나눔' : '판매중')).trim();
    if (/나눔|무료/i.test(s)) return { label: s || '나눔', cls: 'is-free' };
    if (/예약/i.test(s)) return { label: s, cls: 'is-reserved' };
    if (/완료|종료|품절/i.test(s)) return { label: s, cls: 'is-sold' };
    return { label: s || '판매중', cls: 'is-sale' };
  }

  function comTempTier(val) {
    const n = parseFloat(String(val || '36.5').replace(/[^\d.]/g, ''));
    const temp = Number.isFinite(n) ? Math.max(0, Math.min(99, n)) : 36.5;
    const cls = temp >= 65 ? 'is-hot' : temp >= 45 ? 'is-warm' : temp >= 36.5 ? 'is-normal' : 'is-cool';
    const pct = Math.max(8, Math.min(100, Math.round(temp)));
    return { temp: temp.toFixed(1), cls, pct };
  }

  // --- 1. Karrot Used-Goods List ---
  function renderKarrotList(meta, bodyLines, parsed) {
    const region = parsed.opts['동네'] || parsed.opts['지역'] || parsed.rest[0] || '역삼동';
    const rows = [];
    for (const raw of bodyLines) {
      const cleaned = raw.trim().replace(/^-\s*/, '');
      if (!cleaned) continue;
      const splitIdx = cleaned.indexOf('\n');
      const mainLine = splitIdx >= 0 ? cleaned.slice(0, splitIdx).trim() : cleaned;
      const embedTail = splitIdx >= 0 ? cleaned.slice(splitIdx + 1).trim() : '';
      const parts = mainLine.split(/[|｜]/).map(x => x.trim()).filter(Boolean);
      if (!parts.length) continue;
      const title = parts[0];
      let price = '', status = '', metaLoc = '', stats = '';
      for (const p of parts.slice(1)) {
        if (!status && /^(?:판매중|예약중|거래완료|나눔|무료나눔)$/.test(p)) { status = p; continue; }
        if (!price && (/[원₩]|만\s*원|나눔|무료|가격\s*미정/.test(p) || /^\d[\d,]*$/.test(p))) { price = p; continue; }
        if (!stats && /(?:채팅|관심|찜|💬|♥|♡)/.test(p)) { stats = p; continue; }
        if (!metaLoc) metaLoc = p;
        else if (!stats) stats = p;
      }
      const st = status ? comStatusInfo(status, /나눔/.test(price)) : (/나눔/.test(price) ? comStatusInfo('나눔', true) : null);
      const chipHtml = st ? `<span class="cnui-com-chip ${st.cls}">${comEsc(st.label)}</span>` : '';
      const thumbHtml = embedTail
        ? `<div class="cnui-com-thumb-embed">${comText(embedTail)}</div>`
        : `<span class="cnui-com-thumb-ph" aria-hidden="true"><i class="cnui-sp cnui-sp-com-karrot"></i></span>`;
      rows.push(
        `<article class="cnui-com-krow">${thumbHtml}<div class="cnui-com-krow-main">` +
        `<div class="cnui-com-krow-title">${comInline(title)}</div>` +
        `<div class="cnui-com-krow-meta">${comEsc(metaLoc || region)}</div>` +
        `<div class="cnui-com-krow-price">${chipHtml}<strong>${comEsc(price || '가격 협의')}</strong></div>` +
        `${stats ? `<div class="cnui-com-krow-stats">${comEsc(stats)}</div>` : ''}` +
        `</div></article>`
      );
    }
    if (!rows.length) return null;
    const isMercari = /메루카리|Mercari/i.test(meta.head);
    const isZigbang = /직방/i.test(meta.head);
    const isDabang = /다방/i.test(meta.head);
    const presetCls = isMercari ? ' cnui-com-mercari' : isZigbang ? ' cnui-com-zigbang' : isDabang ? ' cnui-com-dabang' : '';
    const headBrand = isMercari ? 'Mercari' : isZigbang ? '직방' : isDabang ? '다방' : `${region} ▾`;
    const headTag = isMercari ? '중고거래' : (isZigbang || isDabang) ? `${region} 매물` : '중고거래';
    const themeCls = parsed.theme === 'light' ? ' cnui-com-theme-light' : '';
    return `<section class="cnui-com cnui-com-karrot${presetCls} cnui-com-karrot-list cnui-com-mobile-default${themeCls}" aria-label="${comEsc(headBrand)} ${comEsc(region)}">` +
      `<header class="cnui-com-head"><span class="cnui-com-brand"><i class="cnui-sp cnui-sp-com-karrot" aria-hidden="true"></i><strong>${comEsc(headBrand)}</strong></span><span class="cnui-com-head-tag">${comEsc(headTag)}</span></header>` +
      `<div class="cnui-com-klist">${rows.join('')}</div></section>`;
  }

  // --- 2. Karrot Used-Goods Detail ---
  function renderKarrotDetail(meta, bodyLines, parsed) {
    const { opts, flags, rest, theme } = parsed;
    const isMercari = /메루카리|Mercari/i.test(meta.head);
    const isZigbang = /직방/i.test(meta.head);
    const isDabang = /다방/i.test(meta.head);
    const isRealty = isZigbang || isDabang;
    const region = opts['동네'] || opts['지역'] || rest[0] || (isMercari ? '東京' : '역삼동');
    const title = opts['상품'] || opts['매물'] || opts['제목'] || rest[1] || rest[0] || (isRealty ? '부동산 매물' : '중고거래 상품');
    const seller = opts['판매자'] || opts['작성자'] || opts['닉네임'] || opts['중개사'] || (isMercari ? '出品者' : isRealty ? '공인중개사' : '당근이웃');
    const category = opts['카테고리'] || opts['분류'] || (isRealty ? '부동산' : '디지털기기');
    const stamp = opts['시각'] || opts['시간'] || (isMercari ? '방금 전' : '끌올 12분 전');
    const price = opts['가격'] || opts['금액'] || (flags.has('free') ? '나눔 🧡' : '가격 협의');
    const st = comStatusInfo(opts['상태'], flags.has('free') || /나눔/.test(price));
    const tempInfo = comTempTier(opts['온도'] || opts['매너온도'] || (isMercari ? '99.0' : '36.5'));
    const offerText = flags.has('offer') ? '가격 제안 가능' : flags.has('nooffer') ? '가격 제안 불가' : '';
    const stats = opts['통계'] || [opts['관심'] ? `관심 ${opts['관심']}` : '', opts['채팅'] ? `채팅 ${opts['채팅']}` : '', opts['조회'] ? `조회 ${opts['조회']}` : ''].filter(Boolean).join(' · ');

    const descParts = [];
    const mediaParts = [];
    for (const raw of bodyLines) {
      const s = raw.trimEnd();
      if (!s.trim()) { descParts.push('<div class="cnui-com-gap"></div>'); continue; }
      const t = s.trim();
      if (parseCnuiIllustTag(t, { allowLegacy: true })) {
        mediaParts.push(renderCnuiIllustSlot(t, {
          platformId: 'karrot',
          layout: 'inline',
          defaultRatio: 'square',
          ordinal: mediaParts.length,
        }));
        continue;
      }
      if (/^(?:<|<!--|\{\{|⟬|<삽화확인>)/.test(t)) {
        const renderedEmb = comText(t);
        if (renderedEmb !== comEsc(t)) { mediaParts.push(renderedEmb); continue; }
      }
      descParts.push(`<p class="cnui-com-p">${comText(t.replace(/^-\s+/, ''))}</p>`);
    }

    const mediaHtml = mediaParts.length ? `<div class="cnui-com-media">${mediaParts.join('')}</div>` : '';
    const trustVal = isMercari ? `${tempInfo.temp}%` : isRealty ? '인증됨' : `${tempInfo.temp}°C`;
    const trustLbl = isMercari ? '평가점수' : isRealty ? '안심중개' : '매너온도';
    const sellerHtml =
      `<div class="cnui-com-seller"><div class="cnui-com-seller-left"><span class="cnui-com-av" aria-hidden="true">${comEsc(seller.slice(0, 1).toUpperCase())}</span><div><strong>${comEsc(seller)}</strong><small>${comEsc(region)}</small></div></div>` +
      `<div class="cnui-com-temp ${tempInfo.cls}"><div class="cnui-com-temp-top"><span>${trustVal}</span><i class="cnui-sp cnui-sp-com-temp" aria-hidden="true"></i></div><div class="cnui-com-temp-bar"><i style="width:${tempInfo.pct}%"></i></div><small>${trustLbl}</small></div></div>`;

    const presetCls = isMercari ? ' cnui-com-mercari' : isZigbang ? ' cnui-com-zigbang' : isDabang ? ' cnui-com-dabang' : '';
    const brandTitle = isMercari ? 'Mercari' : isZigbang ? '직방' : isDabang ? '다방' : '당근';
    const realtyMeta = isRealty ? [opts['보증금'] ? `보증금 ${opts['보증금']}` : '', opts['관리비'] ? `관리비 ${opts['관리비']}` : '', opts['면적'] || '', opts['층수'] || ''].filter(Boolean).join(' · ') : '';
    const subMetaLine = realtyMeta || `${category} · ${stamp}`;
    const ctaText = isMercari ? '구매하기' : isRealty ? '문의하기' : '채팅하기';
    const themeCls = theme === 'light' ? ' cnui-com-theme-light' : '';
    return `<section class="cnui-com cnui-com-karrot${presetCls} cnui-com-karrot-detail cnui-com-mobile-default${themeCls}" aria-label="${comEsc(brandTitle)} ${comEsc(title)}">` +
      `<header class="cnui-com-head"><span class="cnui-com-brand"><i class="cnui-sp cnui-sp-com-karrot" aria-hidden="true"></i><strong>${comEsc(brandTitle)}</strong></span><span class="cnui-com-head-tag">${comEsc(region)}</span></header>` +
      `<div class="cnui-com-grid">` +
        `<div class="cnui-com-col-side">${mediaHtml}${sellerHtml}</div>` +
        `<div class="cnui-com-col-main">` +
          `<div class="cnui-com-kdet-head"><span class="cnui-com-chip ${st.cls}">${comEsc(st.label)}</span><h3 class="cnui-com-title">${comInline(title)}</h3></div>` +
          `<div class="cnui-com-submeta">${comEsc(subMetaLine)}</div>` +
          `<div class="cnui-com-desc">${descParts.length ? descParts.join('') : '<p class="cnui-com-p">상품 설명이 등록되었습니다.</p>'}</div>` +
          `${stats ? `<div class="cnui-com-stats">${comEsc(stats)}</div>` : ''}` +
        `</div>` +
      `</div>` +
      `<footer class="cnui-com-kbar"><span class="cnui-com-kbar-heart" aria-hidden="true">♡</span><div class="cnui-com-kbar-price"><strong>${comEsc(price)}</strong>${offerText ? `<small>${comEsc(offerText)}</small>` : ''}</div><span class="cnui-com-cta">${ctaText}</span></footer>` +
      `</section>`;
  }

  // --- 3. Karrot Neighborhood Life (List & Detail) ---
  function renderKarrotLife(meta, bodyLines, parsed) {
    const { opts, rest, theme } = parsed;
    const region = opts['동네'] || opts['지역'] || rest[0] || '역삼동';
    const postTitle = opts['게시글'] || opts['post'] || '';
    const themeCls = theme === 'light' ? ' cnui-com-theme-light' : '';

    if (postTitle) {
      let topic = opts['분류'] || opts['카테고리'] || opts['태그'] || '';
      let cleanTitle = postTitle;
      const tm = /^\[([^\]]+)\]\s*(.+)$/.exec(cleanTitle);
      if (tm) { if (!topic) topic = tm[1].trim(); cleanTitle = tm[2].trim(); }
      if (!topic) {
        const found = rest.find(r => /^(?:동네질문|동네맛집|분실[·.]실종|동네소식|일상|취미생활|생활정보|동네사진전|건강|반려동물)$/.test(r));
        topic = found || '동네생활';
      }
      let author = opts['작성자'] || opts['닉네임'] || '';
      let cert = opts['인증'] || '';
      let stamp = opts['시각'] || opts['시간'] || '방금 전';
      let likes = opts['공감'] || '';
      const bodyParts = [];
      const comments = [];
      let inComments = false;
      let lifeNaiOrd = 0;

      const parseKarrotWho = (a) => {
        let who = String(a || '').trim(), cMeta = '';
        const pm = /^(.+?)\(([^()]+)\)$/.exec(who);
        if (pm) { who = pm[1].trim(); cMeta = pm[2].trim(); }
        return { who, cMeta };
      };
      const pushKarrotComment = (rawAuthor, isReply, rawBody) => {
        const seeds = [];
        if (author) seeds.push(author);
        for (let ci = Math.max(0, comments.length - 6); ci < comments.length; ci++) {
          seeds.push(comments[ci].rawAuthor || comments[ci].who);
        }
        const items = typeof cnuiSplitInlineCommunityReplies === 'function'
          ? cnuiSplitInlineCommunityReplies(rawAuthor, isReply, rawBody, seeds)
          : [{ reply: isReply, author: rawAuthor, text: rawBody }];
        for (const it of items) {
          const { who, cMeta } = parseKarrotWho(it.author);
          comments.push({ isReply: !!it.reply, who, cMeta, rawAuthor: it.author, body: String(it.text || '').trim() });
        }
      };
      const renderKarrotCommentBody = (text) => {
        const raw = String(text || '');
        if (cnuiHasIllustCandidate(raw) && typeof CNUI_ILLUST_TAG_RE !== 'undefined') {
          const re = cnuiIllustScanRe();
          let cursor = 0, out = '', m;
          while ((m = re.exec(raw))) {
            if (!m[0].includes('🖼') && !parseCnuiIllustTag(m[0], { allowLegacy: true })) continue;
            const before = raw.slice(cursor, m.index);
            if (before) out += comText(before);
            out += renderCnuiIllustSlot(m[0], {
              platformId: 'karrot',
              layout: 'inline',
              defaultRatio: 'mild_wide',
              ordinal: lifeNaiOrd++,
            });
            cursor = m.index + m[0].length;
          }
          if (cursor > 0) {
            const tail = raw.slice(cursor);
            if (tail) out += comText(tail);
            return out;
          }
        }
        return comText(raw);
      };

      for (const raw of bodyLines) {
        const s = raw.trimEnd();
        const t = s.trim();
        if (!t) { if (!inComments && bodyParts.length) bodyParts.push('<div class="cnui-com-gap"></div>'); continue; }
        if (parseCnuiIllustTag(t, { allowLegacy: true })) {
          if (inComments && comments.length) {
            const prev = comments[comments.length - 1];
            prev.body = prev.body ? prev.body + '\n' + t : t;
          } else {
            bodyParts.push(renderCnuiIllustSlot(t, {
              platformId: 'karrot',
              layout: 'inline',
              defaultRatio: 'square',
              ordinal: lifeNaiOrd++,
            }));
          }
          continue;
        }
        if (/^\[댓글\]$/.test(t)) { inComments = true; continue; }
        if (!inComments && !bodyParts.length) {
          const authM = /^작성자\s*[:：]\s*(.+)$/.exec(t);
          if (authM) {
            const v = authM[1].trim();
            const cm = /^(.+?)\s*[|(·]\s*([^|)]*인증[^|)]*)\)?$/.exec(v);
            if (cm) { author = cm[1].trim(); cert = cm[2].trim(); } else author = v;
            continue;
          }
          const certM = /^인증\s*[:：]\s*(.+)$/.exec(t);
          if (certM) { cert = certM[1].trim(); continue; }
          const timeM = /^(?:시각|시간|작성일)\s*[:：]\s*(.+)$/.exec(t);
          if (timeM) { stamp = timeM[1].trim(); continue; }
          const bodyM = /^본문\s*[:：]\s*([\s\S]*)$/.exec(t);
          if (bodyM) { if (bodyM[1].trim()) bodyParts.push(`<p class="cnui-com-p">${comText(bodyM[1].trim())}</p>`); continue; }
        }
        const repM = /^(--?)\s+([^:：\r\n]+?)\s*[:：]\s*([\s\S]*)$/.exec(t);
        if (repM && (inComments || repM[3].trim())) {
          inComments = true;
          pushKarrotComment(repM[2].trim(), repM[1] === '--', repM[3].trim());
          continue;
        }
        if (inComments || comments.length) {
          const creM = /^(?:ㄴ|↳|→|Re\s*[:：]|답글\s*[:：]|대댓글\s*[:：])\s*([^:：\r\n]{1,36})\s*[:：]\s*([\s\S]*)$/i.exec(t);
          if (creM) {
            inComments = true;
            pushKarrotComment(creM[1].trim(), true, creM[2].trim());
            continue;
          }
          if (inComments) {
            const bulM = /^[•●◦*]\s+([^:：\r\n]{1,36})\s*[:：]\s*([\s\S]*)$/.exec(t);
            if (bulM) {
              pushKarrotComment(bulM[1].trim(), false, bulM[2].trim());
              continue;
            }
          }
        }
        if (inComments && comments.length) {
          const prev = comments[comments.length - 1];
          prev.body = prev.body ? prev.body + '\n' + t : t;
        } else {
          bodyParts.push(`<p class="cnui-com-p">${comText(t)}</p>`);
        }
      }

      const certLabel = cert ? (/인증/.test(cert) ? cert : `인증 ${cert}`) : '인증 8회';
      const commentsHtml = comments.length
        ? `<div class="cnui-com-kcmt-list"><div class="cnui-com-kcmt-head">댓글 ${comments.length}</div>` +
          comments.map(c => `<div class="cnui-com-kcmt${c.isReply ? ' is-reply' : ''}"><div class="cnui-com-kcmt-top"><strong>${comEsc(c.who)}</strong>${c.cMeta ? `<small>${comEsc(c.cMeta)}</small>` : ''}</div><div class="cnui-com-kcmt-body">${renderKarrotCommentBody(c.body)}</div></div>`).join('') +
          `</div>`
        : '';

      return `<section class="cnui-com cnui-com-karrot cnui-com-karrot-life cnui-com-mobile-default${themeCls}" aria-label="당근 동네생활 ${comEsc(cleanTitle)}">` +
        `<header class="cnui-com-head"><span class="cnui-com-brand"><i class="cnui-sp cnui-sp-com-karrot" aria-hidden="true"></i><strong>동네생활</strong></span><span class="cnui-com-head-tag">${comEsc(region)}</span></header>` +
        `<div class="cnui-com-klife-post">` +
          `<span class="cnui-com-topic-chip">${comEsc(topic)}</span>` +
          `<div class="cnui-com-klife-author"><span class="cnui-com-av" aria-hidden="true">${comEsc((author || '이웃').slice(0, 1).toUpperCase())}</span><div><strong>${comEsc(author || '동네이웃')}</strong><small>${comEsc(region)} · ${comEsc(certLabel)} · ${comEsc(stamp)}</small></div></div>` +
          `<h3 class="cnui-com-title">${comInline(cleanTitle)}</h3>` +
          `<div class="cnui-com-desc">${bodyParts.join('')}</div>` +
          `<div class="cnui-com-klife-bar"><span>👍 공감${likes ? ' ' + comEsc(likes) : ''}</span><span>💬 댓글 ${comments.length}</span><span>🔖 저장</span></div>` +
        `</div>${commentsHtml}</section>`;
    }

    // Neighborhood Life List
    const rows = [];
    for (const raw of bodyLines) {
      const cleaned = raw.trim().replace(/^-\s*/, '');
      if (!cleaned) continue;
      const parts = cleaned.split(/[|｜]/).map(x => x.trim()).filter(Boolean);
      if (!parts.length) continue;
      let topic = '동네생활', title = parts[0], author = '', cert = '', stamp = '', stats = '';
      const tm = /^\[([^\]]+)\]\s*(.+)$/.exec(title);
      if (tm) {
        topic = tm[1].trim();
        title = tm[2].trim();
        for (const p of parts.slice(1)) {
          if (/인증/.test(p)) cert = p;
          else if (/(?:공감|댓글|조회|👍|💬)/.test(p)) stats = stats ? `${stats} · ${p}` : p;
          else if (/(?:방금|분\s*전|시간\s*전|어제|\d{1,2}:\d{2})/.test(p)) stamp = p;
          else if (!author) author = p;
          else if (!stamp) stamp = p;
        }
      } else if (parts.length >= 2 && /^(?:동네질문|동네맛집|분실[·.]실종|동네소식|일상|취미생활|생활정보|동네사진전|건강|반려동물|질문|맛집)$/.test(parts[0])) {
        topic = parts[0];
        title = parts[1];
        for (const p of parts.slice(2)) {
          if (/인증/.test(p)) cert = p;
          else if (/(?:공감|댓글|조회|👍|💬)/.test(p)) stats = stats ? `${stats} · ${p}` : p;
          else if (/(?:방금|분\s*전|시간\s*전|어제|\d{1,2}:\d{2})/.test(p)) stamp = p;
          else if (!author) author = p;
          else if (!stamp) stamp = p;
        }
      } else {
        for (const p of parts.slice(1)) {
          if (/인증/.test(p)) cert = p;
          else if (/(?:공감|댓글|조회|👍|💬)/.test(p)) stats = stats ? `${stats} · ${p}` : p;
          else if (/(?:방금|분\s*전|시간\s*전|어제|\d{1,2}:\d{2})/.test(p)) stamp = p;
          else if (!author) author = p;
          else if (!stamp) stamp = p;
        }
      }
      const metaLine = [author, cert || region, stamp].filter(Boolean).join(' · ');
      rows.push(
        `<article class="cnui-com-klife-item"><span class="cnui-com-topic-chip">${comEsc(topic)}</span>` +
        `<div class="cnui-com-klife-title">${comInline(title)}</div>` +
        `<div class="cnui-com-klife-foot"><span>${comEsc(metaLine)}</span>${stats ? `<b>${comEsc(stats)}</b>` : ''}</div></article>`
      );
    }
    if (!rows.length) return null;
    return `<section class="cnui-com cnui-com-karrot cnui-com-karrot-life cnui-com-mobile-default${themeCls}" aria-label="당근 동네생활 ${comEsc(region)}">` +
      `<header class="cnui-com-head"><span class="cnui-com-brand"><i class="cnui-sp cnui-sp-com-karrot" aria-hidden="true"></i><strong>동네생활 · ${comEsc(region)}</strong></span><span class="cnui-com-head-tag">이웃 소식</span></header>` +
      `<div class="cnui-com-klife-list">${rows.join('')}</div></section>`;
  }

  // --- 4. Shopping Malls (Coupang / Amazon / Naver Shopping / Musinsa) ---
  function mallBrandInfo(kind, opts, flags, head) {
    if (kind === 'coupang' && /아마존|Amazon/i.test(head || '')) {
      return {
        name: 'amazon',
        cls: 'cnui-com-amazon',
        badge: flags.has('rocket') || /prime|프라임/i.test(opts['배송'] || '')
          ? `<span class="cnui-com-badge is-rocket"><i class="cnui-sp cnui-sp-com-rocket" aria-hidden="true"></i>Prime</span>`
          : '',
      };
    }
    if (kind === 'coupang') {
      return {
        name: 'COUPANG',
        cls: 'cnui-com-coupang',
        badge: flags.has('rocket') || opts['배송']?.includes('로켓')
          ? `<span class="cnui-com-badge is-rocket"><i class="cnui-sp cnui-sp-com-rocket" aria-hidden="true"></i>${comEsc(opts._rocketLabel || opts['배송'] || '로켓배송')}</span>`
          : '',
      };
    }
    if (kind === 'navershop') {
      return {
        name: 'NAVER Shopping',
        cls: 'cnui-com-navershop',
        badge: flags.has('npay') || opts['페이'] || opts['적립']
          ? `<span class="cnui-com-badge is-npay"><i class="cnui-sp cnui-sp-com-npay" aria-hidden="true"></i>네이버페이</span>`
          : '',
      };
    }
    return {
      name: 'MUSINSA',
      cls: 'cnui-com-musinsa',
      badge: flags.has('freeship') ? `<span class="cnui-com-badge is-musinsa">${comEsc(opts._shipLabel || '무료배송')}</span>` : '',
    };
  }

  function renderMallOrderHistory(meta, bodyLines, parsed) {
    const { opts, flags, rest, theme } = parsed;
    const brand = mallBrandInfo(meta.kind, opts, flags, meta.head);
    const modeTitle = rest.find(r => /(?:주문|배송)/i.test(r)) || '주문·배송 내역';
    const dateStr = opts['날짜'] || opts['주문일'] || opts['일시'] || rest.find(r => /\d{2,4}[./-]\d{1,2}/.test(r)) || '';
    const orderNo = opts['주문번호'] || opts['번호'] || '';

    const rows = [];
    const notes = [];
    let maxStep = /완료/.test(modeTitle) ? 0 : /배송/.test(modeTitle) ? 2 : 1;

    for (const raw of bodyLines) {
      const s = raw.trim();
      if (!s) continue;
      const bNote = /^\[(배송지|주소|결제|송장|운송장|안내|요청사항)\s*[:：]\s*([^\]]+)\]$/i.exec(s);
      if (bNote) { notes.push([bNote[1], bNote[2].trim()]); continue; }
      const cleaned = s.replace(/^-\s*/, '');
      const parts = cleaned.split(/[|｜]/).map(x => x.trim()).filter(Boolean);
      if (!parts.length) continue;
      const item = parts[0];
      let optQty = '', price = '', status = '';
      if (parts.length >= 4) {
        optQty = parts[1]; price = parts[2]; status = parts[3];
      } else if (parts.length === 3) {
        optQty = parts[1];
        if (/[원₩]|\d{3,}/.test(parts[2])) price = parts[2]; else status = parts[2];
      } else if (parts.length === 2) {
        if (/[원₩]|\d{3,}/.test(parts[1])) price = parts[1]; else status = parts[1];
      }
      if (/배송\s*완료|도착\s*완료|구매\s*확정/.test(status)) maxStep = Math.max(maxStep, 3);
      else if (/배송\s*중|출고|집하|이동/.test(status)) maxStep = Math.max(maxStep, 2);
      else if (/준비|포장/.test(status)) maxStep = Math.max(maxStep, 1);
      const stCls = /완료|확정/.test(status) ? 'is-done' : /배송\s*중|출고/.test(status) ? 'is-shipping' : /취소|반품/.test(status) ? 'is-cancel' : 'is-prep';
      rows.push(
        `<div class="cnui-com-orow"><div class="cnui-com-orow-main"><strong>${comInline(item)}</strong>${optQty ? `<small>${comEsc(optQty)}</small>` : ''}</div>` +
        `<div class="cnui-com-orow-right">${price ? `<b>${comEsc(price)}</b>` : ''}${status ? `<span class="cnui-com-ost ${stCls}">${comEsc(status)}</span>` : ''}</div></div>`
      );
    }
    if (!rows.length) return null;

    const steps = ['결제완료', '상품준비', '배송중', '배송완료'];
    const stepBar = `<div class="cnui-com-steps"><span class="cnui-com-steps-ic"><i class="cnui-sp cnui-sp-com-cart" aria-hidden="true"></i></span>${steps.map((st, idx) => `<span class="cnui-com-step${idx <= maxStep ? ' is-done' : ''}${idx === maxStep ? ' is-now' : ''}">${st}</span>`).join('')}</div>`;
    const notesHtml = notes.map(([k, v]) => `<div class="cnui-com-note"><b>${comEsc(k)}</b><span>${comText(v)}</span></div>`).join('');
    const themeCls = theme === 'light' ? ' cnui-com-theme-light' : '';

    return `<section class="cnui-com ${brand.cls} cnui-com-order${themeCls}" aria-label="${comEsc(brand.name)} ${comEsc(modeTitle)}">` +
      `<header class="cnui-com-head"><span class="cnui-com-brand"><strong>${comEsc(brand.name)}</strong></span><span class="cnui-com-head-tag">${comEsc(modeTitle)}</span></header>` +
      `<div class="cnui-com-order-meta"><span>${comEsc(dateStr || '최근 주문')}</span>${orderNo ? `<small>주문번호 ${comEsc(orderNo)}</small>` : ''}${brand.badge}</div>` +
      `${stepBar}<div class="cnui-com-olist">${rows.join('')}</div>${notesHtml}</section>`;
  }

  function renderMallProduct(meta, bodyLines, parsed) {
    const { opts, flags, rest, theme } = parsed;
    const brand = mallBrandInfo(meta.kind, opts, flags, meta.head);
    let store = opts['스토어'] || opts['브랜드'] || opts['판매자'] || '';
    let title = opts['상품'] || opts['상품명'] || opts['제목'] || '';
    if (meta.kind === 'navershop' || meta.kind === 'musinsa') {
      if (!store && !title && rest.length >= 2) { store = rest[0]; title = rest[1]; }
      else if (!title && rest.length >= 1) { title = rest[0]; }
    } else {
      if (!title && rest.length >= 1) title = rest[0];
      if (!store && rest.length >= 2) store = rest[1];
    }
    if (!title) title = '상품 상세';

    const priceStr = opts['가격'] || opts['판매가'] || opts['할인가'] || '';
    const origStr = opts['원가'] || opts['정가'] || '';
    let discountStr = opts['할인'] || opts['할인율'] || '';
    if (!discountStr && priceStr && origStr) {
      const pNum = comParseWon(priceStr);
      const oNum = comParseWon(origStr);
      if (Number.isFinite(pNum) && Number.isFinite(oNum) && oNum > pNum && oNum > 0) {
        const pct = Math.round((1 - pNum / oNum) * 100);
        if (pct > 0 && pct < 100) discountStr = `${pct}%`;
      }
    }
    const rating = opts['별점'] || opts['평점'] || '';
    const reviewCnt = opts['리뷰'] || opts['후기'] || '';
    const pointStr = opts['적립'] || opts['포인트'] || '';
    const shipInfo = opts['배송'] || opts._shipLabel || '';

    const descs = [];
    const options = [];
    const mediaParts = [];
    const reviews = [];
    for (const raw of bodyLines) {
      const s = raw.trimEnd();
      const t = s.trim();
      if (!t) continue;
      if (parseCnuiIllustTag(t, { allowLegacy: true })) {
        mediaParts.push(renderCnuiIllustSlot(t, {
          platformId: meta.cfgKey,
          layout: 'inline',
          defaultRatio: 'square',
          ordinal: mediaParts.length,
        }));
        continue;
      }
      const descM = /^\[설명\s*[:：]\s*([\s\S]+?)\]$/.exec(t);
      if (descM) { descs.push(descM[1].trim()); continue; }
      const optM = /^\[옵션\s*[:：]\s*([\s\S]+?)\]$/.exec(t);
      if (optM) { options.push(...optM[1].split(/[,/|]/).map(x => x.trim()).filter(Boolean)); continue; }
      const extraM = /^\[(배송|혜택|안내)\s*[:：]\s*([\s\S]+?)\]$/.exec(t);
      if (extraM) { descs.push(`${extraM[1]}: ${extraM[2].trim()}`); continue; }

      const revM = /^(--?)\s+([^:：\r\n]+?)\s*[:：]\s*([\s\S]+)$/.exec(t);
      if (revM) {
        const isSeller = revM[1] === '--';
        let who = revM[2].trim(), stars = '', optTag = '';
        const pm = /^(.+?)\(([^()]+)\)$/.exec(who);
        if (pm) {
          who = pm[1].trim();
          for (const seg of pm[2].split(/[|｜]/).map(x => x.trim()).filter(Boolean)) {
            if (/^[★☆⭐]+$/.test(seg) || /^\d(?:\.\d)?\s*점?$/.test(seg)) stars = seg;
            else optTag = optTag ? `${optTag} · ${seg.replace(/^옵션\s*[=:：]\s*/, '')}` : seg.replace(/^옵션\s*[=:：]\s*/, '');
          }
        }
        if (isSeller && reviews.length) {
          reviews[reviews.length - 1].replies.push({ who, body: revM[3].trim() });
        } else {
          reviews.push({ who, stars, optTag, body: revM[3].trim(), replies: [] });
        }
        continue;
      }

      if (/^(?:<|<!--|\{\{|⟬|<삽화확인>)/.test(t)) {
        const emb = comText(t);
        if (emb !== comEsc(t)) { mediaParts.push(emb); continue; }
      }
      if (reviews.length) {
        reviews[reviews.length - 1].body += '\n' + t;
      } else {
        descs.push(t);
      }
    }

    const mediaHtml = mediaParts.length ? `<div class="cnui-com-media">${mediaParts.join('')}</div>` : '';
    const ratingHtml = (rating || reviewCnt)
      ? `<div class="cnui-com-rating"><i class="cnui-sp cnui-sp-com-star" aria-hidden="true"></i>${rating ? `<strong>${comEsc(rating)}</strong>` : ''}${reviewCnt ? `<small>(${comEsc(reviewCnt)})</small>` : ''}</div>`
      : '';
    const priceBlock =
      `<div class="cnui-com-price-box">` +
      `${origStr ? `<div class="cnui-com-orig">${comEsc(origStr)}</div>` : ''}` +
      `<div class="cnui-com-price-row">${discountStr ? `<em class="cnui-com-disc">${comEsc(discountStr)}</em>` : ''}<strong class="cnui-com-price">${comEsc(priceStr || '가격 문의')}</strong></div>` +
      `${(pointStr || shipInfo) ? `<div class="cnui-com-benefit">${pointStr ? `<span>적립 ${comEsc(pointStr)}</span>` : ''}${shipInfo ? `<span>${comEsc(shipInfo)}</span>` : ''}</div>` : ''}` +
      `</div>`;
    const optHtml = options.length
      ? `<div class="cnui-com-opts"><span>옵션</span><div class="cnui-com-opt-chips">${options.map(o => `<span class="cnui-com-opt-chip">${comEsc(o)}</span>`).join('')}</div></div>`
      : '';
    const descHtml = descs.length
      ? `<div class="cnui-com-desc">${descs.map(d => `<p class="cnui-com-p">${comText(d)}</p>`).join('')}</div>`
      : '';
    const reviewHtml = reviews.length
      ? `<details class="cnui-com-reviews" open><summary class="cnui-com-rev-toggle">구매 후기 (${reviews.length})</summary><div class="cnui-com-rev-list">` +
        reviews.map(r => {
          const repHtml = r.replies.map(rp => `<div class="cnui-com-rev-reply"><b>${comEsc(rp.who)}</b><div>${comText(rp.body)}</div></div>`).join('');
          return `<article class="cnui-com-rev"><div class="cnui-com-rev-top"><strong>${comEsc(r.who)}</strong>${r.stars ? `<span class="cnui-com-rev-stars">${comEsc(r.stars)}</span>` : ''}${r.optTag ? `<small>${comEsc(r.optTag)}</small>` : ''}</div><div class="cnui-com-rev-body">${comText(r.body)}</div>${repHtml}</article>`;
        }).join('') +
        `</div></details>`
      : '';

    const themeCls = theme === 'light' ? ' cnui-com-theme-light' : '';
    const hasSide = !!mediaHtml;
    return `<section class="cnui-com ${brand.cls} cnui-com-product${themeCls}" aria-label="${comEsc(brand.name)} ${comEsc(title)}">` +
      `<header class="cnui-com-head"><span class="cnui-com-brand"><strong>${comEsc(brand.name)}</strong></span>${store ? `<span class="cnui-com-head-tag">${comEsc(store)}</span>` : ''}</header>` +
      `<div class="${hasSide ? 'cnui-com-grid' : 'cnui-com-stack'}">` +
        `${mediaHtml ? `<div class="cnui-com-col-side">${mediaHtml}</div>` : ''}` +
        `<div class="cnui-com-col-main">` +
          `<div class="cnui-com-badges">${brand.badge}${ratingHtml}</div>` +
          `<h3 class="cnui-com-title">${comInline(title)}</h3>` +
          `${priceBlock}${optHtml}${descHtml}` +
        `</div>` +
      `</div>` +
      `${reviewHtml}` +
      `<footer class="cnui-com-pbar"><span class="cnui-com-cart-btn"><i class="cnui-sp cnui-sp-com-cart" aria-hidden="true"></i>장바구니</span><span class="cnui-com-cta">바로 구매하기</span></footer>` +
      `</section>`;
  }

  function renderCommerceBlock(meta, bodyLines) {
    const parsed = comKV(meta.fields);
    if (meta.kind === 'karrot-life') {
      return renderKarrotLife(meta, bodyLines, parsed);
    }
    if (meta.kind === 'karrot') {
      const isDetail = !!(
        parsed.opts['가격'] || parsed.opts['금액'] || parsed.opts['상태'] || parsed.opts['온도'] || parsed.opts['매너온도'] ||
        parsed.opts['상품'] || parsed.opts['제목'] || parsed.flags.has('offer') || parsed.flags.has('nooffer') || parsed.flags.has('free') ||
        parsed.rest.length >= 2
      );
      return isDetail ? renderKarrotDetail(meta, bodyLines, parsed) : renderKarrotList(meta, bodyLines, parsed);
    }
    const isOrder = parsed.rest.some(r => /^(?:주문내역|주문\s*내역|배송조회|배송\s*조회|주문완료|주문\s*완료|주문배송|주문목록|orders?|delivery|shipping)$/i.test(r)) || !!(parsed.opts['주문번호'] && !parsed.opts['가격']);
    return isOrder ? renderMallOrderHistory(meta, bodyLines, parsed) : renderMallProduct(meta, bodyLines, parsed);
  }

  function renderCommerceUI(text) {
    if (typeof text !== 'string' || !/[\[［]/.test(text) || !COM_QUICK_RE.test(text)) return text;
    const lines = text.replace(/\r\n?/g, '\n').match(/[^\n]*\n|[^\n]+$/g) || [];
    const out = [];
    const isComSpecial = s => /^--?\s+/.test(s) || /^\[(?:설명|옵션|배송|혜택|안내|배송지|주소|결제|송장|운송장|요청사항|댓글)\s*(?:[:：]|])/i.test(s) || !!parseCnuiIllustTag(s, { allowLegacy: true });
    const isOtherBlock = s => (
      isAnyCnuiBlockBoundary(s) ||
      COM_OTHER_HEADER_RE.test(s)
    );

    for (let i = 0; i < lines.length;) {
      const meta = parseCommerceHeader(lines[i]);
      if (!meta || !enabled('commerce', meta.cfgKey)) {
        out.push(lines[i++]);
        continue;
      }
      const parsedHead = comKV(meta.fields);
      const isPostBlock = meta.kind === 'karrot-life' && !!(parsedHead.opts['게시글'] || parsedHead.opts['post']);
      const isDetailLike = isPostBlock ||
        (meta.kind === 'karrot' && !!(parsedHead.opts['가격'] || parsedHead.opts['금액'] || parsedHead.opts['상태'] || parsedHead.opts['온도'] || parsedHead.rest.length >= 2)) ||
        (meta.kind !== 'karrot' && meta.kind !== 'karrot-life' && !parsedHead.rest.some(r => /^(?:주문내역|배송조회|주문완료|주문배송|주문목록|orders?|delivery|shipping)$/i.test(r)));

      let j = i + 1;
      const bodyLines = [];
      let empty = 0;
      let doubleSpaced = false;

      while (j < lines.length) {
        const rawTrim = lines[j].trim();
        if (isPostBlock && CNUI_COMMUNITY_END_RE.test(rawTrim)) {
          j++;
          break;
        }
        if (!rawTrim) {
          empty++;
          if (j === i + 1 && empty === 1) doubleSpaced = true;
          if (isPostBlock) {
            bodyLines.push('');
            j++;
            continue;
          }
          if (empty === 1 && j + 1 < lines.length) {
            const peek = cnuiUnwrapLine(lines[j + 1].trim());
            if (peek && !/^#{1,6}\s+|^-{3,}$|^```/.test(peek) && !isOtherBlock(peek) && (isComSpecial(peek) || (isDetailLike && (doubleSpaced || bodyLines.length === 0 || consumeForeignEmbedLines(lines, j + 1))))) {
              if (isDetailLike) bodyLines.push('');
              j++;
              continue;
            }
          }
          break;
        }
        const cur = cnuiUnwrapLine(rawTrim);
        if (isOtherBlock(cur)) break;

        const emb = consumeForeignEmbedLines(lines, j);
        if (emb) {
          if (isDetailLike || isPostBlock) {
            empty = 0;
            bodyLines.push(emb.raw);
            j = emb.endIdx + 1;
            continue;
          }
          if (bodyLines.length) {
            const nextCur = cnuiUnwrapLine(lines[emb.endIdx + 1] || '');
            if (nextCur && /^--?\s+/.test(nextCur)) {
              bodyLines[bodyLines.length - 1] += '\n' + emb.raw;
              j = emb.endIdx + 1;
              continue;
            }
          }
        }

        if (isComSpecial(cur) || isDetailLike || isPostBlock) {
          empty = 0;
          bodyLines.push(isComSpecial(cur) || cur !== rawTrim ? cur : lines[j].replace(/[\r\n]+$/, ''));
          j++;
          continue;
        }
        break;
      }

      while (bodyLines.length && !bodyLines[bodyLines.length - 1].trim()) bodyLines.pop();
      const allowSolo = isDetailLike && !isPostBlock;
      if (!bodyLines.length && !allowSolo) {
        out.push(lines[i++]);
        continue;
      }
      const rendered = renderCommerceBlock(meta, bodyLines);
      if (!rendered) {
        out.push(lines[i++]);
        continue;
      }
      const trailing = lines[j - 1].endsWith('\n') ? '\n' : '';
      out.push(rendered + trailing);
      i = j;
    }
    return out.join('');
  }
