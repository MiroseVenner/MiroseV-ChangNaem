  // Phase 5 / v0.4.0: Extended Korean Communities Renderer (8 platforms)
  // blind, everytime, theqoo, pann, inven, bobae, clien, ppomppu
  // Pure PNG sprites + Zero-Lag HTML/CSS + Full foreign-embed & P09 XSS protection.
  const KR_COMMUNITY_EXT_KEYS = new Set([
    'blind', 'everytime', 'theqoo', 'pann', 'inven', 'bobae', 'clien', 'ppomppu',
  ]);

  const KRC_PLATFORM_META = {
    blind: {
      brand: 'BLIND',
      sub: '직장인 커뮤니티',
      tabs: ['전체', '인기', '토픽', '회사 라운지'],
      likeCol: '좋아요',
      foot: '블라인드 토픽 목록',
    },
    everytime: {
      brand: '에브리타임',
      sub: '대학생 커뮤니티',
      tabs: ['전체', 'HOT', 'BEST'],
      likeCol: '공감',
      foot: '에브리타임 게시판',
    },
    theqoo: {
      brand: 'theqoo',
      sub: '커뮤니티',
      tabs: ['전체', 'HOT', '공지'],
      likeCol: '추천',
      foot: '더쿠 글 목록',
    },
    pann: {
      brand: '판 톡톡',
      sub: '네이트판',
      tabs: ['톡커들의 선택', '전체', '베스트'],
      likeCol: '추천',
      foot: '네이트판 톡톡 목록',
    },
    inven: {
      brand: 'INVEN',
      sub: '게임 웹진 커뮤니티',
      tabs: ['전체글', '인증글', '화제글', '공지'],
      likeCol: '추천',
      foot: '인벤 게시판 목록',
    },
    bobae: {
      brand: '보배드림',
      sub: '베스트글',
      tabs: ['베스트글', '전체글', '공지'],
      likeCol: '추천',
      foot: '보배드림 게시판 목록',
    },
    clien: {
      brand: 'CLIEN',
      sub: '모두의공원',
      tabs: ['전체', '공감글', '공지'],
      likeCol: '공감',
      foot: '클리앙 게시판 목록',
    },
    ppomppu: {
      brand: '뽐뿌',
      sub: '핫딜·알뜰구매',
      tabs: ['전체', '인기', 'HOT'],
      likeCol: '추천',
      foot: '뽐뿌 게시판 목록',
    },
  };

  function krcFormatPlain(seg, query, k) {
    let out = communityPlainText(seg, query);
    if (k === 'theqoo') {
      out = out.replace(/(☞\s*\d+(?:\s*,\s*\d+)*\s*덬)/g, '<span class="cnui-krc-tq-ref">$1</span>');
    }
    return out;
  }

  function krcText(raw, query, k) {
    return formatWithForeignEmbeds(raw, seg => krcFormatPlain(seg, query, k));
  }

  function krcMultilineText(raw, query, k) {
    return formatWithForeignEmbeds(raw, seg => krcFormatPlain(seg, query, k).replace(/\r?\n/g, '<br>'));
  }

  function krcRenderCommentBody(text, query, k, ordRef) {
    const raw = String(text || '');
    if (cnuiHasIllustCandidate(raw) && typeof CNUI_ILLUST_TAG_RE !== 'undefined') {
      const re = cnuiIllustScanRe();
      let cursor = 0, out = '', m;
      while ((m = re.exec(raw))) {
        if (!m[0].includes('🖼') && !parseCnuiIllustTag(m[0], { allowLegacy: true })) continue;
        const before = raw.slice(cursor, m.index);
        if (before) out += krcMultilineText(before, query, k);
        out += renderCnuiIllustSlot(m[0], {
          platformId: k,
          layout: 'inline',
          defaultRatio: 'mild_wide',
          ordinal: ordRef.n++,
        });
        cursor = m.index + m[0].length;
      }
      if (cursor > 0) {
        const tail = raw.slice(cursor);
        if (tail) out += krcMultilineText(tail, query, k);
        return out;
      }
    }
    return krcMultilineText(raw, query, k);
  }

  function krcParseBlindAuthor(raw) {
    const s = String(raw || '').trim();
    const dot = /^([^·•()]{1,24}?)\s*[·•]\s*(.+)$/.exec(s);
    if (dot) return { company: dot[1].trim(), nick: dot[2].trim() };
    const par = /^([^()]+?)\s*\(([^()]{1,24})\)$/.exec(s);
    if (par) return { company: par[2].trim(), nick: par[1].trim() };
    return { company: '', nick: s || '익명' };
  }

  function krcRenderAuthor(raw, k, opts = {}) {
    const s = String(raw || '').trim();
    if (k === 'blind') {
      const { company, nick } = krcParseBlindAuthor(s);
      const coHtml = company
        ? `<span class="cnui-krc-co"><i class="cnui-sp cnui-sp-krc-company" aria-hidden="true"></i>${esc(company)}</span>`
        : '';
      return `${coHtml}<span class="cnui-krc-nick">${esc(nick)}</span>`;
    }
    if (k === 'everytime') {
      const name = opts.displayName || s || '익명';
      if (opts.isOp) return `<span class="cnui-krc-op">${esc(name)}</span>`;
      return `<span class="cnui-krc-nick">${esc(name)}</span>`;
    }
    if (k === 'theqoo') {
      let name = s;
      if (!name || /^(?:무명|익명|원덬)$/.test(name)) name = '무명의 더쿠';
      return `<span class="cnui-krc-nick">${esc(name)}</span>${opts.isOp ? '<span class="cnui-krc-op">(원덬)</span>' : ''}`;
    }
    if (k === 'inven') {
      const lv = /^(.*?)\s*\(\s*(?:Lv\.?|레벨)\s*(\d{1,3})\s*\)$/i.exec(s);
      if (lv) {
        return `<span class="cnui-krc-lv">Lv.${esc(lv[2])}</span><span class="cnui-krc-nick">${esc(lv[1].trim() || '인벤유저')}</span>`;
      }
      return `<span class="cnui-krc-nick">${esc(s || '인벤유저')}</span>`;
    }
    if (k === 'bobae') {
      const rk = /^(.*?)\s*\(([^()]{1,10})\)$/.exec(s);
      if (rk) {
        return `<span class="cnui-krc-rank">${esc(rk[2].trim())}</span><span class="cnui-krc-nick">${esc(rk[1].trim() || '회원')}</span>`;
      }
      return `<span class="cnui-krc-nick">${esc(s || '회원')}</span>`;
    }
    return `<span class="cnui-krc-nick">${esc(s || '익명')}</span>`;
  }

  function krcParseHeaderDeal(metaRaw) {
    let price = '', ship = '';
    const parts = String(metaRaw || '').split('|').slice(2);
    for (const p of parts) {
      const t = p.trim();
      const pm = /^가격\s*[:=：]\s*(.+)$/.exec(t);
      if (pm && !price) price = pm[1].trim();
      const sm = /^배송\s*[:=：]\s*(.+)$/.exec(t);
      if (sm && !ship) ship = sm[1].trim();
    }
    return { price, ship };
  }

  function krcExtractDeal(title, metaRaw) {
    let cleanTitle = String(title || '').trim();
    let shop = '';
    let { price, ship } = krcParseHeaderDeal(metaRaw);
    const sm = /^\[([^\]\n<]{1,14})\]\s*/.exec(cleanTitle);
    if (sm && !/^(?:공지|사진|짤|일반|정보|질문|유머|잡담|후기|인기)$/.test(sm[1].trim())) {
      shop = sm[1].trim();
      cleanTitle = cleanTitle.slice(sm[0].length).trim() || cleanTitle;
    }
    const pm = /\s*\(([^()/\n]{2,22})\s*\/\s*([^()/\n]{1,16})\)\s*$/.exec(cleanTitle);
    if (pm) {
      if (!price) price = pm[1].trim();
      if (!ship) ship = pm[2].trim();
      cleanTitle = cleanTitle.slice(0, pm.index).trim() || cleanTitle;
    } else if (!price) {
      const im = /\(([^()/\n]{2,20}(?:원|달러|\$))\s*\/\s*([^()/\n]{1,14})\)/.exec(cleanTitle);
      if (im) {
        price = im[1].trim();
        ship = im[2].trim();
      }
    }
    return { cleanTitle, shop, price, ship };
  }

  function krcRenderDealBadge(price, ship) {
    if (!price && !ship) return '';
    return `<span class="cnui-krc-deal"><i class="cnui-sp cnui-sp-krc-deal" aria-hidden="true"></i>${price ? `<b>${esc(price)}</b>` : ''}${ship ? `<em>${esc(ship)}</em>` : ''}</span>`;
  }

  function krcParseBlindPoll(line) {
    const m = /^\[투표\s*[:：|]\s*([^\]]+)\]$/.exec(String(line || '').trim());
    if (!m) return null;
    const chunks = m[1].split('|').map(v => v.trim()).filter(Boolean);
    if (chunks.length < 3) return null;
    const title = chunks[0];
    const items = [];
    let hasPct = false;
    for (const c of chunks.slice(1)) {
      const eq = c.lastIndexOf('=');
      if (eq <= 0) continue;
      const label = c.slice(0, eq).trim();
      const rawVal = c.slice(eq + 1).trim();
      if (rawVal.includes('%')) hasPct = true;
      const num = parseFloat(rawVal.replace(/[^0-9.]/g, ''));
      if (!label || !Number.isFinite(num) || num < 0) continue;
      items.push({ label, num });
    }
    if (items.length < 2) return null;
    const total = items.reduce((acc, it) => acc + it.num, 0) || 1;
    const normalized = items.map(it => {
      const pct = hasPct ? Math.max(0, Math.min(100, Math.round(it.num))) : Math.round((it.num / total) * 100);
      return { label: it.label, pct };
    });
    const maxPct = Math.max(...normalized.map(it => it.pct));
    return { title, items: normalized, maxPct };
  }

  function krcRenderBlindPoll(poll, query) {
    const voters = 120 + (hash(poll.title) % 1840);
    const rows = poll.items.map(it => {
      const top = it.pct === poll.maxPct && poll.maxPct > 0;
      return `<div class="cnui-krc-poll-opt${top ? ' is-top' : ''}"><div class="cnui-krc-poll-row"><span class="cnui-krc-poll-lbl">${krcText(it.label, query, 'blind')}</span><b class="cnui-krc-poll-pct">${it.pct}%</b></div><div class="cnui-krc-poll-track"><div class="cnui-krc-poll-fill" style="width:${it.pct}%"></div></div></div>`;
    }).join('');
    return `<div class="cnui-krc-poll"><div class="cnui-krc-poll-head"><i class="cnui-sp cnui-sp-krc-vote" aria-hidden="true"></i><strong class="cnui-krc-poll-title">${krcText(poll.title, query, 'blind')}</strong><span class="cnui-krc-poll-meta">${fmt(voters)}명 참여</span></div><div class="cnui-krc-poll-list">${rows}</div></div>`;
  }

  function krcParsePannComment(author, text, seed) {
    let cleanAuthor = String(author || '').trim();
    let cleanText = String(text || '').trim();
    let isBest = false, up = null, down = null;

    function parseTag(inner) {
      const parts = inner.split('|').map(v => v.trim());
      let matched = false;
      for (const p of parts) {
        if (/^베플$/i.test(p)) { isBest = true; matched = true; }
        else if (/^추천\s*(\d+)$/.test(p)) { up = Number(RegExp.$1); matched = true; }
        else if (/^반대\s*(\d+)$/.test(p)) { down = Number(RegExp.$1); matched = true; }
      }
      return matched;
    }

    const am = /^(.*?)\s*\(([^()]+)\)\s*$/.exec(cleanAuthor);
    if (am && parseTag(am[2])) {
      cleanAuthor = am[1].trim() || 'ㅇㅇ';
    }
    const tm = /^\(([^()]+)\)\s*/.exec(cleanText);
    if (tm && parseTag(tm[1])) {
      cleanText = cleanText.slice(tm[0].length).trim();
    }
    if (up === null) up = isBest ? 120 + (seed % 880) : 2 + (seed % 48);
    if (down === null) down = isBest ? 1 + (seed % 28) : (seed % 9);
    return { cleanAuthor, cleanText, isBest, up, down };
  }

  function krcParseBoardLine(raw, k) {
    const normalized = String(raw || '').replace(/^(\s*-\s+[^:\r\n：]+)：/, '$1:');
    const base = LEGACY_ENGINE.community.parsePost(normalized, 'fm');
    if (!base) return null;
    let title = base.title;
    let category = base.category || '';
    let picture = !!base.picture;
    let isAuth = false, isHotTag = false;
    let shop = '', dealPrice = '', dealShip = '';

    for (let i = 0; i < 3; i++) {
      const tm = /^\[([^\]\n<]{1,16})\]\s*/.exec(title);
      if (!tm) break;
      const tag = tm[1].trim();
      if (/^(?:사진|짤)$/.test(tag)) {
        picture = true;
        title = title.slice(tm[0].length).trim();
      } else if (k === 'inven' && tag === '인증') {
        isAuth = true;
        title = title.slice(tm[0].length).trim();
      } else if (k === 'inven' && tag === '화제') {
        isHotTag = true;
        title = title.slice(tm[0].length).trim();
      } else if (k === 'ppomppu' && !shop && !/^(?:공지|일반|정보|질문|유머|잡담|후기)$/.test(tag)) {
        shop = tag;
        title = title.slice(tm[0].length).trim();
      } else if (!category && !tag.startsWith('{|')) {
        category = tag;
        title = title.slice(tm[0].length).trim();
      } else {
        break;
      }
    }

    if (k === 'ppomppu') {
      const deal = krcExtractDeal(title, '');
      title = deal.cleanTitle;
      if (!shop && deal.shop) shop = deal.shop;
      dealPrice = deal.price;
      dealShip = deal.ship;
    }

    if (!title) return null;
    return {
      author: base.author,
      title,
      comments: base.comments,
      picture,
      category,
      isAuth,
      isHotTag,
      shop,
      dealPrice,
      dealShip,
    };
  }

  function krcRenderTag(row, k) {
    let out = '';
    if (row.isAuth) out += '<span class="cnui-krc-tag cnui-krc-tag-auth">인증</span>';
    if (row.isHotTag) out += '<span class="cnui-krc-tag cnui-krc-tag-hot">화제</span>';
    if (k === 'ppomppu' && row.shop) out += `<span class="cnui-krc-shop">${esc(row.shop)}</span>`;
    if (row.category) {
      const cls = row.category === '공지' ? 'cnui-krc-tag cnui-krc-tag-notice' : 'cnui-krc-tag';
      out += `<span class="${cls}">${esc(row.category)}</span>`;
    }
    return out;
  }

  function renderKrCommunityExtBoard(meta, rawLines) {
    if (!meta || !KR_COMMUNITY_EXT_KEYS.has(meta.k) || !Array.isArray(rawLines) || !rawLines.length) {
      return null;
    }
    const k = meta.k;
    const info = KRC_PLATFORM_META[k];
    const rows = [];
    for (const raw of rawLines) {
      const parsed = krcParseBoardLine(raw, k);
      if (!parsed) return null;
      rows.push(parsed);
    }
    if (!rows.length) return null;

    const searchHtml = meta.search
      ? `<div class="cnui-krc-search">⌕ 검색: <b>${esc(meta.search)}</b>${meta.today ? ' · 오늘' : ''}</div>`
      : '';

    const rowsHtml = rows.map((p, i) => {
      const seed = hash(`${k}|${meta.section}|${p.author}|${p.title}`);
      const count = p.comments !== null ? p.comments : (seed % 34);
      const hot = p.isAuth || p.isHotTag || /^(?:념글|개념글|포텐|화제|베스트|HOT)$/i.test(p.category) || count >= 35;
      const stat = boardNumbers(count, k, p.title + p.author, hot);
      const scrap = 1 + (seed % 28);
      const date = meta.clock || `${String(16 - (i % 12)).padStart(2, '0')}:${String(seed % 60).padStart(2, '0')}`;
      const notice = p.category === '공지';
      const no = notice ? '공지' : fmt(120000 + (seed % 780000));
      const tagHtml = krcRenderTag(p, k);
      const dealHtml = k === 'ppomppu' ? krcRenderDealBadge(p.dealPrice, p.dealShip) : '';
      const picHtml = p.picture ? '<span class="cnui-krc-pic" aria-label="사진 첨부">🖼</span>' : '';
      const cmtHtml = count > 0 ? `<span class="cnui-krc-cmt-cnt">${count}</span>` : '';
      const authorHtml = krcRenderAuthor(p.author, k);

      let likesHtml;
      if (k === 'clien') {
        likesHtml = `<span class="cnui-krc-empathy">♥ ${fmt(Math.max(1, stat.likes))}</span>`;
      } else if (k === 'bobae') {
        likesHtml = `<span class="cnui-krc-rec-strong">${fmt(Math.max(3, stat.likes))}</span>`;
      } else if (k === 'everytime') {
        likesHtml = `<span class="cnui-krc-et-bar"><em class="cnui-krc-et-like">공감 ${fmt(Math.max(1, stat.likes))}</em><em class="cnui-krc-et-cmt">댓글 ${count}</em><em class="cnui-krc-et-scrap">스크랩 ${scrap}</em></span>`;
      } else {
        likesHtml = esc(fmt(stat.likes));
      }

      return `<div class="cnui-krc-row${notice ? ' is-notice' : ''}">` +
        `<div class="cnui-krc-no">${no}</div>` +
        `<div class="cnui-krc-main">${tagHtml}${picHtml}<span class="cnui-krc-title">${krcText(p.title, meta.search, k)}</span>${dealHtml}${cmtHtml}</div>` +
        `<div class="cnui-krc-meta">` +
        `<span class="cnui-krc-author">${authorHtml}</span>` +
        `<span class="cnui-krc-time">${esc(date)}</span>` +
        `<span class="cnui-krc-views">${fmt(stat.v)}</span>` +
        `<span class="cnui-krc-likes">${likesHtml}</span>` +
        `</div></div>`;
    }).join('');

    const headTabs = info.tabs.map((t, idx) => `<span class="cnui-krc-tab${idx === 0 ? ' is-active' : ''}">${esc(t)}</span>`).join('');
    const mobileCls = k === 'everytime' ? ' cnui-krc-mobile-default' : '';

    return `<section class="cnui-krc cnui-krc-${k}${mobileCls}" aria-label="${esc(info.brand)} ${esc(meta.section)}">` +
      `<header class="cnui-krc-head"><div class="cnui-krc-head-top"><span class="cnui-krc-brand">${esc(info.brand)}</span><h3 class="cnui-krc-sec">${esc(meta.section)}</h3></div><small class="cnui-krc-sub">${esc(info.sub)}</small></header>` +
      `<nav class="cnui-krc-tabs">${headTabs}</nav>` +
      `${searchHtml}` +
      `<div class="cnui-krc-list">` +
      `<div class="cnui-krc-thead"><span>번호</span><span>제목</span><span>작성자</span><span>시각</span><span>조회</span><span>${esc(info.likeCol)}</span></div>` +
      `${rowsHtml}` +
      `</div>` +
      `<div class="cnui-krc-foot">${esc(info.foot)}</div>` +
      `${communityModerator(meta)}</section>`;
  }

  function renderKrCommunityExtPost(meta, lines) {
    if (!meta || !KR_COMMUNITY_EXT_KEYS.has(meta.k) || !Array.isArray(lines)) {
      return null;
    }
    const k = meta.k;
    const info = KRC_PLATFORM_META[k];
    let author = '', bodyLines = [], comments = [], inComments = false, sawBody = false;

    for (let idx = 0; idx < lines.length; idx++) {
      const line = String(lines[idx] ?? '').trimEnd();
      if (/^작성자\s*[:：]/.test(line) && !sawBody) {
        author = line.split(/[:：]/).slice(1).join(':').trim();
        continue;
      }
      if (/^본문\s*[:：]/.test(line)) {
        sawBody = true;
        inComments = false;
        const firstBody = line.split(/[:：]/).slice(1).join(':').trim();
        if (firstBody) bodyLines.push(firstBody);
        continue;
      }
      if (/^\[댓글\]$/.test(line.trim())) {
        inComments = true;
        continue;
      }
      if (inComments) {
        if (!line.trim()) continue;
        const emb = consumeForeignEmbedLines(lines, idx);
        if (emb) {
          if (comments.length) comments[comments.length - 1].text += '\n' + emb.raw;
          else bodyLines.push(emb.raw);
          idx = emb.endIdx;
          continue;
        }
        if (typeof cnuiParseCommunityCommentLine === 'function') {
          if (!cnuiParseCommunityCommentLine(line.trim(), author, comments)) return null;
        } else {
          const trimmed = line.trim();
          if (parseCnuiIllustTag(trimmed, { allowLegacy: true })) {
            if (!comments.length) return null;
            comments[comments.length - 1].text += '\n' + trimmed;
          } else {
            const m = /^(--?)\s+([^:：]+)\s*[:：]\s*(.*)$/.exec(trimmed);
            if (!m) return null;
            comments.push({ reply: m[1] === '--', author: m[2].trim(), text: m[3] });
          }
        }
      } else if (sawBody) {
        const emb = consumeForeignEmbedLines(lines, idx);
        if (emb) {
          bodyLines.push(emb.raw);
          idx = emb.endIdx;
          continue;
        }
        bodyLines.push(line);
      } else if (line.trim()) {
        return null;
      }
    }

    if (!author || !sawBody) return null;

    const rootSeed = hash(`${k}|${meta.section}|${meta.postTitle}|${author}`);
    const views = 42 + (rootSeed % 3200) + comments.length * 24;
    const likes = 3 + (rootSeed % 64) + Math.floor(comments.length / 2);
    const dislikes = 1 + (rootSeed % 14);
    const scraps = 2 + (rootSeed % 31);

    // Build body HTML (with Blind poll card, NAI [🖼...] slot & full foreign-embed protection)
    let bodyHtml = '';
    let naiOrd = 0;
    const segments = [];
    let textBuf = [];
    const flushText = () => {
      const joined = textBuf.join('\n').trim();
      if (joined) {
        const rendered = krcMultilineText(joined, meta.search, k);
        segments.push(k === 'blind' ? `<div class="cnui-krc-body-seg">${rendered}</div>` : rendered);
      }
      textBuf = [];
    };
    for (const bl of bodyLines) {
      const bt = String(bl ?? '').trim();
      if (parseCnuiIllustTag(bt, { allowLegacy: true })) {
        flushText();
        segments.push(renderCnuiIllustSlot(bt, { platformId: k, layout: 'inline', defaultRatio: 'mild_wide', ordinal: naiOrd++ }));
        continue;
      }
      if (k === 'blind') {
        const poll = krcParseBlindPoll(bl);
        if (poll) {
          flushText();
          segments.push(krcRenderBlindPoll(poll, meta.search));
          continue;
        }
      }
      textBuf.push(bl);
    }
    flushText();
    bodyHtml = segments.join('');

    // Prepare title (extract Ppomppu deal badge from postTitle or meta.raw)
    let displayTitle = meta.postTitle || '';
    let postShopHtml = '', postDealHtml = '';
    if (k === 'ppomppu') {
      const deal = krcExtractDeal(displayTitle, meta.raw);
      displayTitle = deal.cleanTitle;
      if (deal.shop) postShopHtml = `<span class="cnui-krc-shop">${esc(deal.shop)}</span>`;
      postDealHtml = krcRenderDealBadge(deal.price, deal.ship);
    }

    // Everytime anonymous numbering pre-scan
    const usedAnonNums = new Set();
    if (k === 'everytime') {
      for (const c of comments) {
        const nm = /^익명(\d+)$/.exec(c.author);
        if (nm) usedAnonNums.add(Number(nm[1]));
      }
    }
    let anonSeq = 0;
    const cmtNaiOrd = { n: 100 };

    const commentsHtml = comments.map((item, i) => {
      const cSeed = hash(`${k}|${item.author}|${item.text}|${i}`);
      let isOp = false;
      let isBest = false;
      let cAuthorRaw = item.author;
      let cTextRaw = item.text;
      let extraMeta = '';
      let numPrefix = '';

      if (k === 'everytime') {
        const isExplicitOp = /^익명\s*\(\s*글쓴이\s*\)$/.test(cAuthorRaw) || /^(?:글쓴이|작성자)$/.test(cAuthorRaw);
        const isSameNamedOp = author !== '익명' && cAuthorRaw === author;
        if (isExplicitOp || isSameNamedOp) {
          isOp = true;
          cAuthorRaw = isSameNamedOp ? `${cAuthorRaw}(글쓴이)` : '익명(글쓴이)';
        } else if (cAuthorRaw === '익명') {
          do { anonSeq += 1; } while (usedAnonNums.has(anonSeq));
          cAuthorRaw = `익명${anonSeq}`;
        }
        const cLikes = 1 + (cSeed % 18);
        extraMeta = `<span class="cnui-krc-cmt-stat">공감 ${cLikes}</span>`;
      } else if (k === 'theqoo') {
        numPrefix = `<span class="cnui-krc-tq-num">${i + 1}.</span>`;
        if (/원덬|글쓴이/.test(cAuthorRaw) || (!/^(?:무명의\s*더쿠|무명|익명)$/.test(author) && cAuthorRaw === author)) {
          isOp = true;
          cAuthorRaw = cAuthorRaw.replace(/\s*\(?원덬\)?\s*|\s*\(?글쓴이\)?\s*/g, '').trim() || '무명의 더쿠';
        }
      } else if (k === 'pann') {
        const pInfo = krcParsePannComment(cAuthorRaw, cTextRaw, cSeed);
        cAuthorRaw = pInfo.cleanAuthor;
        cTextRaw = pInfo.cleanText;
        isBest = pInfo.isBest;
        extraMeta = `<span class="cnui-krc-cmt-stat">추천 ${fmt(pInfo.up)} · 반대 ${fmt(pInfo.down)}</span>`;
      } else {
        if (cAuthorRaw === author) isOp = true;
      }

      const bestBadge = isBest
        ? '<span class="cnui-krc-best"><i class="cnui-sp cnui-sp-krc-best" aria-hidden="true"></i>베플</span>'
        : '';
      const authorRendered = krcRenderAuthor(cAuthorRaw, k, { isOp, displayName: cAuthorRaw });
      const opChip = (isOp && k !== 'everytime' && k !== 'theqoo') ? '<span class="cnui-krc-op">글쓴이</span>' : '';
      const cmtBodyHtml = krcRenderCommentBody(cTextRaw, meta.search, k, cmtNaiOrd);

      return `<div class="cnui-krc-cmt${item.reply ? ' is-reply' : ''}${isBest ? ' cnui-krc-cmt-best' : ''}">` +
        `<div class="cnui-krc-cmt-head">${bestBadge}${numPrefix}${authorRendered}${opChip}${extraMeta}${meta.manage ? '<span class="cnui-krc-cmt-mod">관리</span>' : ''}</div>` +
        `<div class="cnui-krc-cmt-body">${cmtBodyHtml}</div>` +
        `</div>`;
    }).join('');

    // Reaction box per platform
    let reactHtml;
    if (k === 'pann') {
      reactHtml = `<div class="cnui-krc-pann-vote">` +
        `<span class="cnui-krc-vote-btn is-up"><b>추천</b><em>${fmt(likes)}</em></span>` +
        `<span class="cnui-krc-vote-btn is-down"><b>반대</b><em>${fmt(dislikes)}</em></span>` +
        `</div>`;
    } else if (k === 'everytime') {
      reactHtml = `<div class="cnui-krc-react">` +
        `<span class="cnui-krc-et-like">공감 ${fmt(likes)}</span>` +
        `<span class="cnui-krc-et-cmt">댓글 ${comments.length}</span>` +
        `<span class="cnui-krc-et-scrap">스크랩 ${fmt(scraps)}</span>` +
        `</div>`;
    } else if (k === 'clien') {
      reactHtml = `<div class="cnui-krc-react"><span class="cnui-krc-empathy">♥ 공감 ${fmt(likes)}</span><span>댓글 ${comments.length}</span></div>`;
    } else {
      reactHtml = `<div class="cnui-krc-react"><span>♡ ${esc(info.likeCol)} ${fmt(likes)}</span><span>댓글 ${comments.length}</span></div>`;
    }

    const mobileCls = k === 'everytime' ? ' cnui-krc-mobile-default' : '';

    return `<section class="cnui-krc cnui-krc-${k} cnui-krc-detail${mobileCls}" aria-label="${esc(info.brand)} ${esc(meta.section)} 게시글">` +
      `<header class="cnui-krc-head"><div class="cnui-krc-head-top"><span class="cnui-krc-brand">${esc(info.brand)}</span><h3 class="cnui-krc-sec">${esc(meta.section)}</h3></div><small class="cnui-krc-sub">${esc(info.sub)}</small></header>` +
      `<article class="cnui-krc-article">` +
      `<div class="cnui-krc-post-title-wrap">${postShopHtml}<h4 class="cnui-krc-post-title">${krcText(displayTitle, meta.search, k)}</h4>${postDealHtml}</div>` +
      `<div class="cnui-krc-post-meta"><div class="cnui-krc-post-author">${krcRenderAuthor(author, k)}</div><span class="cnui-krc-post-stats">조회 ${fmt(views)} · ${esc(info.likeCol)} ${fmt(likes)} · 댓글 ${comments.length}</span></div>` +
      `<div class="cnui-krc-post-body">${bodyHtml}</div>` +
      `${reactHtml}` +
      `</article>` +
      `<div class="cnui-krc-cmt-heading">댓글 ${comments.length}</div>` +
      `<div class="cnui-krc-cmt-list">${commentsHtml || '<div class="cnui-krc-empty">아직 댓글이 없습니다.</div>'}</div>` +
      `${communityModerator(meta, true)}</section>`;
  }
