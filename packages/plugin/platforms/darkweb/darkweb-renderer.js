  // Phase 5 Stage 2 (v0.4.5): Dark Web (.onion) Dedicated UI Renderer (Strictly Fictional Safe RP UI)
  // 3 Platforms: dwforum (Anonymous PGP Forum) · dwmarket (Escrow Market List/Detail) · dwleak (Classified Leak + Zero-Lag Redaction)
  // Pure PNG sprites + Zero-Lag <details> + formatWithForeignEmbeds() + full x-risu- CSS.
  const dwEsc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const dwText = s => formatWithForeignEmbeds(s, seg => dwEsc(seg).replace(/\r?\n/g, '<br>'));
  const dwHash = (s, seed = 2166136261) => {
    let h = seed >>> 0;
    const str = String(s || '');
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619) >>> 0;
    return h >>> 0;
  };
  const DW_BASE32 = 'abcdefghijklmnopqrstuvwxyz234567';

  function dwOnionAddress(seedText, slug) {
    let host = '';
    for (let k = 0; k < 4; k++) {
      let v = dwHash(`${seedText}|dwonion|${k}`, 2166136261 ^ (k * 2654435761));
      for (let j = 0; j < 4; j++) host += DW_BASE32[(v >>> (j * 5)) & 31];
    }
    const clean = String(slug || 'index').replace(/[^a-z0-9/_-]/gi, '').slice(0, 20);
    return `http://${host}...onion/${clean || 'index'}`;
  }

  function dwKeyFingerprint(seedText) {
    const a = dwHash(`${seedText}|fp1`, 0x811c9dc5).toString(16).toUpperCase().padStart(8, '0');
    const b = dwHash(`${seedText}|fp2`, 0x9e3779b9).toString(16).toUpperCase().padStart(8, '0');
    return `0x${a.slice(0, 4)}…${b.slice(4, 8)}`;
  }

  function dwFakeSha256(seedText) {
    let hex = '';
    for (let i = 0; i < 8; i++) {
      hex += dwHash(`${seedText}|sha|${i}`, (0x6a09e667 + i * 0x517cc1b7) >>> 0).toString(16).padStart(8, '0');
    }
    return hex;
  }

  function dwLeakSegment(seg) {
    const escaped = dwEsc(seg);
    const withRedactions = escaped
      .replace(/\[검열\s*[:：|]\s*([^\]]+?)\]/g, (_, hidden) => `<details class="cnui-dw-redact"><summary class="cnui-dw-redact-mask">██████</summary><span class="cnui-dw-redact-text">${hidden}</span></details>`)
      .replace(/\|\|([^|\r\n]+?)\|\|/g, (_, hidden) => `<details class="cnui-dw-redact"><summary class="cnui-dw-redact-mask">██████</summary><span class="cnui-dw-redact-text">${hidden}</span></details>`);
    return withRedactions.replace(/\r?\n/g, '<br>');
  }

  function dwLeakText(s) {
    return formatWithForeignEmbeds(s, dwLeakSegment);
  }

  function dwIsStandaloneIllust(line) {
    return typeof parseCnuiIllustTag === 'function' && Boolean(parseCnuiIllustTag(line, { allowLegacy: true }));
  }

  function dwRenderInlineWithIllust(raw, platformId, ordRef, textFn = dwText) {
    const src = String(raw ?? '');
    if (
      typeof cnuiHasIllustCandidate === 'function' &&
      typeof cnuiIllustScanRe === 'function' &&
      typeof renderCnuiIllustSlot === 'function' &&
      cnuiHasIllustCandidate(src)
    ) {
      const re = cnuiIllustScanRe();
      let cursor = 0;
      let out = '';
      let m;
      while ((m = re.exec(src))) {
        if (!m[0].includes('🖼') && (typeof parseCnuiIllustTag !== 'function' || !parseCnuiIllustTag(m[0], { allowLegacy: true }))) {
          continue;
        }
        const before = src.slice(cursor, m.index).replace(/(?:\r?\n)+$/, '');
        if (before) out += textFn(before);
        out += renderCnuiIllustSlot(m[0], {
          platformId,
          layout: 'inline',
          defaultRatio: 'mild_wide',
          ordinal: ordRef.n++,
        });
        cursor = m.index + m[0].length;
      }
      if (cursor > 0) {
        const tail = src.slice(cursor).replace(/^(?:\r?\n)+/, '');
        if (tail) out += textFn(tail);
        return out;
      }
    }
    return textFn(src);
  }

  function dwRenderBodyBlocks(paras, platformId, ordRef, textFn = dwText) {
    const out = [];
    const canIllust = typeof renderCnuiIllustSlot === 'function';
    for (const p of paras) {
      if (canIllust && dwIsStandaloneIllust(p)) {
        out.push(`<div class="cnui-dw-illust">${renderCnuiIllustSlot(p, {
          platformId,
          layout: 'inline',
          defaultRatio: 'mild_wide',
          ordinal: ordRef.n++,
        })}</div>`);
        continue;
      }
      if (
        canIllust &&
        typeof cnuiHasIllustCandidate === 'function' &&
        typeof cnuiIllustScanRe === 'function' &&
        cnuiHasIllustCandidate(p)
      ) {
        const re = cnuiIllustScanRe();
        let cursor = 0;
        let matched = false;
        let m;
        while ((m = re.exec(p))) {
          if (!m[0].includes('🖼') && (typeof parseCnuiIllustTag !== 'function' || !parseCnuiIllustTag(m[0], { allowLegacy: true }))) {
            continue;
          }
          matched = true;
          const before = p.slice(cursor, m.index).trim();
          if (before) out.push(`<p class="cnui-dw-para">${textFn(before)}</p>`);
          out.push(`<div class="cnui-dw-illust">${renderCnuiIllustSlot(m[0], {
            platformId,
            layout: 'inline',
            defaultRatio: 'mild_wide',
            ordinal: ordRef.n++,
          })}</div>`);
          cursor = m.index + m[0].length;
        }
        if (matched) {
          const tail = p.slice(cursor).trim();
          if (tail) out.push(`<p class="cnui-dw-para">${textFn(tail)}</p>`);
          continue;
        }
      }
      out.push(`<p class="cnui-dw-para">${textFn(p)}</p>`);
    }
    return out.join('');
  }

  function dwParseForumCommentLine(trimmed, postAuthor, replies) {
    if (typeof cnuiParseCommunityCommentLine === 'function') {
      return cnuiParseCommunityCommentLine(trimmed, postAuthor, replies);
    }
    if (dwIsStandaloneIllust(trimmed)) {
      if (replies.length) {
        replies[replies.length - 1].text += '\n' + trimmed;
        return true;
      }
      return false;
    }
    let reply = false;
    let user = '';
    let text = '';
    let m = /^(--?)\s+([^:：]+?)\s*[:：]\s*(.*)$/.exec(trimmed);
    if (m) {
      reply = m[1] === '--';
      user = m[2].trim();
      text = m[3];
    } else if ((m = /^(?:ㄴ|↳|→|Re\s*[:：]|답글\s*[:：]|대댓글\s*[:：])\s*([^:：\r\n]{1,36})\s*[:：]\s*(.*)$/i.exec(trimmed))) {
      reply = true;
      user = m[1].trim();
      text = m[2];
    } else if ((m = /^[•●◦*]\s+([^:：\r\n]{1,36})\s*[:：]\s*(.*)$/.exec(trimmed))) {
      reply = false;
      user = m[1].trim();
      text = m[2];
    } else {
      return false;
    }
    if (!user) return false;
    if (typeof cnuiSplitInlineCommunityReplies === 'function') {
      const seeds = [postAuthor];
      for (let k = Math.max(0, replies.length - 6); k < replies.length; k++) seeds.push(replies[k].author);
      const split = cnuiSplitInlineCommunityReplies(user, reply, text, seeds);
      for (const item of split) replies.push(item);
    } else {
      replies.push({ reply, author: user, text });
    }
    return true;
  }

  const DW_HEADER_MAP = [
    ['dwforum', /^(?:다크웹\s*포럼|오니온\s*포럼|다크웹\s*게시판|Dark\s*web\s*Forum)$/i],
    ['dwmarket', /^(?:다크웹\s*마켓|다크웹\s*암시장|암시장|오니온\s*마켓|Dark\s*web\s*Market)$/i],
    ['dwleak', /^(?:기밀\s*문서|다크웹\s*폭로|유출\s*문서|기밀\s*유출|Classified)$/i],
  ];
  const DW_QUICK_RE = /[\[［](?:다크웹\s*포럼|오니온\s*포럼|다크웹\s*게시판|Dark\s*web\s*Forum|다크웹\s*마켓|다크웹\s*암시장|암시장|오니온\s*마켓|Dark\s*web\s*Market|기밀\s*문서|다크웹\s*폭로|유출\s*문서|기밀\s*유출|Classified)(?:\||｜|]|］)/i;
  const DW_END_RE = /^[\[［]\s*\/(?:게시글|스레드|문서|다크웹|포럼|마켓|기밀문서)\s*[\]］]$/i;
  const DW_OTHER_HEADER_RE = /^[\[［](?:치지직|CHZZK|SOOP|숲|Twitch|트위치|YouTube|유튜브|Kick|킥|TikTok|틱톡|디시인사이드|아카라이브|에펨코리아|펨코|네이버\s*카페|루리웹|더쿠|인벤|블라인드|에브리타임|에타|클리앙|뽐뿌|보배드림|네이트\s*판|Reddit|4chan|A챤네루|X[|｜]|Twitter[|｜]|인스타그램|Instagram|Patreon|알플레이|Pornhub|OnlyFans|카카오톡|라인|텔레그램|디스코드|당근|쿠팡|네이버\s*쇼핑|무신사|위버스|버블|스레드|블루스카이|네이버\s*블로그|티스토리|브런치|포스타입|픽시브|네이버\s*메일|Gmail|사내메일|ChatGPT|Gemini|Claude|Grok|비너스|나무위키|네이버\s*뉴스|다음\s*뉴스|네이버\s*검색|구글\s*검색|지식iN|스팀|웹툰|웹소설|넷플릭스|잡플래닛|채용공고|슬랙|노션|GitHub|깃허브|윈도우\s*팝업|맥\s*팝업|시스템\s*팝업|터미널|PowerShell|CMD|Character\.?AI|NovelAI|RisuAI)/i;

  function parseDarkwebHeader(line) {
    const clean = cnuiUnwrapLine(line);
    const m = /^(?:\[([^\[\]［］\r\n]+)\]|［([^\[\]［］\r\n]+)］)$/.exec(clean);
    if (!m) return null;
    const raw = (m[1] ?? m[2] ?? '').trim();
    const fields = raw.split(/[|｜]/).map(x => x.trim()).filter(Boolean);
    if (!fields.length) return null;
    const head = fields[0];
    let key = null;
    for (const [k, re] of DW_HEADER_MAP) {
      if (re.test(head)) { key = k; break; }
    }
    if (!key) return null;
    return { key, head, fields: fields.slice(1), raw };
  }

  function dwKV(fields) {
    const opts = {};
    const rest = [];
    for (const f of fields) {
      const kv = /^([^=:：]+?)\s*[=:：]\s*(.+)$/.exec(f);
      if (kv) {
        opts[kv[1].trim().replace(/\s+/g, '').toLowerCase()] = kv[2].trim();
      } else {
        rest.push(f);
      }
    }
    return { opts, rest };
  }

  function dwOnionBar(seed, slug, secLabel) {
    const url = dwOnionAddress(seed, slug);
    return `<div class="cnui-dw-onionbar"><i class="cnui-sp cnui-sp-pc-tor" aria-hidden="true"></i><span class="cnui-dw-onion-url">${dwEsc(url)}</span><span class="cnui-dw-sec-tag">${dwEsc(secLabel || 'TOR · E2E')}</span></div>`;
  }

  // --- 1. Dark Web Anonymous PGP Forum (Dual Mode: Board List + Post Detail) ---
  function renderDwForum(meta, bodyLines) {
    const { opts, rest } = dwKV(meta.fields);
    const board = rest[0] || opts['보드'] || opts['게시판'] || 'GENERAL';
    const explicitTitle = opts['게시글'] || opts['스레드'] || opts['제목'] || opts['post'] || opts['thread'] || '';
    const hasExplicitPostHeader = Boolean(explicitTitle);
    const threadTitle = explicitTitle || rest[1] || '';
    const pgpOpt = opts['pgp'] || '검증됨';
    const pgpVerified = !/^(?:미검증|없음|off|none|false|unverified)$/i.test(pgpOpt);
    const pgpBadge = pgpVerified
      ? `<span class="cnui-dw-badge cnui-dw-badge-pgp"><i class="cnui-sp cnui-sp-dw-pgp" aria-hidden="true"></i>PGP VERIFIED</span>`
      : `<span class="cnui-dw-badge cnui-dw-badge-muted">PGP UNSIGNED</span>`;

    // Board List Mode: no |게시글:/|스레드:/|제목:, rest.length <= 1, and all non-empty rows are `- 작성자: 제목 [댓글수]`
    if (!hasExplicitPostHeader && rest.length <= 1) {
      const listRows = [];
      let isListMode = true;
      for (let i = 0; i < bodyLines.length; i++) {
        const trimmed = bodyLines[i].trim();
        if (!trimmed) continue;
        if (DW_END_RE.test(trimmed)) break;
        if (
          /^\[댓글\]$/i.test(trimmed) ||
          /^\[PGP\s*서명\s*[:：]/i.test(trimmed) ||
          /^(?:작성자|본문|시각|시간|일시)\s*[:：]/.test(trimmed) ||
          dwIsStandaloneIllust(trimmed) ||
          consumeForeignEmbedLines(bodyLines, i)
        ) {
          isListMode = false;
          break;
        }
        const rowMatch = /^-\s+([^:：\r\n]+?)\s*[:：]\s*(.+)$/.exec(trimmed);
        if (!rowMatch) {
          isListMode = false;
          break;
        }
        const rawUser = rowMatch[1].trim();
        const rawTitle = rowMatch[2].trim();
        const cntMatch = /\s*(?:\[(?:댓글\s*)?(\d+)(?:\s*(?:댓글|개|replies?))?\]|\((?:댓글\s*)?(\d+)(?:\s*(?:댓글|개))?\))\s*$/i.exec(rawTitle);
        const replyCount = cntMatch ? Number(cntMatch[1] || cntMatch[2]) : null;
        const cleanTitle = cntMatch ? rawTitle.slice(0, cntMatch.index).trim() : rawTitle;
        listRows.push({ user: rawUser, title: cleanTitle || rawTitle, replyCount });
      }
      if (isListMode && listRows.length > 0) {
        const listSeed = `${board}|list|${listRows.length}`;
        const rowsHtml = listRows.map((row, idx) => {
          const cleanUser = row.user.replace(/\s*\(PGP\)\s*/i, '').trim() || 'Anon';
          const hasPgp = /\(PGP\)/i.test(row.user) || pgpVerified;
          const rFp = dwKeyFingerprint(`${cleanUser}|${idx}`);
          const rTime = `${String((23 - (idx % 12) + 24) % 24).padStart(2, '0')}:${String((dwHash(row.title + cleanUser) + idx * 7) % 60).padStart(2, '0')} UTC`;
          const cntHtml = row.replyCount !== null
            ? `<span class="cnui-dw-reply-cnt">[${dwEsc(row.replyCount)}]</span>`
            : '';
          return `<article class="cnui-dw-item cnui-dw-forum-row"><div class="cnui-dw-item-top"><span class="cnui-dw-item-title">${dwText(row.title)}</span>${cntHtml}</div><div class="cnui-dw-item-meta"><span class="cnui-dw-handle">${dwEsc(cleanUser)}</span><span class="cnui-dw-fp">${dwEsc(rFp)}</span>${hasPgp ? '<i class="cnui-sp cnui-sp-dw-pgp" aria-hidden="true"></i>' : ''}<span class="cnui-dw-time">${dwEsc(rTime)}</span></div></article>`;
        }).join('');
        return `<section class="cnui-dw cnui-dw-forum cnui-dw-forum-list" role="region" aria-label="다크웹 포럼 목록">${dwOnionBar(listSeed, 'forum/board', 'TOR · PGP')}<header class="cnui-dw-head"><div class="cnui-dw-head-top"><span class="cnui-dw-board">/b/${dwEsc(board)}</span>${pgpBadge}<span class="cnui-dw-thread-count">${listRows.length} THREADS</span></div></header><div class="cnui-dw-list cnui-dw-forum-rows">${rowsHtml}</div></section>`;
      }
    }

    // Full Post Detail Mode (explicit |게시글:/|스레드: AND legacy [다크웹 포럼|보드|제목|PGP=검증됨])
    let author = opts['작성자'] || '';
    let stamp = opts['시각'] || opts['시간'] || '';

    const postParas = [];
    const replies = [];
    const pgpSigs = [];
    let inComments = false;
    const ordRef = { n: 0 };

    for (let i = 0; i < bodyLines.length; i++) {
      const line = bodyLines[i];
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (DW_END_RE.test(trimmed)) break;
      if (/^\[댓글\]$/i.test(trimmed)) { inComments = true; continue; }

      const emb = consumeForeignEmbedLines(bodyLines, i);
      if (emb) {
        if ((inComments || replies.length) && replies.length) replies[replies.length - 1].text += '\n' + emb.raw;
        else postParas.push(emb.raw);
        i = emb.endIdx;
        continue;
      }

      const pgpMatch = /^\[PGP\s*서명\s*[:：]\s*(.+)\]$/i.exec(trimmed);
      if (pgpMatch) {
        pgpSigs.push(pgpMatch[1].trim());
        continue;
      }
      if (!inComments && !replies.length && /^작성자\s*[:：]/.test(trimmed)) {
        author = trimmed.replace(/^작성자\s*[:：]\s*/, '').trim();
        continue;
      }
      if (!inComments && !replies.length && /^(?:시각|시간|일시)\s*[:：]/.test(trimmed)) {
        stamp = trimmed.replace(/^(?:시각|시간|일시)\s*[:：]\s*/, '').trim();
        continue;
      }
      if (!inComments && !replies.length && /^본문\s*[:：]/.test(trimmed)) {
        const bodyLead = trimmed.replace(/^본문\s*[:：]\s*/, '').trim();
        if (bodyLead) postParas.push(bodyLead);
        continue;
      }
      if (inComments) {
        if (dwParseForumCommentLine(trimmed, author, replies)) continue;
        if (replies.length) {
          replies[replies.length - 1].text += '\n' + trimmed;
          continue;
        }
      } else {
        if (dwIsStandaloneIllust(trimmed)) {
          if (replies.length) replies[replies.length - 1].text += '\n' + trimmed;
          else postParas.push(trimmed);
          continue;
        }
        if (dwParseForumCommentLine(trimmed, author, replies)) continue;
      }
      if (replies.length) {
        replies[replies.length - 1].text += '\n' + trimmed;
      } else {
        postParas.push(trimmed);
      }
    }

    const seed = `${board}|${threadTitle}|${author}`;
    const opClean = author.replace(/\s*\(PGP\)\s*/i, '').trim();
    const opFp = dwKeyFingerprint(opClean || seed);

    const bodyHtml = postParas.length
      ? `<div class="cnui-dw-body">${dwRenderBodyBlocks(postParas, 'dwforum', ordRef, dwText)}</div>`
      : '';

    const sigHtml = pgpSigs.map((sig, idx) => {
      const fp = dwKeyFingerprint(`${seed}|sig|${idx}`);
      return `<details class="cnui-dw-pgp"><summary class="cnui-dw-pgp-btn"><i class="cnui-sp cnui-sp-dw-pgp" aria-hidden="true"></i>PGP SIGNATURE · ${dwEsc(fp)}</summary><pre class="cnui-dw-pgp-body">-----BEGIN PGP SIGNED MESSAGE-----\nHash: SHA256\nKey-ID: ${dwEsc(fp)}\n\n${dwEsc(sig)}\n-----END PGP SIGNATURE-----</pre></details>`;
    }).join('');

    const replyHtml = replies.length
      ? `<div class="cnui-dw-replies"><div class="cnui-dw-sec-title">ENCRYPTED REPLIES (${replies.length})</div>${replies.map((r, idx) => {
          const rawUser = r.author || '';
          const cleanUser = rawUser.replace(/\s*\(PGP\)\s*/i, '').trim() || 'Anon';
          const rFp = dwKeyFingerprint(`${cleanUser}|${idx}`);
          const hasPgp = /\(PGP\)/i.test(rawUser) || pgpVerified;
          const isOp = Boolean(opClean && cleanUser === opClean);
          const rTime = `${String((23 - (idx % 6) + 24) % 24).padStart(2, '0')}:${String((dwHash(r.text) + idx * 11) % 60).padStart(2, '0')} UTC`;
          return `<article class="cnui-dw-reply${r.reply ? ' cnui-dw-reply-nested' : ''}"><div class="cnui-dw-reply-meta"><span class="cnui-dw-handle">${dwEsc(cleanUser)}</span>${isOp ? '<span class="cnui-dw-op-tag">OP</span>' : ''}<span class="cnui-dw-fp">${dwEsc(rFp)}</span>${hasPgp ? '<i class="cnui-sp cnui-sp-dw-pgp" aria-hidden="true"></i>' : ''}<span class="cnui-dw-time">${dwEsc(rTime)}</span></div><div class="cnui-dw-reply-text">${dwRenderInlineWithIllust(r.text, 'dwforum', ordRef, dwText)}</div></article>`;
        }).join('')}</div>`
      : '';

    return `<section class="cnui-dw cnui-dw-forum" role="region" aria-label="다크웹 포럼">${dwOnionBar(seed, 'forum/thread', 'TOR · PGP')}<header class="cnui-dw-head"><div class="cnui-dw-head-top"><span class="cnui-dw-board">/b/${dwEsc(board)}</span>${pgpBadge}</div>${threadTitle ? `<h3 class="cnui-dw-title">${dwEsc(threadTitle)}</h3>` : ''}<div class="cnui-dw-byline"><span class="cnui-dw-handle">${dwEsc(opClean || 'Anon_' + opFp.slice(2, 6))}</span><span class="cnui-dw-fp">${dwEsc(opFp)}</span>${stamp ? `<span class="cnui-dw-time">${dwEsc(stamp)}</span>` : ''}</div></header>${bodyHtml}${sigHtml}${replyHtml}</section>`;
  }

  // --- 2. Dark Web Escrow Market (List & Detail) ---
  function renderDwMarket(meta, bodyLines) {
    const { opts, rest } = dwKV(meta.fields);
    const storeOrCat = rest[0] || opts['카테고리'] || opts['상점'] || 'BLACK MARKET';
    const currency = (opts['통화'] || opts['currency'] || 'XMR').toUpperCase();
    const itemName = opts['상품'] || opts['품목'] || opts['의뢰'] || rest[1] || '';
    const itemPrice = opts['가격'] || opts['금액'] || '';
    const itemVendor = opts['판매자'] || opts['상인'] || '';
    const itemTrust = opts['신뢰'] || opts['신뢰도'] || '';
    const escrowOpt = opts['에스크로'] || '지원';
    const hasEscrow = !/^(?:미지원|없음|off|none|false|no)$/i.test(escrowOpt);

    const listItems = [];
    const descLines = [];
    const reviews = [];
    let inReviews = false;
    const ordRef = { n: 0 };

    for (let i = 0; i < bodyLines.length; i++) {
      const trimmed = bodyLines[i].trim();
      if (!trimmed) continue;
      if (DW_END_RE.test(trimmed)) break;
      if (/^\[(?:리뷰|후기|댓글)\]$/i.test(trimmed)) { inReviews = true; continue; }

      const emb = consumeForeignEmbedLines(bodyLines, i);
      if (emb) {
        if (inReviews && reviews.length) reviews[reviews.length - 1].text += '\n' + emb.raw;
        else descLines.push(emb.raw);
        i = emb.endIdx;
        continue;
      }

      if (inReviews && reviews.length && dwIsStandaloneIllust(trimmed)) {
        reviews[reviews.length - 1].text += '\n' + trimmed;
        continue;
      }

      if (!inReviews && !itemName && !itemPrice && /^-\s+[^|｜]+[|｜]/.test(trimmed)) {
        const cols = trimmed.replace(/^-\s+/, '').split(/[|｜]/).map(x => x.trim()).filter(Boolean);
        if (cols.length >= 2) {
          const title = cols[0];
          const price = cols[1];
          let vendor = cols[2] || 'AnonVendor';
          let trust = '';
          const tm = /\(([^)]*신뢰[^)]*|\d+%)\)/.exec(vendor);
          if (tm) {
            trust = tm[1].trim();
            vendor = vendor.replace(tm[0], '').trim();
          }
          const rowEscrow = cols.slice(3).some(c => /에스크로|escrow/i.test(c)) || hasEscrow;
          listItems.push({ title, price, vendor, trust, escrow: rowEscrow });
          continue;
        }
      }

      const rev = /^(--?)\s+([^:：]+?)\s*[:：]\s*(.+)$/.exec(trimmed);
      if (rev) {
        reviews.push({ nested: rev[1] === '--', user: rev[2].trim(), text: rev[3].trim() });
        continue;
      }
      descLines.push(trimmed);
    }

    const seed = `${storeOrCat}|${itemName}|${currency}`;
    const isDetail = Boolean(itemName || itemPrice || (!listItems.length && descLines.length));
    const curClass = /BTC/i.test(currency) ? 'cnui-dw-cur-btc' : 'cnui-dw-cur-xmr';

    const headHtml = `<header class="cnui-dw-head"><div class="cnui-dw-head-top"><span class="cnui-dw-board">${dwEsc(storeOrCat)}</span><span class="cnui-dw-badge ${curClass}">${dwEsc(currency)}</span>${hasEscrow ? '<span class="cnui-dw-badge cnui-dw-badge-escrow"><i class="cnui-sp cnui-sp-dw-escrow" aria-hidden="true"></i>ESCROW</span>' : ''}</div>${isDetail && itemName ? `<h3 class="cnui-dw-title">${dwEsc(itemName)}</h3>` : ''}</header>`;

    let mainHtml = '';
    if (isDetail) {
      const vFp = dwKeyFingerprint(itemVendor || seed);
      const priceRow = itemPrice ? `<div class="cnui-dw-price-hero"><span class="cnui-dw-price-val">${dwEsc(itemPrice)}</span>${hasEscrow ? '<span class="cnui-dw-escrow-note"><i class="cnui-sp cnui-sp-dw-escrow" aria-hidden="true"></i>다중서명 에스크로 보호</span>' : ''}</div>` : '';
      const vendorRow = itemVendor ? `<div class="cnui-dw-vendor-bar"><span class="cnui-dw-handle">${dwEsc(itemVendor)}</span><span class="cnui-dw-fp">${dwEsc(vFp)}</span>${itemTrust ? `<span class="cnui-dw-trust">신뢰 ${dwEsc(itemTrust)}</span>` : ''}</div>` : '';
      const descHtml = descLines.length ? `<div class="cnui-dw-body">${dwRenderBodyBlocks(descLines, 'dwmarket', ordRef, dwText)}</div>` : '';
      mainHtml = `${priceRow}${vendorRow}${descHtml}`;
    } else {
      mainHtml = `<div class="cnui-dw-list">${listItems.map((it, idx) => {
        const itCur = /BTC/i.test(it.price) ? 'cnui-dw-cur-btc' : 'cnui-dw-cur-xmr';
        return `<article class="cnui-dw-item"><div class="cnui-dw-item-top"><span class="cnui-dw-item-title">${dwText(it.title)}</span><span class="cnui-dw-price-pill ${itCur}">${dwEsc(it.price)}</span></div><div class="cnui-dw-item-meta"><span class="cnui-dw-handle">${dwEsc(it.vendor)}</span>${it.trust ? `<span class="cnui-dw-trust">${dwEsc(it.trust)}</span>` : ''}${it.escrow ? '<span class="cnui-dw-escrow-mini"><i class="cnui-sp cnui-sp-dw-escrow" aria-hidden="true"></i>ESCROW</span>' : ''}<span class="cnui-dw-fp">${dwEsc(dwKeyFingerprint(it.vendor + idx))}</span></div></article>`;
      }).join('')}</div>`;
    }

    const reviewHtml = reviews.length
      ? `<div class="cnui-dw-replies"><div class="cnui-dw-sec-title">BUYER REVIEWS (${reviews.length})</div>${reviews.map(r => `<article class="cnui-dw-reply${r.nested ? ' cnui-dw-reply-nested' : ''}"><div class="cnui-dw-reply-meta"><span class="cnui-dw-handle">${dwEsc(r.user)}</span><span class="cnui-dw-badge cnui-dw-badge-pgp">VERIFIED ORDER</span></div><div class="cnui-dw-reply-text">${dwRenderInlineWithIllust(r.text, 'dwmarket', ordRef, dwText)}</div></article>`).join('')}</div>`
      : '';

    return `<section class="cnui-dw cnui-dw-market" role="region" aria-label="다크웹 마켓">${dwOnionBar(seed, 'market/listings', 'TOR · ESCROW')}${headHtml}${mainHtml}${reviewHtml}</section>`;
  }

  // --- 3. Classified Leak Document (+ Zero-Lag Redaction Reveal) ---
  function renderDwLeak(meta, bodyLines) {
    const { opts, rest } = dwKV(meta.fields);
    const titleRaw = rest[0] || opts['제목'] || '기밀 유출 문서';
    let docId = opts['문서번호'] || opts['번호'] || opts['id'] || '';
    let level = opts['등급'] || opts['보안등급'] || opts['level'] || 'TOP SECRET';
    let source = opts['출처'] || opts['제보'] || opts['source'] || '익명 내부 제보';
    let dateStr = opts['일자'] || opts['시각'] || opts['날짜'] || opts['date'] || '';

    const docParas = [];
    const notes = [];
    for (let i = 0; i < bodyLines.length; i++) {
      const trimmed = bodyLines[i].trim();
      if (!trimmed) continue;
      if (DW_END_RE.test(trimmed)) break;

      const emb = consumeForeignEmbedLines(bodyLines, i);
      if (emb) {
        docParas.push(emb.raw);
        i = emb.endIdx;
        continue;
      }

      if (/^문서번호\s*[:：]/.test(trimmed)) { docId = trimmed.replace(/^문서번호\s*[:：]\s*/, '').trim(); continue; }
      if (/^(?:등급|보안등급)\s*[:：]/.test(trimmed)) { level = trimmed.replace(/^(?:등급|보안등급)\s*[:：]\s*/, '').trim(); continue; }
      if (/^출처\s*[:：]/.test(trimmed)) { source = trimmed.replace(/^출처\s*[:：]\s*/, '').trim(); continue; }
      if (/^(?:일자|시각|날짜)\s*[:：]/.test(trimmed)) { dateStr = trimmed.replace(/^(?:일자|시각|날짜)\s*[:：]\s*/, '').trim(); continue; }

      const rep = /^(--?)\s+([^:：]+?)\s*[:：]\s*(.+)$/.exec(trimmed);
      if (rep && docParas.length > 0) {
        notes.push({ nested: rep[1] === '--', user: rep[2].trim(), text: rep[3].trim() });
        continue;
      }
      docParas.push(trimmed);
    }

    const seed = `${titleRaw}|${level}|${source}`;
    if (!docId) {
      const h = dwHash(seed).toString(16).toUpperCase().padStart(8, '0');
      docId = `DOC-${h.slice(0, 4)}-${h.slice(4, 8)}`;
    }
    const sha256 = dwFakeSha256(`${docId}|${titleRaw}|${docParas.join('|')}`);

    const metaGrid = `<div class="cnui-dw-meta"><div class="cnui-dw-meta-row"><span>DOC ID</span><b>${dwEsc(docId)}</b></div><div class="cnui-dw-meta-row"><span>SOURCE</span><b>${dwEsc(source)}</b></div>${dateStr ? `<div class="cnui-dw-meta-row"><span>DATE</span><b>${dwEsc(dateStr)}</b></div>` : ''}<div class="cnui-dw-meta-row cnui-dw-meta-hash"><span>SHA-256</span><code>${dwEsc(sha256)}</code></div></div>`;
    const ordRef = { n: 0 };

    const bodyHtml = docParas.length
      ? `<div class="cnui-dw-body cnui-dw-leak-body">${dwRenderBodyBlocks(docParas, 'dwleak', ordRef, dwLeakText)}</div>`
      : '';

    const noteHtml = notes.length
      ? `<div class="cnui-dw-replies"><div class="cnui-dw-sec-title">WHISTLEBLOWER NOTES (${notes.length})</div>${notes.map(r => `<article class="cnui-dw-reply${r.nested ? ' cnui-dw-reply-nested' : ''}"><div class="cnui-dw-reply-meta"><span class="cnui-dw-handle">${dwEsc(r.user)}</span><span class="cnui-dw-fp">${dwEsc(dwKeyFingerprint(r.user))}</span></div><div class="cnui-dw-reply-text">${dwRenderInlineWithIllust(r.text, 'dwleak', ordRef, dwLeakText)}</div></article>`).join('')}</div>`
      : '';

    return `<section class="cnui-dw cnui-dw-leak" role="region" aria-label="기밀 문서">${dwOnionBar(seed, 'archive/leak', 'CLASSIFIED')}<header class="cnui-dw-head"><div class="cnui-dw-head-top"><span class="cnui-dw-stamp">${dwEsc(level.toUpperCase())}</span><span class="cnui-dw-board">LEAK ARCHIVE</span></div><h3 class="cnui-dw-title">${dwEsc(titleRaw)}</h3>${metaGrid}</header>${bodyHtml}${noteHtml}</section>`;
  }

  function renderDarkwebUI(text) {
    if (typeof text !== 'string' || !DW_QUICK_RE.test(text)) return text;
    const lines = text.split(/\r?\n/);
    const out = [];
    let i = 0;
    let inFence = false;
    while (i < lines.length) {
      const rawLine = lines[i];
      const trimmed = rawLine.trim();
      if (/^```/.test(trimmed)) {
        inFence = !inFence;
        out.push(rawLine);
        i++;
        continue;
      }
      if (inFence) {
        out.push(rawLine);
        i++;
        continue;
      }
      const meta = parseDarkwebHeader(rawLine);
      if (!meta || !enabled('darkweb', meta.key)) {
        out.push(rawLine);
        i++;
        continue;
      }
      let explicitCloseIdx = -1;
      for (let scan = i + 1; scan < lines.length; scan++) {
        const sc = lines[scan].trim();
        if (!sc) continue;
        if (DW_END_RE.test(sc)) {
          explicitCloseIdx = scan;
          break;
        }
        if (/^```/.test(sc) || isAnyCnuiBlockBoundary(sc) || DW_OTHER_HEADER_RE.test(sc) || parseDarkwebHeader(lines[scan])) {
          break;
        }
      }
      let j = i + 1;
      let body = [];
      let closedByTag = false;
      if (explicitCloseIdx >= 0) {
        body = lines.slice(i + 1, explicitCloseIdx);
        j = explicitCloseIdx + 1;
        closedByTag = true;
      } else {
        let doubleSpaced = false;
        while (j < lines.length) {
          const s = lines[j];
          const st = s.trim();
          if (DW_END_RE.test(st)) {
            j++;
            closedByTag = true;
            break;
          }
          if (isAnyCnuiBlockBoundary(st) || DW_OTHER_HEADER_RE.test(st) || /^```|^#{1,6}\s+|^-{3,}$/.test(st)) break;
          if (!st) {
            let k = j + 1;
            while (k < lines.length && !lines[k].trim()) k++;
            const emptyCount = k - j;
            if (j === i + 1 && emptyCount === 1) doubleSpaced = true;
            if (k < lines.length) {
              const nxt = lines[k].trim();
              if (!isAnyCnuiBlockBoundary(nxt) && !DW_OTHER_HEADER_RE.test(nxt) && !/^```|^#{1,6}\s+|^-{3,}$/.test(nxt)) {
                const isStructured = DW_END_RE.test(nxt) || /^(?:-{1,2}\s+|(?:ㄴ|↳|→|Re\s*[:：]|답글\s*[:：]|대댓글\s*[:：])\s*|[•●◦*]\s+|\[(?:댓글|리뷰|후기|PGP\s*서명|🖼)|작성자\s*[:：]|시각\s*[:：]|시간\s*[:：]|일시\s*[:：]|본문\s*[:：]|문서번호\s*[:：]|출처\s*[:：]|등급\s*[:：]|일자\s*[:：])/.test(nxt);
                const isLeakRedacted = meta.key === 'dwleak' && (/\[검열\s*[:：|]/.test(nxt) || /\|\|[^|\r\n]+?\|\|/.test(nxt));
                if (isStructured || (emptyCount === 1 && (doubleSpaced || body.length === 0 || isLeakRedacted))) {
                  body.push('');
                  j++;
                  continue;
                }
              }
            }
            break;
          }
          body.push(s);
          j++;
        }
      }
      if (!body.some(l => l.trim()) && !closedByTag) {
        out.push(rawLine);
        i++;
        continue;
      }
      if (meta.key === 'dwforum') out.push(renderDwForum(meta, body));
      else if (meta.key === 'dwmarket') out.push(renderDwMarket(meta, body));
      else if (meta.key === 'dwleak') out.push(renderDwLeak(meta, body));
      else out.push(rawLine);
      i = j;
    }
    return out.join('\n');
  }
