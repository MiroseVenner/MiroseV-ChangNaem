  // CHZZK presentation extension (screenshot-based). Keep the 1.1/1.2 input syntax unchanged.
  // Scoped to CHZZK alone; no changes to RisuAI lorebook or other platform renderers.
  const CHZZK_CHAT_HEADER = /^\[(?:CHZZK|치지직|네이버\s*치지직|Naver\s*CHZZK)\s+(?:방송(?:\s*(?:CHAT|채팅창?|채팅))?|Live(?:\s*Chat)?|LIVECHAT|라이브(?:\s*(?:CHAT|채팅창?|채팅))?|실시간\s*채팅|스트림(?:\s*채팅)?|Stream(?:\s*Chat)?)(?:\|([^\]]+))?\]$/i;
  function cnuiParseStreamHeaderMeta(optStr){
    const res={title:'',viewers:'',mode:'',likes:''};
    if(!optStr)return res;
    for(const seg of String(optStr).split('|').map(x=>x.trim()).filter(Boolean)){
      const vm=/^(?:시청자|동접|viewers?)\s*[=：:]\s*(.+)$/i.exec(seg);
      const tm=/^(?:제목|방제|title)\s*[=：:]\s*(.+)$/i.exec(seg);
      const lm=/^(?:좋아요|하트|탭탭|likes?)\s*[=：:]\s*(.+)$/i.exec(seg);
      const mm=/^(?:모드|mode)\s*[=：:]\s*(.+)$/i.exec(seg);
      if(vm)res.viewers=vm[1].trim();
      else if(tm)res.title=tm[1].trim();
      else if(lm)res.likes=lm[1].trim();
      else if(mm)res.mode=mm[1].trim();
      else if(/^(?:실시간\s*채팅|상위\s*채팅|Top\s*chat|Live\s*chat)$/i.test(seg))res.mode=seg;
      else if(/^(?:다크|라이트|dark|light|모바일|PC)$/i.test(seg))continue;
      else if(/^[\d,.]+\s*(?:명|만|천|K|M)?$/i.test(seg)&&!res.viewers)res.viewers=seg;
      else if(!res.title)res.title=seg;
    }
    return res;
  }
  function cnuiNormalizeBulletStreamRow(line){
    const m=/^-\s+([^:\r\n\[\]]{1,75}?)\s*[:：]\s*(.+)$/.exec(String(line||'').trim());
    if(!m)return null;
    const who=m[1].trim();
    if(!who)return null;
    return `[${who}: ${m[2]}]`;
  }
  const CHZZK_DONATION_HEADER = /^\[도네이션\((?:치지직|CHZZK|네이버\s*치지직|Naver\s*CHZZK)\)\s*:/i;
  const CHZZK_MISSION_HEADER = /^\[(?:미션도네이션|미션추가후원|진행중인\s*미션|진행\s*중인\s*미션|미션)\((?:치지직|CHZZK|네이버\s*치지직)\)\|/i;
  const chEsc = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const chFmt = n => Number(n).toLocaleString('ko-KR',{maximumFractionDigits:2});
  const chNum = s => {
    const v = String(s || '').replace(/,/g,'').match(/\d+(?:\.\d+)?/);
    return v ? Number(v[0]) : NaN;
  };
  const chPalette = ['#6dbef1','#c58af8','#7ed1a5','#f4b46d','#f47fbd','#a5beff','#eac862','#95d6d7'];
  const chHash = s => {let h=2166136261;for(const c of String(s))h=Math.imul(h ^ c.charCodeAt(0),16777619);return h>>>0;};
  const chPcIcon = '<i class="cnui-sp cnui-sp-chzzk-pc" aria-hidden="true"></i>';
  const chMobileIcon = '<i class="cnui-sp cnui-sp-chzzk-mobile" aria-hidden="true"></i>';
  const chEnvelope = '<i class="cnui-sp cnui-sp-chzzk-envelope cnui-chzzk-envelope" aria-hidden="true"></i>';
  const chMoney = (amount) => `<span class="cnui-chzzk-price"><span class="cnui-chzzk-cheese">${chFmt(amount)}치즈</span> <span class="cnui-chzzk-won">(${chFmt(amount)}원)</span></span>`;

  // CHZZK donor privacy: name_(o) shows actual name; no marker or _(x) is anonymous.
  // UI-level feature only: no lorebook edits or LLM instructions are made.
  function chDonorDisplay(raw){
    const name=String(raw ?? '').trim();
    const show=/_\(o\)$/i.test(name);
    const actual=name.replace(/_\([ox]\)$/i,'').trim();
    return show && actual ? actual : '익명의 후원자';
  }
  function chDonation(line, inChat=false){
    const explicit=CHZZK_DONATION_HEADER.test(line);
    if(!explicit && !(inChat && /^\[도네이션\s*:/.test(line)))return null;
    const m=/^\[도네이션(?:\(([^)]*)\))?\s*:\s*(.+?)\s*\(\s*([\d,.]+)\s*(원|치즈)?\s*\)\s*[-–—]\s*(.*?)\]$/i.exec(line);
    if(!m || (!explicit && !inChat))return null;
    const rawWho=m[2].trim(),who=chDonorDisplay(rawWho),amount=chNum(m[3]),message=m[5].trim();
    if(!rawWho || !Number.isFinite(amount) || amount<0)return null;
    const cls=inChat?'cnui-chzzk-donation-inline':'cnui-chzzk-donation-solo';
    if(inChat)return `<section class="cnui11-chzzk-ui cnui-chzzk-donation ${cls}" aria-label="치지직 채팅 후원"><div class="cnui-chzzk-donation-top"><span>${chEsc(who)}</span><span class="cnui-chzzk-donation-art">${chEnvelope}</span></div><div class="cnui-chzzk-donation-copy">${chEsc(message||'응원합니다!')}</div><div class="cnui-chzzk-donation-bottom">${chMoney(amount)}</div></section>`;
    return `<section class="cnui11-chzzk-ui cnui-chzzk-donation ${cls}" aria-label="치지직 단독 후원"><span class="cnui-chzzk-solo-live">LIVE</span><div class="cnui-chzzk-solo-art">${chEnvelope}</div><div class="cnui-chzzk-solo-heading"><span class="cnui-chzzk-donor-name">${chEsc(who)}</span>님이 ${chMoney(amount)} 후원!</div><div class="cnui-chzzk-solo-copy">${chEsc(message||'응원합니다!')}</div></section>`;
  }
  // Existing subscription syntax remains usable; opt-in message text after " - ".
  // [구독(치지직): 닉네임 (1개월) - 메시지], [멤버십(치지직): 닉네임 (1개월)]
  const CHZZK_SUB_PLATFORM = '(?:치지직|CHZZK|네이버\\s*치지직|Naver\\s*CHZZK)';
  // One medal shape, with explicit tier colours. Tier 1 is silver; tier 2 is gold.
  function cnuiPlatformMedal(tier,soop=false){
    const kind=soop?(tier===2?'medal-soop-t2':'medal-soop-t1'):(tier===2?'medal-chzzk-t2':'medal-chzzk-t1');
    return `<i class="cnui-sp cnui-sp-${kind}" aria-hidden="true"></i>`;
  }
  function chSubEvent(line,inChat=false){
    const gift=new RegExp('^\\[(?:구독권?선물|멤버십선물)\\('+CHZZK_SUB_PLATFORM+'\\)\\s*:\\s*(.+?)\\s*(?:>|→|->|에게)\\s*(.+?)\\s*\\(\\s*(\\d{1,3})\\s*개월\\s*\\)\\]$','i').exec(line);
    if(gift){
      const donor=chDonorDisplay(gift[1]),receiver=gift[2].trim(),months=Number(gift[3]);
      if(!receiver||months<1||months>120)return null;
      return `<section class="cnui11-chzzk-ui cnui-chzzk-sub cnui-chzzk-sub-gift${inChat?'':' cnui-chzzk-sub-solo'}" aria-label="치지직 구독권 선물"><strong class="cnui-chzzk-sub-giver">${chEsc(donor)} 님이</strong><div class="cnui-chzzk-sub-giftline"><span class="cnui-chzzk-sub-recipient">${chEsc(receiver)}</span>님에게 ${months}개월 멤버십 구독권을 선물하였습니다.</div></section>`;
    }
    // Both older billing syntax (팬/형광팬) and month-based membership syntax remain valid.
    const member=new RegExp('^\\[(?:구독|멤버십)\\('+CHZZK_SUB_PLATFORM+'\\)\\s*:\\s*(.+?)\\s*\\(\\s*(\\d{1,3}\\s*개월|(?:팬|형광팬|구독자?\\s*[12](?:\\s*티어)?|[12]\\s*티어))\\s*\\)(?:\\s*[-–—]\\s*(.*?))?\\]$','i').exec(line);
    if(!member)return null;
    const nick=member[1].trim(),desc=member[2].replace(/\s+/g,'').trim(),msg=(member[3]||'').trim();
    const month=/^(\d{1,3})개월$/.exec(desc),months=month?Number(month[1]):null;
    if(!nick||(months!==null&&(months<1||months>120)))return null;
    const tier=/형광팬|(?:구독자?|^)?2(?:티어)?$|^2티어$/.test(desc)?2:1;
    const note=msg?`<div class="cnui-chzzk-sub-note">${chEsc(msg)}</div>`:'';
    const subtitle=months!==null?`${months}개월 동안 구독 중이에요! 🎉`:`${tier}티어 ${tier===2?'형광팬':'팬'} 구독 중이에요!`;
    return `<section class="cnui11-chzzk-ui cnui-chzzk-sub cnui-chzzk-sub-join cnui-chzzk-sub-tier${tier}${inChat?'':' cnui-chzzk-sub-solo'}" aria-label="치지직 ${tier}티어 구독"><span class="cnui-chzzk-sub-medal">${cnuiPlatformMedal(tier)}</span><strong class="cnui-chzzk-sub-heading">${chEsc(nick)} 님이</strong><div class="cnui-chzzk-sub-months">${subtitle}</div>${note}</section>`;
  }
  // 기존 도네이션바(치지직)과 새 모금 문법을 모두 미션 기반 UI로 표현한다.
  // [모금(치지직)|모금명: 25,000/100,000치즈|남은시간=01:23:45|주최=닉네임]
  function chFundSpec(line){
    const m=/^\[(도네이션바|모금|모금목표)\((?:치지직|CHZZK|네이버\s*치지직|Naver\s*CHZZK)\)\|(.+)\]$/i.exec(line);
    if(!m)return null;
    const fields=m[2].split('|').map(s=>s.trim()),first=/^(.+?)\s*:\s*([\d,]+)\s*(?:치즈|원)?\s*\/\s*([\d,]+)\s*(?:치즈|원)?$/.exec(fields.shift()||'');
    if(!first)return null;
    const current=chNum(first[2]),target=chNum(first[3]);
    if(!Number.isFinite(current)||current<0||!Number.isFinite(target)||target<=0)return null;
    const options={};for(const field of fields){const kv=/^([^=：:]+)[=：:](.*)$/.exec(field);if(kv)options[kv[1].trim().replace(/\s/g,'')]=kv[2].trim();}
    return {title:first[1].trim(),current,target,timer:options['남은시간']||options['시간']||'',organizer:options['주최']||options['주최자']||'',note:options['내용']||options['설명']||''};
  }
  function chFundHTML(o, inChat=false){
    const pct=Math.min(100,Math.max(0,o.current/o.target*100)),remaining=Math.max(0,o.target-o.current);
    const timer=/^\d{1,3}:[0-5]\d:[0-5]\d$/.test(o.timer)?`<span class="cnui-chzzk-mission-timer">◷ ${chEsc(o.timer)}</span>`:'';
    const org=o.organizer?`<b>${chEsc(o.organizer)}</b>`:'<b>모금 현황</b>';
    const note=o.note?`<div class="cnui-chzzk-mission-note">${chEsc(o.note)}</div>`:'';
    return `<section class="cnui11-chzzk-ui cnui-chzzk-mission cnui-chzzk-fund${inChat?'':' cnui-chzzk-fund-solo'}" aria-label="치지직 진행 중인 모금"><div class="cnui-chzzk-mission-bar"><span class="cnui-chzzk-mission-status">◉ 진행 중인 모금 ›</span><span class="cnui-chzzk-mission-collapse">⌃</span></div><div class="cnui-chzzk-mission-detail"><div class="cnui-chzzk-mission-sponsor">${org}${timer}</div><strong class="cnui-chzzk-mission-title">${chEsc(o.title)}</strong>${note}<div class="cnui-chzzk-fund-meta"><span class="cnui-chzzk-fund-current">${chFmt(o.current)}치즈</span><span class="cnui-chzzk-fund-target">목표 ${chFmt(o.target)}치즈</span></div><div class="cnui-chzzk-fund-track" role="progressbar" aria-label="모금 달성률" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct.toFixed(1)}"><span class="cnui-chzzk-fund-fill" style="width:${pct.toFixed(1)}%"></span></div><div class="cnui-chzzk-fund-footer"><span class="cnui-chzzk-fund-percent">${pct.toFixed(1)}% 달성</span><span>${remaining?`목표까지 ${chFmt(remaining)}치즈`:'목표 달성!'}</span></div></div></section>`;
  }
  function chFund(line, inChat=false){const spec=chFundSpec(line);return spec?chFundHTML(spec,inChat):null;}
  function chMissionSpec(line){
    if(!CHZZK_MISSION_HEADER.test(line))return null;
    const m=/^\[(미션도네이션|미션추가후원|진행중인\s*미션|진행\s*중인\s*미션|미션)\(([^)]*)\)\|(.+)\]$/.exec(line);
    if(!m)return null;
    const fields=m[3].split('|').map(s=>s.trim()).filter(Boolean);
    const main=/^(.+?)\s*:\s*([+]?\s*[\d,.]+)\s*(?:원|치즈)?(?:\s*\/\s*[\d,.]+\s*(?:원|치즈)?)?$/.exec(fields.shift()||'');
    if(!main || !main[1].trim())return null;
    const amount=chNum(main[2]);if(!Number.isFinite(amount))return null;
    const opts={};for(const f of fields){const kv=/^([^=：:]+?)(?:[=：:]|\s+(?=\d+\s*개$))(.*)$/.exec(f);if(kv)opts[kv[1].trim().replace(/\s/g,'')]=kv[2].trim();}
    let timer=opts['남은시간']||opts['타이머']||opts['시간']||'';
    const seconds=v=>{let m=/^(\d{1,3}):([0-5]\d):([0-5]\d)$/.exec(v||'');return m?Number(m[1])*3600+Number(m[2])*60+Number(m[3]):null;};
    const timeFmt=v=>`${String(Math.floor(v/3600)).padStart(2,'0')}:${String(Math.floor(v%3600/60)).padStart(2,'0')}:${String(v%60).padStart(2,'0')}`;
    if(!timer && seconds(opts['제한시간'])!==null)timer=timeFmt(Math.max(0,seconds(opts['제한시간'])-(seconds(opts['경과시간'])||0)));
    // Count is a grouping directive only when explicitly named '개수' or '갯수'.
    // Legacy aliases remain valid for the standalone count label, never automatic grouping.
    const declared=opts['개수']??opts['갯수']??opts['미션개수'];
    const n=chNum(declared??opts['진행중']??opts['진행중인미션']??'1');
    const exactCount=Number.isInteger(n)&&n>=1&&n<=50?n:1;
    return {title:main[1].trim(),amount,add:m[1]==='미션추가후원'||/^\+/.test(main[2]),timer:/^\d{1,3}:[0-5]\d:[0-5]\d$/.test(timer)?timer:'--:--:--',count:exactCount,rootIsAddition:m[1]==='미션추가후원'||/^\+/.test(main[2]),countDeclared:declared!==undefined&&Number.isInteger(n)&&n>=1&&n<=50,status:opts['상태']||'진행중',donor:chDonorDisplay(opts['제안자']||opts['미션제안자']||''),notes:[opts['내용']||opts['설명']||''].filter(Boolean),options:opts};
  }
  function chMissionDetailHTML(o){
    const note=o.notes.length?`<div class="cnui-chzzk-mission-note">${o.notes.map(chEsc).join(' · ')}</div>`:'';
    const settled=o.status==='성공'||o.status==='실패';
    const settleAmount=settled?(o.status==='성공'?o.amount:Math.floor(o.amount*.1)):0;
    const settlement=settled?`<div class="cnui-chzzk-mission-settlement">${chEsc(o.status)} · 정산 ${chMoney(settleAmount)} (${o.status==='성공'?'100':'10'}%)</div>`:'';
    return `<div class="cnui-chzzk-mission-detail"><div class="cnui-chzzk-mission-sponsor"><b>${chEsc(o.donor)}</b><span class="cnui-chzzk-mission-timer">◷ ${chEsc(o.timer)}</span></div><strong class="cnui-chzzk-mission-title">${chEsc(o.title)}</strong>${note}<div class="cnui-chzzk-mission-footer"><span>${chMoney(o.amount)}</span><span class="cnui-chzzk-mission-add">${o.add?'＋ 추가 후원':'✚ 상금 쌓기'}</span></div>${settlement}</div>`;
  }
  function chMissionHTML(o, standalone=false){
    const state=o.status==='성공'||o.status==='실패'?o.status:'진행중';
    return `<section class="cnui11-chzzk-ui cnui-chzzk-mission${standalone?' cnui-chzzk-mission-solo':''}" aria-label="치지직 ${chEsc(state)} 미션"><div class="cnui-chzzk-mission-bar"><span class="cnui-chzzk-mission-status">◉ ${state==='진행중'?'진행 중인 미션':chEsc(state+'한 미션')} ${o.count} ›</span><span class="cnui-chzzk-mission-collapse">⌃</span></div>${chMissionDetailHTML(o)}</section>`;
  }
  // One shared header, exactly N individually readable mission cards (not N separate headers).
  function chMissionGroupHTML(items){
    const n=items.length;
    return `<section class="cnui11-chzzk-ui cnui-chzzk-mission cnui-chzzk-mission-group" data-mission-count="${n}" aria-label="치지직 진행 중인 미션 ${n}개"><div class="cnui-chzzk-mission-bar"><span class="cnui-chzzk-mission-status">◉ 진행 중인 미션 ${n} ›</span><span class="cnui-chzzk-mission-collapse">⌃</span></div><div class="cnui-chzzk-mission-group-list">${items.map(o=>`<div class="cnui-chzzk-mission-group-item">${chMissionDetailHTML(o)}</div>`).join('')}</div></section>`;
  }
  // Continuations belong to the same mission and don't count as additional missions.
  function chCollectMissionUnit(parts,position,onlyAdditional=false){
    const spec=chMissionSpec(parts[position]?.trim()||'');
    if(!spec)return null;
    let next=position+1;
    while(next<parts.length){
      const line=parts[next].trim();
      const note=/^\[미션내용:\s*(.*?)\]$/.exec(line);
      if(note){spec.notes.push(note[1]);next++;continue;}
      const extra=chMissionSpec(line);
      // Preserve the historical same-title merge, except when this is an explicit group
      // header: only additional donations can merge into it, not a second mission.
      if(!extra||extra.title!==spec.title||((onlyAdditional||(spec.countDeclared&&spec.count>1))&&!extra.add))break;
      if(extra.countDeclared&&extra.count>1)break;
      spec.amount=extra.add?spec.amount+extra.amount:extra.amount;
      spec.add=spec.add||extra.add;
      if(extra.timer!=='--:--:--')spec.timer=extra.timer;
      if(extra.options['상태'])spec.status=extra.status;
      if(extra.options['제안자']||extra.options['미션제안자'])spec.donor=extra.donor;
      spec.notes.push(...extra.notes);
      next++;
    }
    return {spec,next};
  }
  function chMission(line){const spec=chMissionSpec(line);return spec?chMissionHTML(spec,true):null;}
  function chGoal(line){return chFund(line,true);}
  function chChatRow(line){
    const notice=/^\[관리자\s*전용\s*알림:\s*(.*?)\]$/.exec(line);
    if(notice)return `<div class="cnui-chzzk-notice">🔊 ${chEsc(notice[1])}</div>`;
    const welcome=/^\[(?:채팅방에\s*오신\s*것을\s*환영합니다!?|고정\s*메시지\s*안내):?\s*(.*?)\]$/.exec(line);
    if(welcome)return `<div class="cnui-chzzk-welcome">${chEsc(welcome[1]||'채팅방에 오신 것을 환영합니다!')}</div>`;
    const m=/^(?:(\d{1,2}:[0-5]\d)\s+)?\[(?:(\d{1,2}:[0-5]\d)\s+)?([^:\]\n]{1,75}):\s*(.*?)\]$/.exec(line);
    if(!m)return null;
    // CHZZK-only optional nickname syntax: name_(0) = PC, name_(1) = mobile.
    // No suffix means no device icon; the suffix is never printed in the nickname.
    let name=m[3].trim(), badge='', device='';
    const deviceSuffix=/_\(([01])\)(?=(?:\([^()]*\))?$)/.exec(name);
    if(deviceSuffix){
      device=deviceSuffix[1]==='0'?'PC':'모바일';
      name=(name.slice(0,deviceSuffix.index)+name.slice(deviceSuffix.index+deviceSuffix[0].length)).trim();
    }
    const b=/^(.*?)\(([^()]*)\)$/.exec(name);
    if(b && !(/_$/.test(b[1]) && /^\d+$/.test(b[2]))){name=b[1].trim();badge=b[2].trim();}
    if(!name)return null;
    const color=chPalette[chHash(name)%chPalette.length];
    // The status area is not reserved: unmarked/non-subscribed visitors start with
    // their nickname, followers get a purple/white-heart badge, subscribers a tier badge.
    // Existing explicit PC/mobile suffixes remain opt-in, independently of status.
    const status=badge.replace(/\s+/g,'').toLowerCase();
    const follower=/^(?:팔로우|팔로워|follow|follower)$/i.test(status);
    // The four short Tier-1 aliases and two Tier-2 aliases are supported
    // alongside the previously supported verbose tier tags. No lorebook hints.
    const subscriber=/^(?:구독(?:자)?(?:(?:티어)?[123](?:티어)?)?|정기구독|멤버|멤버십|팬구독|형광팬|sub(?:scriber)?[123]?|tier[123])$/i.test(status);
    const subscriberTier2=subscriber&&/^(?:구독(?:자)?(?:티어)?2(?:티어)?|sub(?:scriber)?2|tier2)$/i.test(status);
    const subscriberTier3=subscriber&&/^(?:구독(?:자)?(?:티어)?3(?:티어)?|sub(?:scriber)?3|tier3)$/i.test(status);
    const subscriberTier=subscriber?(subscriberTier2?2:subscriberTier3?3:1):0;
    const followerSvg='<i class="cnui-sp cnui-sp-chzzk-follower" aria-hidden="true"></i>';
    const subscriberSvg='<i class="cnui-sp cnui-sp-chzzk-sub" aria-hidden="true"></i>';
    const label=follower?`<span class="cnui-chzzk-badge cnui-chzzk-badge-follower" role="img" aria-label="팔로워" title="팔로워">${followerSvg}</span>`:subscriber?`<span class="cnui-chzzk-badge cnui-chzzk-badge-subscriber cnui-chzzk-badge-subscriber-tier${subscriberTier}" role="img" aria-label="구독자 ${subscriberTier}티어" title="${chEsc(badge)}">${subscriberSvg}</span>`:'';
    const deviceIcon=device?`<span class="cnui-chzzk-device" role="img" aria-label="${device}" title="${device}">${device==='PC'?chPcIcon:chMobileIcon}</span>`:'';
    return `<div class="cnui-chzzk-row">${deviceIcon}${label}<span class="cnui-chzzk-text"><b class="cnui-chzzk-user" style="color:${color}">${chEsc(name)}</b><span class="cnui-chzzk-message">${chEsc(m[4])}</span></span></div>`;
  }
  function chRank(line){
    const m=/^\[주간\s*후원\s*랭킹\|(.+)\]$/.exec(line);if(!m)return null;
    const people=m[1].split('|').map(s=>/^\s*(.+?)\s*:\s*([\d,]+)\s*(?:원|치즈)?\s*$/.exec(s)).filter(Boolean).slice(0,5);
    if(!people.length)return null;
    return `<div class="cnui-chzzk-ranking"><div class="cnui-chzzk-ranking-title">주간 후원 랭킹</div><div class="cnui-chzzk-ranking-row">${people.map((p,i)=>`<span><b class="cnui-chzzk-rank-num">${i+1}</b> ${chEsc(p[1])} <em>🧀 ${chFmt(chNum(p[2]))}</em></span>`).join('')}</div></div>`;
  }
  function chHeader(raw){return CHZZK_CHAT_HEADER.test(raw.trim());}
  const chIsSpecial = l => /^\[(?:도네이션\(|도네이션\s*:|도네이션바\(|모금\(|모금목표\(|미션도네이션\(|미션추가후원\(|진행\s*중인\s*미션\(|진행중인\s*미션\(|미션\(|주간\s*후원\s*랭킹\||구독\(|멤버십\(|구독선물\(|구독권선물\(|멤버십선물\()/i.test(l);
  function chChatArea(rows,pinned,missions,ranking,streamFrame=''){
    // Visual priority is stable regardless of where the metadata appears in the chat input:
    // weekly ranking > mission donation > pinned messages > ordinary chat.
    return `<section class="cnui11-chzzk-ui cnui-chzzk-chat" aria-label="치지직 채팅"><div class="cnui-chzzk-header"><span class="cnui-chzzk-heading-left">⇥</span><strong>채팅</strong><span class="cnui-chzzk-menu">⋮</span></div>${streamFrame||''}${ranking||''}${missions.join('')}${pinned.length?`<div class="cnui-chzzk-pinned"><div class="cnui-chzzk-pinned-title">📌 고정 메시지 <span>⌃</span></div>${pinned.map(chEsc).join('')}</div>`:''}<div class="cnui-chzzk-rows">${rows.join('')}</div><div class="cnui-chzzk-chat-input" aria-hidden="true"><span>◉</span> 채팅을 입력해주세요 (/)<span class="cnui-chzzk-smile">☻</span></div></section>`;
  }
  function renderChzzkUI(text, allowGeneral=false){
    if(typeof text!=='string' || (!allowGeneral && !config.groups.streaming?.chzzk) || !/(?:치지직|CHZZK|미션\()/i.test(text))return text;
    // Avoid changing already-generated HTML or unrelated platform chat.
    const parts=text.replace(/\r\n?/g,'\n').match(/[^\n]*\n|[^\n]+$/g)||[],output=[];
    let i=0;
    while(i<parts.length){
      const raw=parts[i].trim();
      const chHm=CHZZK_CHAT_HEADER.exec(raw);
      if(chHm){
        const hMeta=cnuiParseStreamHeaderMeta(chHm[1]||'');
        let j=i+1,rows=[],missions=[],pinned=[],ranking=null,streamFrames=[],found=false,empty=0;
        while(j<parts.length){
          const line=parts[j].trim();
          if(!line){empty++;j++;if(empty>=2)break;continue;}
          if(chHeader(line) || /^\[(?:SOOP|숲|트위치|Twitch|YouTube|유튜브|Kick|TikTok)\s+(?:방송|Live|라이브)/i.test(line))break;
          if(empty>=2)break;empty=0;
          if(parseCnuiIllustTag(line, { allowLegacy: true })){
            streamFrames.push(renderCnuiStreamFrame(line,{platformId:allowGeneral?'general':'chzzk',brandLabel:allowGeneral?'LIVE':'CHZZK',viewers:hMeta.viewers,title:hMeta.title,ordinal:streamFrames.length}));
            found=true;j++;continue;
          }
          const pin=/^\[(?:고정\s*메시지|상단\s*고정)\s*:\s*(.*?)\]$/.exec(line);
          if(pin){pinned.push(pin[1]);found=true;j++;continue;}
          const unit=chCollectMissionUnit(parts,j);
          if(unit){
            const first=unit.spec;
            // Count-qualified grouping consumes exactly N distinct following mission entries.
            // A count mismatch leaves those entries ungrouped; no implicit grouping occurs.
            if(first.countDeclared&&first.count>1&&!first.rootIsAddition){
              const members=[first];let cursor=unit.next;
              while(members.length<first.count&&cursor<parts.length){
                const nextUnit=chCollectMissionUnit(parts,cursor,true);
                if(!nextUnit||nextUnit.spec.rootIsAddition||nextUnit.spec.countDeclared)break;
                members.push(nextUnit.spec);cursor=nextUnit.next;
              }
              if(members.length===first.count){
                missions.push(chMissionGroupHTML(members));found=true;j=cursor;continue;
              }
            }
            // No group declared, or fewer than the declared number: standalone missions.
            missions.push(chMissionHTML({...first,count:1}));found=true;j=unit.next;continue;
          }
          const rank=chRank(line);
          if(rank){ranking=rank;found=true;j++;continue;}
          const bullet=cnuiNormalizeBulletStreamRow(line);
          const don=chDonation(line,true),sub=chSubEvent(line,true),fund=chFund(line,true),row=chChatRow(line)||(bullet?chChatRow(bullet):null);
          if(don||sub||fund||row){rows.push(don||sub||fund||row);found=true;j++;continue;}
          if(chIsSpecial(line) || /^\[/.test(line))break;
          break;
        }
        if(found){output.push(chChatArea(rows,pinned,missions,ranking,streamFrames.join(''))+'\n');i=j;continue;}
      }
      // A donation outside the stream, including after two blank lines, is a separate scene.
      if(CHZZK_DONATION_HEADER.test(raw)){
        const donor=chDonation(raw,false);
        if(donor){output.push(donor+(parts[i].endsWith('\n')?'\n':''));i++;continue;}
      }
      const mission=chMission(raw);
      if(mission){output.push(mission+(parts[i].endsWith('\n')?'\n':''));i++;continue;}
      const sub=chSubEvent(raw,false),fund=chFund(raw,false);
      if(sub||fund){output.push((sub||fund)+(parts[i].endsWith('\n')?'\n':''));i++;continue;}
      output.push(parts[i]);i++;
    }
    return output.join('');
  }

  // SOOP-only presentation layer. Keep legacy 1.1 grammar and all CHZZK/community
  // renderers intact; no lorebook changes and no outbound assets or network calls.
  const SOOP_CHAT_HEADER=/^\[(?:SOOP|숲|아프리카\s*(?:TV|티비)|Afreeca\s*TV)\s+(?:방송(?:\s*(?:CHAT|채팅창?|채팅))?|Live(?:\s*Chat)?|LIVECHAT|라이브(?:\s*(?:CHAT|채팅창?|채팅))?|실시간\s*채팅|스트림(?:\s*채팅)?|Stream(?:\s*Chat)?)(?:\|([^\]]+))?\]$/i;
  const SOOP_ID='(?:SOOP|숲|아프리카\\s*(?:TV|티비)|Afreeca\\s*TV)';
  const spEsc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  // SOOP donation value contract (viewer-perceived value, NOT checkout price):
  // 1 별풍선 = 100원, 1 애드벌룬 = 100원. No changes to other platforms' money rules.
  // Unsuffixed or 원-suffixed donation amounts are KRW. Explicit 개/풍선/별풍선/애드벌룬 are counts.
  // A non-multiple-of-100 KRW input may yield a remainder; show that remainder explicitly.
  const SOOP_WON_PER_UNIT=100;
  const spMoneyUnits=n=>Math.floor((Number(n)||0)/SOOP_WON_PER_UNIT);
  const spWon=n=>Number(n)*SOOP_WON_PER_UNIT;
  const spFmt=n=>Math.floor(Number(n)||0).toLocaleString('ko-KR');
  const spNum=x=>{const m=String(x||'').replace(/,/g,'').match(/^\s*([\d.]+)/);return m?Number(m[1]):NaN;};
  const spColors=['#5eaef9','#c182ef','#61c75e','#fc775d','#eaa64c','#f17ac7','#9f9efc','#8ccd69','#eea868','#72a9d4'];
  function spHash(x){let h=2166136261;for(const c of String(x))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
  const spToolbarIcons={
    people:'<i class="cnui-sp cnui-sp-soop-people" aria-hidden="true"></i>',
    settings:'<i class="cnui-sp cnui-sp-soop-settings" aria-hidden="true"></i>',
    close:'<i class="cnui-sp cnui-sp-soop-close" aria-hidden="true"></i>',
    star:'<i class="cnui-sp cnui-sp-soop-star" aria-hidden="true"></i>',
    ad:'<i class="cnui-sp cnui-sp-soop-ad" aria-hidden="true"></i>',
    cart:'<i class="cnui-sp cnui-sp-soop-cart" aria-hidden="true"></i>',
    smile:'<i class="cnui-sp cnui-sp-soop-smile" aria-hidden="true"></i>'
  };
  const spIcon=k=>spToolbarIcons[k]||'';
  // Original vector ornament; screenshot mascot images are not scraped or embedded.
  function spArt(type,count){
    const blue=type==='ad',dark=type==='mission';
    const kind=blue?'soop-art-ad':dark?'soop-art-mission':'soop-art-star';
    const alt=blue?'애드벌룬':dark?'미션풍선':'별풍선';
    return `<i class="cnui-sp cnui-sp-${kind} cnui-soop-illustration" role="img" aria-label="${alt} 알림 장식"></i>`;
  }
  function spOptions(parts){const o={};for(const part of parts){const m=/^\s*([^=：:]+)\s*[=：:]\s*(.*)\s*$/.exec(part);if(m)o[m[1].replace(/\s+/g,'').toLowerCase()]=m[2];}return o;}
  // Subscription gift: CHZZK-compatible syntax with SOOP-specific card styling.
  // [구독권선물(숲): 선물자 > 수령자 (3개월)]
  function spSubGift(line,inChat=false){
    const gift=new RegExp('^\\[(?:구독권?선물|멤버십선물)\\('+SOOP_ID+'\\)\\s*:\\s*(.+?)\\s*(?:>|→|->|에게)\\s*(.+?)\\s*\\(\\s*(\\d{1,3})\\s*개월\\s*\\)\\]$','i').exec(line);
    if(!gift)return null;
    const donor=gift[1].trim(),recipient=gift[2].trim(),months=Number(gift[3]);
    if(!donor||!recipient||months<1||months>120)return null;
    return `<section class="cnui11-soop-ui cnui-soop-premium cnui-soop-sub-gift${inChat?' cnui-soop-inside':' cnui-soop-standalone'}" aria-label="SOOP 구독권 선물"><div class="cnui-soop-gift-title"><span class="cnui-soop-gift-symbol" aria-hidden="true">★</span><strong>${spEsc(donor)}님이</strong></div><div class="cnui-soop-gift-line"><b>${spEsc(recipient)}</b>님에게 <em>${months}개월</em> 구독권을 선물하였습니다.</div></section>`;
  }
  // SOOP legacy subscriptions, including their prior billing tier names. Preserve message content.
  function spSubscription(line,inChat=false){
    const sub=new RegExp('^\\[(?:구독|멤버십)\\('+SOOP_ID+'\\)\\s*:\\s*(.+?)\\s*\\(\\s*(1\\s*티어|2\\s*티어|[12]\\s*개월|팬|형광팬|구독자?\\s*[12])\\s*\\)(?:\\s*[-–—]\\s*(.*?))?\\]$','i').exec(line);
    if(!sub)return null;
    const name=sub[1].trim(),desc=sub[2].replace(/\s+/g,''),message=(sub[3]||'').trim();
    if(!name)return null;
    const tier=/^2|형광팬/.test(desc)?2:1;
    const duration=/^(\d+)개월$/.exec(desc);
    const title=duration?`${duration[1]}개월 동안 구독 중입니다`:`${tier}티어 ${tier===2?'구독':'구독'} 중입니다`;
    return `<section class="cnui11-soop-ui cnui-soop-premium cnui-soop-sub cnui-soop-sub-tier${tier}${inChat?' cnui-soop-inside':' cnui-soop-standalone'}" aria-label="SOOP ${tier}티어 구독 알림"><div class="cnui-soop-premium-top"><span class="cnui-soop-premium-medal">${cnuiPlatformMedal(tier,true)}</span><div><strong>${spEsc(name)}님이</strong><b class="cnui-soop-premium-focus">${spEsc(title)}</b></div></div>${message?`<div class="cnui-soop-premium-message">${spEsc(message)}</div>`:''}</section>`;
  }
  // Preserve legacy mission status, timing, donor and incremental donation semantics.
  function spMissionSpec(line){
    const m=new RegExp('^\\[(미션도네이션|미션추가후원|미션풍선)\\('+SOOP_ID+'\\)\\|(.+)\\]$','i').exec(line);
    if(!m)return null;
    const parts=m[2].split('|').map(x=>x.trim()),main=/^(.+?)\s*:\s*([+]?\s*[\d,.]+)\s*(원|별풍선|개|풍선)?$/.exec(parts.shift()||'');
    if(!main)return null;
    const opts=spOptions(parts),raw=spNum(main[2].replace(/^\+/,'').trim());
    if(!Number.isFinite(raw)||raw<0)return null;
    const unit=main[3]||'',countUnit=/^(?:별풍선|개|풍선)$/.test(unit),amountWon=countUnit?spWon(raw):raw;
    const title=opts['미션']||main[1].trim(),add=m[1]==='미션추가후원'||/^\+/.test(main[2]);
    const status=opts['상태']||'진행중';
    // An explicit 개수/갯수 option is required for grouping; an extra donation is never a member.
    const countOption=opts['개수']??opts['갯수'];
    const countMatch=countOption===undefined?null:/^(\d{1,2})\s*개?$/.exec(countOption.trim());
    const count=countMatch?Number(countMatch[1]):1;
    const countDeclared=!!countMatch&&count>=2&&count<=50;
    return {title,donor:main[1].trim(),amountWon,add,status,time:opts['남은시간']||opts['타이머']||opts['시간']||'',notes:[opts['메시지']||opts['내용']||opts['설명']||''].filter(Boolean),proposer:opts['제안자']||opts['미션제안자']||'',source:m[1],count,countDeclared};
  }
  function spMissionHTML(o,inChat=false){
    const amount=spFmt(o.amountWon),star=spFmt(spMoneyUnits(o.amountWon)),settled=o.status==='성공'||o.status==='실패';
    const state=settled?spEsc(o.status):'진행 중',payout=settled?Math.floor(o.amountWon*(o.status==='실패'?.1:1)):0;
    const time=o.time?`<span class="cnui-soop-premium-clock">◷ ${spEsc(o.time)}</span>`:'';
    const note=o.notes.length?`<div class="cnui-soop-premium-message">${o.notes.map(spEsc).join(' · ')}</div>`:'';
    const settle=settled?`<div class="cnui-soop-premium-settlement">${state} · 정산 ${spFmt(payout)}원 (${o.status==='성공'?'100':'10'}%)</div>`:'';
    return `<section class="cnui11-soop-ui cnui-soop-premium cnui-soop-mission${inChat?' cnui-soop-inside':' cnui-soop-standalone'}" aria-label="SOOP 미션 후원"><div class="cnui-soop-premium-bar"><strong>◉ ${state} 미션</strong>${time||'<span>⌃</span>'}</div><div class="cnui-soop-premium-body"><small>제안자 ${spEsc(o.proposer||o.donor)}</small><strong class="cnui-soop-premium-title">${spEsc(o.title)}</strong><div class="cnui-soop-premium-amount">별풍선 ${star}개 <small>(${amount}원)</small></div>${note}${settle}</div></section>`;
  }
  // Identical grouping contract to CHZZK: a header with 개수=N consumes exactly
  // N distinct mission entries. Same-title added support remains part of its mission.
  function spMissionGroupHTML(items){
    const count=items.length;
    return `<section class="cnui11-soop-ui cnui-soop-premium cnui-soop-mission cnui-soop-mission-group cnui-soop-inside" data-mission-count="${count}" aria-label="SOOP 진행 중인 미션 ${count}개"><div class="cnui-soop-premium-bar"><strong>◉ 진행 중인 미션 ${count}개 ›</strong><span>⌃</span></div><div class="cnui-soop-mission-group-list">${items.map(o=>`<div class="cnui-soop-mission-group-item"><div class="cnui-soop-mission-item-title"><small>제안자 ${spEsc(o.proposer||o.donor)}</small><strong>${spEsc(o.title)}</strong></div><div class="cnui-soop-premium-amount">별풍선 ${spFmt(spMoneyUnits(o.amountWon))}개 <small>(${spFmt(o.amountWon)}원)</small></div>${o.time?`<span class="cnui-soop-premium-clock">◷ ${spEsc(o.time)}</span>`:''}${o.notes.length?`<div class="cnui-soop-premium-message">${o.notes.map(spEsc).join(' · ')}</div>`:''}${o.status==='성공'||o.status==='실패'?`<div class="cnui-soop-premium-settlement">${spEsc(o.status)} · 정산 ${spFmt(o.status==='성공'?o.amountWon:Math.floor(o.amountWon*.1))}원 (${o.status==='성공'?'100':'10'}%)</div>`:''}</div>`).join('')}</div></section>`;
  }
  function spCollectMission(parts,index,inChat){
    const spec=spMissionSpec(parts[index]?.trim()||'');if(!spec)return null;
    let next=index+1;
    while(next<parts.length){
      const entry=parts[next].trim();
      const note=/^\[미션내용:\s*(.*?)\]$/.exec(entry);
      if(note){spec.notes.push(note[1]);next++;continue;}
      const additional=spMissionSpec(entry);
      // An explicitly grouped mission absorbs *additional donations*, never a new mission.
      if(!additional||additional.title!==spec.title|| (spec.countDeclared&&!additional.add) || additional.countDeclared)break;
      spec.amountWon=additional.add?spec.amountWon+additional.amountWon:additional.amountWon;
      spec.time=additional.time||spec.time;
      spec.proposer=additional.proposer||spec.proposer;
      if(additional.status!=='진행중')spec.status=additional.status;
      spec.notes.push(...additional.notes);next++;
    }
    return {spec,html:spMissionHTML(spec,inChat),next};
  }
  function spDonation(line,inChat=true){
    let m=new RegExp('^\\[(별풍선|애드벌룬|미션풍선|미션도네이션|미션추가후원|도네이션)\\('+SOOP_ID+'\\)\\|(.+)\\]$','i').exec(line);
    let type='',name='',amountWon=NaN,note='',opts={};
    if(m){
      const kind=m[1];const fields=m[2].split('|'),first=/^\s*(.+?)\s*:\s*([\d,.]+)\s*(원|개|풍선|별풍선|애드벌룬)?\s*$/.exec(fields.shift()||'');
      if(!first)return null;
      name=first[1].trim();const raw=spNum(first[2]);opts=spOptions(fields);
      type=kind==='애드벌룬'?'ad':kind.startsWith('미션')?'mission':'star';
      amountWon=/^(?:개|풍선|별풍선|애드벌룬)$/.test(first[3]||'')?spWon(raw):raw;
      note=opts['메시지']||opts['내용']||opts['설명']||opts['미션']||'';
    }else{
      const old=new RegExp('^\\[도네이션\\('+SOOP_ID+'\\)\\s*:\\s*(.+?)\\s*\\(\\s*([\\d,.]+)\\s*(원|별풍선|개)?\\s*\\)\\s*[-–—]\\s*(.*?)\\]$','i').exec(line);
      if(!old)return null;
      type='star';name=old[1].trim();const raw=spNum(old[2]);amountWon=/^(?:개|별풍선)$/.test(old[3]||'')?spWon(raw):raw;note=old[4];
    }
    if(!name||!Number.isFinite(amountWon)||amountWon<0||amountWon>1000000000)return null;
    const units=spMoneyUnits(amountWon),count=spFmt(units),value=spFmt(amountWon)+'원';
    const remainder=amountWon%SOOP_WON_PER_UNIT;
    const remainderText=remainder?` <small class="cnui-soop-donation-remainder">(미환산 ${spFmt(remainder)}원)</small>`:'';
    const kind=type==='ad'?'방송국 애드벌룬':type==='mission'?'미션 별풍선':'별풍선';
    const color=type==='ad'?'ad':type==='mission'?'mission':'star';
    const message=note?`<div class="cnui-soop-donation-note">${spEsc(note)}</div>`:'';
    if(!inChat){
      return `<section class="cnui11-soop-ui cnui-soop-premium cnui-soop-donation-solo cnui-soop-standalone cnui-soop-premium-${color}" aria-label="SOOP 단독 ${spEsc(kind)} 후원"><span class="cnui-soop-premium-live">LIVE</span><div class="cnui-soop-premium-figure">${spArt(type,units)}</div><div class="cnui-soop-premium-headline"><strong>${spEsc(name)}</strong>님이 <span>${kind} ${count}개 <small class="cnui-soop-donation-value">(${value})</small>${remainderText}</span> 후원!</div>${note?`<div class="cnui-soop-premium-message">${spEsc(note)}</div>`:''}</section>`;
    }
    return `<div class="cnui11-soop-ui cnui-soop-donation cnui-soop-donation-${color}" aria-label="SOOP ${spEsc(kind)} 알림">`+
      `<div class="cnui-soop-donation-bar"><span class="cnui-soop-art">${spArt(type,units)}</span><div class="cnui-soop-donation-label"><strong>${spEsc(name)}</strong><span>${kind} <b>${count}개</b> <small class="cnui-soop-donation-value">(${value})</small>${remainderText}${type==='mission'?' 후원':''}</span></div></div>${message}</div>`;
  }
  function spGoal(line,inChat=false){
    const m=new RegExp('^\\[(?:도네이션바|모금|모금목표)\\('+SOOP_ID+'\\)\\|([^:\\]]+)\\s*:\\s*([\\d,]+)\\s*\\/\\s*([\\d,]+)(?:\\|([^\\]]+))?\\]$','i').exec(line);
    if(!m)return null;
    const cur=spNum(m[2]),goal=spNum(m[3]);if(!Number.isFinite(cur)||!Number.isFinite(goal)||goal<=0)return null;
    const pct=Math.min(100,Math.max(0,cur/goal*100)),extra=spOptions((m[4]||'').split('|'));
    const time=extra['남은시간']||extra['시간']||'',proposer=extra['주최']||extra['주최자']||'';
    const note=extra['내용']||extra['설명']||'';
    return `<section class="cnui11-soop-ui cnui-soop-premium cnui-soop-fund${inChat?' cnui-soop-inside':' cnui-soop-standalone'}" aria-label="SOOP 별풍선 모금 목표"><div class="cnui-soop-premium-bar"><strong>◉ 진행 중인 모금 ›</strong><span>${time?spEsc(time):'⌃'}</span></div><div class="cnui-soop-premium-body">${proposer?`<small>주최 ${spEsc(proposer)}</small>`:''}<strong class="cnui-soop-premium-title">${spEsc(m[1].trim())}</strong>${note?`<div class="cnui-soop-premium-message">${spEsc(note)}</div>`:''}<div class="cnui-soop-premium-progress-label"><b>${spFmt(spMoneyUnits(cur))} / ${spFmt(spMoneyUnits(goal))} 별풍선</b><span>${pct.toFixed(1)}%</span></div><div class="cnui-soop-premium-progress"><i style="width:${pct.toFixed(2)}%"></i></div><div class="cnui-soop-premium-footer">${spFmt(cur)}원 / ${spFmt(goal)}원</div></div></section>`;
  }
  function spRank(line){
    const m=/^\[(?:주간\s*후원\s*랭킹|숲\s*후원\s*랭킹|SOOP\s*후원\s*랭킹)\|(.+)\]$/i.exec(line);
    if(!m)return null;
    const people=m[1].split('|').map(v=>/^\s*(.+?)\s*:\s*([\d,]+)\s*(?:원|개|별풍선)?\s*$/.exec(v)).filter(Boolean).slice(0,3);
    if(!people.length)return null;
    return `<div class="cnui-soop-rank" aria-label="주간 후원 랭킹">${people.map((p,i)=>`<span class="cnui-soop-ranker"><span class="cnui-soop-medal cnui-soop-medal${i+1}"><b>${i+1}</b></span><strong>${spEsc(p[1])}</strong></span>`).join('')}</div>`;
  }
  function spChatRow(raw){
    // The time prefix is ignored intentionally; SOOP screenshot chat has no clock column.
    const m=/^(?:\d{1,2}:[0-5]\d\s*)?\[(?:\d{1,2}:[0-5]\d\s+)?([^:\]\n]{1,90}):\s*([^\]\n]*)\]$/.exec(raw);
    if(!m)return null;
    let name=m[1].trim(),status='',avatar='',device='';const message=m[2];
    const deviceSuffix=/_\(([01])\)(?=(?:\([^()]*\))*$)/.exec(name);
    if(deviceSuffix){device=deviceSuffix[1]==='0'?'PC':'모바일';name=(name.slice(0,deviceSuffix.index)+name.slice(deviceSuffix.index+deviceSuffix[0].length)).trim();}
    // Optional SOOP-only role/portrait suffixes, independently of CHZZK roles.
    // F = follower / 열 = fan club / M = channel manager.
    for(let j=0;j<3;j++){
      const suffix=/^(.*?)\(([^()]*)\)$/.exec(name);if(!suffix)break;
      const tag=suffix[2].trim(),r=tag.replace(/\s/g,'').toLowerCase();
      if(/^(?:f|팔로워|팔로우|follow|follower)$/.test(r))status='follow';
      else if(/^(?:열|열혈|열혈팬|팬클럽|구독|구독자|팬)$/.test(r))status='fan';
      else if(/^(?:m|매니저|관리자|운영자|manager)$/.test(r))status='manager';
      else if(/^(?:일반|비구독|무배지)$/.test(r))status='';
      else if(/^(?:프로필|아바타|avatar)[:=]/i.test(tag))avatar=tag.split(/[:=]/).slice(1).join('=').slice(0,8);
      else break;
      name=suffix[1].trim();
    }
    if(!name)return null;
    const badge=status==='follow'?'<span class="cnui-soop-role cnui-soop-role-f" title="팔로워">F</span>':status==='fan'?'<span class="cnui-soop-role cnui-soop-role-fan" title="열혈팬">열</span>':status==='manager'?'<span class="cnui-soop-role cnui-soop-role-manager" title="매니저">M</span>':'';
    const photo=avatar?`<span class="cnui-soop-avatar" aria-hidden="true">${spEsc(avatar)}</span>`:'';
    const deviceIcon=device?`<span class="cnui-soop-device" role="img" aria-label="${device}" title="${device}">${device==='PC'?chPcIcon:chMobileIcon}</span>`:'';
    const color=spColors[spHash(name)%spColors.length];
    return `<div class="cnui-soop-row">${deviceIcon}${photo}${badge}<span class="cnui-soop-chat-line"><strong class="cnui-soop-name" style="color:${color}">${spEsc(name)}</strong> <span class="cnui-soop-msg">${spEsc(message)}</span></span></div>`;
  }
  function spNotice(line){
    const manager=/^\[(?:매니저\s*공지|SOOP\s*매니저\s*공지|숲\s*매니저\s*공지):\s*(.*?)\]$/i.exec(line);
    if(manager){const sections=manager[1].split('|').map(s=>s.trim()).filter(Boolean);if(!sections.length)return null;
      return `<div class="cnui-soop-manager-notice"><div><span class="cnui-soop-role cnui-soop-role-manager">M</span><b>${spEsc(sections[0])}</b></div>${sections.slice(1).map(s=>`<p>• ${spEsc(s)}</p>`).join('')}</div>`;}
    const blocked=/^\[(?:(?:SOOP|숲)\s*)?채팅금지\s*[|:]\s*([^:\]|]+)\s*[:|]\s*(\d+)\s*(?:회)?\]$/i.exec(line);
    if(blocked)return `<div class="cnui-soop-mod-notice">${spEsc(blocked[1].trim())}님이 <b>채팅금지 ${spFmt(blocked[2])}회</b>가 되었습니다.</div>`;
    const msg=/^\[(?:SOOP\s*시스템|숲\s*시스템|관리자\s*전용\s*알림|SOOP\s*공지|숲\s*공지|방송\s*입장)\s*:\s*(.*?)\]$/i.exec(line);
    if(msg)return `<div class="cnui-soop-system">${spEsc(msg[1])}</div>`;
    return null;
  }
  function spPromo(line){
    const m=/^\[(?:SOOP|숲)\s*(?:선물\s*배너|프로모션)\|(.+)\]$/i.exec(line);
    if(!m)return null;const parts=m[1].split('|').map(s=>s.trim()),name=parts.shift()||'';
    if(!name)return null;const caption=parts[0]||'스트리머를 선물하고 너도 받자';
    return `<div class="cnui-soop-promo"><div class="cnui-soop-promo-mark">TJ</div><div class="cnui-soop-promo-copy"><b>${spEsc(name)}</b><small>${spEsc(caption)}</small></div><span class="cnui-soop-promo-cta">선물하기</span></div>`;
  }
  function spTheme(line){const m=/^\[(?:SOOP|숲)\s*테마\|(.+)\]$/i.exec(line);if(!m)return null;return m[1].split('|').map(s=>s.trim()).slice(0,2);}
  function spQuick(line){const m=/^\[(?:SOOP|숲)\s*퀵이모티콘\|(.+)\]$/i.exec(line);return m?m[1].split('|').map(s=>s.trim()).filter(Boolean).slice(0,9):null;}
  function spChatHTML(rows,rank,promos,theme,quick,missions=[],streamFrame=''){
    const branded=theme&&theme[0];const topTitle=branded?spEsc(theme[0]):'채팅';
    const tag=branded&&theme[1]?`<b class="cnui-soop-tag">${spEsc(theme[1])}</b>`:'';
    const quickRow=quick?.length?`<div class="cnui-soop-quick">${quick.map(e=>`<span>${spEsc(e)}</span>`).join('')}</div>`:'';
    return `<section class="cnui11-soop-ui cnui-soop-chat${branded?' cnui-soop-branded':''}" aria-label="SOOP 방송 채팅"><div class="cnui-soop-header"><strong>${topTitle}</strong>${tag}<span class="cnui-soop-header-buttons">${spIcon('people')}${spIcon('settings')}${spIcon('close')}</span></div>${streamFrame||''}${rank||''}${missions.join('')}${promos.join('')}<div class="cnui-soop-scroll">${rows.join('')}</div><div class="cnui-soop-bottom"><div class="cnui-soop-tools">${spIcon('star')}${spIcon('ad')}${spIcon('cart')}</div>${quickRow}<div class="cnui-soop-input"><span>채팅 입력(C)</span>${spIcon('smile')}</div></div></section>`;
  }
  function renderSoopUI(text){
    if(typeof text!=='string'||!enabled('streaming','soop')||!/(?:SOOP|숲|아프리카TV|아프리카\s*티비|AfreecaTV|별풍선|애드벌룬)/i.test(text))return text;
    const lines=text.replace(/\r\n?/g,'\n').match(/[^\n]*\n|[^\n]+$/g)||[],out=[];
    for(let i=0;i<lines.length;){
      const entry=lines[i].trim();
      const spHm=SOOP_CHAT_HEADER.exec(entry);
      if(spHm){
        const hMeta=cnuiParseStreamHeaderMeta(spHm[1]||'');
        let j=i+1,empty=0,rows=[],missions=[],rank='',promos=[],theme=null,quick=null,streamFrames=[],found=false;
        for(;j<lines.length;){
          const line=lines[j].trim();
          if(!line){empty++;j++;if(empty>=2)break;continue;}
          if(empty>=2||SOOP_CHAT_HEADER.test(line)||CHZZK_CHAT_HEADER.test(line)||/^\[(?:트위치|Twitch|유튜브|YouTube|Kick|TikTok)\s+(?:방송|Live|라이브)/i.test(line))break;
          empty=0;
          if(parseCnuiIllustTag(line, { allowLegacy: true })){
            streamFrames.push(renderCnuiStreamFrame(line,{platformId:'soop',brandLabel:'SOOP',viewers:hMeta.viewers,title:theme?.[0]||hMeta.title,ordinal:streamFrames.length}));
            found=true;j++;continue;
          }
          // SOOP has no pinned message feature; silently ignore if present in input
          if(/^\[(?:고정\s*메시지|상단\s*고정)\s*:\s*(.*?)\]$/.test(line)){j++;continue;}
          const r=spRank(line);if(r){rank=r;found=true;j++;continue;}
          const p=spPromo(line);if(p){promos.push(p);found=true;j++;continue;}
          const t=spTheme(line);if(t){theme=t;found=true;j++;continue;}
          const q=spQuick(line);if(q){quick=q;found=true;j++;continue;}
          const mission=spCollectMission(lines,j,true);
          if(mission){
            if(mission.spec.countDeclared&&!mission.spec.add){
              const items=[mission.spec];let cursor=mission.next;
              while(items.length<mission.spec.count&&cursor<lines.length){
                const upcoming=spCollectMission(lines,cursor,true);
                if(!upcoming||upcoming.spec.add||upcoming.spec.countDeclared||items.some(x=>x.title===upcoming.spec.title))break;
                items.push(upcoming.spec);cursor=upcoming.next;
              }
              if(items.length===mission.spec.count){missions.push(spMissionGroupHTML(items));found=true;j=cursor;continue;}
            }
            missions.push(mission.html);found=true;j=mission.next;continue;
          }
          const bullet=cnuiNormalizeBulletStreamRow(line);
          const ev=spSubGift(line,true)||spSubscription(line,true)||spGoal(line,true)||spDonation(line,true)||spNotice(line)||spChatRow(line)||(bullet?spChatRow(bullet):null);
          if(ev){rows.push(ev);found=true;j++;continue;}
          break;
        }
        if(found){out.push(spChatHTML(rows,rank,promos,theme,quick,missions,streamFrames.join(''))+'\n');i=j;continue;}
      }
      // Existing SOOP syntax also works as a standalone card outside the chat panel.
      const mission=spCollectMission(lines,i,false);
      if(mission){out.push(mission.html+'\n');i=mission.next;continue;}
      const solo=spSubGift(entry,false)||spSubscription(entry,false)||spGoal(entry,false)||spDonation(entry,false);
      if(solo){out.push(solo+(lines[i].endsWith('\n')?'\n':''));i++;continue;}
      out.push(lines[i]);i++;
    }
    return out.join('');
  }

  // Twitch-only presentation layer. Does not change v1.0/v1.1 input grammar,
  // lorebooks, settings or the legacy renderer used by other platforms.
  const TW_HEADER=/^\[(?:Twitch|트위치)\s+(?:방송(?:\s*(?:CHAT|채팅창?|채팅))?|Live(?:\s*Chat)?|LIVECHAT|라이브(?:\s*(?:CHAT|채팅창?|채팅))?|실시간\s*채팅|스트림(?:\s*채팅)?|Stream(?:\s*Chat)?)(?:\|([^\]]+))?\]$/i;
  const TW_PLATFORM='(?:Twitch|트위치)';
  const twEsc=value=>String(value??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const twN=value=>{const m=String(value??'').replace(/,/g,'').match(/\d+(?:\.\d+)?/);return m?Number(m[0]):NaN;};
  const twFmt=value=>Number(value||0).toLocaleString('ko-KR',{maximumFractionDigits:2});
  const twColors=['#c59bff','#82baff','#f3a06e','#83d2ad','#d5a3f2','#f4acbd','#a3cbea','#c6d369','#f4b668','#e590cd'];
  function twHash(value){let h=2166136261;for(const c of String(value))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
  const twIco={
    people:'<i class="cnui-sp cnui-sp-tw-people" aria-hidden="true"></i>',
    reply:'<i class="cnui-sp cnui-sp-tw-reply" aria-hidden="true"></i>',
    cog:'<i class="cnui-sp cnui-sp-tw-cog" aria-hidden="true"></i>',
    smile:'<i class="cnui-sp cnui-sp-tw-smile" aria-hidden="true"></i>',
    gift:'<i class="cnui-sp cnui-sp-tw-gift" aria-hidden="true"></i>',
    crown:'<i class="cnui-sp cnui-sp-tw-crown" aria-hidden="true"></i>',
    star:'<i class="cnui-sp cnui-sp-tw-star" aria-hidden="true"></i>',
    sword:'<i class="cnui-sp cnui-sp-tw-sword" aria-hidden="true"></i>'
  };
  function twBadge(label){const tag=String(label||'').trim(),norm=tag.toLowerCase().replace(/\s+/g,'');
    if(/^(mod|moderator|매니저|모더레이터|관리자)$/.test(norm))return '<span class="cnui-tw-badge cnui-tw-mod" title="모더레이터" aria-label="모더레이터">'+twIco.sword+'</span>';
    if(/^(vip|브이아이피)$/.test(norm))return '<span class="cnui-tw-badge cnui-tw-vip" aria-label="VIP">◆</span>';
    if(/^(prime|프라임|프라임구독|트위치프라임)$/.test(norm))return '<span class="cnui-tw-badge cnui-tw-prime" aria-label="Prime 구독">✦</span>';
    if(/^(구독|구독자|구독자?[123]|구독[123]티어|[123]티어|sub|subscriber|tier[123]|스트리머|방송인)$/.test(norm))return '<span class="cnui-tw-badge cnui-tw-sub-badge" aria-label="구독자">'+twIco.crown+'</span>';
    return '';
  }
  const TW_SPECIAL=/^\[(?:도네이션(?:\(|\s*:)|도네이션바\(|미션도네이션\(|미션추가후원\(|구독(?:\(|\s*:)|구독권?선물\(|구독선물\(|정기\s*구독권?\s*선물\(|프라임(?:\s*정기)?\s*구독\(|비트(?:\(|후원\(|\s*:)|트위치\s*(?:비트|구독|구독권\s*선물|목표|메시지\s*삭제|공지)|미션\(|(?:팔로워|구독|비트|플러스)\s*목표\(|(?:메시지\s*삭제|채팅금지|관리자\s*전용\s*알림|공지|모더레이터\s*공지|고정\s*메시지|상단\s*고정|주간\s*후원\s*랭킹|팔로워\s*전용\s*채팅|새로운\s*시청자)\s*[:|])/i;
  function twRow(line){
    if(TW_SPECIAL.test(line))return null;
    const m=/^\[(?:(\d{1,2}:\d{2})\s+)?([^\[\]:\n]{1,85}):\s*([^\]\n]*)\]$/.exec(line);
    if(!m)return null;
    let name=m[2].trim(),tags=[],handle='';
    // A technical device suffix is accepted without showing it in the nickname.
    name=name.replace(/_\([01]\)$/,'');
    const roleRe=/\((모더레이터|매니저|관리자|MOD|Moderator|VIP|프라임|Prime|구독|구독자|구독[123]|구독자[123]|구독[123]티어|[123]티어|Tier[123]|sub|subscriber|스트리머|방송인|팔로워|팔로우)\)$/i;
    for(let k=0;k<4;k++){const status=roleRe.exec(name);if(!status)break;tags.unshift(status[1]);name=name.slice(0,status.index).trim();}
    const nick=/^(.+?)\s*\((@[\w-]{2,30})\)$/.exec(name);
    if(nick){name=nick[1].trim();handle=nick[2];}
    if(!name)return null;
    const color=twColors[twHash(name)%twColors.length];
    return `<div class="cnui-tw-line">${m[1]?`<span class="cnui-tw-time">${twEsc(m[1])}</span>`:''}${tags.map(twBadge).join('')}<span class="cnui-tw-content"><b class="cnui-tw-user" style="color:${color}">${twEsc(name)}</b>${handle?`<span class="cnui-tw-handle"> ${twEsc(handle)}</span>`:''}<span class="cnui-tw-message">: ${twEsc(m[3])}</span></span></div>`;
  }
  function twParseFields(raw){const parts=raw.split('|').map(x=>x.trim()),first=parts.shift()||'',opts={};
    for(const chunk of parts){const m=/^([^=:]+)[=:](.*)$/.exec(chunk);if(m)opts[m[1].trim().toLowerCase()]=m[2].trim();else if(chunk)opts[chunk.toLowerCase()]=true;}
    return {first,opts};
  }
  function twMoney(raw){const v=String(raw||'').trim(),amount=twN(v);if(!Number.isFinite(amount))return null;
    return /(?:USD|\$|달러)/i.test(v)?'$'+twFmt(amount):/비트|bits?/i.test(v)?twFmt(amount)+' 비트':/[원₩]/.test(v)?twFmt(amount)+'원':twFmt(amount);
  }
  function twNotice(line){
    let m=/^\[(?:트위치\s*)?(?:관리자\s*전용\s*알림|모더레이터\s*공지|공지)\s*:\s*([^\]]+)\]$/i.exec(line);
    if(m)return `<div class="cnui-tw-notice"><b>공지</b><span>${twEsc(m[1])}</span></div>`;
    m=/^\[(?:트위치\s*)?메시지\s*삭제\s*[:|]\s*([^\]]+)\]$/i.exec(line);
    if(m)return `<div class="cnui-tw-system">${twIco.reply}${twEsc(m[1])}님의 메시지가 삭제되었습니다.</div>`;
    m=/^\[채팅금지(?:\(트위치\))?\s*\|\s*([^:\]]+)(?::([^\]]+))?\]$/i.exec(line);
    if(m)return `<div class="cnui-tw-system">${twEsc(m[1])}님에게 채팅 제한이 적용되었습니다.${m[2]?` (${twEsc(m[2])})`:''}</div>`;
    if(/^\[(?:새\s*메시지|새로운\s*메시지)\]$/i.test(line))return '<div class="cnui-tw-new">새로운 메시지</div>';
    m=/^\[(?:시청자\s*입장|신규\s*시청자)\s*:\s*([^\]]+)\]$/i.exec(line);
    if(m)return `<div class="cnui-tw-system">${twEsc(m[1])}님이 채팅방에 오신 것을 환영합니다!</div>`;
    m=/^\[(?:트위치\s*)?(?:팔로워\s*전용\s*채팅|새로운\s*시청자)\s*[:|]\s*([^\]]+)\]$/i.exec(line);
    if(m)return `<div class="cnui-tw-system cnui-tw-followonly">ⓘ ${twEsc(m[1])}</div>`;
    return null;
  }
  function twGift(line){
    const arrow=/^\[(?:정기\s*)?(?:구독권?\s*선물|구독선물)\((?:Twitch|트위치)\)\s*:\s*(.+?)\s*(?:>|→|->|에게)\s*(.+?)\s*\(\s*([^()]+?)\s*\)\]$/i.exec(line);
    if(arrow){
      const from=arrow[1].trim(),to=arrow[2].trim(),desc=arrow[3].trim();
      if(!from||!to)return null;
      return `<div class="cnui-tw-card cnui-tw-gift"><div class="cnui-tw-gift-art">${twIco.gift}</div><div><b>${twEsc(from)}</b>님이 ${twEsc(to)}님에게<br><strong>정기구독권(${twEsc(desc)})</strong>을 선물했습니다.</div></div>`;
    }
    let m=/^\[(?:정기\s*)?구독권?\s*선물\((?:Twitch|트위치)\)\s*\|\s*([^\]]+)\]$/i.exec(line);
    if(!m)m=/^\[(?:트위치|Twitch)\s*(?:정기\s*)?구독권?\s*선물\s*\|\s*([^\]]+)\]$/i.exec(line);
    if(!m)m=/^\[(?:구독선물|구독권선물)\((?:Twitch|트위치)\)\s*\|\s*([^\]]+)\]$/i.exec(line);
    if(!m)return null;
    const {first,opts}=twParseFields(m[1]);
    const pair=/^([^:]+)\s*:\s*(.+)$/.exec(first);
    const from=(pair?pair[1]:first).trim(),to=opts['수령자']||(pair?pair[2]:'시청자');
    if(!from)return null;
    const count=Math.min(10000,Math.max(1,Math.floor(twN(opts['개수']||opts['수량']||'1')||1)));
    const tier=/2/.test(opts['티어']||'')?'2':'1';
    return `<div class="cnui-tw-card cnui-tw-gift"><div class="cnui-tw-gift-art">${twIco.gift}</div><div><b>${twEsc(from)}</b>님이 ${twEsc(to)}님에게<br><strong>티어 ${tier} 정기구독권 ${twFmt(count)}개</strong>를 선물했습니다.${opts['메시지']?`<p>${twEsc(opts['메시지'])}</p>`:''}</div></div>`;
  }
  function twSub(line){
    let m=/^\[(?:구독|멤버십|프라임\s*(?:정기)?\s*구독)\((?:Twitch|트위치)\)\s*:\s*([^\]]+)\]$/i.exec(line),isPrime=false;
    let who='',tier='1',months='',body='';
    if(m){const val=m[1];isPrime=/프라임/i.test(line);const x=/^(.+?)\s*\(([^)]+)\)\s*(?:-|—|:)?\s*(.*)$/.exec(val);
      if(x){who=x[1].trim();tier=x[2].trim();body=x[3].trim();}else{who=val.trim();}
    }else{
      m=/^\[(?:트위치|Twitch)\s*(?:프라임\s*)?구독\s*\|\s*([^\]]+)\]$/i.exec(line);
      if(!m)return null;
      const q=twParseFields(m[1]);who=q.first;isPrime=/프라임/i.test(line)||/prime|프라임/i.test(q.opts['티어']||'');tier=q.opts['티어']||'1';months=q.opts['개월']||q.opts['구독기간']||'';body=q.opts['메시지']||'';
    }
    if(!who)return null;
    if(/프라임|prime/i.test(tier))isPrime=true;
    const label=isPrime?'Prime 정기구독':/2/.test(tier)?'티어 2 구독':'티어 1 구독';
    return `<div class="cnui-tw-card cnui-tw-sub"><div class="cnui-tw-sub-heading"><span class="cnui-tw-sub-icon">${twIco.star}</span><span><b style="display:block">${twEsc(who)}</b><small style="display:block">${label}${months?' · '+twEsc(months)+'개월':''} 중</small></span></div>${body?`<div class="cnui-tw-sub-message">${twEsc(body)}</div>`:''}</div>`;
  }
  function twBits(line){
    const paren=/^\[(?:비트|비트후원|비트응원)\((?:Twitch|트위치)\)\s*:\s*(.+?)\s*\(\s*([\d,]+)\s*(?:비트|bits?)?\s*\)(?:\s*[-–—]\s*(.*?))?\]$/i.exec(line);
    if(paren){
      const who=paren[1].trim(),amt=twN(paren[2]),message=(paren[3]||'').trim();
      if(!who||!Number.isFinite(amt))return null;
      return `<div class="cnui-tw-bits"><span class="cnui-tw-bits-icon">◆</span><span><b>${twEsc(who)}</b>님이 <strong>${twFmt(amt)} 비트</strong>로 응원했습니다.${message?`<span class="cnui-tw-bits-message">${twEsc(message)}</span>`:''}</span></div>`;
    }
    let m=/^\[(?:비트|비트후원|비트응원)\((?:Twitch|트위치)\)\s*[:|]\s*([^\]]+)\]$/i.exec(line);
    if(!m)m=/^\[(?:트위치|Twitch)\s*(?:비트|비트응원)\s*\|\s*([^\]]+)\]$/i.exec(line);
    if(!m)return null;
    const {first,opts}=twParseFields(m[1]),pair=/^([^:]+):(.+)$/.exec(first);
    if(!pair)return null;
    const who=pair[1].trim(),amt=twN(pair[2]);if(!who||!Number.isFinite(amt))return null;
    const message=opts['메시지']||opts['tts']||'';
    return `<div class="cnui-tw-bits"><span class="cnui-tw-bits-icon">◆</span><span><b>${twEsc(who)}</b>님이 <strong>${twFmt(amt)} 비트</strong>로 응원했습니다.${message?`<span class="cnui-tw-bits-message">${twEsc(message)}</span>`:''}</span></div>`;
  }
  function twDonation(line){
    let m=/^\[도네이션\((?:Twitch|트위치)\)\s*:\s*(.+?)\s*\(([^)]+)\)\s*(?:-|—)\s*([^\]]*)\]$/i.exec(line);
    if(!m)m=/^\[도네이션\((?:Twitch|트위치)\)\s*:\s*([^:(]+)\s*:\s*([^|-]+)(?:\|메시지=(.*))?\]$/i.exec(line);
    if(!m)return null;
    const value=twMoney(m[2]);if(!value)return null;
    return `<div class="cnui-tw-card cnui-tw-donation"><small style="display:block;margin-bottom:3px;color:#b9b6c1">후원 알림</small><strong style="display:block">${twEsc(m[1].trim())}님이 ${twEsc(value)} 후원!</strong>${m[3]?`<div class="cnui-tw-donation-msg" style="margin-top:8px;padding:8px;background:#19191d;border-radius:4px"><small class="cnui-tw-tts-label" style="display:block;margin-bottom:3px;color:#b9b6c1">도네이션 TTS</small>${twEsc(m[3].trim())}</div>`:''}</div>`;
  }
  function twGoal(line){
    let m=/^\[(?:도네이션바|비트\s*목표|팔로워\s*목표|구독\s*목표|플러스\s*목표)\((?:Twitch|트위치)\)\s*\|\s*([^\]]+)\]$/i.exec(line);
    let type=m?line.slice(1,line.indexOf('(')):'';
    if(!m){m=/^\[(?:Twitch|트위치)\s*목표\s*\|\s*([^\]]+)\]$/i.exec(line);type='목표';}
    if(!m)return null;
    const {first,opts}=twParseFields(m[1]);let title=first,values=/^(.*?)\s*:\s*([\d,]+)\s*\/\s*([\d,]+)\s*$/.exec(first);
    let current=values?twN(values[2]):twN(opts['현재']),target=values?twN(values[3]):twN(opts['목표']);
    if(values)title=values[1];if(opts['제목'])title=opts['제목'];if(opts['종류'])type=opts['종류'];
    if(!Number.isFinite(current)||!Number.isFinite(target)||target<=0)return null;
    let pct=Math.max(0,Math.min(100,current/target*100));
    const metric=/팔로워/.test(type+' '+title)?'팔로워':/구독/.test(type+' '+title)?'구독 포인트':/플러스|레벨/.test(type+' '+title)?'플러스 목표':'비트';
    return `<div class="cnui-tw-goal"><div class="cnui-tw-goal-top"><span class="cnui-tw-goal-icon">${twIco.star}</span><span><b>${twEsc(title)}</b><small>${twFmt(current)} / ${twFmt(target)} ${metric}</small></span><strong>${Math.floor(pct)}%</strong></div><div class="cnui-tw-goal-track"><span style="width:${pct.toFixed(2)}%"></span></div></div>`;
  }
  function twPromo(line){
    const m=/^\[(?:트위치|Twitch)\s*(?:드롭스|프로모션|이벤트)\s*\|\s*([^\]]+)\]$/i.exec(line);if(!m)return null;
    const {first,opts}=twParseFields(m[1]);
    const heading=opts['제목']||first||'채널 이벤트',body=opts['설명']||opts['내용']||'',caption=opts['기간']||opts['보상']||'';
    return `<div class="cnui-tw-promo"><span class="cnui-tw-promo-star">✦</span><div><b>${twEsc(heading)}</b>${body?`<span>${twEsc(body)}</span>`:''}${caption?`<small>${twEsc(caption)}</small>`:''}</div></div>`;
  }
  function twMission(line){
    let m=/^\[(미션도네이션|미션추가후원)\((?:Twitch|트위치)\)\s*\|\s*([^\]]+)\]$/i.exec(line);
    if(!m)return null;
    const {first,opts}=twParseFields(m[2]),pair=/^(.+?)\s*:\s*(.+)$/.exec(first);
    if(!pair)return null;
    const value=twMoney(pair[2]);if(!value)return null;
    return `<div class="cnui-tw-card cnui-tw-mission"><small>${m[1]==='미션추가후원'?'추가 후원':'미션 후원'}</small><b>${twEsc(pair[1])}</b><div>${twEsc(value)}${opts['남은시간']?' · 남은 시간 '+twEsc(opts['남은시간']):''}${opts['상태']?' · '+twEsc(opts['상태']):''}</div></div>`;
  }
  function twEvent(line){return twPromo(line)||twGoal(line)||twGift(line)||twSub(line)||twBits(line)||twDonation(line)||twMission(line)||twNotice(line);}
  function twRanking(line){const m=/^\[(?:주간\s*후원\s*랭킹|트위치\s*구독권\s*선물\s*랭킹)\|(.+)\]$/i.exec(line);if(!m)return null;
    const people=m[1].split('|').map(part=>/^(?:[1-5]위\s*)?([^:]+)\s*:\s*([\d,]+)(?:개|명|비트)?$/.exec(part.trim())).filter(Boolean).slice(0,5);if(!people.length)return null;
    return `<div class="cnui-tw-ranking">${people.map((x,i)=>`<span><i class="cnui-tw-rank-medal">${['🥇','🥈','🥉','④','⑤'][i]}</i><b>${twEsc(x[1])}</b><small>${twFmt(twN(x[2]))}</small></span>`).join('')}</div>`;
  }
  function twHeaderHTML(rows,ranking,pins,goals,notice,streamFrame=''){
    return `<section class="cnui11-twitch-ui cnui-tw-chat" aria-label="트위치 생방송 채팅"><div class="cnui-tw-header"><span class="cnui-tw-left">⇥</span><strong>생방송 채팅</strong><span class="cnui-tw-menu">${twIco.people}</span></div>${streamFrame||''}${ranking||''}${pins.map(t=>`<div class="cnui-tw-pin"><b>공지</b><div>${twEsc(t)}</div></div>`).join('')}${goals.join('')}<div class="cnui-tw-rows">${notice?`<div class="cnui-tw-mode">ⓘ ${twEsc(notice)}</div>`:''}${rows.join('')}</div><div class="cnui-tw-bottom"><div class="cnui-tw-mode">ⓘ 팔로워 전용 채팅</div><div class="cnui-tw-input"><span>메시지 보내기</span>${twIco.smile}</div><div class="cnui-tw-actions"><span>${twIco.star}</span><span>${twIco.gift}</span><span>${twIco.cog}</span><b>채팅</b></div></div></section>`;
  }
  // Twitch essential layout fallback. Risu/PocketRisu may render our HTML even when
  // their managed customCSS is old or its write was denied. Inline critical rules
  // keep cards, icons and chat rows structured; full look still uses TWITCH_CSS.
  const TWITCH_CRITICAL_INLINE = {
    'cnui11-twitch-ui':'display:block!important;box-sizing:border-box!important;width:100%!important;max-width:390px!important;margin:14px auto!important;background:#0e0e10!important;color:#efeff1!important;font-family:Arial,system-ui,sans-serif!important;font-size:13px!important;line-height:1.5!important;overflow:hidden!important;text-align:left!important;',
    'cnui-tw-chat':'border:1px solid #393942!important;border-radius:12px!important;',
    'cnui-tw-standalone':'max-width:410px!important;background:transparent!important;',
    'cnui-tw-header':'display:grid!important;grid-template-columns:40px minmax(0,1fr) 40px!important;align-items:center!important;min-height:46px!important;padding:0 10px!important;background:#18181b!important;border-bottom:1px solid #37373c!important;text-align:center!important;',
    'cnui-tw-left':'display:inline-flex!important;align-items:center!important;font-size:19px!important;',
    'cnui-tw-menu':'display:inline-flex!important;justify-content:flex-end!important;align-items:center!important;',
    'cnui-tw-ranking':'display:flex!important;justify-content:space-around!important;gap:6px!important;padding:10px 7px!important;background:#141419!important;border-bottom:1px solid #33333a!important;',
    'cnui-tw-rows':'display:block!important;padding:8px 8px 12px!important;background:#0e0e10!important;min-height:110px!important;',
    'cnui-tw-line':'display:flex!important;align-items:baseline!important;gap:4px!important;margin:0!important;padding:5px 1px!important;color:#efeff1!important;white-space:normal!important;overflow-wrap:break-word!important;',
    'cnui-tw-content':'display:inline!important;min-width:0!important;flex:1 1 auto!important;overflow-wrap:break-word!important;',
    'cnui-tw-message':'display:inline!important;color:#efeff1!important;overflow-wrap:break-word!important;',
    'cnui-tw-time':'display:inline-block!important;flex:0 0 auto!important;color:#adadb8!important;font-size:12px!important;',
    'cnui-tw-user':'display:inline!important;font-weight:750!important;',
    'cnui-tw-badge':'display:inline-flex!important;align-items:center!important;justify-content:center!important;width:16px!important;height:16px!important;flex:0 0 16px!important;border-radius:3px!important;background:#6646a3!important;color:white!important;',
    'cnui-tw-mod':'background:#03b47a!important;',
    'cnui-tw-vip':'background:#d84eec!important;',
    'cnui-tw-prime':'background:#9146ff!important;',
    'cnui-tw-card':'display:block!important;box-sizing:border-box!important;margin:7px 3px!important;padding:10px!important;border-radius:6px!important;border-left:4px solid #9146ff!important;background:#27272e!important;color:#efeff1!important;',
    'cnui-tw-sub-heading':'display:flex!important;align-items:center!important;gap:8px!important;',
    'cnui-tw-sub-icon':'display:inline-flex!important;align-items:center!important;justify-content:center!important;width:28px!important;height:28px!important;flex:0 0 28px!important;background:#6643b4!important;border-radius:6px!important;',
    'cnui-tw-sub-message':'display:block!important;padding:8px!important;margin-top:6px!important;background:#1b1b20!important;border-radius:5px!important;',
    'cnui-tw-gift':'display:flex!important;align-items:center!important;gap:10px!important;',
    'cnui-tw-gift-art':'display:inline-flex!important;justify-content:center!important;align-items:center!important;width:42px!important;height:42px!important;flex:0 0 42px!important;border-radius:6px!important;background:#393947!important;',
    'cnui-tw-bits':'display:flex!important;align-items:center!important;gap:9px!important;margin:5px 2px!important;padding:9px!important;border-left:3px solid #9146ff!important;background:#292932!important;color:#f6f3fa!important;',
    'cnui-tw-bits-message':'display:block!important;margin-top:5px!important;',
    'cnui-tw-goal':'display:block!important;margin:6px 5px!important;padding:10px!important;background:#25252c!important;border-radius:7px!important;',
    'cnui-tw-goal-top':'display:flex!important;align-items:center!important;gap:8px!important;margin-bottom:7px!important;',
    'cnui-tw-goal-icon':'display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 24px!important;width:24px!important;height:24px!important;color:#c9a6ff!important;',
    'cnui-tw-goal-track':'display:block!important;height:6px!important;width:100%!important;background:#3f3f47!important;border-radius:99px!important;overflow:hidden!important;',
    'cnui-tw-pin':'display:block!important;margin:8px!important;padding:9px!important;background:#26262e!important;border-left:4px solid #9146ff!important;border-radius:3px!important;',
    'cnui-tw-notice':'display:flex!important;align-items:center!important;gap:8px!important;margin:5px!important;padding:8px!important;background:#26262e!important;border-left:4px solid #9146ff!important;',
    'cnui-tw-system':'display:flex!important;align-items:center!important;gap:5px!important;padding:6px 2px!important;color:#babac8!important;',
    'cnui-tw-new':'display:block!important;margin:8px 0!important;border-top:1px solid #cb505e!important;padding:4px!important;color:#ff626f!important;text-align:right!important;font-size:11px!important;',
    'cnui-tw-bottom':'display:block!important;padding:10px!important;background:#18181b!important;border-top:1px solid #37373c!important;',
    'cnui-tw-mode':'display:block!important;padding:5px!important;font-size:11px!important;color:#bfc0cb!important;',
    'cnui-tw-input':'display:flex!important;justify-content:space-between!important;align-items:center!important;min-height:38px!important;padding:6px 10px!important;border:1px solid #7d7d84!important;border-radius:6px!important;color:#babac5!important;',
    'cnui-tw-actions':'display:flex!important;align-items:center!important;gap:14px!important;padding:10px 4px 2px!important;color:#bc9afa!important;',
    'cnui-tw-promo':'display:flex!important;align-items:center!important;gap:8px!important;padding:9px!important;margin:8px 4px!important;background:#2a2730!important;border-bottom:3px solid #9146ff!important;',
    'cnui-tw-promo-star':'display:inline-flex!important;align-items:center!important;justify-content:center!important;width:28px!important;height:28px!important;flex:0 0 28px!important;background:#9146ff!important;color:white!important;border-radius:50%!important;'
  };
  function twGuardLayout(html){
    // CSS is injected on CNUI-generated Twitch markup ONLY; preserve preexisting inline widths and nickname colors.
    let result=html.replace(/<(section|div|span|strong|small|b|i|p)\b([^>]*?)>/g,(whole,tag,attrs)=>{
      const classes=/\bclass="([^"]+)"/.exec(attrs);
      if(!classes)return whole;
      const style=classes[1].split(/\s+/).map(c=>TWITCH_CRITICAL_INLINE[c]||'').filter(Boolean).join('');
      if(!style)return whole;
      if(/\bstyle="[^"]*"/.test(attrs))return '<'+tag+attrs.replace(/\bstyle="([^"]*)"/,(_,old)=>'style="'+old.replace(/;?$/,';')+style+'"')+'>';
      return '<'+tag+attrs+' style="'+style+'">';
    });
    return result;
  }
  function renderTwitchUI(text){
    if(typeof text!=='string'||!enabled('streaming','twitch')||!/(?:트위치|Twitch|비트후원|비트응원|주간\s*후원\s*랭킹)/i.test(text))return text;
    const pieces=text.replace(/\r\n?/g,'\n').match(/[^\n]*\n|[^\n]+$/g)||[],output=[];
    for(let i=0;i<pieces.length;){
      const raw=pieces[i].trim();
      const twHm=TW_HEADER.exec(raw);
      if(twHm){
        const hMeta=cnuiParseStreamHeaderMeta(twHm[1]||'');
        let j=i+1,blanks=0,rank='',pins=[],goals=[],rows=[],notice='',streamFrames=[],found=false;
        while(j<pieces.length){const item=pieces[j].trim();
          if(!item){blanks++;j++;if(blanks>=2)break;continue;}
          if(blanks>=2||TW_HEADER.test(item)||/^\[(?:치지직|CHZZK|SOOP|숲|아프리카|일반|가상|유튜브|YouTube|Kick|TikTok)\s+(?:방송|Live|라이브)/i.test(item))break;
          blanks=0;
          if(parseCnuiIllustTag(item, { allowLegacy: true })){
            streamFrames.push(renderCnuiStreamFrame(item,{platformId:'twitch',brandLabel:'Twitch',viewers:hMeta.viewers,title:hMeta.title,ordinal:streamFrames.length}));
            found=true;j++;continue;
          }
          const pin=/^\[(?:고정\s*메시지|상단\s*고정|트위치\s*공지)\s*:\s*([^\]]+)\]$/i.exec(item);
          if(pin){pins.push(pin[1]);found=true;j++;continue;}
          const r=twRanking(item);if(r){rank=r;found=true;j++;continue;}
          const mode=/^\[트위치\s*모드\s*[:|]\s*([^\]]+)\]$/i.exec(item);if(mode){notice=mode[1];found=true;j++;continue;}
          const bullet=cnuiNormalizeBulletStreamRow(item);
          const ev=twEvent(item)||twRow(item)||(bullet?twRow(bullet):null);
          if(!ev)break;
          rows.push(ev);found=true;j++;
        }
        if(found){output.push(twGuardLayout(twHeaderHTML(rows,rank,pins,goals,notice,streamFrames.join('')))+'\n');i=j;continue;}
      }
      const solo=twPromo(raw)||twGoal(raw)||twGift(raw)||twSub(raw)||twBits(raw)||twDonation(raw)||twMission(raw);
      if(solo){output.push(twGuardLayout(`<div class="cnui11-twitch-ui cnui-tw-standalone">${solo}</div>`)+(pieces[i].endsWith('\n')?'\n':''));i++;continue;}
      output.push(pieces[i]);i++;
    }
    return output.join('');
  }

  // Generic/virtual streaming. Existing platform inputs stay isolated; only inputs
  // explicitly labelled as generic/virtual are translated into CHZZK's shared
  // rendering grammar. HTML classes are then re-namespaced to general-*.
  const GENERAL_ID='(?:일반(?:[·\\s/-]*가상)?(?:\\s*플랫폼)?|가상|가상\\s*플랫폼|가상\\s*방송|기타\\s*방송|라이브|Virtual(?:\\s*Stream(?:ing)?)?|Generic(?:\\s*Stream(?:ing)?)?)';
  const GENERAL_CHAT_HEADER=new RegExp('^\\['+GENERAL_ID+'\\s+(?:방송(?:\\s*(?:CHAT|채팅창?|채팅))?|Live(?:\\s*Chat)?|LIVECHAT|라이브(?:\\s*(?:CHAT|채팅창?|채팅))?|실시간\\s*채팅|스트림(?:\\s*채팅)?|Stream(?:\\s*Chat)?)(?:\\|([^\\]]+))?\\]$','i');
  const GENERAL_EVENT=new RegExp('^\\[(?:도네이션|후원|구독|멤버십|구독권?선물|멤버십선물|미션도네이션|미션추가후원|진행중인\\s*미션|진행\\s*중인\\s*미션|미션|모금|모금목표|도네이션바)\\('+GENERAL_ID+'\\)','i');
  const GENERAL_BROADCAST_BOUNDARY=/^\[(?:치지직|CHZZK|SOOP|숲|아프리카(?:TV|티비)|Twitch|트위치|YouTube|유튜브|Kick|TikTok)\s+(?:방송|Live|Stream|라이브)/i;
  const generalCanonical=name=>new RegExp('^\\[(도네이션|후원|구독|멤버십|구독권?선물|멤버십선물|미션도네이션|미션추가후원|진행중인\\s*미션|진행\\s*중인\\s*미션|미션|모금|모금목표|도네이션바)\\('+GENERAL_ID+'\\)','i').exec(name);
  function generalNormalize(line){
    const gm=GENERAL_CHAT_HEADER.exec(line);
    if(gm)return '[치지직 방송 CHAT'+(gm[1]?'|'+gm[1]:'')+']';
    // Map the two shared viewer-status abbreviations to the CHZZK-like generic badges.
    const role=/^(\[[^:\]\n]{1,80})\((F|열)\)(\s*:\s*[^\]\n]*\])$/i.exec(line);
    if(role)return role[1]+'('+(role[2].toLowerCase()==='f'?'팔로워':'구독')+')'+role[3];
    // SOOP-style moderation events are expressed through the shared system row.
    const manager=/^\[(?:매니저\s*공지|관리자\s*공지)\s*:\s*([^\]\n]*)\]$/.exec(line);
    if(manager)return '[관리자 전용 알림: '+manager[1].split('|').join(' · ')+']';
    const mute=/^\[채팅금지[|:]\s*([^:|\]\n]+)\s*[:|]\s*(\d+)\s*(?:회)?\]$/.exec(line);
    if(mute)return '[관리자 전용 알림: '+mute[1].trim()+'님이 채팅금지 '+mute[2]+'회가 되었습니다.]';
    const ev=generalCanonical(line);
    if(!ev)return line;
    const type=ev[1]==='후원'?'도네이션':ev[1];
    const rest=line.slice(ev[0].length);
    // Accept SOOP's generic pipe style as an alias to the shared money-donation
    // event; an explicit trailing message remains intact as TTS content.
    if(type==='도네이션'&&rest.startsWith('|')&&rest.endsWith(']')){
      const fields=rest.slice(1,-1).split('|').map(x=>x.trim());
      const head=/^(.+?)\s*:\s*([\d,.]+)\s*(?:원)?$/.exec(fields.shift()||'');
      if(!head)return line;
      const opts=spOptions(fields),message=opts['메시지']||opts['tts']||opts['내용']||opts['설명']||'';
      return '[도네이션(치지직): '+head[1]+' ('+head[2]+'원) - '+message+']';
    }
    return '['+type+'(치지직)'+rest;
  }
  function generalRendered(html){
    if(typeof html!=='string'||!html.includes('cnui11-chzzk-ui'))return null;
    let result=html.replace(/\bcnui11-chzzk-ui\b/g,'cnui11-chzzk-ui cnui11-general-ui')
      .replace(/\bcnui-chzzk-chat\b/g,'cnui-chzzk-chat cnui-general-chat')
      .replace(/aria-label="치지직/g,'aria-label="일반 방송')
      // Do not present a platform-specific payment instrument or an unverified
      // one-to-one conversion between generic points and real-world currency.
      .replace(/<span class="cnui-chzzk-price"><span class="cnui-chzzk-cheese">[^<]*<\/span>\s*<span class="cnui-chzzk-won">\(([^<]+)\)<\/span><\/span>/g,'<span class="cnui-chzzk-price"><span class="cnui-chzzk-cheese">$1</span></span>')
      .replace(/(<span class="cnui-chzzk-fund-(?:current|target)">(?:목표\s*)?[\d,.]+)치즈/g,'$1원')
      .replace(/(목표까지\s*[\d,.]+)치즈(?=<\/span>)/g,'$1원')
      .replace(/(<em>)🧀(\s*[\d,]+)(<\/em>)/g,'$1◆$2원$3');
    // General/virtual donation cards retain the TTS message and input grammar.
    // Only the redundant visual "도네이션 TTS" caption is omitted, as in CHZZK/SOOP.
    // Only generated markup is recoloured; user text is escaped before HTML.
    return result.replace(/(fill|stroke)="(#[\da-fA-F]{3,8})"/g,(_,key,color)=>key+'="'+generalPalette(color)+'"')
      .replace(/(style="color:)(#[\da-fA-F]{3,8})(")/g,(_,pre,color,end)=>pre+generalPalette(color)+end);
  }
  function renderGeneralUI(text){
    if(typeof text!=='string'||!enabled('streaming','virtual')||!text.includes('['))return text;
    const lines=text.replace(/\r\n?/g,'\n').match(/[^\n]*\n|[^\n]+$/g)||[],out=[];
    for(let i=0;i<lines.length;){
      const raw=lines[i].trim();
      if(GENERAL_CHAT_HEADER.test(raw)){
        let j=i+1,empty=0;
        for(;j<lines.length;){
          const row=lines[j].trim();
          if(!row){empty++;j++;if(empty>=2)break;continue;}
          if(empty>=2||GENERAL_CHAT_HEADER.test(row)||GENERAL_BROADCAST_BOUNDARY.test(row))break;
          // Keep unrecognized fields in the candidate block. CHZZK's parser
          // decides whether to stop, preserving legacy fallback for the rest.
          empty=0;j++;
        }
        const candidate=lines.slice(i,j),converted=candidate.map(line=>{
          const trimmed=line.trim();return line.replace(trimmed,generalNormalize(trimmed));
        }).join('');
        const convertedOutput=renderChzzkUI(converted,true);
        const rendered=generalRendered(convertedOutput);
        if(rendered){out.push(rendered);i=j;continue;}
      }
      if(GENERAL_EVENT.test(raw)){
        const rendered=generalRendered(renderChzzkUI(generalNormalize(raw),true));
        if(rendered){out.push(rendered+(lines[i].endsWith('\n')?'\n':''));i++;continue;}
      }
      out.push(lines[i]);i++;
    }
    return out.join('');
  }

  // v1.0/1.1 generic-stream INPUT compatibility. No historical HTML/CSS is revived.
  // This adapter is intentionally opt-in through the existing `config.legacy` toggle;
  // modern explicit generic headers/events continue to work with the toggle off.
  const LEGACY_GENERIC_DONATION=/^\[(?:도네이션|후원)\s*:\s*(.+?)\s*\(\s*(\$\s*[\d,.]+|[\d,.]+\s*(?:원|USD|달러)?)\s*\)\s*[-–—]\s*(.*?)\]$/i;
  const LEGACY_GENERIC_SINGLE=/^\[라이브\s*채팅\s*\|\s*([^:\]\n]{1,75})\s*:\s*([^\]\n]*)\]$/i;
  const LEGACY_GENERIC_ROW=/^\[([^:\]\n]{1,75})\s*:\s*([^\]\n]*)\]$/;
  const LEGACY_RESERVED=/^(?:도네이션|후원|모금|미션|구독|멤버십|고정\s*메시지|미션내용|도네이션바|채팅금지|주간\s*후원|관리자\s*전용\s*알림|매니저\s*공지|상단\s*고정|방송\s*공지)/i;
  const LEGACY_ANY_HEADER=/^\[(?:치지직|CHZZK|SOOP|숲|아프리카(?:TV|티비)|AfreecaTV|Twitch|트위치|YouTube|유튜브|Kick|TikTok|일반|가상|라이브|Virtual|Generic)\s+(?:방송|Live|Stream|라이브)/i;
  const LEGACY_BLOCK_BOUNDARY=/^\[(?:카카오톡|라인|네이버\s*라인|LINE|텔레그램|Telegram|TG|iOS\s*문자|아이폰\s*문자|아이메시지|iMessage|안드로이드\s*문자|갤럭시\s*문자|삼성\s*문자|Android\s*문자|Android\s*Messages|Samsung\s*Messages|문자메시지|문자|인스타그램\s*DM|X\s*DM|ChatGPT|Gemini|Claude|Grok|Discord|디스코드|WhatsApp|메신저|디시인사이드|아카라이브|에펨코리아|펨코|FMKOREA|네이버카페|루리웹|Reddit|레딧|4chan|A챤네루|X\||Twitter\||비너스\s*신성\s*중계\s*CHAT)/i;
  function legacyGenericChatLine(raw){
    const single=LEGACY_GENERIC_SINGLE.exec(raw);
    if(single)return {line:'['+single[1].trim()+': '+single[2]+']',single:true};
    const m=LEGACY_GENERIC_ROW.exec(raw);
    if(!m||LEGACY_RESERVED.test(m[1].trim())||m[1].includes('|'))return null;
    return {line:raw,single:false};
  }
  function legacyGenericDonationInfo(raw){
    const m=LEGACY_GENERIC_DONATION.exec(raw);
    if(!m)return null;
    const name=m[1].trim(),price=m[2].trim(),msg=m[3];
    const numeric=chNum(price),dollar=/\$|USD|달러/i.test(price);
    if(!name||!Number.isFinite(numeric)||numeric<0||numeric>1e12)return null;
    // Unlike CHZZK donations, a generic v1.1 donor's stated nickname is public.
    // A supplied explicit privacy suffix still takes precedence.
    const shown=/_\([ox]\)$/i.test(name)?name:name+'_(o)';
    return {name,shown,numeric,dollar,msg};
  }
  function legacyGenericDonationHtml(info,inChat){
    const line='[도네이션(치지직): '+info.shown+' ('+info.numeric+'원) - '+info.msg+']';
    let html=chDonation(line,inChat);
    if(!html)return null;
    if(info.dollar){
      // Generic legacy currencies are INPUT currencies: do not invent a won conversion.
      // The generic renderer uses the won text of the CHZZK adapter as its final unit.
      html=html.replace(/(<span class="cnui-chzzk-won">)\([\d,.]+원\)(<\/span>)/g,
        (_,a,b)=>a+'($'+chFmt(info.numeric)+')'+b);
    }
    return html;
  }
  function legacyGeneralBlock(rows){
    const html=chChatArea(rows,[],[],null);
    return generalRendered(html);
  }
  function renderLegacyGenericUI(text){
    if(!config.legacy||typeof text!=='string'||!enabled('streaming','virtual')||!text.includes('['))return text;
    const lines=text.match(/[^\r\n]*(?:\r\n|\n|\r)|[^\r\n]+$/g)||[];
    const out=[];
    let i=0,nonGeneric=false,blank=0;
    while(i<lines.length){
      const raw=lines[i].trim();
      if(LEGACY_ANY_HEADER.test(raw)){
        nonGeneric=true;blank=0;out.push(lines[i++]);continue;
      }
      if(LEGACY_BLOCK_BOUNDARY.test(raw)){
        nonGeneric=true;blank=0;out.push(lines[i++]);continue;
      }
      if(!raw){blank++;if(blank>=2)nonGeneric=false;out.push(lines[i++]);continue;}
      blank=0;
      // Do not treat old chat/donations inside an explicitly labelled real service
      // or a messenger/community block as generic streaming content.
      if(nonGeneric){out.push(lines[i++]);continue;}
      const donation=legacyGenericDonationInfo(raw);
      const first=legacyGenericChatLine(raw);
      if(first){
        const messages=[],converted=[];
        let j=i,count=0,hasSingle=false;
        while(j<lines.length){
          const part=lines[j].trim();
          if(!part||LEGACY_ANY_HEADER.test(part)||LEGACY_BLOCK_BOUNDARY.test(part))break;
          const chat=legacyGenericChatLine(part),don=legacyGenericDonationInfo(part);
          const notice=/^\[관리자\s*전용\s*알림\s*:\s*[^\]\n]+\]$/.test(part);
          if(!chat&&!don&&!notice)break;
          converted.push({chat,don,notice,raw:part});
          if(chat){count++;hasSingle=hasSingle||chat.single;}
          j++;
        }
        // Legacy 1.1 specifically defines 2+ consecutive bracketed viewer lines,
        // or one explicit [라이브채팅|nickname: text] directive.
        if(count>=2||hasSingle){
          for(const item of converted){
            let row=item.chat?chChatRow(item.chat.line):item.don?legacyGenericDonationHtml(item.don,true):chChatRow(item.raw);
            if(!row){messages.length=0;break;}
            messages.push(row);
          }
          if(messages.length===converted.length){
            const rendered=legacyGeneralBlock(messages);
            if(rendered){out.push(rendered+'\n');i=j;continue;}
          }
        }
      }
      // An old platformless donation is also allowed as a standalone alert.
      if(donation){
        const card=generalRendered(legacyGenericDonationHtml(donation,false));
        if(card){out.push(card+(lines[i].endsWith('\n')?'\n':''));i++;continue;}
      }
      out.push(lines[i++]);
    }
    return out.join('');
  }

  // Legacy branded fallback: remove only a redundant caption, never its TTS body.
  // Twitch, virtual and all other platforms retain their existing TTS labels.
  function stripBrandedLegacyTtsLabel(html){
    if(typeof html!=='string'||!html.includes('cnui11-donation-tts-label'))return html;
    return html.replace(/(<section\b[^>]*class=["'][^"']*\bcnui11-donation-(?:chzzk|soop)\b[^"']*["'][^>]*>)([\s\S]*?)(<\/section>)/g,(whole,open,inner,close)=>open+inner.replace(/<span\s+class=["']cnui11-donation-tts-label["']>\s*(?:도네이션 TTS|TTS 메시지)\s*<\/span>/g,'')+close);
  }
  function renderNonCommunity(part){
    if(!part)return part;
    const steps=[
      renderMessengerUI,renderMobileUI,renderShortformUI,renderCommerceUI,renderFandomBlogUI,
      renderMailUI,renderDarkwebUI,renderPortalUI,renderMediaUI,renderWorkUI,renderSystemUI,
      renderRealtimeUI,renderBroadcastUI,renderPassUI,renderLifestyleUI,renderAiUI,renderSocialUI,
      renderTwitchUI,renderChzzkUI,renderSoopUI,renderYouTubeLiveUI,renderYouTubeCommentsUI,
      renderKickUI,renderTikTokUI,renderLegacyGenericUI,renderGeneralUI
    ];
    let cur=part,touched=false;
    for(const fn of steps){
      const next=touched?protectExistingUi(cur,fn):fn(cur);
      if(next!==cur){cur=next;touched=true;}
    }
    const previous=raw=>config.legacy?renderLegacyFlow(raw):addCompatibilityClasses(renderText(raw));
    return stripBrandedLegacyTtsLabel(!touched?previous(part):protectExistingUi(cur,previous));
  }
  function renderLegacyFlow(text){
    if(typeof text!=='string'||text.length>220000||!text.includes('['))return text;
    // Split only at real UI top-level headers, not ordinary chat messages or blank lines.
    // This allows v1.1 and v1.2 UI blocks in one assistant response.
      const lines=text.match(/[^\r\n]*(?:\r\n|\n|\r)|[^\r\n]+$/g)||[];
      const parts=[];let pending=[];
      const isHeader=s=>!!isMessengerHeader(s)||!!parseMobileHeader(s)||!!parseShortformHeader(s)||!!parseCommerceHeader(s)||!!parseFandomBlogHeader(s)||!!parseMailHeader(s)||!!parseDarkwebHeader(s)||!!parsePortalHeader(s)||!!parseMediaHeader(s)||!!parseWorkHeader(s)||!!parseSystemHeader(s)||!!parseRealtimeHeader(s)||!!parseBroadcastHeader(s)||!!parsePassHeader(s)||!!parseLifestyleHeader(s)||!!parseAiHeader(s)||/^\[(?:(?:치지직|CHZZK|SOOP|숲|유튜브|YouTube|YT|Twitch|트위치|Kick|킥|TikTok|틱톡|라이브|가상플랫폼|일반)\s+(?:방송|Live|Stream|라이브)|(?:디시인사이드|아카라이브|에펨코리아|펨코|FMKOREA|네이버카페|네이버 카페|루리웹|Reddit|레딧|4chan|A챤네루|Aちゃんねる|Achan|X|Twitter|트위터|인스타그램|Instagram|유튜브|YouTube|Patreon|패트리온|알플레이|RPlay|Pornhub|OnlyFans)\|)|^\[(?:카카오톡|텔레그램|인스타그램 DM|X DM|ChatGPT|Gemini|Claude|Grok|Discord|디스코드|WhatsApp|메신저)\]$/.test(s.trim());
      const flush=()=>{if(pending.length){parts.push(pending.join(''));pending=[];}};
      for(const line of lines){
        if(detectHeader(line.trim())||isHeader(line))flush();
        pending.push(line);
      }
      flush();
      return parts.map(part=>{
        const first=part.split('\n',1)[0].trim();
        const topMeta=detectHeader(first);if(topMeta&&!blockIsEnabled(topMeta))return part;
        const modernOnly=topMeta?.type==='post'||topMeta?.manage||
          /^(?:naver|ruli|dcminor|dcmini)$/.test(topMeta?.k||'');
        if(modernOnly)return addCompatibilityClasses(renderText(part));
        const old=LEGACY_ENGINE.render(part);
        return old!==part?addCompatibilityClasses(old):addCompatibilityClasses(renderText(part));
      }).join('');
  }

  // The legacy renderer handles all non-community material with v1.2.5 ordering.
  // Split out communities once, without splitting adjacent livestream/mission events
  // that must stay together for the old Lua-port aggregation logic.
  function renderMerged(text){
    if(typeof text!=='string'||text.length>220000||!text.includes('['))return text;
    const lines=text.match(/[^\r\n]*(?:\r\n|\n|\r)|[^\r\n]+$/g)||[];
    const parts=[];let buffer=[],current='normal';
    const otherHeader=s=>!!detectHeader(s)||!!isMessengerHeader(s)||!!parseMobileHeader(s)||!!parseShortformHeader(s)||!!parseCommerceHeader(s)||!!parseFandomBlogHeader(s)||!!parseMailHeader(s)||!!parseDarkwebHeader(s)||!!parsePortalHeader(s)||!!parseMediaHeader(s)||!!parseWorkHeader(s)||!!parseSystemHeader(s)||!!parseRealtimeHeader(s)||!!parseBroadcastHeader(s)||!!parsePassHeader(s)||!!parseLifestyleHeader(s)||!!parseAiHeader(s)||/^\[(?:치지직|CHZZK|SOOP|숲|유튜브|YouTube|YT|Twitch|트위치|Kick|킥|TikTok|틱톡|라이브|가상플랫폼|일반)\s+(?:방송|Live|Stream|라이브)/.test(s)||/^\[(?:카카오톡|텔레그램|인스타그램 DM|X DM|ChatGPT|Gemini|Claude|Grok|Discord|디스코드|WhatsApp|메신저)\]$/.test(s)||/^\[(?:X|Twitter|트위터|인스타그램|Instagram|유튜브|YouTube|Patreon|패트리온|알플레이|RPlay|Pornhub|OnlyFans)\|/.test(s);
    const flush=()=>{
      if(!buffer.length)return;
      const part=buffer.join('');
      try{
        parts.push(current==='community'?communityPart(part):renderNonCommunity(part));
      }catch(error){
        console.warn('[CNUI] Isolated UI section preserved after render error',error);
        parts.push(part);
      }
      buffer=[];
    };
    let inPost=false;
    for(let idx=0;idx<lines.length;idx++){
      const line=lines[idx];
      const trimmed=line.trim();
      if(inPost){
        buffer.push(line);
        if(CNUI_COMMUNITY_END_RE.test(trimmed))inPost=false;
        continue;
      }
      const cMeta=communityHeader(trimmed);
      if(cMeta){
        flush();current='community';
        if(cMeta.type==='post'){
          for(let k=idx+1;k<lines.length;k++){
            if(CNUI_COMMUNITY_END_RE.test(lines[k].trim())){inPost=true;break;}
          }
        }
      }else if(typeof isCnuiPostStartHeader==='function'&&isCnuiPostStartHeader(trimmed)){
        if(current==='community'){flush();current='normal';}
        for(let k=idx+1;k<lines.length;k++){
          if(CNUI_COMMUNITY_END_RE.test(lines[k].trim())){inPost=true;break;}
        }
      }else if(current==='community'&&otherHeader(trimmed)){flush();current='normal';}
      buffer.push(line);
    }
    flush();return parts.join('');
  }

  function renderProtected(text,render){
    const lines=text.match(/[^\r\n]*(?:\r\n|\n|\r)|[^\r\n]+$/g)||[];
    const output=[];
    let pending='';
    let fence=null;
    let foreign=null;
    let inCommunityPost=false;
    const flush=()=>{
      if(pending)output.push(render(pending));
      pending='';
    };
    for(let idx=0;idx<lines.length;idx++){
      const line=lines[idx];
      const trimmed=line.trim();
      if(fence){
        output.push(line);
        if(trimmed.length>=fence.length && [...trimmed].every(value=>value===fence[0]))fence=null;
      }else if(foreign){
        output.push(line);
        if(line.toLowerCase().includes(foreign))foreign=null;
      }else if(inCommunityPost){
        pending+=line;
        if(CNUI_COMMUNITY_END_RE.test(trimmed))inCommunityPost=false;
      }else{
        if(typeof isCnuiPostStartHeader==='function'?isCnuiPostStartHeader(trimmed):(communityHeader(trimmed)?.type==='post')){
          let hasClose=false;
          for(let k=idx+1;k<lines.length;k++){
            if(CNUI_COMMUNITY_END_RE.test(lines[k].trim())){hasClose=true;break;}
          }
          if(hasClose){
            inCommunityPost=true;
            pending+=line;
            continue;
          }
        }
        if(line.length>1200 && trimmed.startsWith('<')){
          flush();
          output.push(line);
          continue;
        }
        const opening=/^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
        const protectedTag=/<(lb-hn|lb-mini|lb-minitalk|lb-news|lb-comments|pre|code)(?=[\s>])/i.exec(line)?.[1];
        const lbData=/\[LBDATA START\]/i.test(line);
        if(opening||protectedTag||lbData||/^(?: {4}|\t)[ \t]*\S/.test(line)){
          flush();
          output.push(line);
          fence=opening||null;
          const closer=lbData?'[lbdata end]':protectedTag?'</'+protectedTag.toLowerCase()+'>':null;
          if(closer&&!line.toLowerCase().includes(closer))foreign=closer;
        }else pending+=line;
      }
    }
    flush();
    return output.join('');
  }
  function removeEmphasis(value){
    return cnuiUnwrapLine(value);
  }

  function repairHeader(line){
    const heading=removeEmphasis(line);
    const brackets=/^\[([^\[\]［］]+)\]$|^［([^\[\]［］]+)］$/.exec(heading);
    if(!brackets)return null;
    const fields=(brackets[1]??brackets[2]).split(/[|｜]/).map(value=>value.trim());
    if(fields.length===1 && /^(?:디코|Discord(?: DM)?)$/i.test(fields[0]))fields[0]='Discord';
    const header=`[${fields.join('|')}]`;
    const meta=detectHeader(header);
    if(!meta || meta.type==='post' || !blockIsEnabled(meta))return null;
    // Details and moderation blocks use a different line grammar.
    if(meta.manage || fields.slice(2).some(value=>/^(?:게시글|본문)\s*[:：]/.test(value)))return null;
    if(fields.length>=2){
      const suffix=meta.k==='arca'?'채널':/^dc(?:minor|mini)?$/.test(meta.k)?'갤러리':null;
      if(suffix){
        const repeated=new RegExp(`(?<=\\S)\\s*${suffix}(?:\\s*${suffix})+$`);
        fields[1]=fields[1].replace(repeated, ` ${suffix}`);
      }
      const option=(value,index)=>index===0 || (index===1 && meta.type==='board')?value:
        value.replace(/^(검색|서치|Search|시각|기준시각|clock|포스트|Post|Tweet)\s*：\s*/i, '$1:');
      return {line:`[${fields.map(option).join('|')}]`, meta};
    }
    return {line:header, meta};
  }

  function repairRow(line, type){
    const raw=cnuiUnwrapLine(line);
    if(type==='stream' && (isChatLine(raw)||isNotice(raw)||special(raw)||parseCnuiIllustTag(raw, { allowLegacy: true })))return raw;
    if(type==='messenger' && /^\[(?:날짜|구분|Date|시스템|안내|알림|System|답장|Reply|사진|이미지|Photo|Image|스티커|이모티콘|Sticker)\s*:/i.test(raw))return raw;
    const bullet=/^(--?|[−–—*+•●◦]|\d{1,3}[.)])[ \t]+(.+)$/.exec(raw);
    if(!bullet || (bullet[1]==='--' && type!=='social'))return null;
    const payload=removeEmphasis(bullet[2]);
    const fields=/^([^:：()\[\]<>|`]{1,50}(?:\([^()]{1,35}\))?|[^:：\[\]<>|`]{1,70})[:：](.*?)$/.exec(payload);
    if(!fields)return null;
    let name=removeEmphasis(fields[1].trim());
    let body=fields[2].trim();
    // Markdown can include the delimiter inside the emphasized sender.
    const open=/^(\*\*|__|\*|_)(.+)$/.exec(name);
    if(open && body.startsWith(open[1])){
      name=open[2];
      body=body.slice(open[1].length).trim();
    }
    if(!name.trim() || !body || /^(?:https?|ftp)$/i.test(name) && body.startsWith('//'))return null;
    if(type==='stream'){
      const bracketed=`[${name}: ${body}]`;
      return isChatLine(bracketed)?bracketed:null;
    }
    return `${bullet[1]==='--'?'--':'-'} ${name}: ${body}`;
  }

  function renderWithGrammarRepair(text,render){
    const lines=text.match(/[^\r\n]*(?:\r\n|\n|\r)|[^\r\n]+$/g)||[];
    const output=[];
    let rawStart=0;
    for(let i=0;i<lines.length;i++){
      const header=repairHeader(lines[i]);
      if(!header)continue;
      const candidate=[header.line];
      let changed=header.line!==lines[i].replace(/[\r\n]+$/, '');
      let next=i+1;
      let end=next;
      while(next<lines.length){
        let at=next;
        while(at<lines.length && !lines[at].trim())at++;
        // Two empty lines deliberately terminate CHZZK chat: keep following
        // identical donation syntax outside the chat as a standalone alert.
        if(header.meta.type==='stream' && chHeader(header.line) && at-next>=2)break;
        if(at===lines.length)break;
        const row=repairRow(lines[at],header.meta.type);
        if(row===null)break;
        changed ||= at!==next || row!==lines[at].replace(/[\r\n]+$/, '');
        candidate.push(row);
        end=next=at+1;
      }
      if(!changed || candidate.length<2)continue;
      const trailing=lines[end-1].match(/[\r\n]+$/)?.[0]||'';
      const corrected=candidate.join('\n')+trailing;
      const html=render(corrected);
      if(html===corrected)continue;
      if(rawStart<i)output.push(render(lines.slice(rawStart,i).join('')));
      output.push(html, trailing && !/[\r\n]$/.test(html)?trailing:'');
      rawStart=end;
      i=end-1;
    }
    if(rawStart<lines.length)output.push(render(lines.slice(rawStart).join('')));
    return output.join('');
  }
