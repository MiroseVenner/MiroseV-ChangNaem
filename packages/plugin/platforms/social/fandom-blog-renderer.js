  // Phase 5 Stage 2 (v0.4.5): Fandom · SNS · Blog · Creator Renderer
  // weverse, threads, bluesky, blog (Naver Blog / Tistory / Brunch), creator (Postype / Pixiv)
  // Pure PNG sprites + Zero-Lag <details> + formatWithForeignEmbeds() + consumeForeignEmbedLines() + Mobile/PC Dual Layout.
  const fbEsc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const fbText = s => formatWithForeignEmbeds(s, seg => fbEsc(seg).replace(/\r?\n/g, '<br>'));
  const fbInline = s => formatWithForeignEmbeds(s, seg => fbEsc(seg));

  const FB_PLATFORM_PATTERNS = [
    ['weverse', 'weverse', /^(?:위버스|Weverse)$/i],
    ['threads', 'threads', /^(?:스레드|Threads)$/i],
    ['bluesky', 'bluesky', /^(?:블루스카이|블스|Bluesky|bsky)$/i],
    ['naverblog', 'blog', /^(?:네이버\s*블로그|Naver\s*Blog|블로그)$/i],
    ['tistory', 'blog', /^(?:티스토리|Tistory)$/i],
    ['brunch', 'blog', /^(?:브런치|브런치스토리|Brunch)$/i],
    ['note', 'blog', /^(?:note|note\.com|노트닷컴)$/i],
    ['postype', 'creator', /^(?:포스타입|Postype)$/i],
    ['pixiv', 'creator', /^(?:픽시브|Pixiv)$/i],
    ['booth', 'creator', /^(?:BOOTH|부스)$/i],
    ['ao3', 'creator', /^(?:AO3|아카이브)$/i],
  ];

  const FB_QUICK_RE = /[\[［](?:위버스|Weverse|스레드|Threads|블루스카이|블스|Bluesky|bsky|네이버\s*블로그|Naver\s*Blog|블로그|티스토리|Tistory|브런치|브런치스토리|Brunch|note|note\.com|노트닷컴|포스타입|Postype|픽시브|Pixiv|BOOTH|부스|AO3|아카이브)(?:\||｜|]|］)/i;
  const FB_OTHER_HEADER_RE = /^[\[［](?:치지직|CHZZK|SOOP|숲|Twitch|트위치|YouTube|유튜브|Kick|킥|TikTok|틱톡|디시인사이드|아카라이브|에펨코리아|펨코|네이버카페|루리웹|Reddit|4chan|A챤네루|X[|｜]|Twitter[|｜]|인스타그램|Instagram|Patreon|알플레이|Pornhub|OnlyFans|ChatGPT|Gemini|Claude|Grok|비너스|블라인드|Blind|에브리타임|에타|더쿠|네이트판|판|인벤|보배드림|클리앙|뽐뿌|당근|쿠팡|네이버\s*쇼핑|무신사|카카오톡|라인|텔레그램|버블|디어유|네이버\s*메일|Gmail|지메일|사내메일|다크웹|기밀문서)/i;
  const FB_CLOSE_RE = /^\[\/(?:게시글|포스트|블로그|포스타입|픽시브|위버스|스레드|블루스카이|글)\]$/i;
  const FB_CMT_HDR_RE = /^\[(?:댓글|답글)(?:\s*\d+\s*개?)?\]$/i;

  function parseFandomBlogHeader(line) {
    const clean = cnuiUnwrapLine(line);
    const m = /^(?:\[([^\[\]［］\r\n]+)\]|［([^\[\]［］\r\n]+)］)$/.exec(clean);
    if (!m) return null;
    const raw = (m[1] ?? m[2] ?? '').trim();
    const fields = raw.split(/[|｜]/).map(x => x.trim()).filter(Boolean);
    if (!fields.length) return null;
    const head = fields[0];
    let subtype = null, cfgKey = null;
    for (const [sub, ck, re] of FB_PLATFORM_PATTERNS) {
      if (re.test(head)) { subtype = sub; cfgKey = ck; break; }
    }
    if (!subtype) return null;
    const restFields = fields.slice(1);
    const isPostDetail = (subtype === 'weverse' || subtype === 'threads' || subtype === 'bluesky')
      && restFields.some(f => /^(?:게시글|포스트|Post)(?:\s*[:=：].*)?$/i.test(f));
    return { subtype, cfgKey, head, fields: restFields, raw, isPostDetail };
  }

  function fbParseFields(fields) {
    const opts = {};
    const flags = new Set();
    const tags = [];
    const rest = [];
    let theme = '';
    for (const f of fields) {
      if (/^(?:다크|어두움|dark|night)$/i.test(f)) { theme = 'dark'; continue; }
      if (/^(?:라이트|밝음|화이트|light|day)$/i.test(f)) { theme = 'light'; continue; }
      if (/^(?:모먼트|Moment)$/i.test(f)) { flags.add('moment'); continue; }
      if (/^(?:유료|결제완료|구매완료|구독전용)$/i.test(f)) { flags.add('paid'); opts._paidLabel = f; continue; }
      if (/^#[^\s#]+$/.test(f)) { tags.push(f.slice(1)); continue; }
      const kv = /^([^=:：]+?)\s*[=:：]\s*(.+)$/.exec(f);
      if (kv) {
        opts[kv[1].trim().replace(/\s+/g, '').toLowerCase()] = kv[2].trim();
      } else {
        rest.push(f);
      }
    }
    return { opts, flags, tags, rest, theme };
  }

  function fbParseAuthorHandle(raw, defaultDomain) {
    let s = String(raw || '').trim();
    let verified = false;
    let isArtist = false;
    const vm = /\s*\((인증|공식|✓|✔|아티스트|ARTIST|멤버)\)\s*$/i.exec(s);
    if (vm) {
      if (/^(?:아티스트|ARTIST|멤버)$/i.test(vm[1])) isArtist = true;
      else verified = true;
      s = s.slice(0, vm.index).trim();
    }
    let name = s, handle = '';
    const hm = /^(.*?)\s*\((@?[^()\s]+)\)$/.exec(s);
    if (hm) {
      name = hm[1].trim() || hm[2].replace(/^@/, '');
      handle = hm[2].startsWith('@') ? hm[2] : '@' + hm[2];
    } else if (s.startsWith('@')) {
      handle = s;
      name = s.slice(1).split('.')[0] || s.slice(1);
    } else {
      const slug = s.toLowerCase().replace(/[^a-z0-9_]/g, '') || ('user' + (hash(s) % 900 + 100));
      handle = '@' + slug;
    }
    if (defaultDomain && handle && !handle.includes('.')) {
      handle += '.' + defaultDomain;
    }
    return { name: name || '익명', handle, verified, isArtist };
  }

  function fbRenderRichBody(rawText, platformId = 'blog', ordRef = null) {
    const lines = String(rawText || '').split('\n');
    const out = [];
    let textBuf = [];
    let localOrd = 0;
    const nextOrd = () => (ordRef ? ordRef.n++ : localOrd++);
    const renderSlot = (tag) => renderCnuiIllustSlot(tag, {
      platformId,
      layout: 'inline',
      defaultRatio: 'mild_wide',
      ordinal: nextOrd(),
      fallbackHtml: d => `<div class="cnui-fb-media"><span class="cnui-fb-media-kind">사진</span><span class="cnui-fb-media-cap">${fbInline(d)}</span></div>`,
    });
    const flush = () => {
      const joined = textBuf.join('\n').trim();
      if (joined) out.push(`<div class="cnui-fb-text">${fbText(joined)}</div>`);
      textBuf = [];
    };
    for (const ln of lines) {
      const t = ln.trim();
      if (parseCnuiIllustTag(t, { allowLegacy: true })) {
        flush();
        out.push(renderSlot(t));
        continue;
      }
      if (cnuiHasIllustCandidate(t) && typeof CNUI_ILLUST_TAG_RE !== 'undefined') {
        const re = cnuiIllustScanRe();
        let cur = 0, matched = false, m;
        while ((m = re.exec(t))) {
          if (!m[0].includes('🖼') && !parseCnuiIllustTag(m[0], { allowLegacy: true })) continue;
          matched = true;
          const before = t.slice(cur, m.index).trim();
          if (before) { textBuf.push(before); flush(); }
          else flush();
          out.push(renderSlot(m[0]));
          cur = m.index + m[0].length;
        }
        if (matched) {
          const tail = t.slice(cur).trim();
          if (tail) textBuf.push(tail);
          continue;
        }
      }
      const medInlineRe = /\[(사진|이미지|영상|일러스트|만화|포토)\s*[:：]\s*([^\]]+)\]/g;
      if (medInlineRe.test(t)) {
        medInlineRe.lastIndex = 0;
        let cur = 0, m;
        while ((m = medInlineRe.exec(t))) {
          const before = t.slice(cur, m.index).trim();
          if (before) { textBuf.push(before); flush(); }
          else flush();
          out.push(`<div class="cnui-fb-media"><span class="cnui-fb-media-kind">${fbEsc(m[1])}</span><span class="cnui-fb-media-cap">${fbInline(m[2].trim())}</span></div>`);
          cur = m.index + m[0].length;
        }
        const tail = t.slice(cur).trim();
        if (tail) textBuf.push(tail);
        continue;
      }
      const qt = /^\[인용\s*[:：]\s*([^\]]+)\]$/.exec(t);
      if (qt) {
        flush();
        const inner = qt[1].trim();
        const sep = /^([^>:\n]{1,36}?)\s*(?:>|›|:|：)\s*(.+)$/.exec(inner);
        if (sep) {
          out.push(`<div class="cnui-fb-quote"><div class="cnui-fb-quote-who">${fbEsc(sep[1].trim())}</div><div class="cnui-fb-quote-body">${fbInline(sep[2].trim())}</div></div>`);
        } else {
          out.push(`<div class="cnui-fb-quote"><div class="cnui-fb-quote-body">${fbInline(inner)}</div></div>`);
        }
        continue;
      }
      textBuf.push(ln);
    }
    flush();
    return out.join('');
  }

  function fbParseFeedItems(lines) {
    const items = [];
    for (let idx = 0; idx < lines.length; idx++) {
      const raw = String(lines[idx] ?? '').trimEnd();
      const t = raw.trim();
      if (!t) continue;
      const emb = consumeForeignEmbedLines(lines, idx);
      if (emb) {
        if (items.length) items[items.length - 1].body += '\n' + emb.raw;
        idx = emb.endIdx;
        continue;
      }
      const m = /^(--?)\s+([^:：\r\n]+?)\s*[:：]\s*(.*)$/.exec(t);
      if (m) {
        items.push({ reply: m[1] === '--', author: m[2].trim(), body: m[3].trim() });
      } else if (items.length && (/^\[(?:사진|이미지|영상|인용|일러스트|만화)\s*[:：]/.test(t) || parseCnuiIllustTag(t, { allowLegacy: true }))) {
        items[items.length - 1].body += '\n' + t;
      } else if (items.length) {
        items[items.length - 1].body += '\n' + t;
      }
    }
    return items;
  }

  function renderWeverseBlock(meta, lines) {
    const { opts, flags, rest, theme } = fbParseFields(meta.fields);
    const artistGroup = rest[0] || opts['그룹'] || opts['아티스트'] || 'Weverse';
    const isMoment = flags.has('moment');
    const items = fbParseFeedItems(lines);
    if (!items.length) return null;

    const threads = [];
    for (const it of items) {
      if (it.reply && threads.length) threads[threads.length - 1].replies.push(it);
      else threads.push({ root: { ...it, reply: false }, replies: [] });
    }

    const ordRef = { n: 0 };
    const cardsHtml = threads.map((th, idx) => {
      const r = th.root;
      const ah = fbParseAuthorHandle(r.author);
      const isArtistPost = ah.isArtist || r.author.includes(artistGroup) || idx === 0;
      const seed = hash(`wv|${artistGroup}|${r.author}|${r.body}`);
      const cheers = 140 + (seed % 9800);
      const cCnt = th.replies.length || (5 + (seed % 140));
      const stamp = opts['시각'] || `${1 + (seed % 11)}시간 전`;
      const repliesHtml = th.replies.length
        ? `<details class="cnui-fb-cmt-box" open><summary class="cnui-fb-cmt-sum">댓글 ${th.replies.length}개</summary><div class="cnui-fb-cmt-list">${th.replies.map(rep => {
            const rh = fbParseAuthorHandle(rep.author);
            const rArtist = rh.isArtist || rep.author.includes(artistGroup);
            return `<div class="cnui-fb-cmt${rArtist ? ' is-artist' : ''}"><div class="cnui-fb-cmt-head"><b>${fbEsc(rh.name)}</b>${rArtist ? '<span class="cnui-fb-artist">ARTIST</span>' : ''}</div><div class="cnui-fb-cmt-body">${fbRenderRichBody(rep.body, 'weverse', ordRef)}</div></div>`;
          }).join('')}</div></details>`
        : '';

      return `<article class="cnui-fb-card${isMoment ? ' is-moment' : ''}">` +
        `<div class="cnui-fb-author-row"><span class="cnui-fb-av">${fbEsc(ah.name.slice(0, 1).toUpperCase())}</span><div class="cnui-fb-author-info"><div class="cnui-fb-author-top"><b>${fbEsc(ah.name)}</b>${isArtistPost ? '<span class="cnui-fb-artist">ARTIST</span>' : ''}${isMoment ? '<span class="cnui-fb-moment">Moment</span>' : ''}</div><span class="cnui-fb-time">${fbEsc(stamp)}</span></div></div>` +
        `<div class="cnui-fb-body">${fbRenderRichBody(r.body, 'weverse', ordRef)}</div>` +
        `<div class="cnui-fb-actions"><span>♡ ${fmt(cheers)}</span><span><i class="cnui-sp cnui-sp-soc-comment" aria-hidden="true"></i>${fmt(cCnt)}</span><span><i class="cnui-sp cnui-sp-soc-share" aria-hidden="true"></i>공유</span></div>` +
        `${repliesHtml}</article>`;
    }).join('');

    const themeCls = theme === 'dark' ? ' cnui-fb-dark' : '';
    return `<section class="cnui-fb cnui-fb-weverse cnui-fb-mobile-default${themeCls}" aria-label="위버스 ${fbEsc(artistGroup)}">` +
      `<header class="cnui-fb-head"><span class="cnui-fb-brand"><i class="cnui-sp cnui-sp-fb-weverse" aria-hidden="true"></i><strong>${fbEsc(artistGroup)}</strong></span>${isMoment ? '<span class="cnui-fb-moment">Moment</span>' : '<span class="cnui-fb-sub">Weverse</span>'}</header>` +
      `<div class="cnui-fb-feed">${cardsHtml}</div></section>`;
  }

  function renderMicroThreadBlock(meta, lines, isBluesky) {
    const { opts, rest, theme } = fbParseFields(meta.fields);
    const topic = rest[0] || opts['토픽'] || (isBluesky ? 'Following' : 'For you');
    const items = fbParseFeedItems(lines);
    if (!items.length) return null;

    const threads = [];
    for (const it of items) {
      if (it.reply && threads.length) threads[threads.length - 1].replies.push(it);
      else threads.push({ root: { ...it, reply: false }, replies: [] });
    }

    const domain = isBluesky ? 'bsky.social' : '';
    const pid = isBluesky ? 'bluesky' : 'threads';
    const ordRef = { n: 0 };
    const cardsHtml = threads.map(th => {
      const all = [th.root, ...th.replies];
      return `<div class="cnui-fb-thread">${all.map((item, idx) => {
        const hasNext = idx < all.length - 1;
        const ah = fbParseAuthorHandle(item.author, domain);
        const seed = hash(`${meta.subtype}|${item.author}|${item.body}|${idx}`);
        const likes = 12 + (seed % 1850);
        const reposts = 2 + (seed % 320);
        const cCnt = idx === 0 ? (th.replies.length || (1 + (seed % 64))) : (seed % 12);
        const age = `${1 + (seed % 18)}시간`;
        const ver = ah.verified ? '<i class="cnui-sp cnui-sp-soc-verified-blue" aria-hidden="true"></i>' : '';
        return `<article class="cnui-fb-trow${idx > 0 ? ' is-reply' : ''}">` +
          `<div class="cnui-fb-tcol-av"><span class="cnui-fb-av">${fbEsc(ah.name.slice(0, 1).toUpperCase())}</span>${hasNext ? '<span class="cnui-fb-thread-line" aria-hidden="true"></span>' : ''}</div>` +
          `<div class="cnui-fb-tcol-main"><div class="cnui-fb-author-top"><b>${fbEsc(ah.name)}</b>${ver}<span class="cnui-fb-handle">${fbEsc(ah.handle)}</span><span class="cnui-fb-time">· ${age}</span></div>` +
          `<div class="cnui-fb-body">${fbRenderRichBody(item.body, pid, ordRef)}</div>` +
          `<div class="cnui-fb-actions"><span>♡ ${fmt(likes)}</span><span><i class="cnui-sp cnui-sp-soc-comment" aria-hidden="true"></i>${fmt(cCnt)}</span><span><i class="cnui-sp cnui-sp-soc-retweet" aria-hidden="true"></i>${fmt(reposts)}</span><span><i class="cnui-sp cnui-sp-soc-share" aria-hidden="true"></i></span></div></div></article>`;
      }).join('')}</div>`;
    }).join('');

    const cls = isBluesky ? 'cnui-fb-bluesky' : 'cnui-fb-threads';
    const sp = isBluesky ? 'cnui-sp-fb-bluesky' : 'cnui-sp-fb-threads';
    const brandName = isBluesky ? 'Bluesky' : 'Threads';
    const themeCls = theme === 'dark' ? ' cnui-fb-dark' : '';
    return `<section class="cnui-fb ${cls}${themeCls}" aria-label="${brandName} ${fbEsc(topic)}">` +
      `<header class="cnui-fb-head"><span class="cnui-fb-brand"><i class="cnui-sp ${sp}" aria-hidden="true"></i><strong>${brandName}</strong></span><span class="cnui-fb-sub">${fbEsc(topic)}</span></header>` +
      `<div class="cnui-fb-feed">${cardsHtml}</div></section>`;
  }

  function fbPushDetailComment(comments, rawAuthor, isReply, rawText, postAuthor) {
    const seeds = [postAuthor];
    for (let k = Math.max(0, comments.length - 6); k < comments.length; k++) seeds.push(comments[k].author);
    const pieces = typeof cnuiSplitInlineCommunityReplies === 'function'
      ? cnuiSplitInlineCommunityReplies(rawAuthor, isReply, rawText, seeds)
      : [{ reply: isReply, author: rawAuthor, text: rawText }];
    for (const pc of pieces) {
      const a = String(pc.author || '').trim();
      const body = String(pc.text || '').trim();
      if (!a) continue;
      comments.push({ reply: !!pc.reply, author: a, body });
    }
  }

  function fbParsePostDetailLines(lines) {
    const info = { author: '', stamp: '', likes: '', views: '', reposts: '', quotes: '', bookmarks: '' };
    const bodyLines = [];
    const comments = [];
    const extraTags = [];
    let inComments = false;
    let seenBody = false;

    for (let idx = 0; idx < lines.length; idx++) {
      const raw = String(lines[idx] ?? '').trimEnd();
      const t = raw.trim();
      if (FB_CMT_HDR_RE.test(t)) { inComments = true; continue; }
      if (inComments) {
        if (!t) continue;
        const emb = consumeForeignEmbedLines(lines, idx);
        if (emb) {
          if (comments.length) comments[comments.length - 1].body += '\n' + emb.raw;
          else bodyLines.push(emb.raw);
          idx = emb.endIdx;
          continue;
        }
        if (parseCnuiIllustTag(t, { allowLegacy: true })) {
          if (comments.length) { comments[comments.length - 1].body += '\n' + t; continue; }
        }
        let cm = /^(--?)\s+([^:：\r\n]+?)\s*[:：]\s*(.*)$/.exec(t);
        if (cm) {
          fbPushDetailComment(comments, cm[2].trim(), cm[1] === '--', cm[3].trim(), info.author);
          continue;
        }
        cm = /^(?:ㄴ|↳|→|Re\s*[:：]|답글\s*[:：]|대댓글\s*[:：])\s*([^:：\r\n]{1,36})\s*[:：]\s*(.*)$/i.exec(t);
        if (cm) {
          fbPushDetailComment(comments, cm[1].trim(), true, cm[2].trim(), info.author);
          continue;
        }
        cm = /^[•●◦*]\s+([^:：\r\n]{1,36})\s*[:：]\s*(.*)$/.exec(t);
        if (cm) {
          fbPushDetailComment(comments, cm[1].trim(), false, cm[2].trim(), info.author);
          continue;
        }
        if (comments.length) comments[comments.length - 1].body += '\n' + t;
        continue;
      }

      if (!seenBody && t) {
        let mm;
        if ((mm = /^(?:작성자|계정|아티스트)\s*[:：]\s*(.+)$/i.exec(t))) { info.author = mm[1].trim(); continue; }
        if ((mm = /^(?:시각|날짜)\s*[:：]\s*(.+)$/i.exec(t))) { info.stamp = mm[1].trim(); continue; }
        if ((mm = /^(?:좋아요|응원|하트)\s*[:：]\s*(.+)$/i.exec(t))) { info.likes = mm[1].trim(); continue; }
        if ((mm = /^(?:조회수?)\s*[:：]\s*(.+)$/i.exec(t))) { info.views = mm[1].trim(); continue; }
        if ((mm = /^(?:리포스트|리트윗)\s*[:：]\s*(.+)$/i.exec(t))) { info.reposts = mm[1].trim(); continue; }
        if ((mm = /^(?:인용)\s*[:：]\s*(\d[\d,.만천kK]*)$/i.exec(t))) { info.quotes = mm[1].trim(); continue; }
        if ((mm = /^(?:북마크)\s*[:：]\s*(.+)$/i.exec(t))) { info.bookmarks = mm[1].trim(); continue; }
        if ((mm = /^본문\s*[:：]\s*(.*)$/i.exec(t))) {
          seenBody = true;
          if (mm[1].trim()) bodyLines.push(mm[1].trim());
          continue;
        }
      }

      const emb = consumeForeignEmbedLines(lines, idx);
      if (emb) {
        seenBody = true;
        bodyLines.push(emb.raw);
        idx = emb.endIdx;
        continue;
      }

      if (seenBody && bodyLines.some(x => x.trim())) {
        if (/^(--?)\s+([^:：\r\n]{1,36}?)\s*[:：]\s*(.+)$/.test(t) && !parseCnuiIllustTag(t, { allowLegacy: true })) {
          inComments = true;
          idx--;
          continue;
        }
      }

      if (/^(?:#[^\s#]+\s*)+$/.test(t)) {
        for (const tg of t.split(/\s+/)) if (tg.startsWith('#')) extraTags.push(tg.slice(1));
        continue;
      }

      if (t) seenBody = true;
      bodyLines.push(raw);
    }

    return { info, bodyLines, comments, extraTags };
  }

  function renderWeversePost(meta, lines) {
    const { opts, flags, tags, rest, theme } = fbParseFields(meta.fields);
    const artistGroup = rest[0] || opts['그룹'] || opts['아티스트'] || opts['커뮤니티'] || 'Weverse';
    const postTitle = opts['게시글'] || opts['포스트'] || opts['post'] || opts['제목'] || rest[1] || '';
    const isMoment = flags.has('moment');
    const parsed = fbParsePostDetailLines(lines);
    if (!parsed.bodyLines.join('').trim() && !parsed.comments.length) return null;

    const authorRaw = parsed.info.author || opts['작성자'] || artistGroup;
    const ah = fbParseAuthorHandle(authorRaw);
    const isArtistPost = ah.isArtist || (!parsed.info.author && !opts['작성자']) || (artistGroup !== 'Weverse' && authorRaw.includes(artistGroup));
    const seed = hash(`wvpost|${artistGroup}|${authorRaw}|${postTitle}`);
    const cheers = parsed.info.likes || opts['응원'] || opts['좋아요'] || fmt(320 + (seed % 14800));
    const stamp = parsed.info.stamp || opts['시각'] || opts['날짜'] || `2026. 12. 15. ${String(10 + (seed % 13)).padStart(2, '0')}:${String(seed % 60).padStart(2, '0')}`;
    const allTags = [...tags, ...parsed.extraTags];
    const tagsHtml = allTags.length
      ? `<div class="cnui-fb-tags">${allTags.map(t => `<span class="cnui-fb-tag">#${fbEsc(t)}</span>`).join('')}</div>`
      : '';

    const ordRef = { n: 0 };
    const bodyHtml = fbRenderRichBody(parsed.bodyLines.join('\n'), 'weverse', ordRef);
    const roleBadge = isArtistPost
      ? '<span class="cnui-fb-artist">ARTIST</span>'
      : '<span class="cnui-fb-fan">FAN</span>';
    const titleHtml = postTitle && postTitle !== artistGroup
      ? `<h4 class="cnui-fb-post-title">${fbInline(postTitle)}</h4>`
      : '';

    const commentsHtml = parsed.comments.length
      ? `<details class="cnui-fb-cmt-box" open><summary class="cnui-fb-cmt-sum">댓글 ${parsed.comments.length}개</summary><div class="cnui-fb-cmt-list">${parsed.comments.map(c => {
          const rh = fbParseAuthorHandle(c.author);
          const rArtist = rh.isArtist || (artistGroup !== 'Weverse' && c.author.includes(artistGroup));
          const cCls = `cnui-fb-cmt${c.reply ? ' is-reply' : ''}${rArtist ? ' is-artist' : ''}`;
          return `<div class="${cCls}"><div class="cnui-fb-cmt-head"><b>${fbEsc(rh.name)}</b>${rArtist ? '<span class="cnui-fb-artist">ARTIST</span>' : ''}</div><div class="cnui-fb-cmt-body">${fbRenderRichBody(c.body, 'weverse', ordRef)}</div></div>`;
        }).join('')}</div></details>`
      : '';

    const themeCls = theme === 'dark' ? ' cnui-fb-dark' : '';
    return `<section class="cnui-fb cnui-fb-weverse cnui-fb-post-view cnui-fb-mobile-default${themeCls}" aria-label="위버스 게시글 ${fbEsc(postTitle || artistGroup)}">` +
      `<header class="cnui-fb-head"><span class="cnui-fb-brand"><i class="cnui-sp cnui-sp-fb-weverse" aria-hidden="true"></i><strong>${fbEsc(artistGroup)}</strong></span>${isMoment ? '<span class="cnui-fb-moment">Moment</span>' : '<span class="cnui-fb-sub">Weverse</span>'}</header>` +
      `<article class="cnui-fb-post-detail${isMoment ? ' is-moment' : ''}">` +
      `<div class="cnui-fb-author-row"><span class="cnui-fb-av">${fbEsc(ah.name.slice(0, 1).toUpperCase())}</span><div class="cnui-fb-author-info"><div class="cnui-fb-author-top"><b>${fbEsc(ah.name)}</b>${roleBadge}${isMoment ? '<span class="cnui-fb-moment">Moment</span>' : ''}</div><span class="cnui-fb-time">${fbEsc(stamp)}</span></div></div>` +
      `${titleHtml}` +
      `<div class="cnui-fb-body cnui-fb-detail-body">${bodyHtml}</div>` +
      `${tagsHtml}` +
      `<div class="cnui-fb-actions cnui-fb-detail-acts"><span>♡ 응원 ${fbEsc(cheers)}</span><span><i class="cnui-sp cnui-sp-soc-comment" aria-hidden="true"></i>댓글 ${parsed.comments.length}</span><span><i class="cnui-sp cnui-sp-soc-share" aria-hidden="true"></i>공유</span></div>` +
      `</article>${commentsHtml}</section>`;
  }

  function renderMicroThreadPost(meta, lines, isBluesky) {
    const { opts, tags, rest, theme } = fbParseFields(meta.fields);
    const postTitle = opts['게시글'] || opts['포스트'] || opts['post'] || opts['제목'] || '';
    const parsed = fbParsePostDetailLines(lines);
    if (!parsed.bodyLines.join('').trim() && !parsed.comments.length) return null;

    const domain = isBluesky ? 'bsky.social' : '';
    const pid = isBluesky ? 'bluesky' : 'threads';
    const brandName = isBluesky ? 'Bluesky' : 'Threads';
    const cls = isBluesky ? 'cnui-fb-bluesky' : 'cnui-fb-threads';
    const sp = isBluesky ? 'cnui-sp-fb-bluesky' : 'cnui-sp-fb-threads';

    const authorRaw = parsed.info.author || opts['작성자'] || (rest[0] && rest[0].startsWith('@') ? rest[0] : (rest[0] || '익명'));
    const ah = fbParseAuthorHandle(authorRaw, domain);
    const ver = ah.verified ? '<i class="cnui-sp cnui-sp-soc-verified-blue" aria-hidden="true"></i>' : '';
    const seed = hash(`${pid}post|${authorRaw}|${postTitle}|${parsed.bodyLines[0] || ''}`);
    const likes = parsed.info.likes || opts['좋아요'] || fmt(64 + (seed % 3200));
    const reposts = parsed.info.reposts || opts['리포스트'] || fmt(12 + (seed % 540));
    const quotes = parsed.info.quotes || fmt(3 + (seed % 110));
    const stamp = parsed.info.stamp || opts['시각'] || opts['날짜'] || `2026. 12. 15. 오후 ${1 + (seed % 11)}:${String(seed % 60).padStart(2, '0')}`;
    const allTags = [...tags, ...parsed.extraTags];
    const tagsHtml = allTags.length
      ? `<div class="cnui-fb-tags">${allTags.map(t => `<span class="cnui-fb-tag">#${fbEsc(t)}</span>`).join('')}</div>`
      : '';

    const ordRef = { n: 0 };
    const bodyHtml = fbRenderRichBody(parsed.bodyLines.join('\n'), pid, ordRef);
    const titleHtml = postTitle && postTitle !== ah.name && postTitle !== ah.handle
      ? `<h4 class="cnui-fb-post-title">${fbInline(postTitle)}</h4>`
      : '';

    // Group comments into vertical thread chains (- root with -- replies)
    const threads = [];
    for (const c of parsed.comments) {
      if (c.reply && threads.length) threads[threads.length - 1].replies.push(c);
      else threads.push({ root: { ...c, reply: false }, replies: [] });
    }
    const repliesHtml = threads.length
      ? `<div class="cnui-fb-detail-div">답글 ${parsed.comments.length}개</div><div class="cnui-fb-feed">${threads.map(th => {
          const all = [th.root, ...th.replies];
          return `<div class="cnui-fb-thread">${all.map((item, idx) => {
            const hasNext = idx < all.length - 1;
            const rh = fbParseAuthorHandle(item.author, domain);
            const rVer = rh.verified ? '<i class="cnui-sp cnui-sp-soc-verified-blue" aria-hidden="true"></i>' : '';
            const rSeed = hash(`${pid}rep|${item.author}|${item.body}|${idx}`);
            const rLikes = 3 + (rSeed % 280);
            const rAge = `${1 + (rSeed % 55)}분`;
            return `<article class="cnui-fb-trow${idx > 0 ? ' is-reply' : ''}">` +
              `<div class="cnui-fb-tcol-av"><span class="cnui-fb-av">${fbEsc(rh.name.slice(0, 1).toUpperCase())}</span>${hasNext ? '<span class="cnui-fb-thread-line" aria-hidden="true"></span>' : ''}</div>` +
              `<div class="cnui-fb-tcol-main"><div class="cnui-fb-author-top"><b>${fbEsc(rh.name)}</b>${rVer}<span class="cnui-fb-handle">${fbEsc(rh.handle)}</span><span class="cnui-fb-time">· ${rAge}</span></div>` +
              `<div class="cnui-fb-body">${fbRenderRichBody(item.body, pid, ordRef)}</div>` +
              `<div class="cnui-fb-actions"><span>♡ ${fmt(rLikes)}</span><span><i class="cnui-sp cnui-sp-soc-comment" aria-hidden="true"></i></span><span><i class="cnui-sp cnui-sp-soc-retweet" aria-hidden="true"></i></span></div></div></article>`;
          }).join('')}</div>`;
        }).join('')}</div>`
      : '';

    const themeCls = theme === 'dark' ? ' cnui-fb-dark' : '';
    return `<section class="cnui-fb ${cls} cnui-fb-post-view${themeCls}" aria-label="${brandName} 게시글">` +
      `<header class="cnui-fb-head"><span class="cnui-fb-brand"><i class="cnui-sp ${sp}" aria-hidden="true"></i><strong>${brandName}</strong></span><span class="cnui-fb-sub">${fbEsc(postTitle || (isBluesky ? 'Post' : 'Thread'))}</span><span class="cnui-fb-pill">팔로우</span></header>` +
      `<article class="cnui-fb-post-detail">` +
      `<div class="cnui-fb-author-row"><span class="cnui-fb-av">${fbEsc(ah.name.slice(0, 1).toUpperCase())}</span><div class="cnui-fb-author-info"><div class="cnui-fb-author-top"><b>${fbEsc(ah.name)}</b>${ver}</div><span class="cnui-fb-handle">${fbEsc(ah.handle)}</span></div></div>` +
      `${titleHtml}` +
      `<div class="cnui-fb-body cnui-fb-detail-body">${bodyHtml}</div>` +
      `${tagsHtml}` +
      `<div class="cnui-fb-detail-time">${fbEsc(stamp)}</div>` +
      `<div class="cnui-fb-detail-metrics"><span><b>${fbEsc(reposts)}</b> 리포스트</span><span><b>${fbEsc(quotes)}</b> 인용</span><span><b>${fbEsc(likes)}</b> 좋아요</span><span><b>${fmt(parsed.comments.length)}</b> 답글</span></div>` +
      `<div class="cnui-fb-actions cnui-fb-detail-acts"><span>♡ ${fbEsc(likes)}</span><span><i class="cnui-sp cnui-sp-soc-comment" aria-hidden="true"></i>${fmt(parsed.comments.length)}</span><span><i class="cnui-sp cnui-sp-soc-retweet" aria-hidden="true"></i>${fbEsc(reposts)}</span><span><i class="cnui-sp cnui-sp-soc-share" aria-hidden="true"></i></span></div>` +
      `</article>${repliesHtml}</section>`;
  }

  function fbParseEditorialLines(lines) {
    const bodyLines = [];
    const comments = [];
    const extraTags = [];
    let inComments = false;
    for (let idx = 0; idx < lines.length; idx++) {
      const raw = String(lines[idx] ?? '').trimEnd();
      const t = raw.trim();
      if (/^\[댓글\]$/.test(t)) { inComments = true; continue; }
      if (inComments) {
        if (!t) continue;
        const emb = consumeForeignEmbedLines(lines, idx);
        if (emb) {
          if (comments.length) comments[comments.length - 1].body += '\n' + emb.raw;
          else bodyLines.push(emb.raw);
          idx = emb.endIdx;
          continue;
        }
        const cm = /^(--?)\s+([^:：\r\n]+?)\s*[:：]\s*(.*)$/.exec(t);
        if (cm) comments.push({ reply: cm[1] === '--', author: cm[2].trim(), body: cm[3].trim() });
        else if (comments.length) comments[comments.length - 1].body += '\n' + t;
        continue;
      }
      const emb = consumeForeignEmbedLines(lines, idx);
      if (emb) { bodyLines.push(emb.raw); idx = emb.endIdx; continue; }
      const cm = /^(--?)\s+([^:：\r\n]{1,30}?)\s*[:：]\s*(.+)$/.exec(t);
      if (cm && (bodyLines.length > 0 || comments.length > 0)) {
        inComments = true;
        comments.push({ reply: cm[1] === '--', author: cm[2].trim(), body: cm[3].trim() });
        continue;
      }
      if (/^(?:#[^\s#]+\s*)+$/.test(t)) {
        for (const tg of t.split(/\s+/)) if (tg.startsWith('#')) extraTags.push(tg.slice(1));
        continue;
      }
      bodyLines.push(raw);
    }
    return { bodyLines, comments, extraTags };
  }

  function fbRenderCommentsDetails(comments, label, platformId = 'blog', ordRef = null) {
    if (!comments.length) return '';
    const listHtml = comments.map(c =>
      `<div class="cnui-fb-cmt${c.reply ? ' is-reply' : ''}"><div class="cnui-fb-cmt-head"><b>${fbEsc(c.author)}</b></div><div class="cnui-fb-cmt-body">${fbRenderRichBody(c.body, platformId, ordRef)}</div></div>`
    ).join('');
    return `<details class="cnui-fb-cmt-box" open><summary class="cnui-fb-cmt-sum">${fbEsc(label || '댓글')} ${comments.length}</summary><div class="cnui-fb-cmt-list">${listHtml}</div></details>`;
  }

  function renderBlogBlock(meta, lines) {
    const { opts, tags, rest, theme } = fbParseFields(meta.fields);
    const blogName = rest[0] || opts['블로그'] || opts['작가'] || '블로그';
    const postTitle = rest[1] || opts['제목'] || blogName;
    const category = opts['카테고리'] || opts['매거진'] || (meta.subtype === 'brunch' ? '브런치스토리' : meta.subtype === 'note' ? 'note' : '일상·생각');
    const neighbor = opts['이웃'] || (meta.subtype === 'note' ? (opts['가격'] ? `${opts['가격']}` : 'フォロー') : meta.subtype === 'brunch' ? '구독' : meta.subtype === 'tistory' ? '구독하기' : '이웃추가');
    const parsed = fbParseEditorialLines(lines);
    if (!parsed.bodyLines.join('').trim() && !parsed.comments.length) return null;

    const allTags = [...tags, ...parsed.extraTags];
    const seed = hash(`${meta.subtype}|${blogName}|${postTitle}`);
    const likes = 14 + (seed % 420);
    const stamp = opts['시각'] || opts['날짜'] || '2026. 12. 13. 21:30';
    const brandMap = { naverblog: 'NAVER BLOG', tistory: 'TISTORY', brunch: 'brunchstory', note: 'note' };
    const themeCls = theme === 'dark' ? ' cnui-fb-dark' : '';

    const tagsHtml = allTags.length
      ? `<div class="cnui-fb-tags">${allTags.map(t => `<span class="cnui-fb-tag">#${fbEsc(t)}</span>`).join('')}</div>`
      : '';

    return `<section class="cnui-fb cnui-fb-blog cnui-fb-${meta.subtype}${themeCls}" aria-label="${brandMap[meta.subtype]} ${fbEsc(postTitle)}">` +
      `<header class="cnui-fb-head"><span class="cnui-fb-brand"><i class="cnui-sp cnui-sp-fb-blog" aria-hidden="true"></i><strong>${brandMap[meta.subtype]}</strong></span><span class="cnui-fb-sub">${fbEsc(blogName)}</span><span class="cnui-fb-pill">${fbEsc(neighbor)}</span></header>` +
      `<article class="cnui-fb-editorial">` +
      `<div class="cnui-fb-ed-cat">${fbEsc(category)}</div>` +
      `<h4 class="cnui-fb-ed-title">${fbInline(postTitle)}</h4>` +
      `<div class="cnui-fb-ed-meta"><b>${fbEsc(blogName)}</b><span>· ${fbEsc(stamp)}</span></div>` +
      `<div class="cnui-fb-ed-body">${fbRenderRichBody(parsed.bodyLines.join('\n'), 'blog')}</div>` +
      `${tagsHtml}` +
      `<div class="cnui-fb-actions"><span>♥ 공감 ${fmt(likes)}</span><span><i class="cnui-sp cnui-sp-soc-comment" aria-hidden="true"></i>댓글 ${parsed.comments.length}</span><span><i class="cnui-sp cnui-sp-soc-share" aria-hidden="true"></i>공유</span></div>` +
      `</article>` +
      `${fbRenderCommentsDetails(parsed.comments, '댓글', 'blog')}</section>`;
  }

  function renderCreatorBlock(meta, lines) {
    const { opts, flags, tags, rest, theme } = fbParseFields(meta.fields);
    const isPixiv = meta.subtype === 'pixiv';
    const creatorName = rest[0] || opts['채널'] || opts['작가'] || (isPixiv ? 'Pixiv Artist' : '포스타입 채널');
    const workTitle = rest[1] || opts['제목'] || opts['작품'] || creatorName;
    const parsed = fbParseEditorialLines(lines);
    if (!parsed.bodyLines.join('').trim() && !parsed.comments.length) return null;

    const allTags = [...tags, ...parsed.extraTags];
    const seed = hash(`${meta.subtype}|${creatorName}|${workTitle}`);
    const themeCls = theme === 'dark' ? ' cnui-fb-dark' : '';
    const tagsHtml = allTags.length
      ? `<div class="cnui-fb-tags">${allTags.map(t => `<span class="cnui-fb-tag">#${fbEsc(t)}</span>`).join('')}</div>`
      : '';

    if (isPixiv) {
      const bookmarks = opts['북마크'] || fmt(180 + (seed % 4200));
      const views = opts['조회'] || fmt(2400 + (seed % 38000));
      const likes = opts['좋아요'] || fmt(120 + (seed % 2600));
      return `<section class="cnui-fb cnui-fb-creator cnui-fb-pixiv${themeCls}" aria-label="픽시브 ${fbEsc(workTitle)}">` +
        `<header class="cnui-fb-head"><span class="cnui-fb-brand"><i class="cnui-sp cnui-sp-fb-creator" aria-hidden="true"></i><strong>pixiv</strong></span><span class="cnui-fb-sub">${fbEsc(creatorName)}</span><span class="cnui-fb-pill">팔로우</span></header>` +
        `<article class="cnui-fb-editorial">` +
        `<h4 class="cnui-fb-ed-title">${fbInline(workTitle)}</h4>` +
        `<div class="cnui-fb-ed-body">${fbRenderRichBody(parsed.bodyLines.join('\n'), 'creator')}</div>` +
        `${tagsHtml}` +
        `<div class="cnui-fb-actions"><span>♥ 북마크 ${fbEsc(bookmarks)}</span><span>★ 좋아요 ${fbEsc(likes)}</span><span>조회 ${fbEsc(views)}</span></div>` +
        `</article>` +
        `${fbRenderCommentsDetails(parsed.comments, '댓글', 'creator')}</section>`;
    }

    if (meta.subtype === 'booth') {
      const price = opts['가격'] || '¥500';
      const status = opts['상태'] || '판매중';
      return `<section class="cnui-fb cnui-fb-creator cnui-fb-booth${themeCls}" aria-label="BOOTH ${fbEsc(workTitle)}">` +
        `<header class="cnui-fb-head"><span class="cnui-fb-brand"><i class="cnui-sp cnui-sp-fb-creator" aria-hidden="true"></i><strong>BOOTH</strong></span><span class="cnui-fb-sub">${fbEsc(creatorName)}</span><span class="cnui-fb-pill">${fbEsc(price)}</span></header>` +
        `<article class="cnui-fb-editorial"><div class="cnui-fb-ed-cat">${fbEsc(status)}</div><h4 class="cnui-fb-ed-title">${fbInline(workTitle)}</h4><div class="cnui-fb-ed-body">${fbRenderRichBody(parsed.bodyLines.join('\n'), 'creator')}</div>${tagsHtml}<div class="cnui-fb-actions"><span>♥ スキ! ${fmt(48 + (seed % 920))}</span><span>🛒 ${fbEsc(price)}</span></div></article>${fbRenderCommentsDetails(parsed.comments, '댓글', 'creator')}</section>`;
    }

    if (meta.subtype === 'ao3') {
      const fandom = opts['팬덤'] || 'Original Work';
      const rating = opts['등급'] || 'Teen';
      const words = opts['단어'] || fmt(2400 + (seed % 18000));
      const ch = opts['챕터'] || '1/1';
      return `<section class="cnui-fb cnui-fb-creator cnui-fb-ao3${themeCls}" aria-label="AO3 ${fbEsc(workTitle)}">` +
        `<header class="cnui-fb-head"><span class="cnui-fb-brand"><i class="cnui-sp cnui-sp-fb-creator" aria-hidden="true"></i><strong>AO3</strong></span><span class="cnui-fb-sub">${fbEsc(fandom)}</span><span class="cnui-fb-pill">${fbEsc(rating)}</span></header>` +
        `<article class="cnui-fb-editorial"><h4 class="cnui-fb-ed-title">${fbInline(workTitle)}</h4><div class="cnui-fb-ed-meta"><b>by ${fbEsc(creatorName)}</b><span>· Words: ${fbEsc(words)} · Chapters: ${fbEsc(ch)}</span></div><div class="cnui-fb-ed-body">${fbRenderRichBody(parsed.bodyLines.join('\n'), 'creator')}</div>${tagsHtml}<div class="cnui-fb-actions"><span>♥ Kudos ${fmt(62 + (seed % 1400))}</span><span>🔖 Bookmarks ${fmt(12 + (seed % 320))}</span><span>💬 Comments ${parsed.comments.length}</span></div></article>${fbRenderCommentsDetails(parsed.comments, 'Comments', 'creator')}</section>`;
    }

    // Postype
    const price = opts['가격'] || opts['포인트'] || '';
    const series = opts['시리즈'] || '';
    const isFree = !price || /^(?:무료|0p?|free)$/i.test(price);
    const pointBadge = !isFree
      ? `<span class="cnui-fb-pt-lock"><i class="cnui-sp cnui-sp-soc-lock" aria-hidden="true"></i>${fbEsc(price)} · ${fbEsc(opts._paidLabel || '유료 발행')}</span>`
      : (flags.has('paid') ? `<span class="cnui-fb-pt-lock"><i class="cnui-sp cnui-sp-soc-lock" aria-hidden="true"></i>${fbEsc(opts._paidLabel || '유료 발행')}</span>` : '<span class="cnui-fb-pt-free">무료 공개</span>');
    const likes = 35 + (seed % 980);

    return `<section class="cnui-fb cnui-fb-creator cnui-fb-postype${themeCls}" aria-label="포스타입 ${fbEsc(workTitle)}">` +
      `<header class="cnui-fb-head"><span class="cnui-fb-brand"><i class="cnui-sp cnui-sp-fb-creator" aria-hidden="true"></i><strong>POSTYPE</strong></span><span class="cnui-fb-sub">${fbEsc(creatorName)}</span>${pointBadge}</header>` +
      `<article class="cnui-fb-editorial">` +
      `${series ? `<div class="cnui-fb-ed-cat">시리즈 · ${fbEsc(series)}</div>` : ''}` +
      `<h4 class="cnui-fb-ed-title">${fbInline(workTitle)}</h4>` +
      `<div class="cnui-fb-ed-meta"><b>${fbEsc(creatorName)}</b><span>· 포스타입 포스트</span></div>` +
      `<div class="cnui-fb-ed-body">${fbRenderRichBody(parsed.bodyLines.join('\n'), 'creator')}</div>` +
      `${tagsHtml}` +
      `<div class="cnui-fb-actions"><span>♥ 좋아요 ${fmt(likes)}</span><span class="cnui-fb-tip"><i class="cnui-sp cnui-sp-soc-tip" aria-hidden="true"></i>후원하기</span><span><i class="cnui-sp cnui-sp-soc-comment" aria-hidden="true"></i>댓글 ${parsed.comments.length}</span></div>` +
      `</article>` +
      `${fbRenderCommentsDetails(parsed.comments, '댓글', 'creator')}</section>`;
  }

  function renderFandomBlogUI(text) {
    if (typeof text !== 'string' || !FB_QUICK_RE.test(text)) return text;
    const lines = text.replace(/\r\n?/g, '\n').match(/[^\n]*\n|[^\n]+$/g) || [];
    const out = [];
    for (let i = 0; i < lines.length;) {
      const rawLine = lines[i];
      const meta = parseFandomBlogHeader(rawLine);
      if (!meta || !enabled('social', meta.cfgKey)) {
        out.push(rawLine);
        i++;
        continue;
      }

      const isMicro = meta.subtype === 'weverse' || meta.subtype === 'threads' || meta.subtype === 'bluesky';
      const isPostDetail = isMicro && !!meta.isPostDetail;
      const isFeed = isMicro && !isPostDetail;
      let hasClose = false;
      if (!isFeed) {
        for (let k = i + 1; k < lines.length; k++) {
          const t = lines[k].trim();
          if (!t) continue;
          if (FB_CLOSE_RE.test(t)) { hasClose = true; break; }
          const uw = cnuiUnwrapLine(t);
          if (!FB_CMT_HDR_RE.test(t) && !parseCnuiIllustTag(t, { allowLegacy: true }) && (isAnyCnuiBlockBoundary(t) || FB_OTHER_HEADER_RE.test(uw))) break;
        }
      }
      let j = i + 1;
      const bodyLines = [];
      let empty = 0;

      while (j < lines.length) {
        const curRaw = lines[j];
        const cur = curRaw.trim();
        if (FB_CLOSE_RE.test(cur)) { j++; break; }
        if (!cur) {
          empty++;
          if (!hasClose && empty >= 2) break;
          if (!isFeed) bodyLines.push('');
          j++;
          continue;
        }
        const unwrapped = cnuiUnwrapLine(cur);
        if (!FB_CMT_HDR_RE.test(cur) && !parseCnuiIllustTag(cur, { allowLegacy: true }) && (isAnyCnuiBlockBoundary(cur) || FB_OTHER_HEADER_RE.test(unwrapped))) break;

        if (isFeed) {
          const isFeedLine = /^--?\s+[^:：\r\n]+?\s*[:：]/.test(cur) || /^\[(?:사진|이미지|영상|인용|일러스트|만화)\s*[:：]/.test(cur) || !!parseCnuiIllustTag(cur, { allowLegacy: true });
          if (!isFeedLine) {
            const emb = consumeForeignEmbedLines(lines, j);
            if (emb && bodyLines.length) {
              bodyLines.push(emb.raw);
              j = emb.endIdx + 1;
              empty = 0;
              continue;
            }
            break;
          }
          empty = 0;
          bodyLines.push(curRaw.replace(/\r?\n$/, ''));
          j++;
        } else {
          const emb = consumeForeignEmbedLines(lines, j);
          if (emb) {
            bodyLines.push(emb.raw);
            j = emb.endIdx + 1;
            empty = 0;
            continue;
          }
          empty = 0;
          bodyLines.push(curRaw.replace(/\r?\n$/, ''));
          j++;
        }
      }

      if (!bodyLines.some(l => l.trim())) {
        out.push(rawLine);
        i++;
        continue;
      }

      let rendered = null;
      if (meta.subtype === 'weverse') rendered = isPostDetail ? renderWeversePost(meta, bodyLines) : renderWeverseBlock(meta, bodyLines);
      else if (meta.subtype === 'threads') rendered = isPostDetail ? renderMicroThreadPost(meta, bodyLines, false) : renderMicroThreadBlock(meta, bodyLines, false);
      else if (meta.subtype === 'bluesky') rendered = isPostDetail ? renderMicroThreadPost(meta, bodyLines, true) : renderMicroThreadBlock(meta, bodyLines, true);
      else if (meta.cfgKey === 'blog') rendered = renderBlogBlock(meta, bodyLines);
      else if (meta.cfgKey === 'creator') rendered = renderCreatorBlock(meta, bodyLines);

      if (!rendered) {
        out.push(rawLine);
        i++;
        continue;
      }
      const trailing = lines[j - 1].endsWith('\n') ? '\n' : '';
      out.push(rendered + trailing);
      i = j;
    }
    return out.join('');
  }
