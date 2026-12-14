  // Phase 5 Stage 3 (v0.5.0): Portal · Wiki · News · Search · Knowledge iN Renderer
  // namuwiki, news (Naver/Daum/Breaking), search (Naver Search / Google Search / Knowledge iN)
  // Pure PNG sprites + Zero-Lag <details> (TOC, Infobox, Footnotes, Comments) + formatWithForeignEmbeds() + consumeForeignEmbedLines().
  const ptEsc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const ptInline = s => formatWithForeignEmbeds(s, seg => ptEsc(seg));
  const ptText = s => formatWithForeignEmbeds(s, seg => ptEsc(seg).replace(/\r?\n/g, '<br>'));

  const PT_PLATFORM_PATTERNS = [
    ['wikipedia', 'namuwiki', /^(?:위키백과|Wikipedia)$/i],
    ['namuwiki', 'namuwiki', /^(?:나무위키|Namuwiki|위키)$/i],
    ['news-naver', 'news', /^(?:네이버\s*뉴스|Naver\s*News)$/i],
    ['news-daum', 'news', /^(?:다음\s*뉴스|Daum\s*News)$/i],
    ['news-breaking', 'news', /^(?:속보)$/i],
    ['news', 'news', /^(?:뉴스|기사)$/i],
    ['search-naver', 'search', /^(?:네이버\s*검색|네이버|포털검색|검색)$/i],
    ['search-google', 'search', /^(?:구글\s*검색|구글|Google)$/i],
    ['chiebukuro', 'search', /^(?:야후\s*치에부쿠로|치에부쿠로|Yahoo!?\s*知恵袋|知恵袋)$/i],
    ['kin', 'search', /^(?:지식\s*iN|지식인|네이버\s*지식인|네이버\s*지식\s*iN|Naver\s*Kin)$/i],
  ];

  const PT_QUICK_RE = /[\[［](?:위키백과|Wikipedia|나무위키|Namuwiki|위키|네이버\s*뉴스|Naver\s*News|다음\s*뉴스|Daum\s*News|속보|뉴스|기사|네이버\s*검색|네이버|포털검색|검색|구글\s*검색|구글|Google|야후\s*치에부쿠로|치에부쿠로|Yahoo!?\s*知恵袋|知恵袋|지식\s*iN|지식인|네이버\s*지식인|네이버\s*지식\s*iN|Naver\s*Kin)(?:\||｜|]|］)/i;
  const PT_OTHER_HEADER_RE = /^[\[［](?:치지직|CHZZK|SOOP|숲|Twitch|트위치|YouTube|유튜브|Kick|킥|TikTok|틱톡|디시인사이드|아카라이브|에펨코리아|펨코|네이버카페|루리웹|Reddit|4chan|A챤네루|X[|｜]|Twitter[|｜]|인스타그램|Instagram|Patreon|알플레이|Pornhub|OnlyFans|ChatGPT|Gemini|Claude|Grok|비너스|블라인드|Blind|에브리타임|에타|더쿠|네이트판|판|인벤|보배드림|클리앙|뽐뿌|당근|쿠팡|네이버\s*쇼핑|무신사|카카오톡|라인|텔레그램|버블|디어유|위버스|스레드|블루스카이|네이버\s*블로그|티스토리|브런치|포스타입|픽시브|네이버\s*메일|Gmail|지메일|사내메일|다크웹|기밀문서|스팀|Steam|웹툰|웹소설|넷플릭스|Netflix|티빙|왓챠|잡플래닛|채용공고)/i;
  const PT_CLOSE_RE = /^\[\/(?:문서|나무위키|위키|뉴스|기사|검색|지식인|지식iN|게시글)\]$/i;

  function parsePortalHeader(line) {
    const clean = cnuiUnwrapLine(line);
    const m = /^(?:\[([^\[\]［］\r\n]+)\]|［([^\[\]［］\r\n]+)］)$/.exec(clean);
    if (!m) return null;
    const raw = (m[1] ?? m[2] ?? '').trim();
    const fields = raw.split(/[|｜]/).map(x => x.trim()).filter(Boolean);
    if (!fields.length) return null;
    const head = fields[0];
    let subtype = null, cfgKey = null;
    for (const [sub, ck, re] of PT_PLATFORM_PATTERNS) {
      if (re.test(head)) { subtype = sub; cfgKey = ck; break; }
    }
    if (!subtype) return null;
    return { subtype, cfgKey, head, fields: fields.slice(1), raw };
  }

  function ptParseFields(fields) {
    const opts = {};
    const flags = new Set();
    const rest = [];
    let theme = '';
    for (const f of fields) {
      if (/^(?:다크|어두움|dark|night)$/i.test(f)) { theme = 'dark'; continue; }
      if (/^(?:라이트|밝음|화이트|light|day)$/i.test(f)) { theme = 'light'; continue; }
      if (/^(?:속보|긴급|단독|breaking)$/i.test(f)) { flags.add('breaking'); opts._breakLabel = f; continue; }
      const kv = /^([^=:：]+?)\s*[=:：]\s*(.+)$/.exec(f);
      if (kv) {
        opts[kv[1].trim().replace(/\s+/g, '').toLowerCase()] = kv[2].trim();
      } else {
        rest.push(f);
      }
    }
    return { opts, flags, rest, theme };
  }

  function ptNamuInline(raw, fnState) {
    return formatWithForeignEmbeds(raw, seg => {
      const fns = [];
      let s = String(seg || '');
      // Extract footnotes [각주: 설명] or [* 설명] before escaping
      s = s.replace(/\[(?:각주\s*[:：]\s*|\*\s+)([^\]\r\n]+)\]/g, (_, note) => {
        fnState.n += 1;
        const idx = fns.length;
        fns.push({ num: fnState.n, note: note.trim() });
        return `\x02FN_${idx}\x03`;
      });
      // Extract strikethrough ~~text~~ or --text--
      const dels = [];
      s = s.replace(/(?:~~([^~\r\n]+?)~~|--([^-\r\n]+?)--)/g, (_, a, b) => {
        const idx = dels.length;
        dels.push(a ?? b ?? '');
        return `\x04DEL_${idx}\x05`;
      });
      let out = ptEsc(s).replace(/\r?\n/g, '<br>');
      out = out.replace(/\x04DEL_(\d+)\x05/g, (_, idx) => `<del class="cnui-pt-del">${ptEsc(dels[Number(idx)] || '')}</del>`);
      out = out.replace(/\x02FN_(\d+)\x03/g, (_, idx) => {
        const item = fns[Number(idx)];
        if (!item) return '';
        return `<details class="cnui-pt-fn"><summary class="cnui-pt-fn-num">[${item.num}]</summary><span class="cnui-pt-fn-body">${ptEsc(item.note)}</span></details>`;
      });
      return out;
    });
  }

  function renderNamuwikiBlock(meta, lines) {
    const { opts, rest, theme } = ptParseFields(meta.fields);
    const docTitle = rest[0] || opts['문서'] || opts['제목'] || '문서';
    const categories = (opts['분류'] || '일반 문서').split(/[,/]/).map(v => v.trim()).filter(Boolean);
    const updated = opts['최근수정'] || opts['수정'] || '2026-12-13 21:40:00';
    const fnState = { n: 0 };

    const infoboxes = [];
    const sections = [];
    const blocks = [];
    let textBuf = [];
    let naiOrd = 0;

    const flushText = () => {
      const joined = textBuf.join('\n').trim();
      if (joined) blocks.push(`<div class="cnui-pt-para">${ptNamuInline(joined, fnState)}</div>`);
      textBuf = [];
    };

    for (let idx = 0; idx < lines.length; idx++) {
      const raw = String(lines[idx] ?? '').trimEnd();
      const t = raw.trim();
      if (!t) { flushText(); continue; }

      const emb = consumeForeignEmbedLines(lines, idx);
      if (emb) {
        flushText();
        blocks.push(`<div class="cnui-pt-embed">${emb.raw}</div>`);
        idx = emb.endIdx;
        continue;
      }

      const infoM = /^\[(틀|정보)\s*[:：]\s*([^\]]+)\]$/.exec(t);
      if (infoM) {
        flushText();
        const kind = infoM[1];
        const parts = infoM[2].split(/[|｜]/).map(v => v.trim()).filter(Boolean);
        if (kind === '틀' && parts.length === 1 && !parts[0].includes('=')) {
          infoboxes.push({ title: parts[0], rows: [] });
        } else {
          const rows = [];
          let title = docTitle;
          for (const p of parts) {
            const eq = /^([^=:：]+?)\s*[=:：]\s*(.+)$/.exec(p);
            if (eq) rows.push([eq[1].trim(), eq[2].trim()]);
            else if (title === docTitle) title = p;
          }
          infoboxes.push({ title, rows });
        }
        continue;
      }

      if (parseCnuiIllustTag(t, { allowLegacy: true })) {
        flushText();
        blocks.push(renderCnuiIllustSlot(t, {
          platformId: 'namuwiki',
          layout: 'inline',
          defaultRatio: 'mild_wide',
          ordinal: naiOrd++,
          fallbackHtml: d => `<div class="cnui-pt-photo"><span class="cnui-pt-photo-tag">이미지</span><span>${ptInline(d)}</span></div>`,
        }));
        continue;
      }

      const photoM = /^\[(?:사진|이미지)\s*[:：]\s*([^\]]+)\]$/.exec(t);
      if (photoM) {
        flushText();
        blocks.push(`<div class="cnui-pt-photo"><span class="cnui-pt-photo-tag">이미지</span><span>${ptInline(photoM[1].trim())}</span></div>`);
        continue;
      }

      const secM = /^(?:==+\s*)?(\d+(?:\.\d+)*)\.\s+(.+?)(?:\s*==+)?$/.exec(t);
      if (secM) {
        flushText();
        const num = secM[1];
        const heading = secM[2].trim();
        const depth = num.split('.').length;
        sections.push({ num, heading, depth });
        blocks.push(`<h4 class="cnui-pt-h${depth > 1 ? ' is-sub' : ''}"><span class="cnui-pt-hnum">${ptEsc(num)}.</span>${ptInline(heading)}</h4>`);
        continue;
      }

      textBuf.push(raw);
    }
    flushText();

    if (!blocks.length && !infoboxes.length) return null;

    const infoHtml = infoboxes.map(box => {
      const rowsHtml = box.rows.map(([k, v]) =>
        `<div class="cnui-pt-ib-row"><span class="cnui-pt-ib-k">${ptEsc(k)}</span><span class="cnui-pt-ib-v">${ptNamuInline(v, fnState)}</span></div>`
      ).join('');
      return `<details class="cnui-pt-infobox" open><summary class="cnui-pt-ib-head">${ptEsc(box.title)}</summary>${rowsHtml ? `<div class="cnui-pt-ib-body">${rowsHtml}</div>` : ''}</details>`;
    }).join('');

    const tocHtml = sections.length >= 2
      ? `<details class="cnui-pt-toc" open><summary class="cnui-pt-toc-head">목차</summary><div class="cnui-pt-toc-list">${sections.map(s => `<div class="cnui-pt-toc-item${s.depth > 1 ? ' is-sub' : ''}"><span class="cnui-pt-hnum">${ptEsc(s.num)}.</span> ${ptEsc(s.heading)}</div>`).join('')}</div></details>`
      : '';

    const isWiki = meta.subtype === 'wikipedia';
    const wikiBrand = isWiki ? (/^wikipedia$/i.test(meta.head) ? 'Wikipedia' : '위키백과') : '나무위키';
    const themeCls = theme === 'dark' ? ' cnui-pt-dark' : '';
    const rootCls = isWiki ? 'cnui-pt-namuwiki cnui-pt-wiki' : 'cnui-pt-namuwiki';
    return `<section class="cnui-pt ${rootCls}${themeCls}" aria-label="${ptEsc(wikiBrand)} ${ptEsc(docTitle)}">` +
      `<header class="cnui-pt-head"><span class="cnui-pt-brand"><i class="cnui-sp cnui-sp-pt-namu" aria-hidden="true"></i><strong>${ptEsc(wikiBrand)}</strong></span><span class="cnui-pt-stamp">${isWiki ? '마지막 편집: ' : '최근 수정 시각: '}${ptEsc(updated)}</span></header>` +
      `<div class="cnui-pt-doc">` +
      `<h3 class="cnui-pt-doc-title">${ptInline(docTitle)}</h3>` +
      `<div class="cnui-pt-cats"><span class="cnui-pt-cat-lbl">분류</span>${categories.map(c => `<span class="cnui-pt-cat">${ptEsc(c)}</span>`).join('')}</div>` +
      `<div class="cnui-pt-wiki-top">${tocHtml}${infoHtml}</div>` +
      `<div class="cnui-pt-body">${blocks.join('')}</div>` +
      `</div></section>`;
  }

  function renderNewsBlock(meta, lines) {
    const { opts, flags, rest, theme } = ptParseFields(meta.fields);
    const isDaum = meta.subtype === 'news-daum';
    const isBreaking = meta.subtype === 'news-breaking' || flags.has('breaking');
    const press = rest[0] || opts['언론사'] || opts['매체'] || (isBreaking ? '긴급속보' : '종합뉴스');
    const title = rest[1] || opts['제목'] || (rest.length === 1 && isBreaking ? rest[0] : press);
    const reporter = opts['기자'] || `${press} 취재팀`;
    const stamp = opts['시각'] || opts['입력'] || '2026.12.13. 오후 9:30';
    const section = opts['섹션'] || opts['분야'] || '사회';

    const bodyBlocks = [];
    const comments = [];
    let inComments = false;
    let textBuf = [];
    let naiOrd = 0;
    const flush = () => {
      const joined = textBuf.join('\n').trim();
      if (joined) bodyBlocks.push(`<p class="cnui-pt-para">${ptText(joined)}</p>`);
      textBuf = [];
    };

    for (let idx = 0; idx < lines.length; idx++) {
      const raw = String(lines[idx] ?? '').trimEnd();
      const t = raw.trim();
      if (/^\[댓글\]$/.test(t)) { flush(); inComments = true; continue; }
      if (inComments) {
        if (!t) continue;
        const emb = consumeForeignEmbedLines(lines, idx);
        if (emb) {
          if (comments.length) comments[comments.length - 1].body += '\n' + emb.raw;
          idx = emb.endIdx;
          continue;
        }
        const cm = /^(--?)\s+([^:：\r\n]+?)\s*[:：]\s*(.*)$/.exec(t);
        if (cm) comments.push({ reply: cm[1] === '--', author: cm[2].trim(), body: cm[3].trim() });
        else if (comments.length) comments[comments.length - 1].body += '\n' + t;
        continue;
      }
      if (!t) { flush(); continue; }
      const emb = consumeForeignEmbedLines(lines, idx);
      if (emb) { flush(); bodyBlocks.push(`<div class="cnui-pt-embed">${emb.raw}</div>`); idx = emb.endIdx; continue; }
      if (parseCnuiIllustTag(t, { allowLegacy: true })) {
        flush();
        bodyBlocks.push(renderCnuiIllustSlot(t, {
          platformId: 'news',
          layout: 'inline',
          defaultRatio: 'mild_wide',
          ordinal: naiOrd++,
          fallbackHtml: d => `<div class="cnui-pt-photo"><span class="cnui-pt-photo-tag">사진</span><span>${ptInline(d)}</span></div>`,
        }));
        continue;
      }
      const photoM = /^\[(?:사진|이미지)\s*[:：]\s*([^\]]+)\]$/.exec(t);
      if (photoM) {
        flush();
        bodyBlocks.push(`<div class="cnui-pt-photo"><span class="cnui-pt-photo-tag">사진</span><span>${ptInline(photoM[1].trim())}</span></div>`);
        continue;
      }
      const cm = /^(--?)\s+([^:：\r\n]{1,36}?)\s*[:：]\s*(.+)$/.exec(t);
      if (cm && bodyBlocks.length) {
        flush();
        inComments = true;
        comments.push({ reply: cm[1] === '--', author: cm[2].trim(), body: cm[3].trim() });
        continue;
      }
      textBuf.push(raw);
    }
    flush();

    if (!bodyBlocks.length && !comments.length) return null;

    const seed = hash(`news|${press}|${title}`);
    const likeCnt = 32 + (seed % 640);
    const wowCnt = 12 + (seed % 210);

    const cmtHtml = comments.length
      ? `<details class="cnui-pt-cmt-box" open><summary class="cnui-pt-cmt-sum">댓글 ${comments.length}</summary><div class="cnui-pt-cmt-list">${comments.map((c, ci) => {
          let who = c.author, up = null, down = null;
          const pm = /^(.*?)\s*\(([^()]+)\)\s*$/.exec(who);
          if (pm) {
            const inner = pm[2];
            const um = /(?:공감|추천)\s*(\d+)/.exec(inner);
            const dm = /(?:비공감|비추천|반대)\s*(\d+)/.exec(inner);
            if (um || dm) {
              who = pm[1].trim() || '네티즌';
              if (um) up = Number(um[1]);
              if (dm) down = Number(dm[1]);
            }
          }
          const cs = hash(`nc|${who}|${c.body}|${ci}`);
          if (up === null) up = 3 + (cs % 120);
          if (down === null) down = cs % 18;
          return `<div class="cnui-pt-cmt${c.reply ? ' is-reply' : ''}"><div class="cnui-pt-cmt-head"><b>${ptEsc(who)}</b><span class="cnui-pt-cmt-stat">공감 ${fmt(up)} · 비공감 ${fmt(down)}</span></div><div class="cnui-pt-cmt-body">${ptText(c.body)}</div></div>`;
        }).join('')}</div></details>`
      : '';

    const breakBanner = isBreaking
      ? `<div class="cnui-pt-breaking"><i class="cnui-sp cnui-sp-pt-news" aria-hidden="true"></i><strong>${ptEsc(opts._breakLabel || '속보')}</strong><span>실시간 주요 뉴스</span></div>`
      : '';
    const portalLabel = isDaum ? 'Daum 뉴스' : 'NAVER 뉴스';
    const themeCls = theme === 'dark' ? ' cnui-pt-dark' : '';

    return `<section class="cnui-pt cnui-pt-news${isDaum ? ' cnui-pt-daum' : ''}${themeCls}" aria-label="${portalLabel} ${ptEsc(title)}">` +
      `<header class="cnui-pt-head"><span class="cnui-pt-brand"><i class="cnui-sp cnui-sp-pt-news" aria-hidden="true"></i><strong>${portalLabel}</strong></span><span class="cnui-pt-press">${ptEsc(press)}</span><span class="cnui-pt-sec-pill">${ptEsc(section)}</span></header>` +
      `${breakBanner}` +
      `<article class="cnui-pt-doc">` +
      `<h3 class="cnui-pt-news-title">${ptInline(title)}</h3>` +
      `<div class="cnui-pt-news-meta"><span>입력 ${ptEsc(stamp)}</span><span>${ptEsc(reporter)}</span></div>` +
      `<div class="cnui-pt-body">${bodyBlocks.join('')}</div>` +
      `<div class="cnui-pt-react"><span>👍 좋아요 ${fmt(likeCnt)}</span><span>😮 흥미진진 ${fmt(wowCnt)}</span><span>💬 댓글 ${comments.length}</span></div>` +
      `</article>${cmtHtml}</section>`;
  }

  function renderSearchBlock(meta, lines) {
    const { opts, rest, theme } = ptParseFields(meta.fields);
    const isGoogle = meta.subtype === 'search-google';
    const query = rest[0] || opts['검색어'] || opts['질의'] || '검색어';
    const related = (opts['연관'] || opts['연관검색어'] || '').split(/[,/]/).map(v => v.trim()).filter(Boolean);
    const totalRes = opts['결과'] || '';

    const items = [];
    for (let idx = 0; idx < lines.length; idx++) {
      const raw = String(lines[idx] ?? '').trimEnd();
      const t = raw.trim();
      if (!t) continue;
      const emb = consumeForeignEmbedLines(lines, idx);
      if (emb) {
        if (items.length) items[items.length - 1].snippet += '\n' + emb.raw;
        idx = emb.endIdx;
        continue;
      }
      const m = /^-\s+(.+)$/.exec(t);
      if (m) {
        let content = m[1].trim();
        let kind = '';
        const km = /^\[([^\]\r\n]{1,14})\]\s*/.exec(content);
        if (km) { kind = km[1].trim(); content = content.slice(km[0].length).trim(); }
        const parts = content.split(/\s*[|｜]\s*/);
        const title = parts[0] || content;
        const source = parts[1] || (isGoogle ? 'web.example.com' : '통합검색');
        const snippet = parts.slice(2).join(' · ');
        items.push({ kind, title, source, snippet });
      } else if (items.length) {
        items[items.length - 1].snippet += (items[items.length - 1].snippet ? '\n' : '') + t.replace(/^--\s*/, '');
      }
    }
    if (!items.length) return null;

    const relHtml = related.length
      ? `<div class="cnui-pt-rel"><span class="cnui-pt-rel-lbl">연관</span>${related.map(r => `<span class="cnui-pt-rel-chip">${ptEsc(r)}</span>`).join('')}</div>`
      : '';
    const resHtml = items.map(it =>
      `<article class="cnui-pt-sres">` +
      `<div class="cnui-pt-sres-top">${it.kind ? `<span class="cnui-pt-sres-kind">${ptEsc(it.kind)}</span>` : ''}<span class="cnui-pt-sres-src">${ptEsc(it.source)}</span></div>` +
      `<h4 class="cnui-pt-sres-title">${ptInline(it.title)}</h4>` +
      `${it.snippet ? `<div class="cnui-pt-sres-snip">${ptText(it.snippet)}</div>` : ''}` +
      `</article>`
    ).join('');

    const brand = isGoogle ? 'Google' : 'NAVER';
    const cls = isGoogle ? 'cnui-pt-google' : 'cnui-pt-naver-search';
    const themeCls = theme === 'dark' ? ' cnui-pt-dark' : '';

    return `<section class="cnui-pt cnui-pt-search ${cls}${themeCls}" aria-label="${brand} 검색 ${ptEsc(query)}">` +
      `<header class="cnui-pt-sbar-wrap"><span class="cnui-pt-sbrand"><i class="cnui-sp cnui-sp-pt-search" aria-hidden="true"></i><strong>${brand}</strong></span><div class="cnui-pt-sinput"><span>${ptEsc(query)}</span><span class="cnui-pt-sbtn">검색</span></div></header>` +
      `${totalRes ? `<div class="cnui-pt-scount">검색결과 ${ptEsc(totalRes)}</div>` : ''}` +
      `${relHtml}` +
      `<div class="cnui-pt-slist">${resHtml}</div></section>`;
  }

  function renderKinBlock(meta, lines) {
    const { opts, rest, theme } = ptParseFields(meta.fields);
    const qTitle = rest[0] || opts['질문'] || opts['제목'] || '질문';
    const isChie = meta.subtype === 'chiebukuro';
    const bounty = opts['내공'] || opts['コイン'] || opts['코인'] || '';
    const field = opts['분야'] || opts['分野'] || opts['카테고리'] || (isChie ? '知恵袋' : '지식iN');
    const stamp = opts['시각'] || (isChie ? 'たった今' : '방금 전');

    const qLines = [];
    const answers = [];
    let inAnswers = false;

    for (let idx = 0; idx < lines.length; idx++) {
      const raw = String(lines[idx] ?? '').trimEnd();
      const t = raw.trim();
      if (/^\[답변\]$/.test(t)) { inAnswers = true; continue; }
      if (!t) { if (!inAnswers) qLines.push(''); continue; }
      const emb = consumeForeignEmbedLines(lines, idx);
      if (emb) {
        if (inAnswers && answers.length) answers[answers.length - 1].body += '\n' + emb.raw;
        else qLines.push(emb.raw);
        idx = emb.endIdx;
        continue;
      }
      const am = /^(--?)\s+([^:：\r\n]+?)\s*[:：]\s*(.*)$/.exec(t);
      if (am) {
        inAnswers = true;
        if (am[1] === '--' && answers.length) {
          answers[answers.length - 1].replies.push({ author: am[2].trim(), body: am[3].trim() });
        } else {
          let who = am[2].trim(), adopted = false, rank = '';
          const pm = /^(.*?)\s*\(([^()]+)\)\s*$/.exec(who);
          if (pm) {
            who = pm[1].trim() || '지식인';
            for (const tk of pm[2].split('|').map(v => v.trim())) {
              if (/^(?:채택|ベストアンサー|best)/i.test(tk)) adopted = true;
              else if (/^등급\s*[:=]\s*(.+)$/.test(tk)) rank = RegExp.$1.trim();
              else if (!rank) rank = tk;
            }
          }
          answers.push({ author: who, adopted, rank, body: am[3].trim(), replies: [] });
        }
        continue;
      }
      if (inAnswers && answers.length) answers[answers.length - 1].body += '\n' + raw;
      else qLines.push(raw);
    }

    if (!qLines.join('').trim() && !answers.length) return null;

    const ansHtml = answers.map(a => {
      const repHtml = a.replies.length
        ? `<div class="cnui-pt-kin-reps">${a.replies.map(r => `<div class="cnui-pt-kin-rep"><b>${ptEsc(r.author)}</b> ${ptText(r.body)}</div>`).join('')}</div>`
        : '';
      return `<article class="cnui-pt-ans${a.adopted ? ' is-adopted' : ''}">` +
        `<div class="cnui-pt-ans-head"><span class="cnui-pt-qmark is-a">A</span><b>${ptEsc(a.author)}</b>${a.rank ? `<span class="cnui-pt-rank">${ptEsc(a.rank)}</span>` : ''}${a.adopted ? `<span class="cnui-pt-adopted">${isChie ? '✓ ベストアンサー' : '✓ 채택된 답변'}</span>` : ''}</div>` +
        `<div class="cnui-pt-ans-body">${ptText(a.body)}</div>${repHtml}</article>`;
    }).join('');

    const themeCls = theme === 'dark' ? ' cnui-pt-dark' : '';
    const kinBrand = isChie ? 'Yahoo!知恵袋' : '지식iN';
    const kinCls = isChie ? 'cnui-pt-kin cnui-pt-chie' : 'cnui-pt-kin';
    return `<section class="cnui-pt ${kinCls}${themeCls}" aria-label="${ptEsc(kinBrand)} ${ptEsc(qTitle)}">` +
      `<header class="cnui-pt-head"><span class="cnui-pt-brand"><i class="cnui-sp cnui-sp-pt-kin" aria-hidden="true"></i><strong>${ptEsc(kinBrand)}</strong></span><span class="cnui-pt-sec-pill">${ptEsc(field)}</span>${bounty ? `<span class="cnui-pt-bounty">${isChie ? 'コイン ' : '내공 '}${ptEsc(bounty)}</span>` : ''}</header>` +
      `<article class="cnui-pt-kin-q">` +
      `<div class="cnui-pt-kin-qhead"><span class="cnui-pt-qmark">Q</span><h3 class="cnui-pt-kin-title">${ptInline(qTitle)}</h3></div>` +
      `${qLines.join('').trim() ? `<div class="cnui-pt-body">${ptText(qLines.join('\n').trim())}</div>` : ''}` +
      `<div class="cnui-pt-news-meta"><span>${ptEsc(stamp)}</span><span>${isChie ? `回答 ${answers.length}` : `답변 ${answers.length}`}</span></div>` +
      `</article>` +
      `<div class="cnui-pt-ans-list">${ansHtml || '<div class="cnui-pt-empty">아직 등록된 답변이 없습니다.</div>'}</div></section>`;
  }

  function renderPortalUI(text) {
    if (typeof text !== 'string' || !PT_QUICK_RE.test(text)) return text;
    const lines = text.replace(/\r\n?/g, '\n').match(/[^\n]*\n|[^\n]+$/g) || [];
    const out = [];
    for (let i = 0; i < lines.length;) {
      const rawLine = lines[i];
      const meta = parsePortalHeader(rawLine);
      if (!meta || !enabled('portal', meta.cfgKey)) {
        out.push(rawLine);
        i++;
        continue;
      }

      const isSearch = meta.subtype === 'search-naver' || meta.subtype === 'search-google';
      let j = i + 1;
      const bodyLines = [];
      let empty = 0;

      while (j < lines.length) {
        const curRaw = lines[j];
        const cur = curRaw.trim();
        if (PT_CLOSE_RE.test(cur)) { j++; break; }
        if (!cur) {
          empty++;
          if (empty >= 2) break;
          if (!isSearch) bodyLines.push('');
          j++;
          continue;
        }
        const unwrapped = cnuiUnwrapLine(cur);
        if (isAnyCnuiBlockBoundary(cur) || PT_OTHER_HEADER_RE.test(unwrapped)) break;

        if (isSearch) {
          const isRow = /^--?\s+/.test(cur);
          if (!isRow) {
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
      if (meta.subtype === 'namuwiki' || meta.subtype === 'wikipedia') rendered = renderNamuwikiBlock(meta, bodyLines);
      else if (meta.cfgKey === 'news') rendered = renderNewsBlock(meta, bodyLines);
      else if (meta.subtype === 'kin' || meta.subtype === 'chiebukuro') rendered = renderKinBlock(meta, bodyLines);
      else if (isSearch) rendered = renderSearchBlock(meta, bodyLines);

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
