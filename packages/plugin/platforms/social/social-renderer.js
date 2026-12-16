  // Phase 1.9-C: Dedicated SNS (Instagram, X) & Adult/Subscription (Patreon, RPlay, Pornhub, OnlyFans) Renderer
  // Pure PNG sprites + Zero-Lag <details> collapsible comments + full x-risu- CSS support.
  const SOC_PLATFORM_MAP = {
    '인스타그램':'instagram','instagram':'instagram','ig':'instagram',
    'x':'x','twitter':'x','트위터':'x',
    'patreon':'patreon','패트리온':'patreon','페트리온':'patreon',
    '알플레이':'rplay','rplay':'rplay',
    'pornhub':'pornhub','폰허브':'pornhub','폰헙':'pornhub',
    'onlyfans':'onlyfans','온리팬스':'onlyfans','온리팬즈':'onlyfans'
  };
  const socEsc = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const socHash = s => {let h=2166136261;for(const c of String(s||''))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
  const socFmt = n => Number(n).toLocaleString('ko-KR');
  const socAvColors = ['#e1306c','#1d9bf0','#8b5cf6','#f59e0b','#10b981','#ef4444','#3b82f6','#ec4899'];

  function socAvatar(name, cls='cnui-soc-av'){
    const clean = String(name||'').replace(/^@/,'').trim();
    const ch = (clean.slice(0,1)||'?').toUpperCase();
    const bg = socAvColors[socHash(clean) % socAvColors.length];
    return `<span class="${cls}" style="background:${bg}" aria-hidden="true">${socEsc(ch)}</span>`;
  }
  function socHighlightPlain(raw, query){
    let s = String(raw||'');
    const marks = [];
    s = s.replace(/\{\|([^|]+)\|\}/g, (_,m)=>{marks.push(m);return `\x02${marks.length-1}\x03`;});
    let safe = socEsc(s);
    if(!marks.length && query){
      const qe = socEsc(query).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      safe = safe.replace(new RegExp(qe,'gi'), m=>`<mark class="cnui-soc-hit">${m}</mark>`);
    }
    safe = safe.replace(/\x02(\d+)\x03/g, (_,idx)=>`<mark class="cnui-soc-hit">${socEsc(marks[+idx]||'')}</mark>`);
    safe = safe.replace(/(^|[\s(])(#[^\s#<>&]+)/g, '$1<span class="cnui-soc-tag">$2</span>');
    safe = safe.replace(/(^|[\s(])(@[A-Za-z0-9_가-힣]+)/g, '$1<span class="cnui-soc-mention">$2</span>');
    return safe.replace(/\r?\n/g, '<br>');
  }
  function socHighlightText(raw, query){
    return formatWithForeignEmbeds(raw, seg => socHighlightPlain(seg, query));
  }
  const SOC_CLOSE_RE = /^\[\/(?:게시글|포스트|인스타그램|트위터|X|패트리온|온리팬스|알플레이|글)\]$/i;
  const SOC_DETAIL_META_RE = /^(?:작성자|계정|크리에이터|시각|날짜|위치|장소|좋아요|조회수?|리트윗|리포스트|북마크|티어|멤버십|PPV|가격|본문)\s*[:：]/i;
  const SOC_CMT_HDR_RE = /^\[(?:댓글|답글)(?:\s*\d+\s*개?)?\]$/i;

  function socExtractInlineBlocks(body, query, platformId='social', defaultRatio='mild_wide', ordRef=null, opts=null){
    const hoistEmbeds = !!(opts && opts.hoistEmbeds);
    const parts = splitForeignEmbedParts(String(body||''));
    const naiSlots = [];
    const media = [];
    const quotes = [];
    const hoistedEmbeds = [];
    const renderedParts = parts.map(p => {
      if(p.embed){
        if(hoistEmbeds){ hoistedEmbeds.push(p.text); return ''; }
        return p.text;
      }
      let text = p.text;
      if(cnuiHasIllustCandidate(text) && typeof CNUI_ILLUST_TAG_RE !== 'undefined'){
        const re = cnuiIllustScanRe();
        text = text.replace(re, (whole)=>{
          if(!whole.includes('🖼') && !parseCnuiIllustTag(whole, { allowLegacy: true })) return whole;
          const ord = ordRef ? ordRef.n++ : naiSlots.length;
          naiSlots.push(renderCnuiIllustSlot(whole, {
            platformId,
            layout: 'inline',
            defaultRatio,
            ordinal: ord,
            fallbackHtml: d => `<div class="cnui-soc-media"><i class="cnui-sp cnui-sp-msg-photo" aria-hidden="true"></i><span>${socEsc(d)}</span></div>`,
          }));
          return '';
        });
      }
      text = text.replace(/\[(?:사진|이미지|Photo|Image|영상|동영상|Video)\s*[:：]\s*([^\]]+)\]/gi, (_,desc)=>{
        media.push(desc.trim());
        return '';
      });
      text = text.replace(/\[(?:인용|Quote)\s*[:：]\s*([^\]>›→]+?)\s*(?:>|›|→|->)\s*([^\]]+)\]/gi, (_,who,content)=>{
        quotes.push({who:who.trim(), content:content.trim()});
        return '';
      });
      return socHighlightPlain(text.trim(), query);
    });
    const mediaHtml = naiSlots.join('') + hoistedEmbeds.join('') + media.map(m=>`<div class="cnui-soc-media"><i class="cnui-sp cnui-sp-msg-photo" aria-hidden="true"></i><span>${socEsc(m)}</span></div>`).join('');
    const quoteHtml = quotes.map(q=>`<div class="cnui-soc-quote"><b>${socEsc(q.who)}</b><p>${socHighlightText(q.content, query)}</p></div>`).join('');
    const mediaFirst = /^\s*[\[［]\s*(?:🖼|(?:사진|이미지|Photo|Image|영상|동영상|Video)\s*[:：])/i.test(String(body || ''));
    return {textHtml: hoistEmbeds ? renderedParts.filter(Boolean).join('<br>') : renderedParts.join(''), mediaHtml, quoteHtml, mediaFirst};
  }
  function socRenderBodyAndMedia(blk, bodyCls){
    const textDiv = blk.textHtml ? `<div class="${bodyCls}">${blk.textHtml}</div>` : '';
    return blk.mediaFirst ? `${blk.mediaHtml}${textDiv}${blk.quoteHtml}` : `${textDiv}${blk.quoteHtml}${blk.mediaHtml}`;
  }
  function socParseAuthorMeta(rawAuthor){
    let author = String(rawAuthor || '').trim();
    let handle = '', verified = '', tier = '', locked = false, ppv = '', tip = '';
    for(let k=0;k<4;k++){
      const pm = /^(.*?)\(([^()]+)\)$/.exec(author);
      if(!pm)break;
      const t = pm[2].trim();
      if(/^@[\w._가-힣]+$/.test(t)){handle = t; author = pm[1].trim();}
      else if(/^(?:블루|인증|공식|verified|blue)$/i.test(t)){verified = 'blue'; author = pm[1].trim();}
      else if(/^(?:골드|기업|gold)$/i.test(t)){verified = 'gold'; author = pm[1].trim();}
      else if(/^(?:잠금|유료|구독전용|locked)$/i.test(t)){locked = true; author = pm[1].trim();}
      else if(/^(?:PPV|잠금)\s*[:=：]?\s*(.+)$/i.test(t)){locked = true; ppv = RegExp.$1.trim(); author = pm[1].trim();}
      else if(/^(?:팁|후원|Tip)\s*[:=：]?\s*(.+)$/i.test(t)){tip = RegExp.$1.trim(); author = pm[1].trim();}
      else if(/^(?:티어|멤버십|Tier)\s*[:=：]?\s*(.+)$/i.test(t)){tier = RegExp.$1.trim(); author = pm[1].trim();}
      else break;
    }
    return {author, handle, verified, tier, locked, ppv, tip};
  }
  function socParseItem(raw){
    const m = /^(--?)\s+([^:：\n]+?)\s*[:：]\s*(.*)$/.exec(raw);
    if(!m)return null;
    const isReply = m[1] === '--';
    let body = m[3].trim();
    const am = socParseAuthorMeta(m[2].trim());
    if(!am.author || !body)return null;
    let count = null;
    const cm = /\s+\[(\d+)\]\s*$/.exec(body);
    if(cm){count = Number(cm[1]); body = body.slice(0, cm.index).trim();}
    return {isReply, ...am, count, body};
  }
  function socParseHeader(line){
    const clean = typeof cnuiUnwrapLine === 'function' ? cnuiUnwrapLine(line) : String(line||'').trim();
    const m = /^(?:\[([^|\｜\[\]\n]+)[|｜]([^\]\n]+)\]|［([^|\｜［］\n]+)[|｜]([^］\n]+)］)$/.exec(clean);
    if(!m)return null;
    const headRaw = (m[1] ?? m[3] ?? '').trim();
    const bodyRaw = (m[2] ?? m[4] ?? '').trim();
    const key = SOC_PLATFORM_MAP[headRaw.toLowerCase()];
    if(!key)return null;
    const fields = bodyRaw.split(/[|｜]/).map(x=>x.trim()).filter(Boolean);
    if(!fields.length)return null;
    let topic = '', postTitle = '', query = '', detail = false, tier = '', duration = '', rating = '', locked = false, ppv = '', tags = [];
    let location = '', likes = '', stamp = '', author = '';
    for(const f of fields){
      const qm = /^(?:검색|서치|search)\s*[:=：]\s*(.+)$/i.exec(f);
      const pm = /^(?:포스트|게시글|Post|Tweet)\s*[:=：]\s*(.+)$/i.exec(f);
      const tm = /^(?:티어|멤버십|Tier)\s*[:=：]\s*(.+)$/i.exec(f);
      const dm = /^(?:재생시간|시간|길이|duration)\s*[:=：]\s*(.+)$/i.exec(f);
      const rm = /^(?:추천율|좋아요율|rating)\s*[:=：]\s*(.+)$/i.exec(f);
      const pv = /^(?:PPV|가격|price)\s*[:=：]\s*(.+)$/i.exec(f);
      const lm = /^(?:위치|장소|location)\s*[:=：]\s*(.+)$/i.exec(f);
      const lkm = /^(?:좋아요|하트|likes?)\s*[:=：]\s*(.+)$/i.exec(f);
      const sm = /^(?:시각|기준시각|날짜|clock|time|date)\s*[:=：]\s*(.+)$/i.exec(f);
      const am = /^(?:작성자|계정|크리에이터|author|creator|handle)\s*[:=：]\s*(.+)$/i.exec(f);
      if(qm){query = qm[1].trim();}
      else if(pm){
        detail = true;
        postTitle = pm[1].trim();
        if(!author && topic && topic.startsWith('@')) author = topic;
        topic = postTitle;
      }
      else if(/^(?:포스트|게시글|Post|Tweet)$/i.test(f)){detail = true;}
      else if(tm){tier = tm[1].trim();}
      else if(dm){duration = dm[1].trim();}
      else if(rm){rating = rm[1].trim();}
      else if(pv){locked = true; ppv = pv[1].trim();}
      else if(lm){location = lm[1].trim();}
      else if(lkm){likes = lkm[1].trim();}
      else if(sm){stamp = sm[1].trim();}
      else if(am){author = am[1].trim();}
      else if(/^(?:잠금|유료|구독전용|locked)$/i.test(f)){locked = true;}
      else if(/^#/.test(f)){tags.push(f);}
      else if(/^(?:오늘|금일|today)$/i.test(f)){}
      else if(!topic){topic = f;}
      else if(detail && !postTitle){postTitle = f;}
    }
    return {key, topic: topic || postTitle || query || headRaw, postTitle, query, detail, tier, duration, rating, locked, ppv, tags, location, likes, stamp, author};
  }
  function socVerifiedIcon(v){
    if(v === 'gold') return '<i class="cnui-sp cnui-sp-soc-verified-gold" title="공식 인증" aria-hidden="true"></i>';
    if(v === 'blue') return '<i class="cnui-sp cnui-sp-soc-verified-blue" title="인증됨" aria-hidden="true"></i>';
    return '';
  }

  function renderInstagramCard(meta, items){
    const threads = [];
    for(const it of items){
      if(it.isReply && threads.length) threads[threads.length-1].replies.push(it);
      else threads.push({root:{...it,isReply:false}, replies:[]});
    }
    const ordRef = { n: 0 };
    const postsHtml = threads.map(th=>{
      const r = th.root;
      const h = socHash(r.author + r.body);
      const likes = r.count !== null ? Math.max(r.count * 12, r.count) : (48 + (h % 940));
      const {textHtml, mediaHtml, quoteHtml} = socExtractInlineBlocks(r.body, meta.query, 'instagram', 'square', ordRef);
      const handleStr = r.handle || ('@' + r.author.replace(/^@/,''));
      const repliesHtml = th.replies.length
        ? `<details class="cnui-soc-replies" open><summary class="cnui-soc-replies-btn">댓글 ${th.replies.length}개 보기</summary><div class="cnui-soc-replies-list">${th.replies.map(rep=>`<div class="cnui-soc-ig-reply"><b>${socEsc(rep.author)}</b><span>${socHighlightText(rep.body, meta.query)}</span></div>`).join('')}</div></details>`
        : '';
      return `<article class="cnui-soc-ig-post">`+
        `<div class="cnui-soc-ig-top">${socAvatar(r.author,'cnui-soc-av cnui-soc-av-ig')}<div class="cnui-soc-ig-who"><strong>${socEsc(handleStr)}${socVerifiedIcon(r.verified)}</strong><span>${socEsc(meta.topic)}</span></div><span class="cnui-soc-ig-follow">팔로우</span></div>`+
        `${mediaHtml}${quoteHtml}`+
        `<div class="cnui-soc-ig-acts"><span class="cnui-soc-ig-act-l"><i class="cnui-sp cnui-sp-msg-heart"></i><i class="cnui-sp cnui-sp-soc-comment"></i><i class="cnui-sp cnui-sp-soc-share"></i></span><i class="cnui-sp cnui-sp-soc-bookmark"></i></div>`+
        `<div class="cnui-soc-ig-likes">좋아요 ${socFmt(likes)}개</div>`+
        `<div class="cnui-soc-ig-cap"><b>${socEsc(r.author)}</b> ${textHtml}</div>${repliesHtml}</article>`;
    }).join('');
    const searchBar = meta.query ? `<div class="cnui-soc-sbar">검색: <b>${socEsc(meta.query)}</b></div>` : '';
    return `<section class="cnui-soc-card cnui-soc-ig" aria-label="Instagram 피드"><header class="cnui-soc-head cnui-soc-head-ig"><span class="cnui-soc-brand"><i class="cnui-sp cnui-sp-soc-ig-cam" aria-hidden="true"></i><strong>Instagram</strong></span><span class="cnui-soc-topic">${socEsc(meta.topic)}</span></header>${searchBar}${postsHtml}</section>\n`;
  }

  function renderXCard(meta, items){
    const ordRef = { n: 0 };
    const renderPost = (it, isReply) => {
      const h = socHash(it.author + it.body);
      const repCnt = it.count !== null ? it.count : (h % 28);
      const rtCnt = (h >>> 3) % 140;
      const lkCnt = Math.max(repCnt, (h >>> 5) % 620);
      const vwCnt = Math.max(lkCnt * 7, 120 + (h % 9800));
      const handleStr = it.handle || ('@' + it.author.replace(/[^A-Za-z0-9_]/g,'').toLowerCase() || '@user');
      const stamp = isReply ? '답글' : `${1 + (h % 52)}분`;
      const blk = socExtractInlineBlocks(it.body, meta.query, 'x', 'mild_wide', ordRef);
      return `<article class="cnui-soc-x-item${isReply?' cnui-soc-x-reply':''}">${socAvatar(it.author, isReply?'cnui-soc-av cnui-soc-av-sm':'cnui-soc-av')}<div class="cnui-soc-x-main"><div class="cnui-soc-x-meta"><strong>${socEsc(it.author)}</strong>${socVerifiedIcon(it.verified)}<span>${socEsc(handleStr)} · ${stamp}</span></div>${socRenderBodyAndMedia(blk, 'cnui-soc-x-body')}<div class="cnui-soc-x-bar"><span><i class="cnui-sp cnui-sp-soc-comment"></i>${socFmt(repCnt)}</span><span><i class="cnui-sp cnui-sp-soc-retweet"></i>${socFmt(rtCnt)}</span><span><i class="cnui-sp cnui-sp-msg-heart"></i>${socFmt(lkCnt)}</span><span>👁 ${socFmt(vwCnt)}</span></div></div></article>`;
    };
    const bodyHtml = meta.detail && items.length > 1
      ? `<div class="cnui-soc-x-root">${renderPost(items[0], false)}</div><div class="cnui-soc-x-div">답글 ${items.length - 1}개</div>${items.slice(1).map(x=>renderPost(x, true)).join('')}`
      : items.map(x=>renderPost(x, x.isReply)).join('');
    const searchBar = meta.query ? `<div class="cnui-soc-sbar">검색: <b>${socEsc(meta.query)}</b></div>` : '';
    return `<section class="cnui-soc-card cnui-soc-x" aria-label="X 피드"><header class="cnui-soc-head cnui-soc-head-x"><span class="cnui-soc-brand"><b class="cnui-soc-x-mark">𝕏</b><strong>${socEsc(meta.detail ? '포스트' : meta.topic)}</strong></span><span class="cnui-soc-topic">${meta.detail ? socEsc(meta.topic) : '···'}</span></header>${searchBar}${bodyHtml}</section>\n`;
  }

  function renderAdultSubCard(meta, items){
    const k = meta.key;
    const brandMap = { patreon:'Patreon', rplay:'RPlay', pornhub:'Pornhub', onlyfans:'OnlyFans' };
    const searchBar = meta.query ? `<div class="cnui-soc-sbar">검색: <b>${socEsc(meta.query)}</b></div>` : '';
    let heroHtml = '';
    if(k === 'patreon'){
      const tierTxt = meta.tier || '멤버십 전용';
      heroHtml = `<div class="cnui-soc-hero cnui-soc-hero-patreon"><div class="cnui-soc-hero-row"><strong>${socEsc(meta.topic)}</strong><span class="cnui-soc-pill cnui-soc-pill-pat"><i class="cnui-sp cnui-sp-soc-lock" aria-hidden="true"></i>${socEsc(tierTxt)}</span></div></div>`;
    }else if(k === 'rplay'){
      const dur = meta.duration || '32:15';
      const tagsHtml = (meta.tags.length ? meta.tags : ['#ASMR','#보이스']).map(t=>`<span class="cnui-soc-rplay-tag">${socEsc(t)}</span>`).join('');
      heroHtml = `<div class="cnui-soc-hero cnui-soc-hero-rplay"><div class="cnui-soc-rplay-player"><i class="cnui-sp cnui-sp-soc-play" aria-hidden="true"></i><div class="cnui-soc-rplay-info"><strong>${socEsc(meta.topic)}</strong><div class="cnui-soc-rplay-track"><i style="width:42%"></i></div></div><span class="cnui-soc-rplay-dur">${socEsc(dur)}</span></div><div class="cnui-soc-rplay-tags">${tagsHtml}</div></div>`;
    }else if(k === 'pornhub'){
      const rate = meta.rating || '96%';
      heroHtml = `<div class="cnui-soc-hero cnui-soc-hero-ph"><div class="cnui-soc-hero-row"><strong>${socEsc(meta.topic)}</strong><span class="cnui-soc-pill cnui-soc-pill-ph"><i class="cnui-sp cnui-sp-soc-verified-blue" aria-hidden="true"></i>인증 채널</span></div><div class="cnui-soc-ph-rate"><span><i class="cnui-sp cnui-sp-yt-thumb-up"></i>추천율 <b>${socEsc(rate)}</b></span><div class="cnui-soc-ph-bar"><i style="width:${parseInt(rate,10)||96}%"></i></div></div></div>`;
    }else if(k === 'onlyfans'){
      const lockBadge = (meta.locked || meta.ppv) ? `<span class="cnui-soc-pill cnui-soc-pill-of"><i class="cnui-sp cnui-sp-soc-lock" aria-hidden="true"></i>${socEsc(meta.ppv ? 'PPV ' + meta.ppv : '구독자 전용')}</span>` : `<span class="cnui-soc-pill cnui-soc-pill-of"><i class="cnui-sp cnui-sp-soc-tip" aria-hidden="true"></i>팁 보내기</span>`;
      heroHtml = `<div class="cnui-soc-hero cnui-soc-hero-of"><div class="cnui-soc-hero-row"><strong>${socEsc(meta.topic)}</strong>${lockBadge}</div></div>`;
    }
    const ordRef = { n: 0 };
    const rowsHtml = items.map(it=>{
      const h = socHash(it.author + it.body);
      const likes = it.count !== null ? it.count : (5 + (h % 95));
      const blk = socExtractInlineBlocks(it.body, meta.query, k, 'mild_wide', ordRef);
      const badges = [
        socVerifiedIcon(it.verified),
        it.tier ? `<span class="cnui-soc-mini-chip">${socEsc(it.tier)}</span>` : '',
        it.locked ? `<span class="cnui-soc-mini-chip cnui-soc-chip-lock"><i class="cnui-sp cnui-sp-soc-lock"></i>${socEsc(it.ppv||'잠금')}</span>` : '',
        it.tip ? `<span class="cnui-soc-mini-chip cnui-soc-chip-tip"><i class="cnui-sp cnui-sp-soc-tip"></i>${socEsc(it.tip)}</span>` : '',
      ].filter(Boolean).join('');
      const actHtml = k === 'pornhub'
        ? `<div class="cnui-soc-sub-acts"><span><i class="cnui-sp cnui-sp-yt-thumb-up"></i>${socFmt(likes)}</span><span><i class="cnui-sp cnui-sp-yt-thumb-down"></i></span><span>답글</span></div>`
        : `<div class="cnui-soc-sub-acts"><span><i class="cnui-sp cnui-sp-msg-heart"></i>${socFmt(likes)}</span><span>답글</span></div>`;
      return `<article class="cnui-soc-sub-item${it.isReply?' cnui-soc-sub-reply':''}">${socAvatar(it.author,'cnui-soc-av cnui-soc-av-sm')}<div class="cnui-soc-sub-main"><div class="cnui-soc-sub-meta"><strong>${socEsc(it.author)}</strong>${badges}</div>${socRenderBodyAndMedia(blk, 'cnui-soc-sub-body')}${actHtml}</div></article>`;
    }).join('');
    const logoMark = k === 'pornhub' ? '<span class="cnui-soc-ph-logo">Porn<b>hub</b></span>' : `<strong>${brandMap[k]}</strong>`;
    return `<section class="cnui-soc-card cnui-soc-${k}" aria-label="${brandMap[k]} 피드"><header class="cnui-soc-head cnui-soc-head-${k}"><span class="cnui-soc-brand">${logoMark}</span><span class="cnui-soc-topic">${k==='patreon'?'CREATOR FEED':k==='rplay'?'AUDIO / ASMR':k==='pornhub'?'VIDEO COMMENTS':'CREATOR POST'}</span></header>${searchBar}${heroHtml}<div class="cnui-soc-sub-list">${rowsHtml}</div></section>\n`;
  }

  function socPushDetailComment(comments, rawAuthor, isReply, rawText, postAuthor){
    const seeds = [postAuthor];
    for(let k = Math.max(0, comments.length - 6); k < comments.length; k++) seeds.push(comments[k].author);
    const pieces = typeof cnuiSplitInlineCommunityReplies === 'function'
      ? cnuiSplitInlineCommunityReplies(rawAuthor, isReply, rawText, seeds)
      : [{reply: isReply, author: rawAuthor, text: rawText}];
    for(const pc of pieces){
      let body = String(pc.text || '').trim();
      let count = null;
      const cm = /\s+\[(\d+)\]\s*$/.exec(body);
      if(cm){count = Number(cm[1]); body = body.slice(0, cm.index).trim();}
      const am = socParseAuthorMeta(pc.author);
      if(!am.author) continue;
      comments.push({isReply: !!pc.reply, ...am, count, body});
    }
  }

  function socParseDetailLines(meta, bodyLines){
    const info = {
      author: meta.author || '',
      stamp: meta.stamp || '',
      location: meta.location || '',
      likes: meta.likes || '',
      views: '',
      reposts: '',
      quotes: '',
      bookmarks: '',
      tier: meta.tier || '',
      ppv: meta.ppv || '',
      locked: !!meta.locked,
    };
    const bodyParts = [];
    const comments = [];
    let inComments = false;
    let seenBody = false;

    for(let idx = 0; idx < bodyLines.length; idx++){
      const raw = String(bodyLines[idx] ?? '');
      const t = raw.trim();
      if(SOC_CMT_HDR_RE.test(t)){ inComments = true; continue; }
      if(inComments){
        if(!t) continue;
        const emb = consumeForeignEmbedLines(bodyLines, idx);
        if(emb){
          if(comments.length) comments[comments.length - 1].body += '\n' + emb.raw;
          else bodyParts.push(emb.raw);
          idx = emb.endIdx;
          continue;
        }
        if(parseCnuiIllustTag(t, { allowLegacy: true })){
          if(comments.length){ comments[comments.length - 1].body += '\n' + t; continue; }
        }
        let m = /^(--?)\s+([^:：\r\n]+?)\s*[:：]\s*(.*)$/.exec(t);
        if(m){
          socPushDetailComment(comments, m[2].trim(), m[1] === '--', m[3].trim(), info.author);
          continue;
        }
        m = /^(?:ㄴ|↳|→|Re\s*[:：]|답글\s*[:：]|대댓글\s*[:：])\s*([^:：\r\n]{1,36})\s*[:：]\s*(.*)$/i.exec(t);
        if(m){
          socPushDetailComment(comments, m[1].trim(), true, m[2].trim(), info.author);
          continue;
        }
        m = /^[•●◦*]\s+([^:：\r\n]{1,36})\s*[:：]\s*(.*)$/.exec(t);
        if(m){
          socPushDetailComment(comments, m[1].trim(), false, m[2].trim(), info.author);
          continue;
        }
        if(comments.length) comments[comments.length - 1].body += '\n' + t;
        continue;
      }

      if(!seenBody && t){
        let mm;
        if((mm = /^(?:작성자|계정|크리에이터)\s*[:：]\s*(.+)$/i.exec(t))){ info.author = mm[1].trim(); continue; }
        if((mm = /^(?:시각|날짜)\s*[:：]\s*(.+)$/i.exec(t))){ info.stamp = mm[1].trim(); continue; }
        if((mm = /^(?:위치|장소)\s*[:：]\s*(.+)$/i.exec(t))){ info.location = mm[1].trim(); continue; }
        if((mm = /^(?:좋아요|하트)\s*[:：]\s*(.+)$/i.exec(t))){ info.likes = mm[1].trim(); continue; }
        if((mm = /^(?:조회수?)\s*[:：]\s*(.+)$/i.exec(t))){ info.views = mm[1].trim(); continue; }
        if((mm = /^(?:리트윗|리포스트)\s*[:：]\s*(.+)$/i.exec(t))){ info.reposts = mm[1].trim(); continue; }
        if((mm = /^(?:인용)\s*[:：]\s*(\d[\d,.만천kK]*)$/i.exec(t))){ info.quotes = mm[1].trim(); continue; }
        if((mm = /^(?:북마크)\s*[:：]\s*(.+)$/i.exec(t))){ info.bookmarks = mm[1].trim(); continue; }
        if((mm = /^(?:티어|멤버십)\s*[:：]\s*(.+)$/i.exec(t))){ info.tier = mm[1].trim(); continue; }
        if((mm = /^(?:PPV|가격)\s*[:：]\s*(.+)$/i.exec(t))){ info.ppv = mm[1].trim(); info.locked = true; continue; }
        if((mm = /^본문\s*[:：]\s*(.*)$/i.exec(t))){
          seenBody = true;
          if(mm[1].trim()) bodyParts.push(mm[1].trim());
          continue;
        }
      }

      const emb = consumeForeignEmbedLines(bodyLines, idx);
      if(emb){
        seenBody = true;
        bodyParts.push(emb.raw);
        idx = emb.endIdx;
        continue;
      }

      if(seenBody && bodyParts.some(x => x.trim())){
        if(/^(--?)\s+([^:：\r\n]{1,36}?)\s*[:：]\s*(.+)$/.test(t) && !parseCnuiIllustTag(t, { allowLegacy: true })){
          inComments = true;
          idx--;
          continue;
        }
      }

      if(t) seenBody = true;
      bodyParts.push(raw);
    }

    return { info, bodyText: bodyParts.join('\n').trim(), comments };
  }

  function socFormatLikesLabel(rawLikes, fallbackNum){
    if(rawLikes){
      const s = String(rawLikes).trim();
      if(/^\d[\d,]*$/.test(s)) return `좋아요 ${socFmt(Number(s.replace(/,/g,'')))}개`;
      return s.startsWith('좋아요') ? s : `좋아요 ${s}`;
    }
    return `좋아요 ${socFmt(fallbackNum)}개`;
  }

  function renderInstagramPost(meta, bodyLines){
    const parsed = socParseDetailLines(meta, bodyLines);
    const { info, bodyText, comments } = parsed;
    if(!bodyText && !comments.length) return null;

    const rawAuthor = info.author || (meta.topic && meta.topic.startsWith('@') ? meta.topic : '') || meta.topic || '@instagram';
    const am = socParseAuthorMeta(rawAuthor);
    const displayName = am.author || rawAuthor;
    const handleStr = am.handle || (displayName.startsWith('@') ? displayName : '@' + displayName.replace(/^@/, ''));
    const ordRef = { n: 0 };
    const { textHtml, mediaHtml, quoteHtml } = socExtractInlineBlocks(bodyText, meta.query, 'instagram', 'square', ordRef, { hoistEmbeds: true });
    const h = socHash(handleStr + bodyText);
    const likesLabel = socFormatLikesLabel(info.likes, 128 + (h % 2400));
    const locLine = info.location
      ? `<span class="cnui-soc-ig-loc">📍 ${socEsc(info.location)}</span>`
      : (info.stamp ? `<span>${socEsc(info.stamp)}</span>` : '');
    const stampHtml = info.stamp ? `<div class="cnui-soc-ig-stamp">${socEsc(info.stamp)}</div>` : '';

    const commentsHtml = comments.length
      ? `<details class="cnui-soc-replies cnui-soc-ig-cmts" open><summary class="cnui-soc-replies-btn">댓글 ${comments.length}개 보기</summary><div class="cnui-soc-replies-list">${comments.map(c => {
          const cb = socExtractInlineBlocks(c.body, meta.query, 'instagram', 'square', ordRef);
          const cAuthor = c.handle || c.author;
          return cb.mediaFirst
            ? `<div class="cnui-soc-ig-reply${c.isReply ? ' is-reply' : ''}"><div class="cnui-soc-ig-reply-line"><b>${socEsc(cAuthor)}</b>${socVerifiedIcon(c.verified)}</div>${cb.mediaHtml}${cb.textHtml ? `<div class="cnui-soc-ig-reply-line"><span>${cb.textHtml}</span></div>` : ''}${cb.quoteHtml}</div>`
            : `<div class="cnui-soc-ig-reply${c.isReply ? ' is-reply' : ''}"><div class="cnui-soc-ig-reply-line"><b>${socEsc(cAuthor)}</b>${socVerifiedIcon(c.verified)}<span>${cb.textHtml}</span></div>${cb.mediaHtml}${cb.quoteHtml}</div>`;
        }).join('')}</div></details>`
      : '';

    const headTopic = meta.postTitle || info.location || '게시물';
    const searchBar = meta.query ? `<div class="cnui-soc-sbar">검색: <b>${socEsc(meta.query)}</b></div>` : '';
    return `<section class="cnui-soc-card cnui-soc-ig cnui-soc-detail" aria-label="Instagram 게시물">` +
      `<header class="cnui-soc-head cnui-soc-head-ig"><span class="cnui-soc-brand"><i class="cnui-sp cnui-sp-soc-ig-cam" aria-hidden="true"></i><strong>Instagram</strong></span><span class="cnui-soc-topic">${socEsc(headTopic)}</span></header>` +
      `${searchBar}` +
      `<article class="cnui-soc-ig-post cnui-soc-ig-detail">` +
      `<div class="cnui-soc-ig-top">${socAvatar(displayName, 'cnui-soc-av cnui-soc-av-ig')}<div class="cnui-soc-ig-who"><strong>${socEsc(handleStr)}${socVerifiedIcon(am.verified)}</strong>${locLine}</div><span class="cnui-soc-ig-follow">팔로우</span></div>` +
      `${mediaHtml}${quoteHtml}` +
      `<div class="cnui-soc-ig-acts"><span class="cnui-soc-ig-act-l"><i class="cnui-sp cnui-sp-msg-heart"></i><i class="cnui-sp cnui-sp-soc-comment"></i><i class="cnui-sp cnui-sp-soc-share"></i></span><i class="cnui-sp cnui-sp-soc-bookmark"></i></div>` +
      `<div class="cnui-soc-ig-likes">${socEsc(likesLabel)}</div>` +
      `${textHtml ? `<div class="cnui-soc-ig-cap"><b>${socEsc(handleStr)}</b> ${textHtml}</div>` : ''}` +
      `${stampHtml}${commentsHtml}</article></section>\n`;
  }

  function renderXPost(meta, bodyLines){
    const parsed = socParseDetailLines(meta, bodyLines);
    const { info, bodyText, comments } = parsed;
    if(!bodyText && !comments.length) return null;

    const rawAuthor = info.author || (meta.topic && meta.topic.startsWith('@') ? meta.topic : '') || '사용자';
    const am = socParseAuthorMeta(rawAuthor);
    const displayName = am.author || rawAuthor;
    const handleStr = am.handle || (displayName.startsWith('@') ? displayName : ('@' + (displayName.replace(/[^A-Za-z0-9_]/g,'').toLowerCase() || 'user')));
    const ordRef = { n: 0 };
    const xPostBlk = socExtractInlineBlocks(bodyText, meta.query, 'x', 'mild_wide', ordRef);

    const h = socHash(displayName + bodyText);
    const rtVal = info.reposts || socFmt(18 + ((h >>> 3) % 480));
    const qtVal = info.quotes || socFmt(4 + ((h >>> 7) % 120));
    const lkVal = info.likes || socFmt(92 + ((h >>> 5) % 3400));
    const bmVal = info.bookmarks || socFmt(11 + ((h >>> 9) % 380));
    const vwVal = info.views || socFmt(1800 + (h % 84000));
    const stampStr = info.stamp || `오후 ${1 + (h % 11)}:${String(h % 60).padStart(2,'0')} · 2026년 12월 15일`;

    const repliesHtml = comments.length
      ? `<div class="cnui-soc-x-div">답글 ${comments.length}개</div>` + comments.map(c => {
          const ch = socHash(c.author + c.body);
          const cRep = c.count !== null ? c.count : (ch % 24);
          const cRt = (ch >>> 3) % 60;
          const cLk = Math.max(cRep, (ch >>> 5) % 240);
          const cVw = Math.max(cLk * 6, 80 + (ch % 4200));
          const cHandle = c.handle || ('@' + (c.author.replace(/[^A-Za-z0-9_]/g,'').toLowerCase() || 'user'));
          const cb = socExtractInlineBlocks(c.body, meta.query, 'x', 'mild_wide', ordRef);
          return `<article class="cnui-soc-x-item${c.isReply ? ' cnui-soc-x-reply' : ''}">${socAvatar(c.author, c.isReply ? 'cnui-soc-av cnui-soc-av-sm' : 'cnui-soc-av')}<div class="cnui-soc-x-main"><div class="cnui-soc-x-meta"><strong>${socEsc(c.author)}</strong>${socVerifiedIcon(c.verified)}<span>${socEsc(cHandle)} · ${c.isReply ? '답글' : `${1 + (ch % 45)}분`}</span></div>${socRenderBodyAndMedia(cb, 'cnui-soc-x-body')}<div class="cnui-soc-x-bar"><span><i class="cnui-sp cnui-sp-soc-comment"></i>${socFmt(cRep)}</span><span><i class="cnui-sp cnui-sp-soc-retweet"></i>${socFmt(cRt)}</span><span><i class="cnui-sp cnui-sp-msg-heart"></i>${socFmt(cLk)}</span><span>👁 ${socFmt(cVw)}</span></div></div></article>`;
        }).join('')
      : '';

    const searchBar = meta.query ? `<div class="cnui-soc-sbar">검색: <b>${socEsc(meta.query)}</b></div>` : '';
    return `<section class="cnui-soc-card cnui-soc-x cnui-soc-detail" aria-label="X 게시물">` +
      `<header class="cnui-soc-head cnui-soc-head-x"><span class="cnui-soc-brand"><b class="cnui-soc-x-mark">𝕏</b><strong>게시물</strong></span><span class="cnui-soc-topic">${socEsc(meta.postTitle || meta.topic || 'Post')}</span></header>` +
      `${searchBar}` +
      `<article class="cnui-soc-x-detail">` +
      `<div class="cnui-soc-x-detail-top">${socAvatar(displayName, 'cnui-soc-av')}<div class="cnui-soc-x-detail-who"><strong>${socEsc(displayName)}${socVerifiedIcon(am.verified)}</strong><span>${socEsc(handleStr)}</span></div><span class="cnui-soc-x-follow">팔로우</span></div>` +
      `${socRenderBodyAndMedia(xPostBlk, 'cnui-soc-x-detail-body')}` +
      `<div class="cnui-soc-x-detail-time">${socEsc(stampStr)} · <b>${socEsc(vwVal)}</b> 조회수</div>` +
      `<div class="cnui-soc-x-metrics"><span><b>${socEsc(rtVal)}</b> 재게시</span><span><b>${socEsc(qtVal)}</b> 인용</span><span><b>${socEsc(lkVal)}</b> 마음에 들어요</span><span><b>${socEsc(bmVal)}</b> 북마크</span></div>` +
      `<div class="cnui-soc-x-bar cnui-soc-x-detail-bar"><span><i class="cnui-sp cnui-sp-soc-comment"></i>${socFmt(comments.length)}</span><span><i class="cnui-sp cnui-sp-soc-retweet"></i></span><span><i class="cnui-sp cnui-sp-msg-heart"></i></span><span><i class="cnui-sp cnui-sp-soc-bookmark"></i></span><span><i class="cnui-sp cnui-sp-soc-share"></i></span></div>` +
      `</article>${repliesHtml}</section>\n`;
  }

  function renderCreatorSubPost(meta, bodyLines){
    const k = meta.key;
    const parsed = socParseDetailLines(meta, bodyLines);
    const { info, bodyText, comments } = parsed;
    if(!bodyText && !comments.length) return null;

    const brandMap = { patreon:'Patreon', rplay:'RPlay', onlyfans:'OnlyFans' };
    const titleStr = meta.postTitle || meta.topic || brandMap[k];
    const creatorRaw = info.author || (meta.postTitle && meta.topic !== meta.postTitle ? meta.topic : '') || brandMap[k];
    const am = socParseAuthorMeta(creatorRaw);
    const creatorName = am.author || creatorRaw;
    const searchBar = meta.query ? `<div class="cnui-soc-sbar">검색: <b>${socEsc(meta.query)}</b></div>` : '';

    let heroHtml = '';
    if(k === 'patreon'){
      const tierTxt = info.tier || '멤버십 전용';
      heroHtml = `<div class="cnui-soc-hero cnui-soc-hero-patreon"><div class="cnui-soc-hero-row"><strong>${socEsc(titleStr)}</strong><span class="cnui-soc-pill cnui-soc-pill-pat"><i class="cnui-sp cnui-sp-soc-lock" aria-hidden="true"></i>${socEsc(tierTxt)}</span></div></div>`;
    }else if(k === 'rplay'){
      const dur = meta.duration || '32:15';
      const tagsHtml = (meta.tags.length ? meta.tags : ['#ASMR','#보이스']).map(t=>`<span class="cnui-soc-rplay-tag">${socEsc(t)}</span>`).join('');
      heroHtml = `<div class="cnui-soc-hero cnui-soc-hero-rplay"><div class="cnui-soc-rplay-player"><i class="cnui-sp cnui-sp-soc-play" aria-hidden="true"></i><div class="cnui-soc-rplay-info"><strong>${socEsc(titleStr)}</strong><div class="cnui-soc-rplay-track"><i style="width:42%"></i></div></div><span class="cnui-soc-rplay-dur">${socEsc(dur)}</span></div><div class="cnui-soc-rplay-tags">${tagsHtml}</div></div>`;
    }else if(k === 'onlyfans'){
      const lockBadge = (info.locked || info.ppv)
        ? `<span class="cnui-soc-pill cnui-soc-pill-of"><i class="cnui-sp cnui-sp-soc-lock" aria-hidden="true"></i>${socEsc(info.ppv ? 'PPV ' + info.ppv : '구독자 전용')}</span>`
        : `<span class="cnui-soc-pill cnui-soc-pill-of"><i class="cnui-sp cnui-sp-soc-tip" aria-hidden="true"></i>팁 보내기</span>`;
      heroHtml = `<div class="cnui-soc-hero cnui-soc-hero-of"><div class="cnui-soc-hero-row"><strong>${socEsc(titleStr)}</strong>${lockBadge}</div></div>`;
    }

    const ordRef = { n: 0 };
    const subPostBlk = socExtractInlineBlocks(bodyText, meta.query, k, 'mild_wide', ordRef);
    const h = socHash(creatorName + titleStr + bodyText);
    const likesStr = info.likes || socFmt(64 + (h % 1400));
    const stampStr = info.stamp || `${1 + (h % 12)}시간 전`;
    const supportBtn = k === 'onlyfans'
      ? `<span class="cnui-soc-sub-cta cnui-soc-cta-of"><i class="cnui-sp cnui-sp-soc-tip" aria-hidden="true"></i>팁 보내기</span>`
      : k === 'patreon'
      ? `<span class="cnui-soc-sub-cta cnui-soc-cta-pat">후원하기</span>`
      : `<span class="cnui-soc-sub-cta cnui-soc-cta-rplay">응원 선물</span>`;

    const commentsHtml = comments.length
      ? `<div class="cnui-soc-sub-div">댓글 ${comments.length}개</div><div class="cnui-soc-sub-list">${comments.map(it => {
          const ch = socHash(it.author + it.body);
          const likes = it.count !== null ? it.count : (5 + (ch % 95));
          const cb = socExtractInlineBlocks(it.body, meta.query, k, 'mild_wide', ordRef);
          const badges = [
            socVerifiedIcon(it.verified),
            it.tier ? `<span class="cnui-soc-mini-chip">${socEsc(it.tier)}</span>` : '',
            it.locked ? `<span class="cnui-soc-mini-chip cnui-soc-chip-lock"><i class="cnui-sp cnui-sp-soc-lock"></i>${socEsc(it.ppv||'잠금')}</span>` : '',
            it.tip ? `<span class="cnui-soc-mini-chip cnui-soc-chip-tip"><i class="cnui-sp cnui-sp-soc-tip"></i>${socEsc(it.tip)}</span>` : '',
          ].filter(Boolean).join('');
          return `<article class="cnui-soc-sub-item${it.isReply ? ' cnui-soc-sub-reply' : ''}">${socAvatar(it.author,'cnui-soc-av cnui-soc-av-sm')}<div class="cnui-soc-sub-main"><div class="cnui-soc-sub-meta"><strong>${socEsc(it.author)}</strong>${badges}</div>${socRenderBodyAndMedia(cb, 'cnui-soc-sub-body')}<div class="cnui-soc-sub-acts"><span><i class="cnui-sp cnui-sp-msg-heart"></i>${socFmt(likes)}</span><span>답글</span></div></div></article>`;
        }).join('')}</div>`
      : '';

    return `<section class="cnui-soc-card cnui-soc-${k} cnui-soc-detail" aria-label="${brandMap[k]} 게시글">` +
      `<header class="cnui-soc-head cnui-soc-head-${k}"><span class="cnui-soc-brand"><strong>${brandMap[k]}</strong></span><span class="cnui-soc-topic">${k==='patreon'?'CREATOR POST':k==='rplay'?'AUDIO POST':'CREATOR POST'}</span></header>` +
      `${searchBar}${heroHtml}` +
      `<article class="cnui-soc-sub-post">` +
      `<div class="cnui-soc-sub-post-who">${socAvatar(creatorName,'cnui-soc-av cnui-soc-av-sm')}<div class="cnui-soc-sub-post-meta"><strong>${socEsc(creatorName)}${socVerifiedIcon(am.verified)}</strong><span>${socEsc(stampStr)}</span></div></div>` +
      `${socRenderBodyAndMedia(subPostBlk, 'cnui-soc-sub-post-body')}` +
      `<div class="cnui-soc-sub-post-acts"><span><i class="cnui-sp cnui-sp-msg-heart"></i>${socEsc(likesStr)}</span><span><i class="cnui-sp cnui-sp-soc-comment"></i>${socFmt(comments.length)}</span>${supportBtn}</div>` +
      `</article>${commentsHtml}</section>\n`;
  }

  function socPeekDetailBlock(lines, startIdx, meta){
    if(meta.key === 'pornhub') return { isDetail: false, hasClose: false };
    let hasClose = false;
    let hasDetailMarker = false;
    let firstContentLine = '';
    for(let k = startIdx; k < lines.length; k++){
      const cur = lines[k].trim();
      if(!cur) continue;
      if(SOC_CLOSE_RE.test(cur)){ hasClose = true; break; }
      const isMediaOrCmt = SOC_CMT_HDR_RE.test(cur) || /^\[(?:사진|이미지|Photo|Image|영상|동영상|Video|인용|Quote)\s*[:：]/i.test(cur) || !!parseCnuiIllustTag(cur, { allowLegacy: true });
      if(!isMediaOrCmt){
        if(socParseHeader(cur)) break;
        if(typeof isAnyCnuiBlockBoundary === 'function' && isAnyCnuiBlockBoundary(cur)) break;
      }
      if(!firstContentLine) firstContentLine = cur;
      if(SOC_DETAIL_META_RE.test(cur) || SOC_CMT_HDR_RE.test(cur)) hasDetailMarker = true;
    }
    const isStandaloneNonItem = !!firstContentLine && !socParseItem(firstContentLine);
    const isDetail = hasClose || hasDetailMarker || (meta.detail && isStandaloneNonItem) || ((meta.key === 'instagram' || meta.key === 'patreon' || meta.key === 'onlyfans' || meta.key === 'rplay') && isStandaloneNonItem);
    return { isDetail, hasClose };
  }

  function renderSocialUI(text){
    if(typeof text!=='string' || (!text.includes('|') && !text.includes('｜')) || !/[\[［](?:인스타그램|Instagram|IG|X|Twitter|트위터|Patreon|패트리온|페트리온|알플레이|RPlay|Pornhub|폰허브|폰헙|OnlyFans|온리팬스|온리팬즈)[|｜]/i.test(text))return text;
    const lines = text.replace(/\r\n?/g,'\n').match(/[^\n]*\n|[^\n]+$/g)||[];
    const out = [];
    for(let i=0;i<lines.length;){
      const meta = socParseHeader(lines[i]);
      if(!meta || !enabled('social', meta.key)){out.push(lines[i++]);continue;}

      const peek = socPeekDetailBlock(lines, i + 1, meta);
      if(peek.isDetail){
        let j = i + 1;
        const bodyLines = [];
        let empty = 0;
        while(j < lines.length){
          const curRaw = lines[j];
          const cur = curRaw.trim();
          if(SOC_CLOSE_RE.test(cur)){ j++; break; }
          if(!cur){
            empty++;
            if(!peek.hasClose && empty >= 2) break;
            bodyLines.push('');
            j++;
            continue;
          }
          const isMediaOrCmt = SOC_CMT_HDR_RE.test(cur) || /^\[(?:사진|이미지|Photo|Image|영상|동영상|Video|인용|Quote)\s*[:：]/i.test(cur) || !!parseCnuiIllustTag(cur, { allowLegacy: true });
          if(!isMediaOrCmt){
            if(socParseHeader(cur)) break;
            if(typeof isAnyCnuiBlockBoundary === 'function' && isAnyCnuiBlockBoundary(cur)) break;
          }
          const emb = consumeForeignEmbedLines(lines, j);
          if(emb){
            bodyLines.push(emb.raw);
            j = emb.endIdx + 1;
            empty = 0;
            continue;
          }
          empty = 0;
          bodyLines.push(curRaw.replace(/\r?\n$/, ''));
          j++;
        }
        if(bodyLines.some(l => l.trim())){
          const rendered = meta.key === 'instagram' ? renderInstagramPost(meta, bodyLines)
            : meta.key === 'x' ? renderXPost(meta, bodyLines)
            : renderCreatorSubPost(meta, bodyLines);
          if(rendered){
            out.push(rendered);
            i = j;
            continue;
          }
        }
        out.push(lines[i++]);
        continue;
      }

      let j = i+1, items = [];
      while(j < lines.length){
        const cur = lines[j].trim();
        if(!cur)break;
        if(items.length && parseCnuiIllustTag(cur, { allowLegacy: true })){
          items[items.length - 1].body += '\n' + cur;
          j++;
          continue;
        }
        if(/^\[/.test(cur))break;
        const parsed = socParseItem(cur);
        if(parsed){
          items.push(parsed);
          j++;
          continue;
        }
        if(items.length){
          const emb = consumeForeignEmbedLines(lines, j);
          if(emb){
            const nextCur = (lines[emb.endIdx + 1] || '').trim();
            if(nextCur && !/^\[/.test(nextCur) && socParseItem(nextCur)){
              items[items.length - 1].body += '\n' + emb.raw;
              j = emb.endIdx + 1;
              continue;
            }
          }
        }
        break;
      }
      if(!items.length){out.push(lines[i++]);continue;}
      const rendered = meta.key === 'instagram' ? renderInstagramCard(meta, items)
        : meta.key === 'x' ? renderXCard(meta, items)
        : renderAdultSubCard(meta, items);
      out.push(rendered);
      i = j;
    }
    return out.join('');
  }
