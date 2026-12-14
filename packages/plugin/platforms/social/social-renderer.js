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
  function socExtractInlineBlocks(body, query, platformId='social', defaultRatio='mild_wide', ordRef=null){
    const parts = splitForeignEmbedParts(String(body||''));
    const naiSlots = [];
    const media = [];
    const quotes = [];
    const renderedParts = parts.map(p => {
      if(p.embed) return p.text;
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
      text = text.replace(/\[(?:사진|이미지|Photo|Image|영상|동영상|Video)\s*:\s*([^\]]+)\]/gi, (_,desc)=>{
        media.push(desc.trim());
        return '';
      });
      text = text.replace(/\[(?:인용|Quote)\s*:\s*([^\]>›→]+?)\s*(?:>|›|→|->)\s*([^\]]+)\]/gi, (_,who,content)=>{
        quotes.push({who:who.trim(), content:content.trim()});
        return '';
      });
      return socHighlightPlain(text.trim(), query);
    });
    const mediaHtml = naiSlots.join('') + media.map(m=>`<div class="cnui-soc-media"><i class="cnui-sp cnui-sp-msg-photo" aria-hidden="true"></i><span>${socEsc(m)}</span></div>`).join('');
    const quoteHtml = quotes.map(q=>`<div class="cnui-soc-quote"><b>${socEsc(q.who)}</b><p>${socHighlightText(q.content, query)}</p></div>`).join('');
    return {textHtml: renderedParts.join(''), mediaHtml, quoteHtml};
  }
  function socParseItem(raw){
    const m = /^(--?)\s+([^:\n]+?)\s*:\s*(.*)$/.exec(raw);
    if(!m)return null;
    const isReply = m[1] === '--';
    let author = m[2].trim(), body = m[3].trim();
    if(!author || !body)return null;
    let handle = '', verified = '', tier = '', locked = false, ppv = '', tip = '', count = null;
    const cm = /\s+\[(\d+)\]\s*$/.exec(body);
    if(cm){count = Number(cm[1]); body = body.slice(0, cm.index).trim();}
    for(let k=0;k<4;k++){
      const pm = /^(.*?)\(([^()]+)\)$/.exec(author);
      if(!pm)break;
      const t = pm[2].trim();
      if(/^@[\w._가-힣]+$/.test(t)){handle = t; author = pm[1].trim();}
      else if(/^(?:블루|인증|공식|verified|blue)$/i.test(t)){verified = 'blue'; author = pm[1].trim();}
      else if(/^(?:골드|기업|gold)$/i.test(t)){verified = 'gold'; author = pm[1].trim();}
      else if(/^(?:잠금|유료|구독전용|locked)$/i.test(t)){locked = true; author = pm[1].trim();}
      else if(/^(?:PPV|잠금)\s*[:=]?\s*(.+)$/i.test(t)){locked = true; ppv = RegExp.$1.trim(); author = pm[1].trim();}
      else if(/^(?:팁|후원|Tip)\s*[:=]?\s*(.+)$/i.test(t)){tip = RegExp.$1.trim(); author = pm[1].trim();}
      else if(/^(?:티어|멤버십|Tier)\s*[:=]?\s*(.+)$/i.test(t)){tier = RegExp.$1.trim(); author = pm[1].trim();}
      else break;
    }
    return {isReply, author, handle, verified, tier, locked, ppv, tip, count, body};
  }
  function socParseHeader(line){
    const m = /^\[([^|\[\]\n]+)\|([^\]\n]+)\]$/.exec(String(line||'').trim());
    if(!m)return null;
    const key = SOC_PLATFORM_MAP[m[1].trim().toLowerCase()];
    if(!key)return null;
    const fields = m[2].split('|').map(x=>x.trim()).filter(Boolean);
    if(!fields.length)return null;
    let topic = '', query = '', detail = false, tier = '', duration = '', rating = '', locked = false, ppv = '', tags = [];
    for(const f of fields){
      const qm = /^(?:검색|서치|search)\s*[:=]\s*(.+)$/i.exec(f);
      const pm = /^(?:포스트|게시글|Post|Tweet)\s*[:=]\s*(.+)$/i.exec(f);
      const tm = /^(?:티어|멤버십|Tier)\s*[:=]\s*(.+)$/i.exec(f);
      const dm = /^(?:재생시간|시간|길이|duration)\s*[:=]\s*(.+)$/i.exec(f);
      const rm = /^(?:추천율|좋아요율|rating)\s*[:=]\s*(.+)$/i.exec(f);
      const pv = /^(?:PPV|가격|price)\s*[:=]\s*(.+)$/i.exec(f);
      if(qm){query = qm[1].trim();}
      else if(pm){detail = true; topic = pm[1].trim();}
      else if(tm){tier = tm[1].trim();}
      else if(dm){duration = dm[1].trim();}
      else if(rm){rating = rm[1].trim();}
      else if(pv){locked = true; ppv = pv[1].trim();}
      else if(/^(?:잠금|유료|구독전용|locked)$/i.test(f)){locked = true;}
      else if(/^#/.test(f)){tags.push(f);}
      else if(/^(?:오늘|금일|today)$|^(?:시각|기준시각|clock)\s*[:=]/i.test(f)){}
      else if(!topic){topic = f;}
    }
    return {key, topic: topic || query || m[1].trim(), query, detail, tier, duration, rating, locked, ppv, tags};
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
      const {textHtml, mediaHtml, quoteHtml} = socExtractInlineBlocks(it.body, meta.query, 'x', 'mild_wide', ordRef);
      return `<article class="cnui-soc-x-item${isReply?' cnui-soc-x-reply':''}">${socAvatar(it.author, isReply?'cnui-soc-av cnui-soc-av-sm':'cnui-soc-av')}<div class="cnui-soc-x-main"><div class="cnui-soc-x-meta"><strong>${socEsc(it.author)}</strong>${socVerifiedIcon(it.verified)}<span>${socEsc(handleStr)} · ${stamp}</span></div><div class="cnui-soc-x-body">${textHtml}</div>${quoteHtml}${mediaHtml}<div class="cnui-soc-x-bar"><span><i class="cnui-sp cnui-sp-soc-comment"></i>${socFmt(repCnt)}</span><span><i class="cnui-sp cnui-sp-soc-retweet"></i>${socFmt(rtCnt)}</span><span><i class="cnui-sp cnui-sp-msg-heart"></i>${socFmt(lkCnt)}</span><span>👁 ${socFmt(vwCnt)}</span></div></div></article>`;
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
      const {textHtml, mediaHtml, quoteHtml} = socExtractInlineBlocks(it.body, meta.query, k, 'mild_wide', ordRef);
      const badges = [
        socVerifiedIcon(it.verified),
        it.tier ? `<span class="cnui-soc-mini-chip">${socEsc(it.tier)}</span>` : '',
        it.locked ? `<span class="cnui-soc-mini-chip cnui-soc-chip-lock"><i class="cnui-sp cnui-sp-soc-lock"></i>${socEsc(it.ppv||'잠금')}</span>` : '',
        it.tip ? `<span class="cnui-soc-mini-chip cnui-soc-chip-tip"><i class="cnui-sp cnui-sp-soc-tip"></i>${socEsc(it.tip)}</span>` : '',
      ].filter(Boolean).join('');
      const actHtml = k === 'pornhub'
        ? `<div class="cnui-soc-sub-acts"><span><i class="cnui-sp cnui-sp-yt-thumb-up"></i>${socFmt(likes)}</span><span><i class="cnui-sp cnui-sp-yt-thumb-down"></i></span><span>답글</span></div>`
        : `<div class="cnui-soc-sub-acts"><span><i class="cnui-sp cnui-sp-msg-heart"></i>${socFmt(likes)}</span><span>답글</span></div>`;
      return `<article class="cnui-soc-sub-item${it.isReply?' cnui-soc-sub-reply':''}">${socAvatar(it.author,'cnui-soc-av cnui-soc-av-sm')}<div class="cnui-soc-sub-main"><div class="cnui-soc-sub-meta"><strong>${socEsc(it.author)}</strong>${badges}</div><div class="cnui-soc-sub-body">${textHtml}</div>${mediaHtml}${quoteHtml}${actHtml}</div></article>`;
    }).join('');
    const logoMark = k === 'pornhub' ? '<span class="cnui-soc-ph-logo">Porn<b>hub</b></span>' : `<strong>${brandMap[k]}</strong>`;
    return `<section class="cnui-soc-card cnui-soc-${k}" aria-label="${brandMap[k]} 피드"><header class="cnui-soc-head cnui-soc-head-${k}"><span class="cnui-soc-brand">${logoMark}</span><span class="cnui-soc-topic">${k==='patreon'?'CREATOR FEED':k==='rplay'?'AUDIO / ASMR':k==='pornhub'?'VIDEO COMMENTS':'CREATOR POST'}</span></header>${searchBar}${heroHtml}<div class="cnui-soc-sub-list">${rowsHtml}</div></section>\n`;
  }

  function renderSocialUI(text){
    if(typeof text!=='string' || !text.includes('|') || !/\[(?:인스타그램|Instagram|IG|X|Twitter|트위터|Patreon|패트리온|페트리온|알플레이|RPlay|Pornhub|폰허브|폰헙|OnlyFans|온리팬스|온리팬즈)\|/i.test(text))return text;
    const lines = text.replace(/\r\n?/g,'\n').match(/[^\n]*\n|[^\n]+$/g)||[];
    const out = [];
    for(let i=0;i<lines.length;){
      const meta = socParseHeader(lines[i]);
      if(!meta || !enabled('social', meta.key)){out.push(lines[i++]);continue;}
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
