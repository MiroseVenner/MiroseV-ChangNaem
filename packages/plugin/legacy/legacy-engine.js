  const esc=x=>String(x??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  function badgeIcon(tier){if(!config.svgBadges||!tier||/^(?:유동|일반|무구독)$/.test(tier))return '';
    return '<span class="cnui12-badge" aria-label="구독 배지"><i class="cnui-sp cnui-sp-badge-star" aria-hidden="true"></i></span>';
  }
  function avatar(user){if(!config.socialAvatars)return '';let name=String(user||'');let letter=name.replace(/^@/,'').slice(0,1).toUpperCase()||'?';return `<span class="cnui12-avatar" aria-hidden="true">${esc(letter)}</span>`;}
  const cleanLine=x=>String(x).trim().replace(/\r/g,'');
  const fmt=x=>Number(x).toLocaleString('ko-KR');
  const hash=x=>{let h=2166136261;for(let i=0;i<x.length;i++)h=Math.imul(h ^ x.charCodeAt(i),16777619);return h>>>0;};
  const enabled=(group,key)=>(group==='community'&&['dc','dcminor','dcmini'].includes(key)?!!config.dcParent&&(key==='dcminor'||!!config.groups.community?.[key]):!!config.groups[group]?.[key]);
  function cp(s,q){const safe=esc(s);return safe.replace(/\{\|([^{}|]+)\|\}/g,(_,w)=>`<mark class="cnui11-search-hit cnui12-search-mark">${w}</mark>`).replace(/\[\[(.+?)\]\]/g,'$1');}
  const aliases={
    chzzk:['치지직','CHZZK','네이버 치지직','Naver CHZZK'],soop:['SOOP','숲','아프리카TV','아프리카 티비','아프리카티비','AfreecaTV'],twitch:['Twitch','트위치'],youtube:['YouTube Live','YouTube','유튜브','YT Live','YT'],kick:['Kick','킥','킥 스트리밍'],tiktok:['TikTok','틱톡','틱톡 라이브'],virtual:['라이브','가상플랫폼','가상 방송','기타','일반']
  };
  function platformKey(raw){let v=raw.trim().toLowerCase();for(let [k,als] of Object.entries(aliases))if(als.some(x=>x.toLowerCase()===v))return k;return 'virtual';}
  const boardAliases={ '디시인사이드':'dcminor','디시':'dcminor','디시 마이너':'dcminor','디시인사이드 마이너갤러리':'dcminor','디시인사이드 미니갤러리':'dcmini','디시 미니':'dcmini','디시 미니갤러리':'dcmini','마이너갤러리':'dcminor','미니갤러리':'dcmini','아카라이브':'arca','에펨코리아':'fm','펨코':'fm','네이버카페':'naver','네이버 카페':'naver','루리웹':'ruli','블라인드':'blind','Blind':'blind','BLIND':'blind','에브리타임':'everytime','에타':'everytime','Everytime':'everytime','더쿠':'theqoo','Theqoo':'theqoo','theqoo':'theqoo','네이트판':'pann','네이트 판':'pann','판':'pann','Pann':'pann','Nate Pann':'pann','인벤':'inven','Inven':'inven','INVEN':'inven','보배드림':'bobae','보배':'bobae','Bobaedream':'bobae','클리앙':'clien','Clien':'clien','뽐뿌':'ppomppu','Ppomppu':'ppomppu','Reddit':'reddit','4chan':'fourchan','A챤네루':'achan','A채널':'achan','DCinside':'dcminor','FMKOREA':'fm','포챈':'fourchan','포챤':'fourchan','레딧':'reddit','Aちゃんねる':'achan','Achan':'achan','A챤널':'achan' };
  const socialAliases={'X':'x','트위터':'x','유튜브':'youtube','YouTube':'youtube','인스타그램':'instagram','Instagram':'instagram','Patreon':'patreon','알플레이':'rplay','RPlay':'rplay','Pornhub':'pornhub','OnlyFans':'onlyfans'};
  const msgAliases={'카카오톡':'kakao','라인':'line','네이버 라인':'line','네이버라인':'line','LINE':'line','텔레그램':'telegram','Telegram':'telegram','TG':'telegram','iOS 문자':'iosmsg','아이폰 문자':'iosmsg','아이메시지':'iosmsg','iMessage':'iosmsg','애플 문자':'iosmsg','iOS Messages':'iosmsg','SMS(iOS)':'iosmsg','안드로이드 문자':'androidmsg','갤럭시 문자':'androidmsg','삼성 문자':'androidmsg','원유아이 문자':'androidmsg','Android 문자':'androidmsg','Android Messages':'androidmsg','Samsung Messages':'androidmsg','문자메시지':'androidmsg','문자':'androidmsg','Discord':'discord','디스코드':'discord','당근채팅':'karrotchat','당근톡':'karrotchat','Karrot Chat':'karrotchat','버블':'bubble','디어유 버블':'bubble','DearU bubble':'bubble','bubble':'bubble','WhatsApp':'whatsapp','인스타그램 DM':'instagramdm','X DM':'xdm','메신저':'general','ChatGPT':'ai','Gemini':'ai','Claude':'ai','Grok':'ai','Character.AI':'ai','캐릭터.ai':'ai','캐릭터AI':'ai','c.ai':'ai','NovelAI 소설':'ai','NovelAI Story':'ai','노벨AI 소설':'ai','NAI 소설':'ai','NovelAI 이미지':'ai','NovelAI 이미지 생성':'ai','NovelAI Image':'ai','노벨AI 이미지':'ai','NAI 이미지':'ai','RisuAI':'ai','리스AI':'ai','리수AI':'ai','PocketRisu':'ai','포켓리스':'ai'};
  const boardClasses={dc:'dc',dcminor:'dc',dcmini:'dc',arca:'arca',fm:'fm',naver:'naver',ruli:'ruli',blind:'krc',everytime:'krc',theqoo:'krc',pann:'krc',inven:'krc',bobae:'krc',clien:'krc',ppomppu:'krc',reddit:'feed',fourchan:'feed',achan:'feed'};
  const boardNames={dc:'디시인사이드',dcminor:'디시인사이드 마이너 갤러리',dcmini:'디시인사이드 미니 갤러리',arca:'아카라이브',fm:'에펨코리아',naver:'NAVER 카페',ruli:'루리웹',blind:'블라인드',everytime:'에브리타임',theqoo:'더쿠',pann:'네이트판',inven:'인벤',bobae:'보배드림',clien:'클리앙',ppomppu:'뽐뿌',reddit:'Reddit',fourchan:'4chan',achan:'A챤네루'};
  const moneyFor=(amount,p)=> p==='twitch'?`$${fmt(amount)}`:`${fmt(amount)}원`;
  const unitFor=(amount,p)=> p==='soop'?`${fmt(Math.floor(amount/100))} 별풍선`:p==='chzzk'?`${fmt(amount)} 치즈`:p==='twitch'?`${fmt(amount*100)} 비트`:p==='youtube'?`${fmt(amount)}원 슈퍼챗`:`${fmt(amount)}원`;
  function asAmount(value){let v=String(value||'').trim().replace(/,/g,'');let n=Number((v.match(/\d+(?:\.\d+)?/)||[])[0]);return Number.isFinite(n)&&n>=0?n:null;}
  const limit=(n,a,b)=>Math.min(b,Math.max(a,n));
  function unwrapBalancedBracketHeader(line){if(typeof line!=='string'||line.length<2||line.length>1500||/[\r\n]/.test(line))return null;const open=line[0],close=line[line.length-1];if(!((open==='['&&close===']')||(open==='［'&&close==='］')))return null;let depth=0;for(let i=0;i<line.length;i++){const ch=line[i];if(ch==='['||ch==='［')depth++;else if(ch===']'||ch==='］'){depth--;if(depth<0)return null;if(depth===0&&i<line.length-1)return null;}}return depth===0?line.slice(1,-1).trim():null;}
  function detectHeader(line){if(!line||line.length>1500)return null;let raw=unwrapBalancedBracketHeader(line);if(!raw)return null;let h=raw.match(/^(.+?)\s+(?:방송\s*(?:chat|채팅창?)|live\s*chat|라이브\s*(?:chat|채팅창?)|실시간\s*채팅|스트림\s*채팅|stream\s*chat)(?:\|.*)?$/i);if(h)return {type:'stream',p:platformKey(h[1]),raw};let h2=raw.match(/^([^|]+?)\s+(?:방송|라이브|live|stream)(?:\|.*)?$/i);if(h2){let pk=platformKey(h2[1]);if(pk!=='virtual'||/^(?:일반|가상|라이브|가상\s*플랫폼|기타)$/i.test(h2[1].trim()))return {type:'stream',p:pk,raw};}let chunks=raw.split('|').map(x=>x.trim());if(chunks.length>=2){let k=boardAliases[chunks[0]];if(k){let post=chunks.slice(2).find(x=>/^(?:게시글|Post)\s*[:：]/i.test(x));let search=chunks.slice(2).find(x=>/^(?:검색|서치|Search)\s*[:：]/i.test(x));return {type:post?'post':'board',k,raw,section:chunks[1],opts:chunks.slice(2),postTitle:post?.split(/[:：]/).slice(1).join(':').trim(),search:search?.split(/[:：]/).slice(1).join(':').trim()||'',today:chunks.some(x=>x==='오늘'),manage:chunks.some(x=>x==='관리')};}
    if(socialAliases[chunks[0]])return {type:'social',k:socialAliases[chunks[0]],raw,section:chunks.slice(1).join(' · ')};
    const pipeMsg=msgAliases[chunks[0]]||Object.entries(msgAliases).find(([k])=>k.toLowerCase()===chunks[0].toLowerCase())?.[1];
    if(pipeMsg)return {type:'messenger',k:pipeMsg,raw};
  }
  if(msgAliases[raw])return {type:'messenger',k:msgAliases[raw],raw};return null;}
  const isChatLine=l=>/^\[[^\[\]\n:|]{1,70}:\s*[^\]\n]*\]$/.test(l) && !/^\[(?:도네이션|구독|멤버십|미션|관리자 전용 알림)(?:\(|:)/.test(l);
  const isNotice=l=>/^\[관리자 전용 알림:\s*([^\]\n]+)\]$/.test(l);
  const special=l=>/^\[(?:도네이션(?:바)?\(|미션도네이션\(|미션추가후원\(|미션내용:|구독\(|멤버십\()/i.test(l);
  function renderChatLine(line){let n=line.match(/^\[관리자 전용 알림:\s*(.*?)\]$/);if(n)return `<div class="cnui11-stream-line cnui11-stream-notice"><span class="cnui11-stream-system">관리자 전용 알림</span><span class="cnui11-stream-msg">${esc(n[1])}</span></div>`;
    let m=line.match(/^\[([^:\]\n]+):\s*([^\]\n]*)\]$/);if(!m)return '';let badge=m[1].match(/\(([^()]*)\)$/);let u=badge?m[1].slice(0,m[1].lastIndexOf('(')):m[1];let b=badge?badge[1]:'';const badgeTxt= b&& !/^(?:유동|일반|무구독)$/.test(b)?` <small class="cnui12-muted">${esc(b)}</small>`:'';return `<div class="cnui11-stream-line"><span class="cnui11-stream-user">${badgeIcon(b)}${esc(u)}${badgeTxt}</span><span class="cnui11-stream-msg">${esc(m[2])}</span></div>`;}
  function streamBox(lines,platform){let p=platform||'virtual';return `<div class="cnui11-stream-box cnui12-stream cnui12-${p}"><div class="cnui12-livehead">● ${esc(p.toUpperCase())} · LIVE CHAT</div>${lines.map(renderChatLine).join('')}</div>`;}
  function metadata(line){let m=line.match(/^\[(도네이션바|미션도네이션|미션추가후원)\(([^)]+)\)\|(.+)\]$/);if(m){let p=platformKey(m[2]);let chunks=m[3].split('|');let [name,amount]= (chunks.shift()||'').split(/:(.+)/);if(!name||!amount)return null;return {type:m[1],p,name:name.trim(),amount:amount.trim(),options:chunks};}let d=line.match(/^\[도네이션(?:\(([^)]+)\))?:\s*(.+?)\(([^()]+)\)\s*-\s*(.*?)\]$/);if(d)return {type:'donation',p:platformKey(d[1]||'virtual'),from:d[2],amount:d[3],message:d[4]};let s=line.match(/^\[(구독|멤버십)\(([^)]+)\):\s*(.+?)\(([^()]+)\)\]$/);if(s)return {type:'subscribe',p:platformKey(s[2]),from:s[3],tier:s[4]};return null;}
  function extractTime(value){let n=String(value||'').match(/(\d{1,3}):([0-5]?\d):([0-5]?\d)/);if(!n)return null;return (+n[1]*3600+ +n[2]*60+ +n[3]);}
  function clock(sec){let s=Math.max(0,Math.floor(sec));return `${String(Math.floor(s/3600)).padStart(2,'0')}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;}
  function parseOpts(opts){const o={};for(const x of opts){let i=x.indexOf('=');if(i>0)o[x.slice(0,i).trim()]=x.slice(i+1).trim();}return o;}
  function renderEvent(m){if(m.type==='donation' || m.type==='subscribe'){let a=asAmount(m.amount);let c=m.p;let label=m.type==='subscribe'?'구독 / 멤버십':'DONATION';return `<section class="cnui11-donation-card cnui11-donation-${esc(c)}"><header class="cnui11-donation-heading"><span class="cnui11-donation-label">${esc(c.toUpperCase())} · ${label}</span><span class="cnui11-donation-price">${a===null?esc(m.tier||m.amount):esc(moneyFor(a,c))}</span></header><div class="cnui11-donation-event"><b class="cnui11-donation-name">${esc(m.from)}</b>${m.type==='subscribe'?` · ${esc(m.tier)}`:''}</div>${m.message?`<div class="cnui11-donation-tts">${esc(m.message)}</div>`:''}</section>`;}
    let a=asAmount(m.amount);if(a===null)return null;let opts=parseOpts(m.options||[]), cur=clock(extractTime(opts['남은시간'])??(extractTime(opts['제한시간'])!==null?Math.max(0,extractTime(opts['제한시간'])-(extractTime(opts['경과시간'])||0)):0));
    if(m.type==='도네이션바'){let pair=m.amount.split('/');let n=asAmount(pair[0]),t=asAmount(pair[1]);if(n===null||!t)return null;let percent=limit(n/t*100,0,100);return `<section class="cnui11-donation-card cnui11-donation-track cnui11-donation-goal cnui11-donation-${m.p}"><header class="cnui11-donation-heading"><span class="cnui11-donation-label">${esc(m.p.toUpperCase())} · DONATION GOAL</span><span class="cnui11-donation-price">${percent.toFixed(1)}%</span></header><div class="cnui11-donation-track-body"><div class="cnui11-donation-track-title">${esc(m.name)}</div><div class="cnui11-donation-track-money">${esc(moneyFor(n,m.p))} / ${esc(moneyFor(t,m.p))}</div><div class="cnui11-donation-track-progress"><div class="cnui11-donation-track-fill" style="width:${percent.toFixed(2)}%"></div></div><div class="cnui11-donation-track-meta"><span>${esc(unitFor(n,m.p))}</span><span>후원 목표</span></div></div></section>`;}
    if(m.type==='미션추가후원')return `<section class="cnui12-panel cnui12-mission cnui12-${m.p}"><div class="cnui12-mission-content"><span class="cnui12-muted">미션 추가 후원</span><div class="cnui12-mission-title">${esc(m.name)}</div><div class="cnui12-money">+${esc(unitFor(a,m.p))}</div>${m.note?`<div class="cnui12-muted">${esc(m.note)}</div>`:''}</div></section>`;
    let state=opts['상태']||'진행중';let shown=m.moneyOverride??a;let proposer=opts['제안자']?`<span class="cnui12-muted">제안자 ${esc(opts['제안자'])}</span>`:'';let note=m.note?`<div class="cnui12-muted">${esc(m.note)}</div>`:'';return `<section class="cnui12-panel cnui12-mission cnui12-${m.p}"><div class="cnui12-header"><span>◆ ${esc(m.p.toUpperCase())} · MISSION</span><span class="cnui12-money">${esc(moneyFor(shown,m.p))}</span></div><div class="cnui12-mission-content"><div class="cnui12-mission-title">${esc(m.name)}</div><div class="cnui12-money">${esc(unitFor(shown,m.p))}</div><div class="cnui12-timer">⏱ ${cur}</div><div class="cnui12-mission-state">${esc(state)} · ${state==='실패'?'정산 10%':state==='성공'?'정산 100%':'시간 제한'} ${proposer}</div>${note}</div></section>`;
  }
  function boardNumbers(comments,k,key,hot){let c=comments;let h=hash(key),v=0,likes=0;if(hot){if(k==='fm')v=7000+h%8001;else if(k==='arca')v=1000+h%3001;else v=2000+h%3001;likes=k==='fm'?Math.max(40,Math.round(v/180)):Math.max(8,Math.round(c*.5));}else{v=20+c*(k==='fm'?40:k==='arca'?16:24)+(h%145);likes=Math.max(0,Math.round(c*(k==='fm'?.32:.45)+(h%5)-2));}return {v,likes};}
  function boardRows(lines,k,search){let result=[];let seed=hash(lines.join('|'));for(let [i,l] of lines.entries()){let m=l.match(/^\s*-\s+([^:]+):\s*(.*?)(?:\s+\[(\d+)\])?\s*$/);if(!m)continue;let user=m[1],title=m[2],c=+m[3]||0;let isHot=/\[(?:념글|개념글|포텐)\]/.test(title)||(k==='fm'?c>=50:k==='arca'?c>=60:c>=45);let t=title.replace(/\[(?:념글|개념글|포텐)\]/g,'').trim();let n=boardNumbers(c,k,t+user,isHot);let id=seed%900000+100000-i;let now=new Date();let time=search?`${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`:`${String(15-i%12).padStart(2,'0')}:${String((seed+i*7)%60).padStart(2,'0')}`;result.push(`<tr><td>${fmt(id)}</td><td class="cnui12-title">${isHot?'<span class="cnui12-hot">★ 인기 </span>':''}${cp(t)} <span class="cnui12-comment-num">[${c}]</span></td><td>${esc(user)}</td><td>${time}</td><td class="cnui12-views">${fmt(n.v)}</td><td class="cnui12-like">${fmt(n.likes)}</td></tr>`);}return result.join('');}
  function boardTitle(meta){return (boardNames[meta.k]||meta.k)+' · '+meta.section;}
  function renderBoard(meta,lines){let cls=boardClasses[meta.k]||'feed';let banner=meta.search?`<small>검색: ${esc(meta.search)} ${meta.today?'· 오늘':''}</small>`:'';let thead='<thead><tr><th style="width:9%">번호</th><th style="width:42%">제목</th><th style="width:17%">작성자</th><th style="width:12%">날짜</th><th style="width:10%">조회</th><th style="width:10%">추천</th></tr></thead>';
    let rows=boardRows(lines,meta.k,meta.search&&!meta.today);let admin=meta.manage?'<div class="cnui12-manager">🛡 관리자 보기 · 신고·차단·삭제는 RP 서사 기능이며 실제 사이트를 변경하지 않습니다.</div>':'';
    return `<section class="cnui12-panel cnui12-${cls}"><div class="cnui12-header"><b>${esc(boardTitle(meta))}</b>${banner}</div><div class="cnui12-list-wrap"><table class="cnui12-list">${thead}<tbody>${rows}</tbody></table></div>${admin}</section>`;}
  function renderPost(meta,lines){let author='',body=[],comments=[],inComments=false;for(let idx=0;idx<lines.length;idx++){const l=lines[idx];if(/^작성자\s*:/.test(l))author=l.split(':').slice(1).join(':').trim();else if(/^\[댓글\]$/.test(l.trim()))inComments=true;else if(CNUI_COMMUNITY_END_RE.test(l.trim()))break;else if(/^본문\s*:/.test(l)){inComments=false;body.push(l.split(':').slice(1).join(':').trim());}else if(inComments){if(!l.trim())continue;const emb=consumeForeignEmbedLines(lines,idx);if(emb){if(comments.length)comments[comments.length-1]+='\n'+emb.raw;else body.push(emb.raw);idx=emb.endIdx;continue;}if(/^\s*-{1,2}\s+[^:]+:/.test(l))comments.push(l);}else if(/^\s*-{1,2}\s+[^:]+:/.test(l))comments.push(l);else{const emb=consumeForeignEmbedLines(lines,idx);if(emb){body.push(emb.raw);idx=emb.endIdx;continue;}body.push(l);}}let cls=boardClasses[meta.k]||'feed',replies=comments.map(l=>{let m=l.match(/^(--?)\s+([^:]+):\s*([\s\S]*)$/);if(!m)return '';const rBody=formatWithForeignEmbeds(m[3],seg=>esc(seg).replace(/\r?\n/g,'<br>'));return `<div class="cnui12-post-comment ${m[1]==='--'?'cnui12-reply':''}"><span class="cnui12-username">${esc(m[2])}</span> ${rBody}</div>`;}).join('');let admin=meta.manage?'<div class="cnui12-manager">🛡 게시글 관리 · 신고 목록 / 삭제 / 차단 / 공지 (서사 표시 전용)</div>':'';const postBody=formatWithForeignEmbeds(body.join('\n').trim(),seg=>esc(seg).replace(/\r?\n/g,'<br>'));return `<section class="cnui12-panel cnui12-${cls}"><div class="cnui12-header">${esc(boardTitle(meta))} · 게시글</div><div class="cnui12-post"><div class="cnui12-post-title">${esc(meta.postTitle)}</div><div class="cnui12-post-byline">${esc(author||'작성자 미상')} · 댓글 ${comments.length}</div><div class="cnui12-post-body">${postBody}</div></div>${replies}${admin}</section>`;}
  function renderSocial(meta,lines){const entries=[];for(let l of lines){let m=l.match(/^(--?)\s+(.+?):\s*([\s\S]*)$/);if(!m)continue;const sBody=formatWithForeignEmbeds(m[3],seg=>esc(seg).replace(/\r?\n/g,'<br>'));entries.push(`<div class="cnui12-item ${m[1]==='--'?'cnui12-reply':''}"><div class="cnui12-socialrow">${avatar(m[2])}<div class="cnui12-socialtext"><b>${esc(m[2])}</b> · ${sBody}</div></div></div>`);}return `<section class="cnui12-panel cnui12-feed"><div class="cnui12-header">${esc(meta.raw.split('|')[0])} · ${esc(meta.section)}</div>${entries.join('')}</section>`;}
  function renderMessenger(meta,lines){let html='';for(let l of lines){let m=l.match(/^-\s+(.+?):\s*([\s\S]*)$/);if(!m)continue;const mBody=formatWithForeignEmbeds(m[2],seg=>esc(seg).replace(/\r?\n/g,'<br>'));html+=`<div class="cnui12-bubble ${m[1]==='나'?'cnui12-self':''}"><b>${esc(m[1])}</b>${mBody}</div>`;}return `<section class="cnui12-panel cnui12-chat"><div class="cnui12-header">${esc(meta.raw)}</div>${html}</section>`;}
  function renderBlock(meta,lines){if(meta.type==='stream')return streamBox(lines.filter(l=>isChatLine(l)||isNotice(l)),meta.p);if(meta.type==='board')return renderBoard(meta,lines);if(meta.type==='post')return renderPost(meta,lines);if(meta.type==='social')return renderSocial(meta,lines);if(meta.type==='messenger')return renderMessenger(meta,lines);return lines.join('\n');}
  function blockIsEnabled(m){if(m.type==='stream')return enabled('streaming',m.p);if(m.type==='board'||m.type==='post')return enabled('community',m.k);if(m.type==='social')return enabled('social',m.k);if(m.type==='messenger')return enabled('messenger',m.k)&&runtimeSpecificAllowed(m);return true;}
  function renderText(input){if(typeof input!=='string'||input.length>500000)return input;if(/class\s*=\s*["'][^"']*(?:cnui11-|cnui12-|cnui11-|icui12-|x-risu-(?:cnui|icui))/i.test(input))return input;if(!/[\[][\s\S]{1,60}[\]]/.test(input))return input;
    let lines=input.replace(/\r\n?/g,'\n').split('\n');let result=[],i=0;let modified=false,inFence=false;function addRaw(group){result.push(group.join('\n'));}
    while(i<lines.length){let l=cleanLine(lines[i]);if(/^```/.test(l)){inFence=!inFence;result.push(lines[i++]);continue;}if(inFence){result.push(lines[i++]);continue;}let meta=detectHeader(l);
      if(meta){let j=i+1,part=[];while(j<lines.length){let s=cleanLine(lines[j]);if(detectHeader(s))break;if(s===''){if(meta.type==='post'){part.push('');j++;continue;}if(meta.type==='stream' && j+1<lines.length && (isChatLine(cleanLine(lines[j+1]))||isNotice(cleanLine(lines[j+1]))||special(cleanLine(lines[j+1])))){j++;continue;}break;}if(meta.type==='stream' && !(isChatLine(s)||isNotice(s)||special(s)))break;if(meta.type==='board' && !/^\s*-\s+.+?:/.test(s))break;if(meta.type==='social' && !/^-{1,2}\s+.+?:/.test(s))break;if(meta.type==='messenger' && !/^-\s+.+?:/.test(s))break;part.push(s);j++;}
        if(part.length>0 && blockIsEnabled(meta)){if(meta.type==='stream'){let out=[],chats=[];function flush(){if(chats.length){out.push(streamBox(chats,meta.p));chats=[];}}for(let s of part){let ev=metadata(s);if(isChatLine(s)||isNotice(s)){chats.push(s);continue;}if(ev && enabled('streaming',ev.p)){flush();out.push(renderEvent(ev)||esc(s));}else{flush();out.push(esc(s));}}flush();result.push(out.join('\n'));}else result.push(renderBlock(meta,part));modified=true;}else addRaw(lines.slice(i,j));i=j;continue;}
      let solo=l.match(/^\[라이브채팅\|([^:\[\]]+):\s*([^\]]+)\]$/);if(solo && enabled('streaming','virtual')){result.push(streamBox([`[${solo[1]}: ${solo[2]}]`],'virtual'));modified=true;i++;continue;}let ev=metadata(l);if(ev && enabled('streaming',ev.p)){let extra=(lines[i+1]||'').match(/^\[미션내용:\s*(.*?)\]$/);if(extra && ev.type.startsWith('미션'))ev.note=extra[1];let piece=renderEvent(ev);if(piece){result.push(piece);modified=true;i+=extra?2:1;continue;}}
      result.push(lines[i]);i++;
    }
    return modified?result.join('\n'):input;}
  // Integrated v1.1 compatibility engine: original 78 display regexes, 48 lorebook entries,
  // and a JavaScript port of the legacy Lua renderer. No legacy CHARX module is required.
  const LEGACY_ENGINE = (() => {
    const BOARD_ALIASES = {
      '디시인사이드':'dc','DCinside':'dc','아카라이브':'arca','에펨코리아':'fm','펨코':'fm','FMKOREA':'fm',
      '4chan':'four','포챈':'four','포챤':'four','Reddit':'reddit','레딧':'reddit',
      'A챤네루':'achan','A채널':'achan','Aちゃんねる':'achan','A챤널':'achan','Achan':'achan'
    };
    const SOC_ALIASES={X:'x',Twitter:'x','트위터':'x','유튜브':'yt',YouTube:'yt',Youtube:'yt',
      '인스타그램':'instagram',Instagram:'instagram',IG:'instagram','패트리온':'patreon',Patreon:'patreon',
      '알플레이':'rplay',RPlay:'rplay',RPLAY:'rplay','폰허브':'pornhub',Pornhub:'pornhub',PornHub:'pornhub',
      '온리팬스':'onlyfans',OnlyFans:'onlyfans',ONLYFANS:'onlyfans'};
    const BRAND={chzzk:'CHZZK · 치즈',soop:'SOOP · 별풍선',twitch:'TWITCH · BITS',youtube:'YOUTUBE · SUPER CHAT'};
    const STREAM_BRAND={chzzk:'CHZZK',soop:'SOOP',twitch:'TWITCH',youtube:'YOUTUBE',kick:'KICK',tiktok:'TIKTOK',generic:'LIVE'};
    const LIVE_ALIASES={'치지직':'chzzk','CHZZK':'chzzk','네이버 치지직':'chzzk',SOOP:'soop','숲':'soop',AfreecaTV:'soop','아프리카TV':'soop','아프리카 티비':'soop',
      '유튜브':'youtube',YouTube:'youtube',Youtube:'youtube',YT:'youtube',Twitch:'twitch','트위치':'twitch',KICK:'kick',Kick:'kick','킥':'kick',TikTok:'tiktok','틱톡':'tiktok'};
    const MISSION_ALIASES={'치지직':'chzzk','CHZZK':'chzzk',SOOP:'soop','숲':'soop','아프리카TV':'soop',Twitch:'twitch','트위치':'twitch'};
    const GOAL_ALIASES={...MISSION_ALIASES,'유튜브':'youtube',YouTube:'youtube',Youtube:'youtube',YT:'youtube'};
    const SOCIAL_BRAND={instagram:'Instagram',patreon:'Patreon',rplay:'RPlay',pornhub:'Pornhub',onlyfans:'OnlyFans'};
    const SOCIAL_ICON={instagram:'◎',patreon:'P',rplay:'R',pornhub:'▶',onlyfans:'OF'};
    const CAT=new Set(['잡담','정보','질문','후기','유머','포텐','영상','인방','축구','게임','일반','ㅇㅎ','념글','공지']);
    const html=x=>String(x??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
    const fmt=x=>Math.floor(Number(x)||0).toLocaleString('en-US');
    const fmtd=x=>Number(x||0).toLocaleString('en-US',{minimumFractionDigits:0,maximumFractionDigits:2});
    const num=x=>Number(String(x||'').replace(/[,\s]/g,'').replace(/\$|원|달러|USD/g,''));
    const trim=x=>String(x??'').trim();
    function hash(s){let h=13;for(const b of new TextEncoder().encode(s)){h=(Math.imul(h,33)+b)%2147483629;}return h>>>0;}
    function rng(seed){let v=seed||1;return(a,b)=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return a+v%(b-a+1);};}
    const rand0=rng(4721);
    const pad=x=>String(x).padStart(2,'0');
    const sceneTime=(minutes,clock)=>{const n=clock&&/^(\d{1,2}):(\d{2})$/.exec(clock);const d=n?((+n[1]*60+ +n[2]-minutes+144000)%1440):new Date(Date.now()-minutes*60000).getHours()*60+new Date(Date.now()-minutes*60000).getMinutes();return pad(Math.floor(d/60))+':'+pad(d%60);};
    const dateLabel=(days)=>{let d=new Date(Date.now()-(days||0)*86400000);return pad(d.getMonth()+1)+'-'+pad(d.getDate());};
    const splitLines=s=>s.match(/[^\n]*\n|[^\n]+$/g)||[];
    const randomFor=(text)=>rng(hash(text));
    const isReply=(src)=>{let x=trim(src);return /^(?:--+|↳|└|┗)/.test(x)||/^-[ \t]*(?:↳|└|┗|→|[Rr][Ee](?:\b|\s|:)|ㄴ|답글(?:\s|:|$)|댓글(?:\s|:|$)|답변(?:\s|:|$)|인용답글(?:\s|:|$))/.test(x);};
    function headerInfo(line) {
      if(!line||line.length>1500)return null;
      const m=/^\s*\[([^|\[\]\n]+)\|([^\]\n]+)\]\s*$/.exec(line);if(!m)return null;
      let platform=m[1].trim(),k=BOARD_ALIASES[platform],social=SOC_ALIASES[platform];if(!k&&!social)return null;
      let fields=m[2].split('|').map(trim),board=fields[0],pace='',query='',today=false,clock='';if(!board)return null;
      for(const f of fields.slice(k?1:0)){
        if(/^(활발|고속|fast|popular)$/i.test(f))pace='fast';else if(/^(한산|저속|slow|niche)$/i.test(f))pace='slow';
        else if(/^(오늘|금일|today|시간)$/i.test(f))today=true;
        else {const a=/^([^:：]+)[:：](.*)$/.exec(f);if(a){const key=a[1].trim().toLowerCase();if(/^(검색|서치|search)$/.test(key))query=a[2].trim();if(/^(시각|기준시각|clock)$/.test(key))clock=a[2].trim();}}
      }
      if(k){if(k==='dc')board=board.replace(/(?:\s*갤러리)+\s*$/,'').trim()||board;if(k==='arca')board=board.replace(/(?:\s*채널)+\s*$/,'').trim()||board;
        if(!pace)pace=/팬|개인|소규모|마이너/.test(board)?'slow':'fast';if(['four','reddit','achan'].includes(k)&&!query)return null;
        return {type:'board',key:k,platform,board,pace,query,today,clock};}
      if(!query&&social!=='x')return null;
      const context=/^(검색|서치|search)[:：]/i.test(board)?'':board;
      return {type:'social',key:social,platform,context,query,today,clock,detail:social==='x'&&/^(포스트|게시글|Post|Tweet)[:：]/i.test(board)};
    }
    function parsePost(line,kind){if(isReply(line))return null;let m=/^\s*-\s+([^:\n]+)\s*:\s*(.*?)\s*$/.exec(line);if(!m)return null;
      let author=m[1].trim(),body=m[2].trim();if(!author||!body)return null;
      let c=/\s+\[(\d+)\]\s*$/.exec(body);if(c)body=body.slice(0,c.index).trim();
      let picture=false,category='';for(let i=0;i<3;i++){let tag=/^\[([^\]]+)\]\s*/.exec(body);if(!tag)break;
        const t=tag[1];if(t==='짤'||t==='사진')picture=true;else if(kind==='fm'&&CAT.has(t))category=t;
        else if(kind!=='fm'&&['념글','개념글','공지','일반','정보','질문','19'].includes(t))category=t;
        else break;body=body.slice(tag[0].length).trim();}
      if(!body)return null;return {author,title:body,comments:c?+c[1]:null,explicit:!!c,show:c?c[1]:'',picture,category};}
    function parseSocialPost(line,kind,normalX){let s=trim(line);if(isReply(s)&&!normalX)return null;
      let m=/^(--?)\s+([^:\n]+)\s*:\s*(.*?)\s*$/.exec(s);if(!m||(!normalX&&m[1]==='--'))return null;
      let who=m[2].trim(),msg=m[3].trim();let c=/\s+\[(\d+)\]\s*$/.exec(msg);if(c)msg=msg.slice(0,c.index).trim();if(!msg)return null;
      let handle='';if(kind==='x'){let h=/^(.*?)\(@([\w_]+)\)$/.exec(who);if(h){who=h[1].trim();handle=h[2];}}
      return {author:who,title:msg,handle,reply:m[1]==='--',comments:c?+c[1]:0};}
    function highlight(x,query){let raw=String(x||''),found=false;raw=raw.replace(/\{\|([^|]+)\|\}/g,(_,m)=>{found=true;return '\x02'+m+'\x03';});
      let result=html(raw).replace(/\x02([^\x03]+)\x03/g,(_,m)=>`<span class="cnui11-search-hit">${m}</span>`);
      if(!found&&query){let idx=raw.toLowerCase().indexOf(query.toLowerCase());if(idx>=0)return html(raw.slice(0,idx))+`<span class="cnui11-search-hit">${html(raw.slice(idx,idx+query.length))}</span>`+html(raw.slice(idx+query.length));}
      return result;}
    const TIERS={dc:[[45,0,3],[24,4,12],[17,13,20],[9,21,49],[4,50,99],[1,100,200]],arca:[[38,0,5],[27,6,25],[19,26,40],[10,41,89],[5,90,119],[1,120,280]],fm:[[55,0,2],[21,3,8],[14,9,19],[7,20,30],[2,31,49],[1,50,350]]};
    function assignComments(k,p){if(p.explicit)return;const seed=hash(`${k}|${p.author}|${p.title}`),explicitHot=k==='fm'?p.category==='포텐':/^(념글|개념글)$/.test(p.category);let a=0,b=2;
      if(explicitHot){[a,b]=k==='dc'?[20,40]:k==='arca'?[20,70]:[50,160];}
      else{let roll=seed%100+1,sum=0;for(const tier of TIERS[k]){sum+=tier[0];if(roll<=sum){a=tier[1];b=tier[2];break;}}}
      p.comments=a+(Math.floor(seed/101)%(b-a+1));p.show=String(p.comments);}
    function stats(k,p,pace){const comments=Math.max(0,Math.min(p.comments||0,9999)),salt=hash(`${k}|${p.author}|${p.title}|${comments}`),noise=salt%163;
      let views=k==='dc'?30+comments*25+noise%76:k==='arca'?25+comments*22+noise%86:45+comments*65+noise;
      let likes=k==='dc'?Math.floor(views/75)+Math.floor(comments/14):k==='arca'?Math.floor(views/75)+Math.floor(comments/15):Math.floor(views/115)+Math.floor(comments/16);
      if(pace==='slow'&&comments<13){views=Math.floor(views*.85);likes=Math.floor(likes*.85);}
      const explicit=k==='fm'?p.category==='포텐':/^(념글|개념글)$/.test(p.category);
      const automatic=k==='dc'?comments>=13&&views>=400&&likes>=10:k==='arca'?comments>=26&&views>=650&&likes>=15:comments>=50&&views>=4500&&likes>=40;
      const popular=explicit||automatic;if(popular){if(k==='dc'){views=Math.min(5000,2000+comments*27+salt%1051);likes=Math.max(10,Math.floor(views/135)+Math.floor(comments/15));}
        else if(k==='arca'){views=Math.min(4000,1000+comments*19+salt%1101);likes=Math.max(12,Math.floor(views/100)+Math.floor(comments/15));}
        else{views=Math.min(30000,7000+comments*34+salt%3801);likes=views>=10000?40+salt%81:views>=8000?40+salt%30:views>=6000?30+salt%21:20+salt%21;}}
      return {views,likes,popular,auto:automatic&&!explicit};}
    function authorHtml(a,k){if(k!=='dc')return html(a);let name=a,badge='';let opts=[['주딱','chief','◆'],['파딱','sub','◆'],['고정','fixed','●'],['반고정','semi','◆']];
      for(let [label,style,icon] of opts)if(a.includes('('+label+')')){name=a.replace('('+label+')','').trim();badge=`<span class="cnui11-soc-dc-badge cnui11-soc-dc-${style}">${icon}</span>`;break;}
      if(!badge&&name==='ㅇㅇ')badge='<span class="cnui11-soc-dc-badge cnui11-soc-dc-semi">◆</span>';
      return badge+html(name);}
    const ages=(n,random)=>Array.from({length:n},()=>{let roll=random(1,120);return roll<=30?0:roll<=60?1:2+(roll-61)%6;}).sort((a,b)=>a-b);
    const mins=(n,random)=>Array.from({length:n},(_,i)=>1+i*3+random(0,2));
    function rowHtml(k,p,id,minute,pace,query,age,today,clock){assignComments(k,p);const st=stats(k,p,pace),popular=st.popular?' cnui11-soc-popular':'',hot=st.auto?`<span class="cnui11-soc-auto-hot">${k==='fm'?'포텐':k==='dc'?'념글':'개념글'}</span>`:'';
      const title=hot+(p.picture?'<span class="cnui11-soc-post-picture">🖼</span>':'')+`<span class="cnui11-soc-post-title-text">${highlight(p.title,query)}</span><span class="cnui11-soc-comments">${html(p.show)}</span>`;
      const author=query?highlight(p.author,query):authorHtml(p.author,k);
      const date=query?(today?sceneTime(age,clock):dateLabel(age)) : sceneTime(minute,null);
      const cls=query?'cnui11-soc-post-time '+(today?'cnui11-soc-search-time':'cnui11-soc-search-date'):'cnui11-soc-post-time';
      if(k==='fm')return `<tr class="cnui11-soc-post cnui11-soc-fm-post${p.picture?' cnui11-soc-fm-photo':''}${popular}"><td class="cnui11-soc-post-title"><span class="cnui11-soc-fm-category">${html(p.category)}</span>${title}</td><td class="cnui11-soc-post-author">${author}</td><td class="${cls}">${date}</td><td>${st.views}</td><td>${st.likes}</td></tr>`;
      return `<tr class="cnui11-soc-post${popular}"><td class="cnui11-soc-post-id cnui11-soc-id-explicit">${id}</td><td class="cnui11-soc-post-tag">[${html(p.category||'일반')}]</td><td class="cnui11-soc-post-title">${title}</td><td class="cnui11-soc-post-author">${author}</td><td class="${cls}">${date}</td><td>${st.views}</td><td>${st.likes}</td></tr>`;
    }
    function worldRow(k,p,i,age,query,today,clock){const date=today?sceneTime(age,clock):dateLabel(age),author=highlight(p.author,query),title=highlight(p.title,query),c=p.comments||0;
      if(k==='four')return `<article class="cnui11-soc-global-post cnui11-soc-four-post"><div class="cnui11-soc-four-meta"><span class="cnui11-soc-four-name">${author}</span> <span>No.${8400000+i}</span> <span>${date}</span></div><div class="cnui11-soc-four-body">${title}</div><div class="cnui11-soc-four-footer">Replies <b>${c}</b></div></article>`;
      if(k==='reddit')return `<article class="cnui11-soc-global-post cnui11-soc-reddit-post"><div class="cnui11-soc-reddit-votes"><span>▲</span>${2+hash(p.author+p.title)%959}<span>▼</span></div><div class="cnui11-soc-reddit-main"><div class="cnui11-soc-reddit-meta">${author} · ${date}</div><div class="cnui11-soc-reddit-title">${title} <span class="cnui11-soc-reddit-comments">${c} comments</span></div><div class="cnui11-soc-reddit-actions">💬 Comments　 Share　 Save</div></div></article>`;
      return `<article class="cnui11-soc-global-post cnui11-soc-achan-post"><div class="cnui11-soc-achan-meta"><span class="cnui11-soc-achan-num"></span><span>${author}</span><span>${date}</span></div><div class="cnui11-soc-achan-body">${title}</div><div class="cnui11-soc-achan-footer">レス <b>${c}</b></div></article>`;}
    function renderBoard(meta,posts){const {key:k,board,pace,query,today,clock}=meta,random=randomFor('board|'+board+'|'+posts.map(p=>p.title).join('|')),off=query?(today?mins(posts.length,random):ages(posts.length,random)):null;
      const n=random(5,7),first=random(10**(n-1),10**n-1);let no=first,minute=random(1,10),repeat=0;
      const rows=posts.map((p,i)=>{if(i){no-=random(1,24)===1?2:1;let delta=pace==='slow'?random(0,37):random(0,8);if(delta===0)repeat++;else repeat=0;if(repeat>1){delta=1;repeat=0;}minute+=delta;}
        return ['four','reddit','achan'].includes(k)?worldRow(k,p,i+1,off?.[i]||0,query,today,clock):rowHtml(k,p,no,minute,pace,query,off?.[i]||0,today,clock);});
      let tpl=LEGACY_TEMPLATES[k];if(query){if(['dc','arca','fm'].includes(k)){
        tpl=tpl.replace('class="cnui11-soc-board cnui11-soc-'+k+'"','class="cnui11-soc-board cnui11-soc-'+k+' cnui11-soc-search"');
        tpl=tpl.replace(/<th class="cnui11-soc-col-time">작성일<\/th>/,'<th class="cnui11-soc-col-time">'+(today?'시간':'게시일')+'</th>');
        const banner=`<div class="cnui11-soc-search-banner">⌕ <span>${html(query)}</span> · 검색 결과 · ${today?'오늘 · 시간순':'날짜순'}</div>`;
        tpl=tpl.replace('<div class="cnui11-soc-board-overflow">',banner+'<div class="cnui11-soc-board-overflow">');}
      }else if(['four','reddit','achan'].includes(k)){
        tpl=tpl.replace(' cnui11-soc-search','').replace(/<div class="cnui11-soc-search-banner">[\s\S]*?<\/div>\s*/g,'');
      }
      return tpl.replaceAll('§BOARDNAME§',html(board)).replaceAll('§QUERY§',html(query||'')).replace('§POSTROWS§',rows.join('\n'));}
    function xStats(p) {const rd=randomFor('X|'+p.author+'|'+p.title);let roll=rd(1,10000),rt=0,tier='none';
      if(roll<=3500)rt=0;else if(roll<=5600){rt=1+Math.floor((roll-3501)/700);tier='small';}
      else if(roll<=8300){rt=4+Math.floor((roll-5601)/300);tier='small';}
      else if(roll<=9100){rt=rd(13,30);tier='medium';}else if(roll<=9600){rt=rd(100,999);tier='viral3';}
      else{rt=rd(1000,9999);tier='viral4';}
      let likes,replies;
      if(tier==='viral3'){likes=Math.max(0,rt-rd(3,57));replies=rd(10,99);}
      else if(tier==='viral4'){likes=Math.max(0,rt-rd(33,871));replies=rd(100,999);}
      else{roll=rd(1,10000);likes=roll<=3500?rd(0,5):roll<=6000?rd(6,20):roll<=9000?rd(21,30):roll<=9500?rd(31,99):rd(100,999);
        roll=rd(1,10000);if(roll<=4000)replies=0;else if(roll<=6100)replies=1+Math.floor((roll-4001)/300);
        else{const c=[318,624,918,1200,1470,1728,1975,2210,2433,2644,2843,3030,3205,3368,3519,3658,3785,3900];replies=25;for(let j=0;j<c.length;j++){if(roll-6100<=c[j]){replies=8+j;break;}}}
        if(tier==='medium'){likes=Math.max(likes,rt+rd(0,8));replies=Math.max(replies,Math.floor(rt/4));}}
      let views;if(tier==='viral3')views=rt+rd(90,475);else if(tier==='viral4')views=rt+rd(328,2319);
      else {roll=rd(1,10000);const [a,b,c]=tier==='none'?[8600,9600,9900]:tier==='medium'?[1000,6000,9500]:[8200,9500,9900];views=roll<=a?rd(0,30):roll<=b?rd(31,60):roll<=c?rd(61,99):rd(100,300);views=Math.max(views,rt,likes,replies);}
      return `<div class="cnui11-soc-x-stats"><span>♡ ${fmt(replies)}</span><span>♻ ${fmt(rt)}</span><span>♥ ${fmt(likes)}</span><span>◫ ${fmt(views)}</span></div>`;}
    function normalXRow(p){const handle=p.handle?'@'+html(p.handle):'',stamp=p.reply?'답글':(1+hash(p.author+p.title)%48)+'분 전';
      return `<article class="cnui11-soc-x-post${p.reply?' cnui11-soc-reply':''}"><div class="cnui11-soc-avatar">${p.reply?'↳':'✦'}</div><div class="cnui11-soc-x-content"><div class="cnui11-soc-person"><strong>${highlight(p.author,'')}</strong><span>${handle}${handle?' · ':''}${stamp}</span><b>···</b></div><div class="cnui11-soc-body">${highlight(p.title,'')}</div>${xStats(p)}</div></article>`;}
    function socialRow(meta,p,age){const {key:k,query,today,clock}=meta;const date=`<span class="${today?'cnui11-soc-search-time':'cnui11-soc-search-date'}">${today?sceneTime(age,clock):dateLabel(age)}</span>`,who=highlight(p.author,query),msg=highlight(p.title,query),cls=p.reply?' cnui11-soc-reply':'';
      if(k==='x'){let h=p.handle?' @'+html(p.handle):'';return `<article class="cnui11-soc-x-post${cls}"><div class="cnui11-soc-avatar">${p.reply?'↳':'✦'}</div><div class="cnui11-soc-x-content"><div class="cnui11-soc-person"><strong>${who}</strong><span>${h} · ${date}</span></div><div class="cnui11-soc-body">${msg}</div>${xStats(p)}</div></article>`;}
      if(k==='yt')return `<article class="cnui11-soc-yt-comment${cls}"><div class="cnui11-soc-avatar">${p.reply?'↳':'●'}</div><div class="cnui11-soc-yt-content"><div class="cnui11-soc-person"><strong>${who}</strong>${date}</div><div class="cnui11-soc-body">${msg}</div><div class="cnui11-soc-yt-actions"><span>♧ ${hash(p.author+p.title)%1301}</span><span>답글</span></div></div></article>`;
      return `<article class="cnui11-soc-ex-comment${cls}"><div class="cnui11-soc-ex-avatar">${p.reply?'↳':'●'}</div><div class="cnui11-soc-ex-content"><div class="cnui11-soc-ex-person"><strong>${who}</strong>${date}</div><div class="cnui11-soc-ex-body">${msg}</div><div class="cnui11-soc-ex-actions">♡ ${hash(p.author+p.title)%301}　답글</div></div></article>`;}
    function renderSocial(meta,posts){const {key:k,context,query,today,clock}=meta;
      if(k==='x'&&!query){let top=`<section class="cnui11-soc-feed cnui11-soc-x"><header class="cnui11-soc-feed-head"><span class="cnui11-soc-x-logo">𝕏</span><span class="cnui11-soc-feed-topic">${html(context)}</span><span class="cnui11-soc-feed-more">···</span></header>`;
        if(meta.detail){
          const root=posts[0],replies=posts.slice(1);
          return `<section class="cnui11-soc-feed cnui11-soc-x cnui11-soc-x-detail"><header class="cnui11-soc-feed-head"><span class="cnui11-soc-x-logo">𝕏</span><span class="cnui11-soc-feed-topic">포스트</span></header><div class="cnui11-x-root">${normalXRow({...root,reply:false})}</div><div class="cnui11-x-replies-title">답글 ${replies.length}개</div>${replies.map(p=>normalXRow({...p,reply:true})).join('\n')}</section>\n`;
        }
        return top+posts.map(normalXRow).join('\n')+'</section>\n';}
      let title=html(context||query),banner=`<div class="cnui11-soc-search-banner">⌕ <span>${html(query)}</span> · 검색 결과 · ${today?'오늘 · 시간순':'날짜순'}</div>`;
      let top=k==='x'?`<section class="cnui11-soc-feed cnui11-soc-x cnui11-soc-search"><header class="cnui11-soc-feed-head"><span class="cnui11-soc-x-logo">𝕏</span><span class="cnui11-soc-feed-topic">${title}</span></header>`:
        k==='yt'?`<section class="cnui11-soc-feed cnui11-soc-yt cnui11-soc-search"><header class="cnui11-soc-feed-head"><span class="cnui11-soc-yt-logo">▶</span><span class="cnui11-soc-feed-topic">${title}</span></header>`:
        `<section class="cnui11-soc-feed cnui11-soc-extfeed cnui11-soc-${k} cnui11-soc-search"><header class="cnui11-soc-ex-header"><span class="cnui11-soc-ex-logo">${SOCIAL_ICON[k]}</span><span class="cnui11-soc-ex-platform">${SOCIAL_BRAND[k]}</span><span class="cnui11-soc-ex-caption">SEARCH RESULTS</span></header><div class="cnui11-soc-ex-topic">${title}</div>`;
      const r=randomFor('social|'+k+'|'+query+'|'+posts.map(p=>p.title).join('|')),off=today?mins(posts.length,r):ages(posts.length,r);
      return top+banner+posts.map((p,i)=>socialRow(meta,p,off[i])).join('\n')+'</section>\n';}
    function renderLists(text){if(!/\[(?:디시인사이드|아카라이브|에펨코리아|펨코|FMKOREA|4chan|포챈|Reddit|레딧|A챤네루|Aちゃんねる|Achan|X|Twitter|트위터|유튜브|YouTube|Youtube|인스타그램|Instagram|IG|Patreon|패트리온|알플레이|RPlay|RPLAY|Pornhub|PornHub|폰허브|OnlyFans|ONLYFANS|온리팬스)\|/.test(text))return text;
      let source=splitLines(text),out=[];
      for(let i=0;i<source.length;){const head=trim(source[i]),meta=headerInfo(head);if(!meta||i===source.length-1){out.push(source[i++]);continue;}
        let j=i+1,posts=[];while(j<source.length){const raw=source[j].replace(/[\r\n]+$/,'');if(isReply(raw)&&!(meta.type==='social'&&meta.key==='x'&&!meta.query&&/^\s*--\s+/.test(raw))){j++;continue;}
          const post=meta.type==='board'?parsePost(raw,meta.key):parseSocialPost(raw,meta.key,meta.key==='x'&&!meta.query);if(!post)break;posts.push(post);j++;}
        if(posts.length&&(!config||isEnabledMeta(meta))){out.push(meta.type==='board'?renderBoard(meta,posts):renderSocial(meta,posts));i=j;}
        else{out.push(source[i++]);}
      }return out.join('');}
    function isEnabledMeta(meta){const category=meta.type==='board'?'community':'social';const key=meta.type==='board'?meta.key:meta.key;if(meta.type==='board')return enabled(category, {dc:'dc',arca:'arca',fm:'fm',four:'fourchan',reddit:'reddit',achan:'achan'}[key]||key);
      return enabled(category,{x:'x',yt:'youtube',instagram:'instagram',patreon:'patreon',rplay:'rplay',pornhub:'pornhub',onlyfans:'onlyfans'}[key]||key);}
    const parseSecs=s=>{let m=/^(\d+):([0-5]\d):([0-5]\d)$/.exec(trim(s));return m?+m[1]*3600+ +m[2]*60+ +m[3]:null;};
    const clockFmt=x=>x===null||x===undefined?'미설정':`${pad(Math.floor(Math.max(0,x)/3600))}:${pad(Math.floor(Math.max(0,x)/60)%60)}:${pad(Math.max(0,x)%60)}`;
    function parseMission(raw){let m=/^\[(미션도네이션|미션추가후원)\(([^)]+)\)\|([^\]]+)\]$/.exec(trim(raw));if(!m)return null;
      let kind=MISSION_ALIASES[m[2].trim()];if(!kind)return null;const fields=m[3].split('|').map(trim),a=/^(.*?)\s*:\s*(.+)$/.exec(fields.shift()||'');if(!a||!a[1].trim())return null;
      let number=/[\d,]+(?:\.\d+)?/.exec(a[2].split('/')[0]);if(!number)return null;const amount=num(number[0]);if(!Number.isFinite(amount)||amount<0)return null;
      const o={kind,title:a[1].trim(),amount,add:m[1]==='미션추가후원'||a[2].trim().startsWith('+'),notes:[],timer:null,status:'진행중',proposer:''};
      for(const f of fields){const kv=/^([^=：:]+)[=：:](.*)$/.exec(f);if(!kv){if(f==='성공'||f==='실패')o.status=f;continue;}const k=kv[1].trim(),v=kv[2].trim();
        if(['남은시간','타이머','남은 시간','시간'].includes(k))o.timer=parseSecs(v);
        else if(k==='제한시간')o.duration=parseSecs(v);else if(k==='경과시간')o.elapsed=parseSecs(v);
        else if(k==='제안자'||k==='미션제안자')o.proposer=v;else if(k==='상태')o.status=v;else if(k==='설명'||k==='내용')o.notes.push(v);}
      if(o.timer===null&&o.duration!==undefined&&o.duration!==null)o.timer=Math.max(0,o.duration-(o.elapsed||0));return o;}
    function missionHTML(o){const amount=o.amount,k=o.kind;const currency=k==='twitch'?`$${fmtd(amount)} USD`:`${fmt(amount)}원`;
      const units=k==='twitch'?`${fmt(amount*100)} 비트`:k==='soop'?`${fmt(amount/100)} 별풍선`:`${fmt(amount)} 치즈`;
      let state=['성공','실패'].includes(o.status)?o.status:'진행중';let settle='';if(state!=='진행중'){let payout=state==='실패'?Math.floor(amount*.1):amount;settle=`<div class="cnui11-mission-settlement">${state} · 정산 ${k==='twitch'?'$'+fmtd(payout)+' USD':fmt(payout)+'원'} (${state==='실패'?'10':'100'}%)</div>`;}
      return `<section class="cnui11-donation-card cnui11-donation-mission cnui11-donation-${k} cnui11-mission-panel"><header class="cnui11-donation-heading"><span class="cnui11-donation-label">${BRAND[k]} · MISSION</span><span class="cnui11-donation-price">${currency}</span></header><div class="cnui11-mission-content"><div class="cnui11-mission-title">${html(o.title)}</div>${o.notes.slice(0,6).filter(Boolean).map(n=>`<div class="cnui11-mission-note">${html(n)}</div>`).join('')}<div class="cnui11-mission-footer"><span class="cnui11-mission-unit">${units}</span><span class="cnui11-mission-clock">남은 시간 <b>${clockFmt(o.timer)}</b></span></div><div class="cnui11-mission-meta">${o.proposer?`<span class="cnui11-mission-proposer">제안자 ${html(o.proposer)}</span>`:''}<span class="cnui11-mission-state">${state}</span></div>${settle}</div></section>`;}
    function renderMissions(text){if(!text.includes('[미션도네이션(')&&!text.includes('[미션추가후원('))return text;
      let pieces=splitLines(text),result=[],group=null;function flush(){if(group){result.push(missionHTML(group)+'\n');group=null;}}
      for(let part of pieces){let l=trim(part),m=parseMission(l);
        if(m&&enabled('streaming',m.kind)){
          if(group&&(group.kind!==m.kind||group.title!==m.title||(['성공','실패'].includes(group.status)&&group.status!==m.status)))flush();
          if(!group)group=m;
          else{group.amount=m.add?group.amount+m.amount:m.amount;if(m.timer!==null)group.timer=m.timer;if(m.proposer)group.proposer=m.proposer;if(m.status!=='진행중')group.status=m.status;group.notes.push(...m.notes);}
        }else if(group&&/^\[미션내용:[^\]]+\]$/.test(l)){group.notes.push(l.slice('[미션내용:'.length,-1));}
        else {flush();result.push(part);}}
      flush();return result.join('');}
    function renderGoalLine(raw){let m=/^\[도네이션바\(([^)]+)\)\|([^\]]+)\]$/.exec(trim(raw));if(!m)return null;
      let k=GOAL_ALIASES[m[1].trim()];if(!k||!enabled('streaming',k))return null;
      let z=/^(.*?)\s*:\s*(.*?)\s*\/\s*(.+)$/.exec(m[2]);if(!z||!z[1].trim())return null;
      let cur=num(z[2]),target=num(z[3]);if(!Number.isFinite(cur)||!Number.isFinite(target)||cur<0||target<=0)return null;
      let pct=Math.min(100,Math.max(0,cur/target*100)),ps=pct>0&&pct<1?Number(pct.toFixed(2)).toString():pct.toFixed(0);
      let money=k==='twitch'?`$${fmtd(cur)} / $${fmtd(target)} USD`:`${fmt(cur)}원 / ${fmt(target)}원`;
      let unit=k==='soop'?`${fmt(cur/100)} / ${fmt(target/100)} 별풍선`:k==='chzzk'?`${fmt(cur)} / ${fmt(target)} 치즈`:k==='twitch'?`${fmt(cur*100)} / ${fmt(target*100)} 비트`:'슈퍼챗 · 원화 후원';
      return `<section class="cnui11-donation-card cnui11-donation-track cnui11-donation-goal cnui11-donation-${k}"><header class="cnui11-donation-heading"><span class="cnui11-donation-label">${BRAND[k]} · DONATION GOAL</span><span class="cnui11-donation-price">${ps}%</span></header><div class="cnui11-donation-track-body"><div class="cnui11-donation-track-title">${html(z[1].trim())}</div><div class="cnui11-donation-track-money">${money}</div><div class="cnui11-donation-track-progress" role="progressbar" aria-label="후원 목표" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${ps}"><div class="cnui11-donation-track-fill" style="width:${ps}%;"></div></div><div class="cnui11-donation-track-meta"><span>${unit}</span><span>누적 후원 현황</span></div></div></section>`;}
    function renderGoals(text){if(!text.includes('[도네이션바('))return text;return splitLines(text).map(part=>{let r=renderGoalLine(part.trim());return r===null?part:r+(part.endsWith('\n')?'\n':'');}).join('');}
    function liveKind(s){let m=/^\[([^\[\]]+)\]$/.exec(trim(s));if(!m)return null;let h=/^(.*?)\s+(.+)$/.exec(m[1]);if(!h)return null;
      let mode=h[2].toLowerCase().replace(/\s/g,'');if(!['방송chat','방송채팅','방송채팅창','livechat','라이브chat','라이브채팅','라이브채팅창','실시간채팅','스트림채팅','streamchat'].includes(mode))return null;
      return LIVE_ALIASES[h[1].trim()]||null;}
    const livePart=s=>/^\[[^\[\]:]+:[^\n]*\]$/.test(trim(s))||/^\[(도네이션(?:\(|바\(|:)|구독\(|멤버십\()/u.test(trim(s))||/^<(?:section|div) class="cnui11-(?:donation-card|sub-alert)/.test(trim(s));
    function renderLive(text){if(!/방송\s*CHAT|Live\s*Chat|Stream\s*Chat|방송\s*채팅|LIVECHAT|라이브\s*채팅|실시간\s*채팅/i.test(text))return text;
      let arr=splitLines(text),out=[];for(let i=0;i<arr.length;){let k=liveKind(arr[i]);if(!k||!enabled('streaming',k)||i===arr.length-1){out.push(arr[i++]);continue;}
        let body='',j=i+1;while(j<arr.length){let s=trim(arr[j]);if(!s){let n=j+1;while(n<arr.length&&!trim(arr[n]))n++;if(n<arr.length&&livePart(arr[n])){j=n;continue;}break;}
          if(!livePart(s))break;
          if(/^<(?:section|div) class="cnui11-(?:donation-card|sub-alert)/.test(s)){
            let tag=s.startsWith('<section')?'section':'div',count=0,whole='',done=false;
            for(let z=j;z<arr.length;z++){let part=arr[z];whole+=part;const open=(part.match(new RegExp(`<${tag}(?:\\s|>)`,'g'))||[]).length;
              const close=(part.match(new RegExp(`</${tag}(?:\\s|>)`,'g'))||[]).length;count+=open-close;if(count===0){body+=whole;j=z+1;done=true;break;}}
            if(!done)break;
          }else{body+=arr[j];j++;}}
        if(body){if(!body.endsWith('\n'))body+='\n';out.push(`<div class="cnui11-stream-box cnui11-live-${k} cnui11-has-live-heading">\n<header class="cnui11-live-heading"><span class="cnui11-live-status">● LIVE</span><span class="cnui11-live-brand">${STREAM_BRAND[k]}</span><span class="cnui11-live-viewers">CHAT</span></header>\n${body}<!--CNUI11_LIVE_END-->\n</div>\n`);i=j;}
        else out.push(arr[i++]);}
      return out.join('');}
    const rxList=LEGACY_REGEX.map(x=>({name:x.comment, pattern:new RegExp(x.in,x.flag||'g'),replacement:x.out,type:x.type,enabled:x.ableFlag!==false}));
    function resolveLegacyMacros(s){
      // Legacy 1.1 regex replacements contain Risu CBS arithmetic and RNG placeholders.
      // Plugin display hooks do not evaluate these; resolve their bounded, known subset here.
      if(!s.includes('{{'))return s;
      let counter=0;
      for(let pass=0;pass<12&&s.includes('{{');pass++){
        let changed=false;
        s=s.replace(/\{\{([^{}]*?)\}\}/g,(original,expr)=>{
          let [cmd,...args]=expr.split('::');let value=null;
          const toNum=x=>Number(x)||0;
          if(cmd==='replace')value=String(args[0]||'').split(args[1]||'\u0000').join(args[2]||'');
          else if(cmd==='calc'){
            let term=(args.join('::')||'').replace(/\s+/g,'');
            let m=/^(-?\d+(?:\.\d+)?)([+*/-])(-?\d+(?:\.\d+)?)$/.exec(term);
            if(m){let a=+m[1],b=+m[3];value=m[2]==='+'?a+b:m[2]==='-'?a-b:m[2]==='*'?a*b:b!==0?a/b:0;}
            else if(/^-?\d+(?:\.\d+)?$/.test(term))value=+term;
          }
          else if(cmd==='floor')value=Math.floor(toNum(args[0]));
          else if(cmd==='min')value=Math.min(...args.map(toNum));
          else if(cmd==='max')value=Math.max(...args.map(toNum));
          else if(cmd==='greater')value=toNum(args[0])>toNum(args[1])?'1':'0';
          else if(cmd==='randint'){
            let a=toNum(args[0]),b=toNum(args[1]);if(b<a)[a,b]=[b,a];value=a+(hash('macro|'+(++counter)+'|'+expr)%Math.max(1,b-a+1));
          }else if(cmd==='random'){const list=args.filter(Boolean);value=list.length?list[hash('macro|'+(++counter)+'|'+expr)%list.length]:'';}
          if(value===null||value===undefined||!Number.isFinite(Number(value))&&typeof value==='number')return original;
          changed=true;return String(value);
        });
        if(!changed)break;
      }
      return s;
    }
    function regexAllowed(index){
      const rule={0:['streaming','chzzk'],1:['streaming','soop'],2:['streaming','youtube'],3:['streaming','twitch'],4:['streaming','kick'],5:['streaming','tiktok'],6:['streaming','virtual'],7:['streaming','virtual'],
        10:['streaming','youtube'],11:['streaming','soop'],12:['streaming','chzzk'],13:['streaming','twitch'],14:['streaming','youtube'],15:['streaming','soop'],16:['streaming','chzzk'],17:['streaming','twitch'],
        18:['streaming','twitch'],19:['streaming','twitch'],20:['streaming','soop'],21:['streaming','chzzk'],22:['streaming','virtual'],
        23:['streaming','chzzk'],24:['streaming','chzzk'],25:['streaming','soop'],26:['streaming','soop'],27:['streaming','twitch'],28:['streaming','youtube'],
        29:['community','dc'],30:['community','arca'],31:['social','x'],32:['social','youtube'],33:['community','fm'],34:['social','instagram'],35:['social','patreon'],36:['social','rplay'],37:['social','pornhub'],38:['social','onlyfans'],
        39:['community','fourchan'],40:['community','reddit'],41:['community','achan'],42:['social','x'],43:['social','x'],44:['social','youtube'],45:['social','youtube'],46:['community','fm'],47:['community','fm'],
        52:['community','fourchan'],53:['community','reddit'],54:['community','achan'],
        55:['messenger','kakao'],56:['messenger','telegram'],57:['messenger','instagramdm'],58:['messenger','xdm'],59:['messenger','ai'],60:['messenger','ai'],61:['messenger','ai'],62:['messenger','ai'],63:['messenger','discord'],64:['messenger','whatsapp'],65:['messenger','general']};
      if(index===68||index===69)return enabled('streaming','virtual');
      if(index>=59&&index<=62)return enabled('messenger','ai')&&selectedPlatform(['chatgpt','gemini','claude','grok'][index-59]);
      const setting=rule[index];return !setting||enabled(setting[0],setting[1]);
    }
    function applyRegex(text){let s=text;for(let i=0;i<rxList.length;i++){
      const r=rxList[i];if(!r.enabled||r.type!=='editdisplay'||!regexAllowed(i))continue;
      try{s=s.replace(r.pattern,r.replacement);}catch(e){console.warn('[CNUI] Legacy regex skipped:',r.name,e);}}
      if(!s.includes('cnui11-'))return s;
      s=resolveLegacyMacros(s);
      // Replacement math returns bare integers, format only UI-owned donation currencies.
      s=s.replace(/(<span class="cnui11-donation-unit">)([^<]*)(<\/span>)/g,(_,a,b,c)=>a+b.replace(/\b\d{4,}\b/g,v=>Number(v).toLocaleString('en-US'))+c);
      if(config.svgBadges){
        const star='<i class="cnui-sp cnui-sp-badge-star" aria-hidden="true"></i>';
        s=s.replace(/(<span class="cnui11-chat-badge[^>]*>)[★◆☆](<\/span>)/g,(_,a,b)=>a+star+b);
      }
      return s;
    }
    function render(input){if(typeof input!=='string'||input.length>220000||!input.includes('['))return input;
      if(/\bclass\s*=\s*["'][^"']*(?:cnui11-|cnui11-|icui12-|cnui12-|x-risu-(?:cnui|icui))/i.test(input))return input;
      const normalized=input.replace(/\r\n?/g,'\n');
      let data=normalized;
      // Each step runs only in its relevant syntax scope. Ordinary prose and other modules are retained.
      data=renderGoals(data);data=renderMissions(data);data=renderLive(data);data=renderLists(data);
      const output=applyRegex(data);
      return output===normalized?input:output;
    }
    return {render,community:{parsePost,renderBoard}};
  })();

