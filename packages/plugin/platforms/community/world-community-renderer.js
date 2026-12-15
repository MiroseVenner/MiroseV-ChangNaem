  // Phase 1.9-D: Dedicated World Communities Renderer (Reddit, 4chan, A-Channel/5ch)
  // Pure PNG sprites + Zero-Lag <details> nested replies + Greentext & >>No. anchors + full x-risu- CSS.
  const wcEsc = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const wcHash = s => {let h=2166136261;for(const c of String(s||''))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
  const wcFmt = n => Number(n).toLocaleString('ko-KR');

  function wcHighlightPlain(raw, query){
    let s = String(raw||'');
    const marks = [];
    s = s.replace(/\{\|([^|]+)\|\}/g, (_,m)=>{marks.push(m);return `\x02${marks.length-1}\x03`;});
    let safe = wcEsc(s);
    if(!marks.length && query){
      const qe = wcEsc(query).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      safe = safe.replace(new RegExp(qe,'gi'), m=>`<mark class="cnui-wc-hit">${m}</mark>`);
    }
    safe = safe.replace(/\x02(\d+)\x03/g, (_,idx)=>`<mark class="cnui-wc-hit">${wcEsc(marks[+idx]||'')}</mark>`);
    return safe;
  }

  function wcHighlight(raw, query){
    return formatWithForeignEmbeds(raw, seg => wcHighlightPlain(seg, query).replace(/\r?\n/g, '<br>'));
  }

  function wcFormat4chanBody(raw, query){
    return formatWithForeignEmbeds(raw, seg => {
      // Protect {|highlight|} tokens before splitting on | line separators
      const protectedMarks = [];
      const safeRaw = String(seg||'').replace(/\{\|([^|]+)\|\}/g, (whole)=>{
        protectedMarks.push(whole);
        return `\x04${protectedMarks.length-1}\x05`;
      });
      const lines = safeRaw.split(/\s*\|\s*|\r?\n/).map(part=>part.replace(/\x04(\d+)\x05/g, (_,i)=>protectedMarks[+i]||''));
      return lines.map(part=>{
        const t = part.trim();
        if(/^>(?!>)/.test(t)){
          return `<span class="cnui-wc-gt">${wcHighlightPlain(t, query)}</span>`;
        }
        let out = wcHighlightPlain(t, query);
        // Highlight >>123456 or >>No.123456 quote anchors
        out = out.replace(/(&gt;&gt;(?:No\.)?\d+)/g, '<span class="cnui-wc-anchor">$1</span>');
        return out;
      }).join('<br>');
    });
  }

  function wcFormatAchanBody(raw, query){
    return formatWithForeignEmbeds(raw, seg => {
      let out = wcHighlightPlain(seg, query).replace(/\r?\n/g, '<br>');
      out = out.replace(/(&gt;&gt;\d+(?:-\d+)?)/g, '<span class="cnui-wc-ach-anchor">$1</span>');
      return out;
    });
  }

  function wcFormatBodyWithIllust(raw, query, platformId, mode){
    let ord = 0;
    const lines = String(raw ?? '').split(/\r?\n/);
    const out = [];
    let buf = [];
    const flushBuf = () => {
      if (!buf.length) return;
      const joined = buf.join('\n');
      buf = [];
      const fmt = mode === '4chan' ? wcFormat4chanBody : mode === 'achan' ? wcFormatAchanBody : wcHighlight;
      if (cnuiHasIllustCandidate(joined) && typeof CNUI_ILLUST_TAG_RE !== 'undefined') {
        out.push(formatWithForeignEmbeds(joined, seg => {
          const re = cnuiIllustScanRe();
          let cur = 0, acc = '', m;
          while ((m = re.exec(seg))) {
            if (!m[0].includes('🖼') && !parseCnuiIllustTag(m[0], { allowLegacy: true })) continue;
            if (m.index > cur) acc += fmt(seg.slice(cur, m.index), query);
            acc += renderCnuiIllustSlot(m[0], { platformId, layout: 'inline', defaultRatio: 'mild_wide', ordinal: ord++ });
            cur = m.index + m[0].length;
          }
          if (cur < seg.length) acc += fmt(seg.slice(cur), query);
          return acc;
        }));
      } else {
        out.push(fmt(joined, query));
      }
    };
    for (const ln of lines) {
      const t = ln.trim();
      if (parseCnuiIllustTag(t, { allowLegacy: true })) {
        flushBuf();
        out.push(renderCnuiIllustSlot(t, { platformId, layout: 'inline', defaultRatio: 'mild_wide', ordinal: ord++ }));
      } else {
        buf.push(ln);
      }
    }
    flushBuf();
    return out.join('');
  }

  function wcParseLine(raw){
    const m = /^(--?)\s+([^:\n]+?)\s*:\s*([\s\S]*)$/.exec(raw.trim());
    if(!m)return null;
    const isReply = m[1] === '--';
    let author = m[2].trim(), body = m[3].trim();
    if(!author || !body)return null;
    let comments = null, flair = '', fileInfo = '';
    const cm = /\s+\[(\d+)\]\s*$/.exec(body);
    if(cm){comments = Number(cm[1]); body = body.slice(0, cm.index).trim();}
    // Leading [Flair] or [사진]/[짤]/[파일: ...]
    for(let k=0;k<3;k++){
      if(/^[\[［]\s*🖼/.test(body))break;
      const fm = /^\[(사진|짤|이미지|파일\s*[:=]\s*[^\]]+|[^\]\n]{1,22})\]\s*/.exec(body);
      if(!fm)break;
      const tag = fm[1].trim();
      if(/^(?:사진|짤|이미지)$/i.test(tag)) fileInfo = 'image_01.png (412 KB, 1280x720)';
      else if(/^파일\s*[:=]\s*(.+)$/i.test(tag)) fileInfo = RegExp.$1.trim();
      else if(!flair) flair = tag;
      else break;
      body = body.slice(fm[0].length).trim();
    }
    const pm = /^(.*?)\(([^()]+)\)$/.exec(author);
    if(pm){
      const t = pm[2].trim();
      if(!flair){flair = t; author = pm[1].trim();}
    }
    return {isReply, author, body, comments, flair, fileInfo};
  }

  function renderRedditBoard(meta, items){
    const sub = /^r\//i.test(meta.section) ? meta.section : 'r/' + meta.section;
    const threads = [];
    for(const it of items){
      if(it.isReply && threads.length) threads[threads.length-1].replies.push(it);
      else threads.push({root:{...it,isReply:false}, replies:[]});
    }
    const cardsHtml = threads.map(th=>{
      const r = th.root;
      const h = wcHash(r.author + r.body);
      const votes = 18 + (h % 2400);
      const cCount = r.comments !== null ? r.comments : (th.replies.length || (2 + (h % 85)));
      const user = /^u\//i.test(r.author) ? r.author : 'u/' + r.author;
      const age = `${1 + (h % 14)}h ago`;
      const flairHtml = r.flair ? `<span class="cnui-wc-rd-flair">${wcEsc(r.flair)}</span>` : '';
      const repliesHtml = th.replies.length
        ? `<details class="cnui-wc-replies" open><summary class="cnui-wc-replies-btn">▾ ${th.replies.length} nested replies</summary><div class="cnui-wc-rd-tree">${th.replies.map(rep=>{
            const ru = /^u\//i.test(rep.author) ? rep.author : 'u/' + rep.author;
            const rv = 3 + (wcHash(rep.author + rep.body) % 180);
            return `<div class="cnui-wc-rd-cmt"><div class="cnui-wc-rd-cmt-meta"><b>${wcEsc(ru)}</b><span>· ${1 + (wcHash(rep.body) % 50)}m ago</span></div><div class="cnui-wc-rd-cmt-body">${wcFormatBodyWithIllust(rep.body, meta.search, 'reddit', 'reddit')}</div><div class="cnui-wc-rd-cmt-acts"><span><i class="cnui-sp cnui-sp-wc-upvote"></i>${wcFmt(rv)}</span><span><i class="cnui-sp cnui-sp-wc-downvote"></i></span><span>Reply</span></div></div>`;
          }).join('')}</div></details>`
        : '';
      return `<article class="cnui-wc-rd-post">`+
        `<div class="cnui-wc-rd-meta"><span class="cnui-wc-rd-u">${wcEsc(user)}</span><span>· ${age}</span>${flairHtml}</div>`+
        `<div class="cnui-wc-rd-title">${wcFormatBodyWithIllust(r.body, meta.search, 'reddit', 'reddit')}</div>`+
        `<div class="cnui-wc-rd-bar"><span class="cnui-wc-rd-pill"><i class="cnui-sp cnui-sp-wc-upvote"></i><b>${wcFmt(votes)}</b><i class="cnui-sp cnui-sp-wc-downvote"></i></span><span class="cnui-wc-rd-pill"><i class="cnui-sp cnui-sp-soc-comment"></i>${wcFmt(cCount)}</span><span class="cnui-wc-rd-pill"><i class="cnui-sp cnui-sp-soc-share"></i>Share</span></div>`+
        `${repliesHtml}</article>`;
    }).join('');
    const searchBar = meta.search ? `<div class="cnui-wc-sbar">Search in ${wcEsc(sub)}: <b>${wcEsc(meta.search)}</b></div>` : '';
    return `<section class="cnui-wc cnui-wc-reddit" aria-label="Reddit ${wcEsc(sub)}"><header class="cnui-wc-rd-head"><span class="cnui-wc-rd-brand"><i class="cnui-sp cnui-sp-wc-reddit" aria-hidden="true"></i><strong>${wcEsc(sub)}</strong></span><span class="cnui-wc-rd-join">Join</span></header>${searchBar}<div class="cnui-wc-rd-list">${cardsHtml}</div></section>`;
  }

  function render4chanBoard(meta, items){
    const board = /^\/.*\/$/.test(meta.section) ? meta.section : `/${meta.section.replace(/^\/+|\/+$/g,'')}/`;
    const baseNo = 84000000 + (wcHash(meta.section + (items[0]?.body||'')) % 900000);
    const postsHtml = items.map((it, idx)=>{
      const isOp = idx === 0 && !it.isReply;
      const no = baseNo + idx * 7;
      const name = it.author || 'Anonymous';
      const stamp = `11/28/26(Sat)21:${String(10 + idx).padStart(2,'0')}:${String((wcHash(it.body) % 59)).padStart(2,'0')}`;
      const fileBar = it.fileInfo ? `<div class="cnui-wc-4c-file">File: <b>${wcEsc(it.fileInfo)}</b></div>` : '';
      const repFoot = isOp && it.comments !== null ? `<div class="cnui-wc-4c-foot">${it.comments} replies omitted.</div>` : '';
      return `<article class="cnui-wc-4c-post${isOp?' cnui-wc-4c-op':' cnui-wc-4c-reply'}">${fileBar}<div class="cnui-wc-4c-meta"><strong class="cnui-wc-4c-name">${wcEsc(name)}</strong><span class="cnui-wc-4c-date">${stamp}</span><span class="cnui-wc-4c-no">No.${no}</span></div><div class="cnui-wc-4c-body">${wcFormatBodyWithIllust(it.body, meta.search, 'fourchan', '4chan')}</div>${repFoot}</article>`;
    }).join('');
    const searchBar = meta.search ? `<div class="cnui-wc-4c-sbar">Catalog Filter: <b>${wcEsc(meta.search)}</b></div>` : '';
    return `<section class="cnui-wc cnui-wc-4chan" aria-label="4chan ${wcEsc(board)}"><header class="cnui-wc-4c-head"><i class="cnui-sp cnui-sp-wc-clover" aria-hidden="true"></i><strong>${wcEsc(board)}</strong><span class="cnui-wc-4c-sub">4chan Board</span></header>${searchBar}<div class="cnui-wc-4c-list">${postsHtml}</div></section>`;
  }

  function renderAchanBoard(meta, items){
    const postsHtml = items.map((it, idx)=>{
      const num = idx + 1;
      const name = it.author || '名無しさん';
      const idStr = wcHash(name + '|' + meta.section).toString(36).slice(0, 8).toUpperCase().padEnd(8, 'X');
      const stamp = `2026/11/28(土) 21:${String(10 + idx).padStart(2,'0')}:${String((wcHash(it.body) % 59)).padStart(2,'0')}`;
      return `<article class="cnui-wc-ach-post"><div class="cnui-wc-ach-meta"><b class="cnui-wc-ach-num">${num}</b> <span>名前：</span><strong class="cnui-wc-ach-name">${wcEsc(name)}</strong> <span class="cnui-wc-ach-date">[${stamp}]</span> <span class="cnui-wc-ach-id">ID:${idStr}</span></div><div class="cnui-wc-ach-body">${wcFormatBodyWithIllust(it.body, meta.search, 'achan', 'achan')}</div></article>`;
    }).join('');
    const searchBar = meta.search ? `<div class="cnui-wc-ach-sbar">スレッド検索: <b>${wcEsc(meta.search)}</b></div>` : '';
    return `<section class="cnui-wc cnui-wc-achan" aria-label="A챤네루 ${wcEsc(meta.section)}"><header class="cnui-wc-ach-head"><strong>Aちゃんねる · ${wcEsc(meta.section)}</strong><span>レス ${items.length}</span></header>${searchBar}<div class="cnui-wc-ach-list">${postsHtml}</div></section>`;
  }

  function renderWorldCommunityBoard(meta, rawLines){
    const items = [];
    for(const raw of rawLines){
      const p = wcParseLine(raw);
      if(!p)return null;
      items.push(p);
    }
    if(!items.length)return null;
    if(meta.k === 'reddit') return renderRedditBoard(meta, items);
    if(meta.k === 'fourchan') return render4chanBoard(meta, items);
    if(meta.k === 'achan') return renderAchanBoard(meta, items);
    return null;
  }

  function wcFallbackParsePostDetail(lines, opts = {}){
    let author = '', stamp = '', category = '', location = '', likes = '', cert = '';
    const bodyLines = [], comments = [];
    let inComments = false, sawBody = false, sawComments = false;
    const allowImplicit = !!opts.allowImplicitBody;
    for(let idx = 0; idx < lines.length; idx++){
      const line = String(lines[idx] ?? '').trimEnd();
      const trimmed = line.trim();
      if(!sawBody && !inComments){
        if(/^작성자\s*[:：]/.test(line)){author = line.split(/[:：]/).slice(1).join(':').trim(); continue;}
        if(/^(?:시각|시간|작성일)\s*[:：]/.test(line)){stamp = line.split(/[:：]/).slice(1).join(':').trim(); continue;}
        if(/^(?:분류|말머리)\s*[:：]/.test(line)){category = line.split(/[:：]/).slice(1).join(':').trim(); continue;}
        if(/^위치\s*[:：]/.test(line)){location = line.split(/[:：]/).slice(1).join(':').trim(); continue;}
        if(/^(?:좋아요|공감)\s*[:：]/.test(line)){likes = line.split(/[:：]/).slice(1).join(':').trim(); continue;}
        if(/^인증\s*[:：]/.test(line)){cert = line.split(/[:：]/).slice(1).join(':').trim(); continue;}
      }
      if(/^본문\s*[:：]/.test(line)){
        sawBody = true; inComments = false;
        const rest = line.split(/[:：]/).slice(1).join(':').trim();
        if(rest) bodyLines.push(rest);
        continue;
      }
      if(/^\[댓글\]$/.test(trimmed)){inComments = true; sawComments = true; continue;}
      if(inComments){
        if(!trimmed) continue;
        const emb = typeof consumeForeignEmbedLines === 'function' ? consumeForeignEmbedLines(lines, idx) : null;
        if(emb){
          if(comments.length) comments[comments.length - 1].text += '\n' + emb.raw;
          else bodyLines.push(emb.raw);
          idx = emb.endIdx;
          continue;
        }
        if(typeof cnuiParseCommunityCommentLine === 'function'){
          if(!cnuiParseCommunityCommentLine(trimmed, author, comments)) return null;
        }else{
          const cm = /^(--?)\s+([^:：]+)\s*[:：]\s*(.*)$/.exec(trimmed);
          if(!cm) return null;
          comments.push({reply: cm[1] === '--', author: cm[2].trim(), text: cm[3]});
        }
      }else if(sawBody || allowImplicit){
        if(!trimmed && !sawBody) continue;
        sawBody = true;
        const emb = typeof consumeForeignEmbedLines === 'function' ? consumeForeignEmbedLines(lines, idx) : null;
        if(emb){bodyLines.push(emb.raw); idx = emb.endIdx; continue;}
        bodyLines.push(line);
      }else if(trimmed){
        return null;
      }
    }
    return {author, stamp, category, location, likes, cert, bodyLines, comments, sawBody, sawComments};
  }

  function wcParsePostDetail(lines, opts = {}){
    if(typeof cnuiParsePostDetailLines === 'function'){
      return cnuiParsePostDetailLines(lines, opts);
    }
    return wcFallbackParsePostDetail(lines, opts);
  }

  function wcNormalizeRedditHandle(raw){
    return String(raw || '').replace(/\([^()]*\)$/, '').replace(/^u\//i, '').trim().toLowerCase();
  }

  function wcExtractAuthorFlair(rawAuthor){
    let name = String(rawAuthor || '').trim(), flair = '';
    const pm = /^(.*?)\(([^()]+)\)$/.exec(name);
    if(pm && pm[1].trim()){
      name = pm[1].trim();
      flair = pm[2].trim();
    }
    return {name, flair};
  }

  function wcExtract4chanFile(text){
    const s = String(text || '').trim();
    if(/^[\[［]\s*🖼/.test(s)) return {fileInfo: '', rest: s};
    const fm = /^\[(사진|짤|이미지|파일\s*[:=]\s*[^\]]+)\]\s*/i.exec(s);
    if(!fm) return {fileInfo: '', rest: s};
    const tag = fm[1].trim();
    const fileInfo = /^(?:사진|짤|이미지)$/i.test(tag)
      ? 'image_01.png (412 KB, 1280x720)'
      : tag.replace(/^파일\s*[:=]\s*/i, '').trim();
    return {fileInfo, rest: s.slice(fm[0].length).trim()};
  }

  function renderRedditPost(meta, lines){
    const parsed = wcParsePostDetail(lines, {allowImplicitBody: true});
    if(!parsed || (!parsed.sawBody && !parsed.bodyLines.length)) return null;
    const sub = /^r\//i.test(meta.section) ? meta.section : 'r/' + meta.section;
    const af = wcExtractAuthorFlair(parsed.author);
    let title = String(meta.postTitle || '').trim();
    let flair = af.flair || parsed.category || '';
    const tfm = /^\[([^\]\n]{1,28})\]\s*/.exec(title);
    if(tfm && !/^🖼/.test(tfm[1].trim())){
      if(!flair) flair = tfm[1].trim();
      title = title.slice(tfm[0].length).trim() || title;
    }
    const opNorm = wcNormalizeRedditHandle(af.name);
    const user = af.name ? (/^u\//i.test(af.name) ? af.name : 'u/' + af.name) : 'u/anonymous';
    const bodyText = parsed.bodyLines.join('\n').trim();
    const h = wcHash(meta.section + '|' + title + '|' + user + '|' + bodyText);
    const age = parsed.stamp || meta.clock || `${1 + (h % 14)}h ago`;
    const comments = parsed.comments || [];
    const votesNum = /^\d[\d,]*$/.test(String(parsed.likes || '').trim())
      ? Number(String(parsed.likes).replace(/,/g, ''))
      : (48 + (h % 3200) + comments.length * 14);
    const votesText = parsed.likes && !/^\d[\d,]*$/.test(String(parsed.likes).trim())
      ? wcEsc(parsed.likes)
      : wcFmt(votesNum);
    const flairHtml = flair ? `<span class="cnui-wc-rd-flair">${wcEsc(flair)}</span>` : '';

    const threads = [];
    for(const c of comments){
      if(c.reply && threads.length) threads[threads.length - 1].replies.push(c);
      else threads.push({root: c, replies: []});
    }
    const renderCmt = (c, idx) => {
      const cf = wcExtractAuthorFlair(c.author);
      const cu = cf.name ? (/^u\//i.test(cf.name) ? cf.name : 'u/' + cf.name) : 'u/anonymous';
      const isOp = !!opNorm && wcNormalizeRedditHandle(cf.name) === opNorm;
      const opBadge = isOp ? '<span class="cnui-wc-rd-op">OP</span>' : '';
      const cFlair = cf.flair ? `<span class="cnui-wc-rd-flair">${wcEsc(cf.flair)}</span>` : '';
      const rv = 3 + (wcHash(cu + c.text + idx) % 240);
      const cAge = `${1 + (wcHash(c.text + idx) % 55)}m ago`;
      return `<div class="cnui-wc-rd-cmt">` +
        `<div class="cnui-wc-rd-cmt-meta"><b>${wcEsc(cu)}</b>${opBadge}${cFlair}<span>· ${cAge}</span></div>` +
        `<div class="cnui-wc-rd-cmt-body">${wcFormatBodyWithIllust(c.text, meta.search, 'reddit', 'reddit')}</div>` +
        `<div class="cnui-wc-rd-cmt-acts"><span><i class="cnui-sp cnui-sp-wc-upvote" aria-hidden="true"></i>${wcFmt(rv)}</span><span><i class="cnui-sp cnui-sp-wc-downvote" aria-hidden="true"></i></span><span>Reply</span></div>` +
        `</div>`;
    };
    const commentsHtml = threads.length
      ? threads.map((th, ti) => {
          const nested = th.replies.length
            ? `<details class="cnui-wc-replies" open><summary class="cnui-wc-replies-btn">▾ ${th.replies.length} ${th.replies.length === 1 ? 'reply' : 'replies'}</summary><div class="cnui-wc-rd-tree">${th.replies.map((rep, ri) => renderCmt(rep, ti * 31 + ri + 1)).join('')}</div></details>`
            : '';
          return `<div class="cnui-wc-rd-thread">${renderCmt(th.root, ti * 31)}${nested}</div>`;
        }).join('')
      : '<div class="cnui-wc-empty">No comments yet.</div>';

    const searchBar = meta.search ? `<div class="cnui-wc-sbar">Search in ${wcEsc(sub)}: <b>${wcEsc(meta.search)}</b></div>` : '';
    const modHtml = typeof communityModerator === 'function' ? communityModerator(meta, true) : '';
    return `<section class="cnui-wc cnui-wc-reddit cnui-wc-detail" aria-label="Reddit ${wcEsc(sub)}">` +
      `<header class="cnui-wc-rd-head"><span class="cnui-wc-rd-brand"><i class="cnui-sp cnui-sp-wc-reddit" aria-hidden="true"></i><strong>${wcEsc(sub)}</strong></span><span class="cnui-wc-rd-join">Join</span></header>` +
      `${searchBar}` +
      `<article class="cnui-wc-rd-detail-post">` +
      `<div class="cnui-wc-rd-meta"><span class="cnui-wc-rd-u">${wcEsc(user)}</span><span>· ${wcEsc(age)}</span>${flairHtml}</div>` +
      `<h3 class="cnui-wc-rd-detail-title">${wcHighlight(title, meta.search)}</h3>` +
      `<div class="cnui-wc-rd-detail-body">${wcFormatBodyWithIllust(bodyText, meta.search, 'reddit', 'reddit')}</div>` +
      `<div class="cnui-wc-rd-bar"><span class="cnui-wc-rd-pill"><i class="cnui-sp cnui-sp-wc-upvote" aria-hidden="true"></i><b>${votesText}</b><i class="cnui-sp cnui-sp-wc-downvote" aria-hidden="true"></i></span><span class="cnui-wc-rd-pill"><i class="cnui-sp cnui-sp-soc-comment" aria-hidden="true"></i>${wcFmt(comments.length)}</span><span class="cnui-wc-rd-pill"><i class="cnui-sp cnui-sp-soc-share" aria-hidden="true"></i>Share</span></div>` +
      `</article>` +
      `<div class="cnui-wc-rd-comments"><div class="cnui-wc-rd-cmt-head">Comments · ${wcFmt(comments.length)}</div>${commentsHtml}</div>` +
      `${modHtml}</section>`;
  }

  function render4chanPost(meta, lines){
    const parsed = wcParsePostDetail(lines, {allowImplicitBody: true});
    if(!parsed || (!parsed.sawBody && !parsed.bodyLines.length)) return null;
    const board = /^\/.*\/$/.test(meta.section) ? meta.section : `/${meta.section.replace(/^\/+|\/+$/g, '')}/`;
    const tf = wcExtract4chanFile(meta.postTitle || '');
    let subject = tf.rest;
    let fileInfo = tf.fileInfo;
    const bodyCopy = parsed.bodyLines.slice();
    if(!fileInfo && bodyCopy.length){
      const bf = wcExtract4chanFile(bodyCopy[0]);
      if(bf.fileInfo){
        fileInfo = bf.fileInfo;
        if(bf.rest) bodyCopy[0] = bf.rest;
        else bodyCopy.shift();
      }
    }
    const bodyText = bodyCopy.join('\n').trim();
    const baseNo = 84000000 + (wcHash(meta.section + '|' + subject + '|' + bodyText) % 900000);
    if(!fileInfo && typeof cnuiHasIllustCandidate === 'function' && cnuiHasIllustCandidate(bodyText)){
      fileInfo = `img_${baseNo % 100000}.png (384 KB, 1280x720)`;
    }
    const opName = parsed.author || 'Anonymous';
    const opStamp = parsed.stamp || meta.clock || `11/28/26(Sat)21:10:${String(wcHash(bodyText) % 60).padStart(2, '0')}`;
    const fileBar = fileInfo ? `<div class="cnui-wc-4c-file">File: <b>${wcEsc(fileInfo)}</b></div>` : '';
    const subjHtml = subject ? `<span class="cnui-wc-4c-subj">${wcHighlightPlain(subject, meta.search)}</span>` : '';
    const opHtml = `<article class="cnui-wc-4c-post cnui-wc-4c-op">${fileBar}` +
      `<div class="cnui-wc-4c-meta">${subjHtml}<strong class="cnui-wc-4c-name">${wcEsc(opName)}</strong><span class="cnui-wc-4c-date">${wcEsc(opStamp)}</span><span class="cnui-wc-4c-no">No.${baseNo}</span></div>` +
      `<div class="cnui-wc-4c-body">${wcFormatBodyWithIllust(bodyText, meta.search, 'fourchan', '4chan')}</div>` +
      `</article>`;

    const comments = parsed.comments || [];
    const repliesHtml = comments.map((c, idx) => {
      const no = baseNo + (idx + 1) * 7;
      const rName = c.author || 'Anonymous';
      const rStamp = `11/28/26(Sat)21:${String(11 + idx).padStart(2, '0')}:${String(wcHash(c.text + idx) % 60).padStart(2, '0')}`;
      const rf = wcExtract4chanFile(c.text);
      let rFile = rf.fileInfo;
      const rBody = rf.fileInfo ? rf.rest : c.text;
      if(!rFile && typeof cnuiHasIllustCandidate === 'function' && cnuiHasIllustCandidate(rBody)){
        rFile = `reply_${no % 100000}.png (264 KB, 1024x768)`;
      }
      const rFileBar = rFile ? `<div class="cnui-wc-4c-file">File: <b>${wcEsc(rFile)}</b></div>` : '';
      return `<article class="cnui-wc-4c-post cnui-wc-4c-reply">${rFileBar}` +
        `<div class="cnui-wc-4c-meta"><strong class="cnui-wc-4c-name">${wcEsc(rName)}</strong><span class="cnui-wc-4c-date">${rStamp}</span><span class="cnui-wc-4c-no">No.${no}</span></div>` +
        `<div class="cnui-wc-4c-body">${wcFormatBodyWithIllust(rBody, meta.search, 'fourchan', '4chan')}</div>` +
        `</article>`;
    }).join('');

    const searchBar = meta.search ? `<div class="cnui-wc-4c-sbar">Catalog Filter: <b>${wcEsc(meta.search)}</b></div>` : '';
    const modHtml = typeof communityModerator === 'function' ? communityModerator(meta, true) : '';
    return `<section class="cnui-wc cnui-wc-4chan cnui-wc-detail" aria-label="4chan ${wcEsc(board)}">` +
      `<header class="cnui-wc-4c-head"><i class="cnui-sp cnui-sp-wc-clover" aria-hidden="true"></i><strong>${wcEsc(board)}</strong><span class="cnui-wc-4c-sub">4chan Thread · ${comments.length} replies</span></header>` +
      `${searchBar}<div class="cnui-wc-4c-list">${opHtml}${repliesHtml || '<div class="cnui-wc-4c-foot">0 replies.</div>'}</div>` +
      `${modHtml}</section>`;
  }

  function renderAchanPost(meta, lines){
    const parsed = wcParsePostDetail(lines, {allowImplicitBody: true});
    if(!parsed || (!parsed.sawBody && !parsed.bodyLines.length)) return null;
    const bodyText = parsed.bodyLines.join('\n').trim();
    const comments = parsed.comments || [];
    const totalRes = 1 + comments.length;
    const opName = parsed.author || '名無しさん';
    const opId = wcHash(opName + '|' + meta.section).toString(36).slice(0, 8).toUpperCase().padEnd(8, 'X');
    const opStamp = parsed.stamp || meta.clock || `2026/11/28(土) 21:10:${String(wcHash(bodyText) % 60).padStart(2, '0')}`;
    const opHtml = `<article class="cnui-wc-ach-post cnui-wc-ach-op">` +
      `<div class="cnui-wc-ach-meta"><b class="cnui-wc-ach-num">1</b> <span>名前：</span><strong class="cnui-wc-ach-name">${wcEsc(opName)}</strong> <span class="cnui-wc-ach-date">[${wcEsc(opStamp)}]</span> <span class="cnui-wc-ach-id">ID:${opId}</span></div>` +
      `<div class="cnui-wc-ach-body">${wcFormatBodyWithIllust(bodyText, meta.search, 'achan', 'achan')}</div>` +
      `</article>`;

    const repliesHtml = comments.map((c, idx) => {
      const num = idx + 2;
      const rName = c.author || '名無しさん';
      const rId = wcHash(rName + '|' + meta.section).toString(36).slice(0, 8).toUpperCase().padEnd(8, 'X');
      const rStamp = `2026/11/28(土) 21:${String(11 + idx).padStart(2, '0')}:${String(wcHash(c.text + idx) % 60).padStart(2, '0')}`;
      return `<article class="cnui-wc-ach-post">` +
        `<div class="cnui-wc-ach-meta"><b class="cnui-wc-ach-num">${num}</b> <span>名前：</span><strong class="cnui-wc-ach-name">${wcEsc(rName)}</strong> <span class="cnui-wc-ach-date">[${rStamp}]</span> <span class="cnui-wc-ach-id">ID:${rId}</span></div>` +
        `<div class="cnui-wc-ach-body">${wcFormatBodyWithIllust(c.text, meta.search, 'achan', 'achan')}</div>` +
        `</article>`;
    }).join('');

    const searchBar = meta.search ? `<div class="cnui-wc-ach-sbar">スレッド検索: <b>${wcEsc(meta.search)}</b></div>` : '';
    const modHtml = typeof communityModerator === 'function' ? communityModerator(meta, true) : '';
    return `<section class="cnui-wc cnui-wc-achan cnui-wc-detail" aria-label="Aちゃんねる ${wcEsc(meta.section)}">` +
      `<header class="cnui-wc-ach-head"><strong>Aちゃんねる · ${wcEsc(meta.section)}</strong><span>レス ${totalRes}</span></header>` +
      `<div class="cnui-wc-ach-title">${wcHighlight(meta.postTitle || '', meta.search)}</div>` +
      `${searchBar}<div class="cnui-wc-ach-list">${opHtml}${repliesHtml}</div>` +
      `${modHtml}</section>`;
  }

  function renderWorldCommunityPost(meta, lines){
    if(!meta || !Array.isArray(lines)) return null;
    if(meta.k === 'reddit') return renderRedditPost(meta, lines);
    if(meta.k === 'fourchan') return render4chanPost(meta, lines);
    if(meta.k === 'achan') return renderAchanPost(meta, lines);
    return null;
  }
