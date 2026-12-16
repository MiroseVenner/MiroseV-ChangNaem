  // Phase 1.9-A: Dedicated Kick & TikTok Live Renderers
  // Pure PNG sprites + lightweight CSS.
  const KICK_HEADER = /^\[(?:Kick|킥(?:\s*스트리밍)?)\s+(?:방송(?:\s*(?:CHAT|채팅창?|채팅))?|Live(?:\s*Chat)?|LIVECHAT|라이브(?:\s*(?:CHAT|채팅창?|채팅))?|실시간\s*채팅|스트림(?:\s*채팅)?|Stream(?:\s*Chat)?)(?:\|([^\]]+))?\]$/i;
  const KICK_ID_RE = '(?:Kick|킥|킥\\s*스트리밍)';
  const TT_HEADER = /^\[(?:(?:TikTok|틱톡)\s+(?:라이브|Live)(?:\s*(?:CHAT|채팅창?|채팅))?|(?:TikTok|틱톡(?:\s*라이브)?)\s+(?:방송(?:\s*(?:CHAT|채팅창?|채팅))?|LIVECHAT|실시간\s*채팅|스트림(?:\s*채팅)?|Stream(?:\s*Chat)?))(?:\|([^\]]+))?\]$/i;
  const TT_ID_RE = '(?:TikTok|틱톡|틱톡\\s*라이브)';
  const GL_OTHER_HEADER = /^\[(?:치지직|CHZZK|SOOP|숲|아프리카\s*(?:TV|티비)|Afreeca\s*TV|Twitch|트위치|YouTube|유튜브|Kick|킥|TikTok|틱톡|라이브|가상플랫폼|일반)\s+(?:방송|Live|Stream|라이브)/i;
  const glEsc = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const glHash = s => {let h=2166136261;for(const c of String(s||''))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
  const glFmt = n => Number(n).toLocaleString('ko-KR',{maximumFractionDigits:2});

  // ========== Kick Live ==========
  const kickPalette = ['#53fc18','#38bdf8','#f472b6','#fb923c','#a78bfa','#facc15','#2dd4bf','#f87171'];
  function kickEventCard(line, inChat=false){
    const soloCls = inChat ? '' : ' cnui-kick-solo';
    const reGift = new RegExp('^\\[(?:구독권?선물|기프트선물)\\('+KICK_ID_RE+'\\)\\s*:\\s*(.+?)(?:\\s*(?:>|→|->|에게)\\s*(.+?))?\\s*\\(\\s*([^()]+?)\\s*\\)\\]$','i');
    const reGiftIn = /^\[(?:구독권?선물|기프트선물)\s*:\s*(.+?)(?:\s*(?:>|→|->|에게)\s*(.+?))?\s*\(\s*([^()]+?)\s*\)\]$/i;
    const gm = reGift.exec(line) || (inChat ? reGiftIn.exec(line) : null);
    if(gm){
      const giver = gm[1].trim(), target = (gm[2]||'').trim(), qty = gm[3].trim();
      const desc = target ? `${glEsc(target)}님에게 구독(${glEsc(qty)}) 선물!` : `커뮤니티 구독 ${glEsc(qty)} 선물!`;
      return `<section class="cnui-kick-card cnui-kick-card-gift${soloCls}" aria-label="Kick 구독 선물"><div class="cnui-kick-card-top"><i class="cnui-sp cnui-sp-kick-gift" aria-hidden="true"></i><strong>${glEsc(giver)}</strong><span class="cnui-kick-card-tag">GIFTED SUB</span></div><div class="cnui-kick-card-msg">${desc}</div></section>`;
    }
    const reSub = new RegExp('^\\[(?:구독|멤버십)\\('+KICK_ID_RE+'\\)\\s*:\\s*(.+?)\\s*\\(\\s*([^()]+?)\\s*\\)(?:\\s*[-–—]\\s*(.*?))?\\]$','i');
    const reSubIn = /^\[(?:구독|멤버십)\s*:\s*(.+?)\s*\(\s*([^()]+?)\s*\)(?:\s*[-–—]\s*(.*?))?\]$/i;
    const sm = reSub.exec(line) || (inChat ? reSubIn.exec(line) : null);
    if(sm){
      const who = sm[1].trim(), info = sm[2].trim(), msg = (sm[3]||'').trim();
      return `<section class="cnui-kick-card cnui-kick-card-sub${soloCls}" aria-label="Kick 구독 알림"><div class="cnui-kick-card-top"><i class="cnui-sp cnui-sp-kick-og" aria-hidden="true"></i><strong>${glEsc(who)}</strong><span class="cnui-kick-card-tag">${glEsc(info)} 구독</span></div>${msg?`<div class="cnui-kick-card-msg">${glEsc(msg)}</div>`:''}</section>`;
    }
    const reDon = new RegExp('^\\[(?:도네이션|킥스|KICKs|기프트)\\('+KICK_ID_RE+'\\)\\s*:\\s*(.+?)\\s*\\(\\s*([^()]+?)\\s*\\)(?:\\s*[-–—]\\s*(.*?))?\\]$','i');
    const reDonIn = /^\[(?:도네이션|킥스|KICKs|기프트)\s*:\s*(.+?)\s*\(\s*([^()]+?)\s*\)(?:\s*[-–—]\s*(.*?))?\]$/i;
    const dm = reDon.exec(line) || (inChat ? reDonIn.exec(line) : null);
    if(dm){
      const who = dm[1].trim(), amt = dm[2].trim(), msg = (dm[3]||'').trim();
      return `<section class="cnui-kick-card cnui-kick-card-kicks${soloCls}" aria-label="Kick 후원 알림"><div class="cnui-kick-card-top"><i class="cnui-sp cnui-sp-kick-gift" aria-hidden="true"></i><strong>${glEsc(who)}</strong><span class="cnui-kick-card-amt">${glEsc(amt)}</span></div>${msg?`<div class="cnui-kick-card-msg">${glEsc(msg)}</div>`:''}</section>`;
    }
    return null;
  }
  function kickChatRow(line){
    const notice = /^\[(?:관리자\s*전용\s*알림|공지|시스템)\s*:\s*(.*?)\]$/i.exec(line);
    if(notice)return `<div class="cnui-kick-sys">${glEsc(notice[1])}</div>`;
    const ban = /^\[(?:채팅금지(?:\((?:Kick|킥)\))?)\s*[|:]\s*([^:\]|]+)(?:\s*[:|]\s*([^\]]+))?\]$/i.exec(line);
    if(ban)return `<div class="cnui-kick-sys">${glEsc(ban[1].trim())}님이 타임아웃(${glEsc((ban[2]||'차단').trim())}) 처리되었습니다.</div>`;
    const m = /^(?:(\d{1,2}:[0-5]\d)\s+)?\[(?:(\d{1,2}:[0-5]\d)\s+)?([^:\]\n]{1,75}):\s*(.*?)\]$/.exec(line);
    if(!m)return null;
    const ts = m[1] || m[2] || '';
    let name = m[3].trim(), badges = [];
    const msg = m[4];
    for(let k=0;k<3;k++){
      const b = /^(.*?)\(([^()]*)\)$/.exec(name);
      if(!b)break;
      const t = b[2].trim().replace(/\s+/g,'').toLowerCase();
      if(/^(?:og|오지)$/.test(t)){badges.push('<span class="cnui-kick-b cnui-kick-b-og">OG</span>');name=b[1].trim();}
      else if(/^(?:mod|매니저|관리자|운영자|moderator)$/.test(t)){badges.push('<span class="cnui-kick-b cnui-kick-b-mod">MOD</span>');name=b[1].trim();}
      else if(/^(?:vip)$/.test(t)){badges.push('<span class="cnui-kick-b cnui-kick-b-vip">VIP</span>');name=b[1].trim();}
      else if(/^(?:선물|기프트|gifter|gift)$/.test(t)){badges.push('<span class="cnui-kick-b-ico" title="선물"><i class="cnui-sp cnui-sp-kick-gift" aria-hidden="true"></i></span>');name=b[1].trim();}
      else if(/^(?:구독|구독자|구독[123]|sub(?:scriber)?[123]?)$/.test(t)){badges.push('<span class="cnui-kick-b-ico" title="구독자"><i class="cnui-sp cnui-sp-kick-og" aria-hidden="true"></i></span>');name=b[1].trim();}
      else if(/^(?:팔로우|팔로워|follow|follower|일반)$/.test(t)){name=b[1].trim();}
      else break;
    }
    if(!name)return null;
    const color = kickPalette[glHash(name) % kickPalette.length];
    const tsHtml = ts ? `<span class="cnui-kick-time">${glEsc(ts)}</span>` : '';
    return `<div class="cnui-kick-row">${tsHtml}${badges.reverse().join('')}<strong class="cnui-kick-user" style="color:${color}">${glEsc(name)}</strong><span class="cnui-kick-sep">:</span><span class="cnui-kick-msg">${glEsc(msg)}</span></div>`;
  }
  function renderKickUI(text){
    if(typeof text!=='string' || !enabled('streaming','kick') || !/(?:Kick|킥)/i.test(text))return text;
    const parts = text.replace(/\r\n?/g,'\n').match(/[^\n]*\n|[^\n]+$/g)||[];
    const out = [];
    let i = 0;
    while(i < parts.length){
      const raw = parts[i].trim();
      const hm = KICK_HEADER.exec(raw);
      if(hm){
        let viewers = '', title = '';
        if(hm[1]){
          if(typeof cnuiParseStreamHeaderMeta === 'function'){
            const pm = cnuiParseStreamHeaderMeta(hm[1]);
            viewers = pm.viewers; title = pm.title;
          }else{
            for(const seg of hm[1].split('|').map(x=>x.trim()).filter(Boolean)){
              const kv = /^(?:시청자|동접|viewers?)\s*[=:]\s*(.+)$/i.exec(seg);
              if(kv) viewers = kv[1].trim();
              else if(/^[\d,.]+\s*(?:명|만|천|K|M)?$/i.test(seg) && !viewers) viewers = seg;
              else if(!title) title = seg;
            }
          }
        }
        let j = i+1, rows = [], pinned = [], streamFrames = [], found = false, empty = 0;
        while(j < parts.length){
          const line = parts[j].trim();
          if(!line){empty++;j++;if(empty>=2)break;continue;}
          if(KICK_HEADER.test(line) || GL_OTHER_HEADER.test(line))break;
          empty = 0;
          if(parseCnuiIllustTag(line, { allowLegacy: true })){
            streamFrames.push(renderCnuiStreamFrame(line,{platformId:'kick',brandLabel:'Kick',viewers,title,ordinal:streamFrames.length}));
            found=true;j++;continue;
          }
          const pin = /^\[(?:고정\s*메시지|상단\s*고정)\s*:\s*(.*?)\]$/i.exec(line);
          if(pin){pinned.push(pin[1]);found=true;j++;continue;}
          const ev = kickEventCard(line, true);
          if(ev){rows.push(ev);found=true;j++;continue;}
          const bullet = typeof cnuiNormalizeBulletStreamRow === 'function' ? cnuiNormalizeBulletStreamRow(line) : null;
          const row = kickChatRow(line) || (bullet ? kickChatRow(bullet) : null);
          if(row){rows.push(row);found=true;j++;continue;}
          break;
        }
        if(found){
          const pinHtml = pinned.length ? `<div class="cnui-kick-pin"><b>PINNED</b><span>${pinned.map(glEsc).join('<br>')}</span></div>` : '';
          const vHtml = viewers ? `<span class="cnui-kick-viewers">${glEsc(viewers)}</span>` : '';
          out.push(`<section class="cnui-kick" aria-label="Kick 라이브 채팅"><header class="cnui-kick-head"><span class="cnui-kick-brand"><i class="cnui-sp cnui-sp-kick-logo" aria-hidden="true"></i><strong>CHAT</strong></span><span class="cnui-kick-head-right">${vHtml}<span class="cnui-kick-live">LIVE</span></span></header>${streamFrames.join('')}${pinHtml}<div class="cnui-kick-rows">${rows.join('')}</div><div class="cnui-kick-foot" aria-hidden="true"><span>Send a message...</span><b>Chat</b></div></section>\n`);
          i = j;
          continue;
        }
      }
      const solo = kickEventCard(raw, false);
      if(solo){out.push(solo+(parts[i].endsWith('\n')?'\n':''));i++;continue;}
      out.push(parts[i]);i++;
    }
    return out.join('');
  }

  // ========== TikTok Live ==========
  function ttGiftPill(line, inChat=false){
    const soloCls = inChat ? '' : ' cnui-tt-solo';
    const reExplicit = new RegExp('^\\[(?:선물|기프트|도네이션|Gift)\\('+TT_ID_RE+'\\)\\s*:\\s*(.+?)(?:\\s*\\(\\s*([^()]+?)\\s*\\))?(?:\\s*[-–—]\\s*(.*?))?\\]$','i');
    const reInline = /^\[(?:선물|기프트|도네이션|Gift)\s*:\s*(.+?)(?:\s*\(\s*([^()]+?)\s*\))?(?:\s*[-–—]\s*(.*?))?\]$/i;
    const m = reExplicit.exec(line) || (inChat ? reInline.exec(line) : null);
    if(!m)return null;
    const who = m[1].trim(), giftName = (m[2]||m[3]||'장미').trim(), extra = m[2] && m[3] ? m[3].trim() : '';
    if(!who)return null;
    return `<div class="cnui-tt-gift${soloCls}" aria-label="TikTok 라이브 선물"><span class="cnui-tt-gift-ico"><i class="cnui-sp cnui-sp-tt-rose" aria-hidden="true"></i></span><div class="cnui-tt-gift-copy"><strong>${glEsc(who)}</strong><span>${glEsc(giftName)}${extra ? ` · ${glEsc(extra)}` : ''} 보냄</span></div></div>`;
  }
  function ttChatRow(line){
    const join = /^\[(?:입장|방\s*입장)\s*:\s*(.*?)\]$/i.exec(line);
    if(join)return `<div class="cnui-tt-sys"><span class="cnui-tt-sys-who">${glEsc(join[1].trim())}</span>님이 들어왔습니다</div>`;
    const follow = /^\[(?:팔로우|호스트\s*팔로우)\s*:\s*(.*?)\]$/i.exec(line);
    if(follow)return `<div class="cnui-tt-sys cnui-tt-sys-follow"><span class="cnui-tt-sys-who">${glEsc(follow[1].trim())}</span>님이 호스트를 팔로우했습니다</div>`;
    const share = /^\[(?:공유|라이브\s*공유)\s*:\s*(.*?)\]$/i.exec(line);
    if(share)return `<div class="cnui-tt-sys"><span class="cnui-tt-sys-who">${glEsc(share[1].trim())}</span>님이 LIVE를 공유했습니다</div>`;
    const pk = /^\[(?:PK\s*배틀|PK|매치)\s*:\s*(.*?)\]$/i.exec(line);
    if(pk)return `<div class="cnui-tt-pk"><b>PK MATCH</b><span>${glEsc(pk[1].trim())}</span></div>`;
    const notice = /^\[(?:관리자\s*전용\s*알림|공지|시스템)\s*:\s*(.*?)\]$/i.exec(line);
    if(notice)return `<div class="cnui-tt-sys">${glEsc(notice[1].trim())}</div>`;
    const m = /^(?:(\d{1,2}:[0-5]\d)\s+)?\[(?:(\d{1,2}:[0-5]\d)\s+)?([^:\]\n]{1,75}):\s*(.*?)\]$/.exec(line);
    if(!m)return null;
    let name = m[3].trim(), lvBadge = '';
    const msg = m[4];
    for(let k=0;k<2;k++){
      const b = /^(.*?)\(([^()]*)\)$/.exec(name);
      if(!b)break;
      const t = b[2].trim();
      const lv = /^(?:Lv\.?|레벨)\s*(\d{1,3})$/i.exec(t);
      if(lv){lvBadge=`<span class="cnui-tt-lv"><i class="cnui-sp cnui-sp-tt-level" aria-hidden="true"></i>${glEsc(lv[1])}</span>`;name=b[1].trim();}
      else if(/^(?:구독|구독[123]|멤버|팬|sub[123]?)$/i.test(t.replace(/\s+/g,''))){lvBadge=`<span class="cnui-tt-lv cnui-tt-lv-sub"><i class="cnui-sp cnui-sp-tt-level" aria-hidden="true"></i>${glEsc(t)}</span>`;name=b[1].trim();}
      else if(/^(?:팔로우|팔로워|일반|호스트|host)$/i.test(t.replace(/\s+/g,''))){
        if(/호스트|host/i.test(t)) lvBadge = '<span class="cnui-tt-lv cnui-tt-lv-host">HOST</span>';
        name=b[1].trim();
      }else break;
    }
    if(!name)return null;
    return `<div class="cnui-tt-row">${lvBadge}<strong class="cnui-tt-user">${glEsc(name)}</strong><span class="cnui-tt-msg">${glEsc(msg)}</span></div>`;
  }
  function renderTikTokUI(text){
    if(typeof text!=='string' || !enabled('streaming','tiktok') || !/(?:TikTok|틱톡)/i.test(text))return text;
    const parts = text.replace(/\r\n?/g,'\n').match(/[^\n]*\n|[^\n]+$/g)||[];
    const out = [];
    let i = 0;
    while(i < parts.length){
      const raw = parts[i].trim();
      const hm = TT_HEADER.exec(raw);
      if(hm){
        let viewers = '', likes = '', title = '';
        if(hm[1]){
          if(typeof cnuiParseStreamHeaderMeta === 'function'){
            const pm = cnuiParseStreamHeaderMeta(hm[1]);
            viewers = pm.viewers; likes = pm.likes; title = pm.title;
          }else{
            for(const seg of hm[1].split('|').map(x=>x.trim()).filter(Boolean)){
              const kv = /^(?:시청자|동접|viewers?)\s*[=:]\s*(.+)$/i.exec(seg);
              const lk = /^(?:좋아요|하트|탭탭|likes?)\s*[=:]\s*(.+)$/i.exec(seg);
              if(kv) viewers = kv[1].trim();
              else if(lk) likes = lk[1].trim();
              else if(/^[\d,.]+\s*(?:명|만|천|K|M)?$/i.test(seg) && !viewers) viewers = seg;
              else if(!title) title = seg;
            }
          }
        }
        let j = i+1, rows = [], streamFrames = [], found = false, empty = 0;
        while(j < parts.length){
          const line = parts[j].trim();
          if(!line){empty++;j++;if(empty>=2)break;continue;}
          if(TT_HEADER.test(line) || GL_OTHER_HEADER.test(line))break;
          empty = 0;
          if(parseCnuiIllustTag(line, { allowLegacy: true })){
            streamFrames.push(renderCnuiStreamFrame(line,{platformId:'tiktok',brandLabel:'TikTok LIVE',viewers,title,ordinal:streamFrames.length}));
            found=true;j++;continue;
          }
          const gift = ttGiftPill(line, true);
          if(gift){rows.push(gift);found=true;j++;continue;}
          const bullet = typeof cnuiNormalizeBulletStreamRow === 'function' ? cnuiNormalizeBulletStreamRow(line) : null;
          const row = ttChatRow(line) || (bullet ? ttChatRow(bullet) : null);
          if(row){rows.push(row);found=true;j++;continue;}
          break;
        }
        if(found){
          const statsHtml = [viewers?`<span class="cnui-tt-stat">👁 ${glEsc(viewers)}</span>`:'', likes?`<span class="cnui-tt-stat">♥ ${glEsc(likes)}</span>`:''].filter(Boolean).join('');
          out.push(`<section class="cnui-tt" aria-label="TikTok 라이브 채팅"><header class="cnui-tt-head"><span class="cnui-tt-brand"><i class="cnui-sp cnui-sp-tt-logo" aria-hidden="true"></i><strong>TikTok LIVE</strong></span><span class="cnui-tt-stats">${statsHtml}</span></header>${streamFrames.join('')}<div class="cnui-tt-rows">${rows.join('')}</div><div class="cnui-tt-foot" aria-hidden="true"><span>댓글 추가...</span><span class="cnui-tt-foot-rose"><i class="cnui-sp cnui-sp-tt-rose" aria-hidden="true"></i></span></div></section>\n`);
          i = j;
          continue;
        }
      }
      const solo = ttGiftPill(raw, false);
      if(solo){out.push(solo+(parts[i].endsWith('\n')?'\n':''));i++;continue;}
      out.push(parts[i]);i++;
    }
    return out.join('');
  }
