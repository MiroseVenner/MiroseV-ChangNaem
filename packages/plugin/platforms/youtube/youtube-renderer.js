  // Phase 1.9-A: Dedicated YouTube Live Chat & YouTube Video Comments Renderer
  // Pure PNG sprites + Zero-Lag details + lightweight CSS.
  // D09 strictly preserved: ordinary prose like "[YouTube] 일반 문장에서 구독했습니다." is never altered.
  const YT_LIVE_HEADER = /^\[(?:(?:YouTube|유튜브|YT)\s+(?:라이브|Live)(?:\s*(?:CHAT|채팅창?|채팅))?|(?:YouTube(?:\s*Live)?|유튜브(?:\s*라이브)?|YT(?:\s*Live)?)\s+(?:방송(?:\s*(?:CHAT|채팅창?|채팅))?|LIVECHAT|실시간\s*채팅|스트림(?:\s*채팅)?|Stream(?:\s*Chat)?))(?:\|([^\]]+))?\]$/i;
  const YT_ID_RE = '(?:유튜브|YouTube|Youtube|YT|유튜브\\s*라이브|YouTube\\s*Live)';
  const YT_ANY_OTHER_HEADER = /^\[(?:치지직|CHZZK|SOOP|숲|아프리카\s*(?:TV|티비)|Afreeca\s*TV|Twitch|트위치|Kick|킥|TikTok|틱톡|라이브|가상플랫폼|일반)\s+(?:방송|Live|Stream|라이브)/i;
  const YT_COMMENT_HEADER = /^\[(?:유튜브|YouTube|Youtube)\|([^\]]+)\]$/i;
  const ytEsc = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const ytHash = s => {let h=2166136261;for(const c of String(s||''))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
  const ytFmt = n => Number(n).toLocaleString('ko-KR',{maximumFractionDigits:2});
  const ytAvatarPalette = ['#e53935','#8e24aa','#3949ab','#039be5','#00897b','#43a047','#f4511e','#6d4c41','#546e7a','#d81b60'];
  function ytAvatar(name, cls='cnui-yt-av'){
    const clean = String(name||'').replace(/^@/,'').trim();
    const ch = (clean.slice(0,1) || '?').toUpperCase();
    const bg = ytAvatarPalette[ytHash(clean) % ytAvatarPalette.length];
    return `<span class="${cls}" style="background:${bg}" aria-hidden="true">${ytEsc(ch)}</span>`;
  }
  function ytParseMoney(raw){
    const s = String(raw||'').trim();
    const numMatch = s.replace(/,/g,'').match(/\d+(?:\.\d+)?/);
    if(!numMatch)return null;
    const val = Number(numMatch[0]);
    if(!Number.isFinite(val) || val < 0)return null;
    let krw = val, display = '';
    if(/\$|USD|달러/i.test(s)){
      krw = val * 1350;
      display = `$${Number.isInteger(val) ? ytFmt(val) : val.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
    }else if(/¥|￥|JPY|엔/i.test(s)){
      krw = val * 10;
      display = `¥${ytFmt(val)}`;
    }else if(/€|EUR|유로/i.test(s)){
      krw = val * 1450;
      display = `€${ytFmt(val)}`;
    }else{
      krw = val;
      display = `₩${ytFmt(val)}`;
    }
    let tier = 1;
    if(krw >= 100000) tier = 7;
    else if(krw >= 50000) tier = 6;
    else if(krw >= 20000) tier = 5;
    else if(krw >= 10000) tier = 4;
    else if(krw >= 5000) tier = 3;
    else if(krw >= 2000) tier = 2;
    else tier = 1;
    return {val, krw, display, tier};
  }
  function ytSuperChat(line, inChat=false){
    const reExplicit = new RegExp('^\\[(?:도네이션|슈퍼챗|Super\\s*Chat)\\('+YT_ID_RE+'\\)\\s*:\\s*(.+?)\\s*\\(\\s*([^()]+?)\\s*\\)(?:\\s*[-–—]\\s*(.*?))?\\]$','i');
    const reInline = /^\[(?:도네이션|슈퍼챗|Super\s*Chat)\s*:\s*(.+?)\s*\(\s*([^()]+?)\s*\)(?:\s*[-–—]\s*(.*?))?\]$/i;
    const m = reExplicit.exec(line) || (inChat ? reInline.exec(line) : null);
    if(!m)return null;
    const who = m[1].trim(), money = ytParseMoney(m[2]), msg = (m[3]||'').trim();
    if(!who || !money)return null;
    const soloCls = inChat ? '' : ' cnui-yt-solo';
    const body = msg ? `<div class="cnui-yt-sc-body">${ytEsc(msg)}</div>` : '';
    return `<section class="cnui-yt-sc cnui-yt-sc-t${money.tier}${soloCls}" aria-label="YouTube 슈퍼챗 ${ytEsc(money.display)}">`+
      `<div class="cnui-yt-sc-head">${ytAvatar(who,'cnui-yt-av cnui-yt-av-sm')}<div class="cnui-yt-sc-meta"><strong class="cnui-yt-sc-author">${ytEsc(who)}</strong><span class="cnui-yt-sc-amount">${ytEsc(money.display)}</span></div><span class="cnui-yt-sc-tag">Super Chat</span></div>${body}</section>`;
  }
  function ytSuperSticker(line, inChat=false){
    const reExplicit = new RegExp('^\\[(?:슈퍼스티커|Super\\s*Sticker)\\('+YT_ID_RE+'\\)\\s*:\\s*(.+?)\\s*\\(\\s*([^()]+?)\\s*\\)(?:\\s*[-–—]\\s*(.*?))?\\]$','i');
    const reInline = /^\[(?:슈퍼스티커|Super\s*Sticker)\s*:\s*(.+?)\s*\(\s*([^()]+?)\s*\)(?:\s*[-–—]\s*(.*?))?\]$/i;
    const m = reExplicit.exec(line) || (inChat ? reInline.exec(line) : null);
    if(!m)return null;
    const who = m[1].trim(), money = ytParseMoney(m[2]), sticker = (m[3]||'슈퍼 스티커').trim();
    if(!who || !money)return null;
    const soloCls = inChat ? '' : ' cnui-yt-solo';
    return `<section class="cnui-yt-sc cnui-yt-sc-sticker cnui-yt-sc-t${money.tier}${soloCls}" aria-label="YouTube 슈퍼스티커">`+
      `<div class="cnui-yt-sc-head">${ytAvatar(who,'cnui-yt-av cnui-yt-av-sm')}<div class="cnui-yt-sc-meta"><strong class="cnui-yt-sc-author">${ytEsc(who)}</strong><span class="cnui-yt-sc-amount">${ytEsc(money.display)}</span></div><span class="cnui-yt-sticker-chip"><i class="cnui-sp cnui-sp-yt-sticker" aria-hidden="true"></i>${ytEsc(sticker)}</span></div></section>`;
  }
  function ytMembership(line, inChat=false){
    const reGift = new RegExp('^\\[(?:멤버십선물|구독권?선물)\\('+YT_ID_RE+'\\)\\s*:\\s*(.+?)(?:\\s*(?:>|→|->|에게)\\s*(.+?))?\\s*\\(\\s*([^()]+?)\\s*\\)\\]$','i');
    const reGiftInline = /^\[(?:멤버십선물|구독권?선물)\s*:\s*(.+?)(?:\s*(?:>|→|->|에게)\s*(.+?))?\s*\(\s*([^()]+?)\s*\)\]$/i;
    const gm = reGift.exec(line) || (inChat ? reGiftInline.exec(line) : null);
    if(gm){
      const giver = gm[1].trim(), target = (gm[2]||'').trim(), qty = gm[3].trim();
      const soloCls = inChat ? '' : ' cnui-yt-solo';
      const detail = target ? `${ytEsc(target)}님에게 멤버십(${ytEsc(qty)})을 선물했습니다!` : `채널 멤버십 ${ytEsc(qty)}을 선물했습니다!`;
      return `<section class="cnui-yt-mem cnui-yt-mem-gift${soloCls}" aria-label="YouTube 멤버십 선물">`+
        `<div class="cnui-yt-mem-head">${ytAvatar(giver,'cnui-yt-av cnui-yt-av-sm')}<div class="cnui-yt-mem-meta"><strong>${ytEsc(giver)}</strong><span>${detail}</span></div><i class="cnui-sp cnui-sp-yt-member" aria-hidden="true"></i></div></section>`;
    }
    const reMem = new RegExp('^\\[(?:멤버십|구독)\\('+YT_ID_RE+'\\)\\s*:\\s*(.+?)\\s*\\(\\s*([^()]+?)\\s*\\)(?:\\s*[-–—]\\s*(.*?))?\\]$','i');
    const reMemInline = /^\[(?:멤버십|구독)\s*:\s*(.+?)\s*\(\s*([^()]+?)\s*\)(?:\s*[-–—]\s*(.*?))?\]$/i;
    const m = reMem.exec(line) || (inChat ? reMemInline.exec(line) : null);
    if(!m)return null;
    const who = m[1].trim(), tier = m[2].trim(), msg = (m[3]||'').trim();
    if(!who)return null;
    const soloCls = inChat ? '' : ' cnui-yt-solo';
    const subline = /신규|new/i.test(tier) ? '새 멤버가 되었습니다!' : `${tier} 동안 멤버십 유지 중`;
    return `<section class="cnui-yt-mem${soloCls}" aria-label="YouTube 멤버십">`+
      `<div class="cnui-yt-mem-head">${ytAvatar(who,'cnui-yt-av cnui-yt-av-sm')}<div class="cnui-yt-mem-meta"><strong>${ytEsc(who)}</strong><span>${ytEsc(subline)}</span></div><i class="cnui-sp cnui-sp-yt-member" aria-hidden="true"></i></div>`+
      (msg ? `<div class="cnui-yt-mem-body">${ytEsc(msg)}</div>` : '')+`</section>`;
  }
  function ytGoal(line, inChat=false){
    const re = new RegExp('^\\[(?:도네이션바|모금|모금목표)\\('+YT_ID_RE+'\\)\\|([^:\\]]+)\\s*:\\s*([\\d,]+)\\s*\\/\\s*([\\d,]+)(?:\\|([^\\]]+))?\\]$','i');
    const m = re.exec(line);
    if(!m)return null;
    const cur = Number(m[2].replace(/,/g,'')), goal = Number(m[3].replace(/,/g,''));
    if(!Number.isFinite(cur)||!Number.isFinite(goal)||goal<=0)return null;
    const pct = Math.min(100, Math.max(0, cur/goal*100));
    const soloCls = inChat ? '' : ' cnui-yt-solo';
    return `<section class="cnui-yt-goal${soloCls}" aria-label="YouTube 후원 목표"><div class="cnui-yt-goal-top"><strong>${ytEsc(m[1].trim())}</strong><span>${pct.toFixed(1)}%</span></div><div class="cnui-yt-goal-track"><i style="width:${pct.toFixed(1)}%"></i></div><div class="cnui-yt-goal-foot"><span>₩${ytFmt(cur)}</span><span>목표 ₩${ytFmt(goal)}</span></div></section>`;
  }
  function ytLiveRow(line){
    const notice = /^\[(?:관리자\s*전용\s*알림|슬로우\s*모드|구독자\s*전용\s*모드|멤버십\s*전용\s*모드|시스템|공지)\s*:\s*(.*?)\]$/i.exec(line);
    if(notice)return `<div class="cnui-yt-sys">${ytEsc(notice[1])}</div>`;
    const m = /^(?:(\d{1,2}:[0-5]\d)\s+)?\[(?:(\d{1,2}:[0-5]\d)\s+)?([^:\]\n]{1,75}):\s*(.*?)\]$/.exec(line);
    if(!m)return null;
    const ts = m[1] || m[2] || '';
    let name = m[3].trim(), role = '';
    const msg = m[4];
    const b = /^(.*?)\(([^()]*)\)$/.exec(name);
    if(b){
      const tag = b[2].trim().replace(/\s+/g,'').toLowerCase();
      if(/^(?:소유자|오너|owner|스트리머|호스트|host|작성자|크리에이터|creator|채널주인)$/.test(tag)){role='owner';name=b[1].trim();}
      else if(/^(?:운영자|매니저|관리자|모더|mod|moderator)$/.test(tag)){role='mod';name=b[1].trim();}
      else if(/^(?:멤버|멤버십|구독|구독자|구독[123]|member|membership|sub(?:scriber)?[123]?)$/.test(tag)){role='member';name=b[1].trim();}
      else if(/^(?:일반|무배지|비구독|팔로우|팔로워)$/.test(tag)){name=b[1].trim();}
    }
    if(!name)return null;
    const tsHtml = ts ? `<span class="cnui-yt-time">${ytEsc(ts)}</span>` : '';
    let authorHtml = '';
    if(role === 'owner'){
      authorHtml = `<span class="cnui-yt-author cnui-yt-role-owner">${ytEsc(name)}</span>`;
    }else if(role === 'mod'){
      authorHtml = `<span class="cnui-yt-author cnui-yt-role-mod">${ytEsc(name)}<i class="cnui-sp cnui-sp-yt-wrench" aria-hidden="true"></i></span>`;
    }else if(role === 'member'){
      authorHtml = `<span class="cnui-yt-author cnui-yt-role-member">${ytEsc(name)}<i class="cnui-sp cnui-sp-yt-member" aria-hidden="true"></i></span>`;
    }else{
      authorHtml = `<span class="cnui-yt-author">${ytEsc(name)}</span>`;
    }
    return `<div class="cnui-yt-row">${ytAvatar(name,'cnui-yt-av cnui-yt-av-xs')}<div class="cnui-yt-line">${tsHtml}${authorHtml}<span class="cnui-yt-msg">${ytEsc(msg)}</span></div></div>`;
  }
  function ytLiveBox(rows, pinned, opts, streamFrame=''){
    const modeLabel = opts.mode || '상위 채팅';
    const viewersHtml = opts.viewers ? `<span class="cnui-yt-viewers">${ytEsc(opts.viewers)} 시청 중</span>` : '';
    const pinHtml = pinned.length ? `<div class="cnui-yt-pinned"><i class="cnui-sp cnui-sp-yt-pin" aria-hidden="true"></i><div class="cnui-yt-pinned-body"><b>고정된 메시지</b><span>${pinned.map(ytEsc).join('<br>')}</span></div></div>` : '';
    return `<section class="cnui-yt-live" aria-label="YouTube 라이브 채팅">`+
      `<header class="cnui-yt-live-head"><span class="cnui-yt-head-left"><i class="cnui-sp cnui-sp-yt-logo" aria-hidden="true"></i><strong>${ytEsc(modeLabel)} ▾</strong></span><span class="cnui-yt-head-right">${viewersHtml}<span class="cnui-yt-live-pill">LIVE</span></span></header>`+
      `${streamFrame||''}${pinHtml}<div class="cnui-yt-live-rows">${rows.join('')}</div>`+
      `<div class="cnui-yt-live-foot" aria-hidden="true"><span>채팅...</span><span class="cnui-yt-foot-sc">$</span></div></section>`;
  }
  function renderYouTubeLiveUI(text){
    if(typeof text!=='string' || !enabled('streaming','youtube') || !/(?:YouTube|유튜브|YT\s+Live|슈퍼챗|슈퍼스티커)/i.test(text))return text;
    const parts = text.replace(/\r\n?/g,'\n').match(/[^\n]*\n|[^\n]+$/g)||[];
    const out = [];
    let i = 0;
    while(i < parts.length){
      const raw = parts[i].trim();
      const hm = YT_LIVE_HEADER.exec(raw);
      if(hm){
        const opts = {mode:'상위 채팅', viewers:'', title:''};
        if(hm[1]){
          if(typeof cnuiParseStreamHeaderMeta === 'function'){
            const pm = cnuiParseStreamHeaderMeta(hm[1]);
            if(pm.mode) opts.mode = pm.mode;
            if(pm.viewers) opts.viewers = pm.viewers;
            if(pm.title) opts.title = pm.title;
          }else{
            for(const seg of hm[1].split('|').map(x=>x.trim()).filter(Boolean)){
              const kv = /^(?:시청자|동접|viewers?)\s*[=:]\s*(.+)$/i.exec(seg);
              if(kv) opts.viewers = kv[1].trim();
              else if(/^(?:실시간\s*채팅|상위\s*채팅|Top\s*chat|Live\s*chat)$/i.test(seg)) opts.mode = seg;
              else if(/^[\d,.]+\s*(?:명|만|천|K|M)?$/i.test(seg) && !opts.viewers) opts.viewers = seg;
              else if(!opts.title) opts.title = seg;
            }
          }
        }
        let j = i+1, rows = [], pinned = [], streamFrames = [], found = false, empty = 0;
        while(j < parts.length){
          const line = parts[j].trim();
          if(!line){empty++;j++;if(empty>=2)break;continue;}
          if(YT_LIVE_HEADER.test(line) || YT_ANY_OTHER_HEADER.test(line) || YT_COMMENT_HEADER.test(line))break;
          empty = 0;
          if(parseCnuiIllustTag(line, { allowLegacy: true })){
            streamFrames.push(renderCnuiStreamFrame(line,{platformId:'youtube',brandLabel:'YouTube LIVE',viewers:opts.viewers||'',title:opts.title||'',ordinal:streamFrames.length}));
            found=true;j++;continue;
          }
          const pin = /^\[(?:고정\s*메시지|상단\s*고정|고정)\s*:\s*(.*?)\]$/i.exec(line);
          if(pin){pinned.push(pin[1]);found=true;j++;continue;}
          const sc = ytSuperChat(line,true), st = ytSuperSticker(line,true), mem = ytMembership(line,true), gl = ytGoal(line,true);
          if(sc||st||mem||gl){rows.push(sc||st||mem||gl);found=true;j++;continue;}
          const bullet = typeof cnuiNormalizeBulletStreamRow === 'function' ? cnuiNormalizeBulletStreamRow(line) : null;
          const row = ytLiveRow(line) || (bullet ? ytLiveRow(bullet) : null);
          if(row){rows.push(row);found=true;j++;continue;}
          break;
        }
        if(found){out.push(ytLiveBox(rows,pinned,opts,streamFrames.join(''))+'\n');i=j;continue;}
      }
      // Standalone YouTube events outside live chat box
      const solo = ytSuperChat(raw,false) || ytSuperSticker(raw,false) || ytMembership(raw,false) || ytGoal(raw,false);
      if(solo){out.push(solo+(parts[i].endsWith('\n')?'\n':''));i++;continue;}
      out.push(parts[i]);i++;
    }
    return out.join('');
  }

  // --- YouTube Video Comments Renderer ---
  function ytFormatCommentBody(body, query){
    return formatWithForeignEmbeds(body, seg => {
      let raw = String(seg||'');
      const marks = [];
      raw = raw.replace(/\{\|([^|]+)\|\}/g, (_,m)=>{marks.push(m);return `\x02${marks.length-1}\x03`;});
      let safe = ytEsc(raw);
      if(!marks.length && query){
        const qEsc = ytEsc(query).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
        safe = safe.replace(new RegExp(qEsc,'gi'), m=>`<mark class="cnui-yt-hit">${m}</mark>`);
      }
      safe = safe.replace(/\x02(\d+)\x03/g, (_,idx)=>`<mark class="cnui-yt-hit">${ytEsc(marks[+idx]||'')}</mark>`);
      // Highlight timestamps like 04:12 or 1:23:45
      safe = safe.replace(/(^|[\s(])((?:\d{1,2}:)?[0-5]\d:[0-5]\d)(?=$|[\s),.!?:~])/g, '$1<span class="cnui-yt-ts">$2</span>');
      return safe.replace(/\r?\n/g, '<br>');
    });
  }
  function ytParseCommentLine(raw){
    const m = /^(--?)\s+([^:\n]+?)\s*:\s*(.*)$/.exec(raw);
    if(!m)return null;
    const isReply = m[1] === '--';
    let author = m[2].trim(), body = m[3].trim();
    if(!author || !body)return null;
    let pinned = false, isCreator = false, hearted = false, likes = null, timeAgo = '';
    // Trailing [14] like count
    const cnt = /\s+\[(\d+)\]\s*$/.exec(body);
    if(cnt){likes = Number(cnt[1]);body = body.slice(0,cnt.index).trim();}
    // Leading [고정], [하트] tags in body
    for(let k=0;k<3;k++){
      const lead = /^\[(고정|고정댓글|하트|크리에이터\s*하트)\]\s*/i.exec(body);
      if(!lead)break;
      if(/고정/.test(lead[1])) pinned = true;
      else hearted = true;
      body = body.slice(lead[0].length).trim();
    }
    // Author parenthetical tags: (고정), (작성자), (하트), (좋아요 120), (3시간 전)
    for(let k=0;k<4;k++){
      const paren = /^(.*?)\(([^()]+)\)$/.exec(author);
      if(!paren)break;
      const t = paren[2].trim();
      if(/^(?:고정|고정\s*댓글|pinned?)$/i.test(t)){pinned=true;author=paren[1].trim();}
      else if(/^(?:작성자|채널|크리에이터|업로더|creator|owner|author)$/i.test(t)){isCreator=true;author=paren[1].trim();}
      else if(/^(?:하트|크리에이터\s*하트|heart|hearted)$/i.test(t)){hearted=true;author=paren[1].trim();}
      else if(/^(?:좋아요|추천|likes?)\s*[:=]?\s*([\d,]+(?:\.\d+)?[만천KM]?)$/i.test(t)){likes=RegExp.$1;author=paren[1].trim();}
      else if(/(?:분|시간|일|주|개월|년)\s*전$|\d+[mhdw]\s*ago$/i.test(t)){timeAgo=t;author=paren[1].trim();}
      else break;
    }
    if(likes === null){
      const h = ytHash(author + '|' + body);
      likes = isReply ? (h % 45) : (pinned ? 120 + (h % 880) : (h % 320));
    }
    if(!timeAgo){
      const h = ytHash(body + '|' + author);
      timeAgo = isReply ? `${1 + (h % 55)}분 전` : `${1 + (h % 18)}시간 전`;
    }
    return {isReply, author, body, pinned, isCreator, hearted, likes, timeAgo};
  }
  function ytRenderCommentItem(item, query){
    const pinHtml = item.pinned ? `<div class="cnui-yt-c-pin"><i class="cnui-sp cnui-sp-yt-pin" aria-hidden="true"></i><span>고정됨</span></div>` : '';
    const authorCls = item.isCreator ? 'cnui-yt-c-author cnui-yt-c-creator' : 'cnui-yt-c-author';
    const handle = item.author.startsWith('@') ? item.author : '@' + item.author;
    const heartHtml = item.hearted ? `<span class="cnui-yt-c-heart" title="크리에이터 하트"><i class="cnui-sp cnui-sp-yt-heart" aria-hidden="true"></i></span>` : '';
    const likesStr = typeof item.likes === 'number' ? (item.likes > 0 ? ytFmt(item.likes) : '') : ytEsc(item.likes);
    const avCls = item.isReply ? 'cnui-yt-av cnui-yt-av-sm' : 'cnui-yt-av';
    return `<article class="cnui-yt-c-item${item.isReply?' cnui-yt-c-reply':''}">`+
      `${ytAvatar(item.author, avCls)}<div class="cnui-yt-c-main">${pinHtml}`+
      `<div class="cnui-yt-c-meta"><strong class="${authorCls}">${ytEsc(handle)}</strong><span class="cnui-yt-c-time">${ytEsc(item.timeAgo)}</span></div>`+
      `<div class="cnui-yt-c-body">${ytFormatCommentBody(item.body, query)}</div>`+
      `<div class="cnui-yt-c-actions"><span class="cnui-yt-c-act"><i class="cnui-sp cnui-sp-yt-thumb-up" aria-hidden="true"></i>${likesStr ? `<span>${likesStr}</span>` : ''}</span><span class="cnui-yt-c-act"><i class="cnui-sp cnui-sp-yt-thumb-down" aria-hidden="true"></i></span>${heartHtml}<span class="cnui-yt-c-reply-lbl">답글</span></div>`+
      `</div></article>`;
  }
  function renderYouTubeCommentsUI(text){
    if(typeof text!=='string' || !enabled('social','youtube') || !/\[(?:유튜브|YouTube|Youtube)\|/i.test(text))return text;
    const parts = text.replace(/\r\n?/g,'\n').match(/[^\n]*\n|[^\n]+$/g)||[];
    const out = [];
    let i = 0;
    while(i < parts.length){
      const raw = parts[i].trim();
      const hm = YT_COMMENT_HEADER.exec(raw);
      if(hm){
        const fields = hm[1].split('|').map(x=>x.trim()).filter(Boolean);
        let title = '', channel = '', views = '', sort = '인기 댓글순', query = '';
        for(let fIdx=0; fIdx<fields.length; fIdx++){
          const f = fields[fIdx];
          const qm = /^(?:검색|서치|search)\s*[:=]\s*(.+)$/i.exec(f);
          const chm = /^(?:채널|업로더|channel)\s*[:=]\s*(.+)$/i.exec(f);
          const vm = /^(?:조회수?|views?)\s*[:=]\s*(.+)$/i.exec(f);
          const sm = /^(?:정렬|sort)\s*[:=]\s*(.+)$/i.exec(f);
          if(qm) query = qm[1].trim();
          else if(chm) channel = chm[1].trim();
          else if(vm) views = vm[1].trim();
          else if(sm) sort = sm[1].trim();
          else if(/^(?:최신순|인기순|인기\s*댓글순|오늘|금일|today)$/i.test(f)){if(/최신|인기/.test(f))sort=f;}
          else if(/^(?:시각|기준시각|clock)\s*[:=]/i.test(f)){}
          else if(!title) title = f;
        }
        let j = i+1, items = [], thumbFrames = [];
        while(j < parts.length){
          const line = parts[j].trim();
          if(!line)break;
          if(parseCnuiIllustTag(line, { allowLegacy: true })){
            thumbFrames.push(renderCnuiIllustSlot(line,{platformId:'youtube',layout:'inline',defaultRatio:'wide',ordinal:thumbFrames.length}));
            j++;
            continue;
          }
          if(/^\[/.test(line))break;
          const parsed = ytParseCommentLine(line);
          if(parsed){
            items.push(parsed);
            j++;
            continue;
          }
          if(items.length){
            const emb = consumeForeignEmbedLines(parts, j);
            if(emb){
              const nextLine = (parts[emb.endIdx + 1] || '').trim();
              if(nextLine && !/^\[/.test(nextLine) && ytParseCommentLine(nextLine)){
                items[items.length - 1].body += '\n' + emb.raw;
                j = emb.endIdx + 1;
                continue;
              }
            }
          }
          break;
        }
        if(items.length || thumbFrames.length){
          // Group replies under their parent comment into Zero-Lag <details>
          const threads = [];
          for(const it of items){
            if(it.isReply && threads.length){
              threads[threads.length-1].replies.push(it);
            }else{
              threads.push({root:{...it,isReply:false}, replies:[]});
            }
          }
          const bodyHtml = threads.map(th=>{
            const rootHtml = ytRenderCommentItem(th.root, query);
            if(!th.replies.length)return rootHtml;
            const repHtml = th.replies.map(r=>ytRenderCommentItem(r, query)).join('');
            return `<div class="cnui-yt-thread">${rootHtml}<details class="cnui-yt-replies" open><summary class="cnui-yt-replies-btn">▾ 답글 ${th.replies.length}개</summary><div class="cnui-yt-replies-list">${repHtml}</div></details></div>`;
          }).join('');
          const subMeta = [channel, views ? `조회수 ${views}` : ''].filter(Boolean).join(' · ');
          const searchBanner = query ? `<div class="cnui-yt-search-bar">검색: <b>${ytEsc(query)}</b></div>` : '';
          const section = `<section class="cnui-yt-comments" aria-label="YouTube 영상 댓글">`+
            `<header class="cnui-yt-c-head"><div class="cnui-yt-c-title-row"><i class="cnui-sp cnui-sp-yt-logo" aria-hidden="true"></i><div class="cnui-yt-c-title-wrap"><strong class="cnui-yt-c-title">${ytEsc(title||query||'YouTube 영상')}</strong>${subMeta?`<span class="cnui-yt-c-sub">${ytEsc(subMeta)}</span>`:''}</div></div><div class="cnui-yt-c-bar"><b>댓글 ${items.length}개</b><span class="cnui-yt-c-sort">≡ ${ytEsc(sort)}</span></div></header>`+
            `${thumbFrames.join('')}${searchBanner}<div class="cnui-yt-c-list">${bodyHtml}</div></section>\n`;
          out.push(section);
          i = j;
          continue;
        }
      }
      out.push(parts[i]);i++;
    }
    return out.join('');
  }
