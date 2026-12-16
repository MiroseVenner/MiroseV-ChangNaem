  // All community headers, lists and details take this single dispatch path.
  // Non-community content continues through the original 1.2.5 display pipeline.
  const CNUI_DC_KEYS = new Set(['dc','dcminor','dcmini']);
  const CNUI_COMMUNITY_END = CNUI_COMMUNITY_END_RE;
  const CNUI_OTHER_HEADER = /^\[(?:도네이션(?:바)?\(|미션도네이션\(|미션추가후원\(|미션내용:|구독\(|멤버십\(|라이브채팅\|)/i;
  function communityHeader(raw) {
    const meta=detectHeader(raw);
    if(!meta || !['board','post'].includes(meta.type))return null;
    const fields=meta.raw.split('|').map(v=>v.trim());
    if(!fields[1])return {...meta,valid:false};
    let k=meta.k,section=fields[1];
    const namedDc=CNUI_DC_KEYS.has(k);
    const explicit=/(?:\s*)\((ofc|my|min)\)$/i.exec(section);
    if(namedDc){
      if(explicit){
        const target={ofc:'dc',my:'dcminor',min:'dcmini'}[explicit[1].toLowerCase()];
        // An explicit legacy gallery-type header may not contradict its suffix.
        if(fields[0]!=='디시인사이드'&&fields[0]!=='디시'&&k!==target)return {...meta,valid:false};
        k=target;section=section.slice(0,explicit.index).trim();
      }else if(k==='dc')k='dcminor';
      section=section.replace(/(?:\s*갤러리)+\s*$/,'').trim()||section;
    }else if(k==='arca')section=section.replace(/(?:\s*채널)+\s*$/,'').trim()||section;
    const options=fields.slice(2);
    const post=options.find(v=>/^(게시글|Post)\s*[:：]/i.test(v));
    const search=options.find(v=>/^(검색|서치|Search)\s*[:：]/i.test(v));
    const clock=options.find(v=>/^(시각|기준시각|clock)\s*[:：]/i.test(v));
    const pace=options.some(v=>/^(한산|저속|slow|niche)$/i.test(v))?'slow':
      options.some(v=>/^(활발|고속|fast|popular)$/i.test(v))?'fast':
      /팬|개인|소규모|마이너/.test(section)?'slow':'fast';
    const allowed=options.every(v=>v==='관리'||/^(게시글|Post|검색|서치|Search|시각|기준시각|clock)\s*[:：]/i.test(v)||
      /^(활발|한산|고속|저속|fast|slow|popular|niche|오늘|금일|today|시간)$/i.test(v));
    return {...meta,k,section,pace,clock:clock?.split(/[:：]/).slice(1).join(':').trim()||'',
      search:search?.split(/[:：]/).slice(1).join(':').trim()||'',
      today:options.some(v=>/^(오늘|금일|today|시간)$/i.test(v)),
      postTitle:post?.split(/[:：]/).slice(1).join(':').trim()||'',
      type:post?'post':'board',manage:options.includes('관리'),valid:allowed&&!!section&&(!post||!!post.split(/[:：]/).slice(1).join(':').trim())};
  }
  function communityAllowed(meta){return !!(meta.valid&&enabled('community',meta.k));}
  function communityPlainText(s,query){
    const raw=String(s||'');let found=false;
    const formatted=raw.replace(/\{\|([^|]+)\|\}/g,(_,match)=>{found=true;return '\x02'+match+'\x03';});
    let out=esc(formatted).replace(/\x02([^\x03]+)\x03/g,(_,match)=>`<mark class="cnui11-search-hit cnui12-search-mark">${match}</mark>`);
    if(!found&&query){const idx=raw.toLocaleLowerCase().indexOf(query.toLocaleLowerCase());
      if(idx>=0)out=esc(raw.slice(0,idx))+`<mark class="cnui11-search-hit cnui12-search-mark">${esc(raw.slice(idx,idx+query.length))}</mark>`+esc(raw.slice(idx+query.length));}
    return out;
  }
  function communityText(s,query){
    return formatWithForeignEmbeds(s,seg=>communityPlainText(seg,query));
  }
  function communityModerator(meta,post=false){
    if(!meta.manage)return '';
    const dc=CNUI_DC_KEYS.has(meta.k),name=dc?'갤러리':meta.k==='naver'?'카페':meta.k==='arca'?'채널':'게시판';
    const options=post?['공지 지정','글 이동','글 삭제','작성자 관리','댓글 관리']:['공지 지정','글 선택','글 이동','글 삭제','이용자 관리','댓글 관리'];
    return `<details class="cnui-mod-details" open><summary class="cnui-mod-summary">⚙ ${esc(name)} 관리 (접기/펼치기)</summary><div class="cnui11-soc-mod-panel cnui-community-admin" aria-label="${esc(name)} 관리자 보기"><div class="cnui-community-actions">${options.map(x=>`<span class="cnui11-soc-mod-action cnui-community-action">${esc(x)}</span>`).join('')}</div><small>역할극용 화면 표시 · 실제 사이트 및 데이터 변경 없음</small></div></details>`;
  }
  // New 0.1.2.x boards use the 1.1 board DOM contract, not a second
  // cnui12 table renderer. Existing 1.1 CSS remains usable as a fallback.
  function legacyCommunityBoard(meta,posts){
    const k=meta.k;
    const brand=k==='naver'?'<i class="cnui-sp cnui-sp-wc-naver-leaf" aria-hidden="true"></i>NAVER CAFE':'RULIWEB';
    const tabs=k==='naver'?['전체글','인기글','공지','카페정보']:['전체글','베스트','공지'];
    const search=meta.search?`<div class="cnui11-soc-search-banner cnui-community-search">⌕ 검색: ${esc(meta.search)}${meta.today?' · 오늘':''}</div>`:'';
    const body=posts.map((p,i)=>{
      const count=p.comments??0;
      const hot=/^(념글|개념글|포텐)$/.test(p.category)||count>=45;
      const stat=boardNumbers(count,k,p.title+p.author,hot);
      const date=meta.clock||`${String(15-i%12).padStart(2,'0')}:${String(hash(p.title)%60).padStart(2,'0')}`;
      const notice=p.category==='공지';
      const category=p.category||'일반';
      const no=notice?'공지':fmt(100000+hash(p.author+p.title)%800000);
      const authorCell=k==='naver'
        ? `${/매니저|관리자|운영자|스탭/.test(p.author)?'<span class="cnui-kr-grade">매니저</span>':notice?'<span class="cnui-kr-grade">스탭</span>':'<span class="cnui-kr-grade">열심</span>'}${esc(p.author)}`
        : esc(p.author);
      const tagCell=k==='ruli'?`<span class="cnui-ruli-tag">${esc(category)}</span>`:`[${esc(category)}]`;
      return `<tr class="cnui11-soc-post${notice?' cnui11-soc-pinned cnui-community-notice':''}"><td class="cnui11-soc-post-id cnui11-soc-id-explicit">${no}</td><td class="cnui11-soc-post-tag">${tagCell}</td><td class="cnui11-soc-post-title cnui-community-row-title">${p.picture?'<span class="cnui11-soc-post-picture">🖼</span>':''}<span class="cnui11-soc-post-title-text">${communityText(p.title,meta.search)}</span><span class="cnui11-soc-comments">${count}</span></td><td class="cnui11-soc-post-author">${authorCell}</td><td class="cnui11-soc-post-time">${esc(date)}</td><td>${fmt(stat.v)}</td><td>${fmt(stat.likes)}</td></tr>`;
    }).join('');
    const cols=['번호','분류','제목','작성자','작성일','조회','추천'];
    const classes=['id','tag','title','author','time','views','likes'];
    const heads=cols.map((v,i)=>`<th class="cnui11-soc-col-${classes[i]}">${v}</th>`).join('');
    return `<section class="cnui11-soc-board cnui11-soc-${k} cnui-community-legacyboard"><header class="cnui11-soc-board-head"><div class="cnui11-soc-board-brand">${brand}</div><h3>${esc(meta.section)}</h3><small>${k==='naver'?'카페 게시판':'커뮤니티 게시판'}</small></header><nav class="cnui11-soc-board-tabs">${tabs.map((t,i)=>`<span${i===0?' class="cnui11-soc-selected"':''}>${t}</span>`).join('')}</nav>${search}<div class="cnui11-soc-board-overflow cnui-community-table-scroll"><table class="cnui11-soc-board-table"><thead><tr>${heads}</tr></thead><tbody>${body}</tbody></table></div><div class="cnui11-soc-board-foot">${k==='naver'?'카페 글 목록':'게시판 글 목록'}</div></section>`;
  }
  function communityList(meta,lines){
    if(KR_COMMUNITY_EXT_KEYS.has(meta.k))return renderKrCommunityExtBoard(meta,lines);
    if(meta.k==='reddit'||meta.k==='fourchan'||meta.k==='achan'){
      const worldHtml=renderWorldCommunityBoard(meta,lines);
      if(!worldHtml)return null;
      return `<div class="cnui-community cnui-community-${meta.k}">${worldHtml}${communityModerator(meta)}</div>`;
    }
    const base=CNUI_DC_KEYS.has(meta.k)?'dc':meta.k==='fourchan'?'four':meta.k;
    const rows=[];
    for(const raw of lines){
      const parsed=LEGACY_ENGINE.community.parsePost(raw,base);
      if(!parsed)return null;
      rows.push(parsed);
    }
    if(!rows.length)return null;
    let rendered;
    if(['dc','arca','fm'].includes(base)){
      const legacyMeta={key:base,board:meta.section,pace:meta.pace,query:meta.search,today:meta.today,clock:meta.clock};
      rendered=LEGACY_ENGINE.community.renderBoard(legacyMeta,rows);
      if(base==='dc')rendered=rendered.replace('<small>ⓜ</small>',meta.k==='dc'?'':meta.k==='dcmini'?'<small>MINI</small>':'<small>ⓜ</small>');
    }else if(base==='naver'||base==='ruli'){
      rendered=legacyCommunityBoard(meta,rows);
    }else return null;
    const type=meta.k==='dc'?'정식 갤러리':meta.k==='dcminor'?'마이너 갤러리':meta.k==='dcmini'?'미니 갤러리':'';
    return `<div class="cnui-community cnui-community-${meta.k}">${type?`<div class="cnui-community-type">dcinside · ${type}</div>`:''}${rendered}${communityModerator(meta)}</div>`;
  }
  // v0.9.4: recover LLM-merged single-line replies (e.g. "- A: ... B(고정): ... A: ...")
  // and creative reply prefixes ("ㄴ ", "↳ ", "Re: ", "답글: ") without breaking normal prose.
  const CNUI_INLINE_BADGE_SPEAKER_RE = /(?:^|\s)([^\s:：()\[\]<>]{1,18}\((?:고정|반고정|유동|파딱|주딱|완장|매니저|부매니저|스탭|운영자|관리자|글쓴이|익명\d*|\d{1,3}\.\d{1,3})\))\s*[:：]\s+(?=\S)/g;
  const CNUI_INLINE_MARKER_SPEAKER_RE = /\s+(?:--|ㄴ|↳|→)\s+([^:：\r\n\[\]<>]{1,28})\s*[:：]\s+(?=\S)/g;

  function _cnuiBracketRanges(str){
    const ranges=[];
    let depth=0,start=-1;
    for(let i=0;i<str.length;i++){
      const ch=str[i];
      if(ch==='['||ch==='［'){if(depth===0)start=i;depth++;}
      else if((ch===']'||ch==='］')&&depth>0){depth--;if(depth===0&&start>=0){ranges.push([start,i+1]);start=-1;}}
    }
    return ranges;
  }

  function cnuiSplitInlineCommunityReplies(firstAuthor, firstReply, text, seedAuthors){
    const raw=String(text||'');
    if(!raw||raw.length<12)return [{reply:firstReply,author:firstAuthor,text:raw}];
    const brackets=_cnuiBracketRanges(raw);
    const inBracket=pos=>brackets.some(([s,e])=>pos>=s&&pos<e);
    const hits=[];
    const addHit=(start,end,author)=>{
      if(start<=0||inBracket(start))return;
      if(hits.some(h=>!(end<=h.start||start>=h.end)))return;
      hits.push({start,end,author:author.trim()});
    };

    CNUI_INLINE_BADGE_SPEAKER_RE.lastIndex=0;
    let m;
    while((m=CNUI_INLINE_BADGE_SPEAKER_RE.exec(raw))){
      const leadSpace=/^\s/.test(m[0])?1:0;
      const start=m.index+leadSpace;
      if(start>0)addHit(start,m.index+m[0].length,m[1]);
    }
    CNUI_INLINE_MARKER_SPEAKER_RE.lastIndex=0;
    while((m=CNUI_INLINE_MARKER_SPEAKER_RE.exec(raw))){
      addHit(m.index,m.index+m[0].length,m[1]);
    }

    const known=new Set();
    const pushAuthor=a=>{
      const clean=String(a||'').trim();
      if(clean.length>=2)known.add(clean);
      const base=clean.replace(/\([^()]*\)$/,'').trim();
      if(base.length>=2)known.add(base);
    };
    pushAuthor(firstAuthor);
    for(const a of seedAuthors||[])pushAuthor(a);
    for(const h of hits)pushAuthor(h.author);

    if(known.size){
      const names=[...known].sort((a,b)=>b.length-a.length).map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
      const knownRe=new RegExp(`\\s+(${names.join('|')})\\s*[:：]\\s+(?=\\S)`,'g');
      while((m=knownRe.exec(raw))){
        if(/^(?:https?|ftp)$/i.test(m[1]))continue;
        addHit(m.index,m.index+m[0].length,m[1]);
      }
    }

    if(!hits.length)return [{reply:firstReply,author:firstAuthor,text:raw}];
    hits.sort((a,b)=>a.start-b.start);
    const out=[];
    const headText=raw.slice(0,hits[0].start).trim();
    out.push({reply:firstReply,author:firstAuthor,text:headText});
    for(let i=0;i<hits.length;i++){
      const segEnd=i+1<hits.length?hits[i+1].start:raw.length;
      const segText=raw.slice(hits[i].end,segEnd).trim();
      if(segText)out.push({reply:true,author:hits[i].author,text:segText});
    }
    return out;
  }

  function cnuiParseCommunityCommentLine(trimmed, postAuthor, comments){
    if(!trimmed)return true;
    if(parseCnuiIllustTag(trimmed,{allowLegacy:true})){
      if(comments.length){comments[comments.length-1].text+='\n'+trimmed;return true;}
      return false;
    }
    let reply=false,author='',text='';
    let m=/^(--?)\s+([^:：]+)\s*[:：]\s*(.*)$/.exec(trimmed);
    if(m){
      reply=m[1]==='--';author=m[2].trim();text=m[3];
    }else if((m=/^(?:ㄴ|↳|→|Re\s*[:：]|답글\s*[:：]|대댓글\s*[:：])\s*([^:：\r\n]{1,36})\s*[:：]\s*(.*)$/i.exec(trimmed))){
      reply=true;author=m[1].trim();text=m[2];
    }else if((m=/^[•●◦*]\s+([^:：\r\n]{1,36})\s*[:：]\s*(.*)$/.exec(trimmed))){
      reply=false;author=m[1].trim();text=m[2];
    }else{
      return false;
    }
    if(!author)return false;
    const seeds=[postAuthor];
    for(let i=Math.max(0,comments.length-6);i<comments.length;i++)seeds.push(comments[i].author);
    const split=cnuiSplitInlineCommunityReplies(author,reply,text,seeds);
    for(const item of split)comments.push(item);
    return true;
  }

  function cnuiRenderCommunityCommentBody(text, meta, ordRef){
    const raw=String(text||'');
    const search=meta?.search||'';
    const platformId=meta?.k||'general';
    const ref=ordRef||{n:100};
    if(cnuiHasIllustCandidate(raw)&&typeof CNUI_ILLUST_TAG_RE!=='undefined'){
      const re=cnuiIllustScanRe();
      let cursor=0,out='',m;
      while((m=re.exec(raw))){
        if(!m[0].includes('🖼')&&!parseCnuiIllustTag(m[0],{allowLegacy:true}))continue;
        const before=raw.slice(cursor,m.index);
        if(before)out+=formatWithForeignEmbeds(before,seg=>communityPlainText(seg,search).replace(/\r?\n/g,'<br>'));
        out+=renderCnuiIllustSlot(m[0],{platformId,layout:'inline',defaultRatio:'mild_wide',ordinal:ref.n++});
        cursor=m.index+m[0].length;
      }
      if(cursor>0){
        const tail=raw.slice(cursor);
        if(tail)out+=formatWithForeignEmbeds(tail,seg=>communityPlainText(seg,search).replace(/\r?\n/g,'<br>'));
        return out;
      }
    }
    return formatWithForeignEmbeds(raw,seg=>communityPlainText(seg,search).replace(/\r?\n/g,'<br>'));
  }

  function cnuiParsePostDetailLines(lines, opts = {}){
    const allowImplicitBody=!!opts.allowImplicitBody;
    let author='',stamp='',category='',location='',likes='',cert='';
    const bodyLines=[];
    const comments=[];
    let inComments=false,sawBody=false,sawComments=false;
    for(let idx=0;idx<lines.length;idx++){
      const line=String(lines[idx]??'').trimEnd();
      const trimmed=line.trim();
      if(!inComments&&!sawBody){
        if(!trimmed)continue;
        if(/^작성자\s*[:：]/.test(trimmed)){author=trimmed.split(/[:：]/).slice(1).join(':').trim();continue;}
        if(/^(?:시각|시간|작성일)\s*[:：]/.test(trimmed)){stamp=trimmed.split(/[:：]/).slice(1).join(':').trim();continue;}
        if(/^(?:분류|말머리)\s*[:：]/.test(trimmed)){category=trimmed.split(/[:：]/).slice(1).join(':').trim();continue;}
        if(/^위치\s*[:：]/.test(trimmed)){location=trimmed.split(/[:：]/).slice(1).join(':').trim();continue;}
        if(/^(?:좋아요|공감)\s*[:：]/.test(trimmed)){likes=trimmed.split(/[:：]/).slice(1).join(':').trim();continue;}
        if(/^인증\s*[:：]/.test(trimmed)){cert=trimmed.split(/[:：]/).slice(1).join(':').trim();continue;}
      }
      if(/^본문\s*[:：]/.test(trimmed)){
        sawBody=true;
        inComments=false;
        const inline=trimmed.split(/[:：]/).slice(1).join(':').trim();
        if(inline)bodyLines.push(inline);
        continue;
      }
      if(/^\[댓글\]$/i.test(trimmed)){
        inComments=true;
        sawComments=true;
        continue;
      }
      if(inComments){
        if(!trimmed)continue;
        const emb=consumeForeignEmbedLines(lines,idx);
        if(emb){
          if(comments.length)comments[comments.length-1].text+='\n'+emb.raw;
          else bodyLines.push(emb.raw);
          idx=emb.endIdx;
          continue;
        }
        if(!cnuiParseCommunityCommentLine(trimmed,author,comments)){
          if(opts.strictComments!==false&&!allowImplicitBody)return null;
          if(comments.length)comments[comments.length-1].text+='\n'+trimmed;
        }
      }else if(sawBody||allowImplicitBody){
        if(!sawBody&&!trimmed)continue;
        if(!sawBody)sawBody=true;
        if(parseCnuiIllustTag(trimmed,{allowLegacy:true})){
          bodyLines.push(trimmed);
          continue;
        }
        const emb=consumeForeignEmbedLines(lines,idx);
        if(emb){bodyLines.push(emb.raw);idx=emb.endIdx;continue;}
        bodyLines.push(line);
      }else if(trimmed){
        return null;
      }
    }
    return {author,stamp,category,location,likes,cert,bodyLines,comments,sawBody,sawComments};
  }

  function isCnuiPostStartHeader(line){
    const s=String(line||'').trim();
    if(!s||(!s.includes('[')&&!s.includes('［')))return false;
    if(communityHeader(s)?.type==='post')return true;
    if(typeof socParseHeader==='function'&&socParseHeader(s)?.detail)return true;
    if(typeof parseFandomBlogHeader==='function'){
      const fb=parseFandomBlogHeader(s);
      if(fb&&fb.fields.some(f=>/^(?:게시글|포스트|Post)\s*[:：=]/i.test(f)))return true;
    }
    if(typeof parseDarkwebHeader==='function'){
      const dw=parseDarkwebHeader(s);
      if(dw&&dw.key==='dwforum'&&dw.fields.some(f=>/^(?:게시글|스레드|Post)\s*[:：=]/i.test(f)))return true;
    }
    if(typeof parseCommerceHeader==='function'){
      const com=parseCommerceHeader(s);
      if(com&&com.kind==='karrot-life'&&com.fields.some(f=>/^(?:게시글|Post)\s*[:：=]/i.test(f)))return true;
    }
    return false;
  }

  function cnuiRenderDomesticAuthor(raw, k, opts = {}){
    const s=String(raw||'').trim();
    if(CNUI_DC_KEYS.has(k)){
      let name=s,badge='',ipHtml='';
      const ipm=/^(.*?)\s*\((\d{1,3}\.\d{1,3})\)\s*$/.exec(name);
      if(ipm){
        name=ipm[1].trim()||'ㅇㅇ';
        ipHtml=`<span class="cnui-cd-ip">(${esc(ipm[2])})</span>`;
      }else{
        const dcOpts=[['주딱','chief','◆'],['파딱','sub','◆'],['고정','fixed','●'],['반고정','semi','◆']];
        for(const [lbl,style,icon] of dcOpts){
          if(name.includes('('+lbl+')')){
            name=name.replace('('+lbl+')','').trim()||lbl;
            badge=`<span class="cnui11-soc-dc-badge cnui11-soc-dc-${style}">${icon}</span>`;
            break;
          }
        }
        if(!badge&&/\(유동\)/.test(name)){
          name=name.replace(/\(유동\)/,'').trim()||'ㅇㅇ';
          const h=hash(s);
          ipHtml=`<span class="cnui-cd-ip">(${110+(h%113)}.${10+((h>>>8)%235)})</span>`;
        }else if(!badge&&name==='ㅇㅇ'){
          badge='<span class="cnui11-soc-dc-badge cnui11-soc-dc-semi">◆</span>';
        }
      }
      return `${badge}${esc(name)}${ipHtml}`;
    }
    if(k==='arca'){
      let name=s,badge='';
      const arcaOpts=[['주딱','is-chief','★ 주딱'],['파딱','is-sub','★ 파딱'],['반고정','is-semi','● 반고정'],['고정','is-semi','● 고정']];
      for(const [lbl,cls,txt] of arcaOpts){
        if(name.includes('('+lbl+')')){
          name=name.replace('('+lbl+')','').trim()||lbl;
          badge=`<span class="cnui-cd-arca-badge ${cls}">${txt}</span>`;
          break;
        }
      }
      return `${badge}${esc(name)}`;
    }
    if(k==='naver'){
      let name=s,rank='';
      const rm=/^(.*?)\s*\((매니저|부매니저|스탭|스태프|운영자|관리자|열심|성실|일반|새싹)\)\s*$/.exec(name);
      if(rm){
        name=rm[1].trim()||rm[2];
        rank=/매니저|운영자|관리자/.test(rm[2])?'매니저':/스탭|스태프/.test(rm[2])?'스탭':'열심';
      }else if(/매니저|관리자|운영자/.test(name)){
        rank='매니저';
      }else if(/스탭|스태프/.test(name)){
        rank='스탭';
      }else{
        rank='열심';
      }
      const avHtml=opts.withAvatar
        ? `<span class="cnui-cd-nv-av" aria-hidden="true">${esc((name.slice(0,1)||'카').toUpperCase())}</span>`
        : '';
      return `${avHtml}<span class="cnui-kr-grade">${esc(rank)}</span>${esc(name)}`;
    }
    if(k==='ruli'){
      let name=s,lvHtml='';
      const lvm=/^(.*?)\s*\(\s*((?:Lv\.?|레벨)\s*\d{1,3}|\d{1,5}\s*일)\s*\)\s*$/i.exec(name);
      if(lvm){
        name=lvm[1].trim()||'루리유저';
        const lvTxt=lvm[2].replace(/^레벨\s*/i,'Lv.').replace(/^lv\.?\s*/i,'Lv.');
        lvHtml=`<span class="cnui-cd-ruli-lv">${esc(lvTxt)}</span>`;
      }else if(opts.defaultLevel){
        lvHtml=`<span class="cnui-cd-ruli-lv">Lv.${12+(hash(name)%78)}</span>`;
      }
      return `${lvHtml}${esc(name)}`;
    }
    return esc(s);
  }

  function cnuiExtractPostCategory(rawTitle, explicitCat, k){
    let title=String(rawTitle||'').trim();
    let cat=String(explicitCat||'').trim();
    if(!cat&&!/^\[🖼/.test(title)){
      const m=/^\[([^\]\r\n]{1,12})\]\s*/.exec(title);
      if(m){
        const cand=m[1].trim();
        const allow=CNUI_DC_KEYS.has(k)
          ? /^(?:념글|개념글|공지|일반|정보|질문|짤|후기|창작|잡담|유머|스포|번역|리뷰)$/.test(cand)
          : k==='fm'
            ? /^(?:포텐|잡담|유머|정보|질문|공지|일반|후기|이슈|짤|게임|축구|축톡)$/.test(cand)
            : cand.length<=10;
        if(allow){
          cat=cand;
          title=title.slice(m[0].length).trim()||title;
        }
      }
    }
    if(!cat&&k==='ruli')cat='일반';
    return {title,cat};
  }

  function communityPost(meta,lines){
    if(KR_COMMUNITY_EXT_KEYS.has(meta.k))return renderKrCommunityExtPost(meta,lines);
    if((meta.k==='reddit'||meta.k==='fourchan'||meta.k==='achan')&&typeof renderWorldCommunityPost==='function')return renderWorldCommunityPost(meta,lines);
    const parsed=cnuiParsePostDetailLines(lines);
    if(!parsed||!parsed.author||!parsed.sawBody)return null;
    const {author,bodyLines:body,comments}=parsed;
    const isDc=CNUI_DC_KEYS.has(meta.k);
    const label=meta.k==='dc'?'정식 갤러리':meta.k==='dcminor'?'마이너 갤러리':meta.k==='dcmini'?'미니 갤러리':boardNames[meta.k];
    const root=hash(meta.k+'|'+meta.section+'|'+meta.postTitle+'|'+author);
    const views=20+root%2500+comments.length*21;
    const parsedLikes=parsed.likes?parseInt(parsed.likes.replace(/[^\d]/g,''),10):NaN;
    const likes=Number.isFinite(parsedLikes)?parsedLikes:(1+(root%29)+Math.floor(comments.length/3));
    const dislikes=Math.max(0,(root%11)-2);
    const postStamp=parsed.stamp||meta.clock||`${String(10+(root%14)).padStart(2,'0')}:${String(root%60).padStart(2,'0')}`;
    const postNo=1000000+(root%8900000);
    const subs=1200+(hash(meta.section)%48000);
    const {title:displayTitle,cat:postCat}=cnuiExtractPostCategory(meta.postTitle,parsed.category,meta.k);

    const commentNaiOrd={n:100};
    const commentsHtml=comments.map((item,i)=>{
      let cAuthor=item.author;
      let cText=item.text;
      let isBest=false;
      if(meta.k==='fm'||meta.k==='ruli'){
        const am=/\s*\((?:베댓|BEST)\)\s*$/i.exec(cAuthor);
        if(am){isBest=true;cAuthor=cAuthor.slice(0,am.index).trim()||cAuthor;}
        const tm=/^\s*\[(?:베댓|BEST)\]\s*/i.exec(cText);
        if(tm){isBest=true;cText=cText.slice(tm[0].length);}
      }
      const owner=cAuthor===author||item.author===author;
      const authorRendered=cnuiRenderDomesticAuthor(cAuthor,meta.k);
      const bestBadge=isBest?`<span class="cnui-cd-best-badge${meta.k==='ruli'?' is-ruli':''}">BEST</span>`:'';
      const commentBodyHtml=cnuiRenderCommunityCommentBody(cText,meta,commentNaiOrd);
      return `<div class="cnui11-soc-detail-comment cnui-community-comment${item.reply?' cnui11-soc-detail-reply cnui-community-reply':''}${isBest?' cnui-cd-cmt-best':''}"><div class="cnui11-soc-detail-comment-head cnui-community-comment-title">${bestBadge}<b>${authorRendered}</b>${owner?'<span class="cnui-community-owner">글쓴이</span>':''}<small>#${i+1}</small>${meta.manage?'<span class="cnui-community-moderation">댓글 관리</span>':''}</div><div class="cnui11-soc-detail-comment-body cnui-community-comment-body">${commentBodyHtml}</div></div>`;
    }).join('');

    const base=isDc?'dc':meta.k==='fourchan'?'four':meta.k;
    let detailHeadHtml;
    if(isDc){
      detailHeadHtml=`<h3>${esc(meta.section)}</h3><div class="cnui11-soc-board-brand">${esc(label)}</div>`;
    }else if(meta.k==='arca'){
      const chName=/채널$/.test(meta.section)?meta.section:`${meta.section} 채널`;
      detailHeadHtml=`<div class="cnui11-soc-board-brand">ARCA LIVE</div><h3>${esc(chName)}</h3><span class="cnui-cd-sub-pill">구독자 ${fmt(subs)}명</span>`;
    }else if(meta.k==='naver'){
      detailHeadHtml=`<div class="cnui11-soc-board-brand"><i class="cnui-sp cnui-sp-wc-naver-leaf" aria-hidden="true"></i>NAVER CAFE</div><h3>${esc(meta.section)}</h3><span class="cnui-cd-nv-path">카페 › ${esc(meta.section)} › 게시판</span>`;
    }else if(meta.k==='ruli'){
      detailHeadHtml=`<div class="cnui11-soc-board-brand">RULIWEB</div><h3>${esc(meta.section)}</h3><span class="cnui-cd-ruli-no">No.${postNo}</span>`;
    }else{
      detailHeadHtml=`<div class="cnui11-soc-board-brand">${esc(label)}</div><h3>${esc(meta.section)}</h3>`;
    }

    let catHtml='';
    if(postCat){
      if(meta.k==='ruli'){
        catHtml=`<span class="cnui-ruli-tag">${esc(postCat)}</span> `;
      }else{
        const isHot=/^(?:념글|개념글|포텐)$/.test(postCat);
        const isNotice=postCat==='공지';
        const platCls=meta.k==='arca'?' cnui-cd-cat-arca':meta.k==='fm'?' cnui-cd-cat-fm':'';
        catHtml=`<span class="cnui-cd-cat${platCls}${isHot?' is-hot':isNotice?' is-notice':''}">${esc(postCat)}</span> `;
      }
    }

    const postAuthorHtml=cnuiRenderDomesticAuthor(author,meta.k,{withAvatar:meta.k==='naver',defaultLevel:meta.k==='ruli'});
    const metaStatsText=meta.k==='fm'
      ? `${esc(postStamp)} · 조회 수 ${fmt(views)} · 추천 수 ${fmt(likes)} · 댓글 ${comments.length}`
      : `${esc(postStamp)} · 조회 ${fmt(views)} · 추천 ${fmt(likes)} · 댓글 ${comments.length}`;

    const bodySegs=[];
    let bodyBuf=[],bodyNaiOrd=0;
    const flushBodyBuf=()=>{
      const joined=bodyBuf.join('\n').trim();
      if(joined){
        if(cnuiHasIllustCandidate(joined)&&typeof CNUI_ILLUST_TAG_RE!=='undefined'){
          bodySegs.push(formatWithForeignEmbeds(joined,seg=>{
            const re=cnuiIllustScanRe();
            let cur=0,acc='',m;
            while((m=re.exec(seg))){
              if(!m[0].includes('🖼')&&!parseCnuiIllustTag(m[0],{allowLegacy:true}))continue;
              if(m.index>cur)acc+=esc(seg.slice(cur,m.index)).replace(/\r?\n/g,'<br>');
              acc+=renderCnuiIllustSlot(m[0],{platformId:meta.k,layout:'inline',defaultRatio:'mild_wide',ordinal:bodyNaiOrd++});
              cur=m.index+m[0].length;
            }
            if(cur<seg.length)acc+=esc(seg.slice(cur)).replace(/\r?\n/g,'<br>');
            return acc;
          }));
        }else{
          bodySegs.push(formatWithForeignEmbeds(joined,seg=>esc(seg).replace(/\r?\n/g,'<br>')));
        }
      }
      bodyBuf=[];
    };
    for(const bl of body){
      const bt=bl.trim();
      if(parseCnuiIllustTag(bt, { allowLegacy: true })){
        flushBodyBuf();
        bodySegs.push(renderCnuiIllustSlot(bt,{platformId:meta.k,layout:'inline',defaultRatio:'mild_wide',ordinal:bodyNaiOrd++}));
      }else{
        bodyBuf.push(bl);
      }
    }
    flushBodyBuf();
    const bodyHtml=bodySegs.join('');

    let reactionsInner;
    let reactionsExtraCls='';
    if(isDc){
      reactionsExtraCls=' cnui-cd-vote-wrap cnui-cd-dc-vote';
      reactionsInner=`<span class="cnui-cd-vote-btn is-up"><b>★ 개념글 추천</b><em>${fmt(likes)}</em></span><span class="cnui-cd-vote-btn is-down"><b>비추천</b><em>${fmt(dislikes)}</em></span>`;
    }else if(meta.k==='arca'){
      reactionsExtraCls=' cnui-cd-vote-wrap cnui-cd-arca-vote';
      reactionsInner=`<span class="cnui-cd-vote-btn is-up"><b>추천</b><em>${fmt(likes)}</em></span><span class="cnui-cd-vote-btn is-down"><b>비추천</b><em>${fmt(dislikes)}</em></span><span class="cnui-cd-util-bar"><span>★ 스크랩</span><span>공유</span></span>`;
    }else if(meta.k==='fm'||meta.k==='ruli'){
      reactionsExtraCls=' cnui-cd-vote-wrap';
      reactionsInner=`<span class="cnui-cd-vote-btn is-up"><b>추천</b><em>${fmt(likes)}</em></span><span class="cnui-cd-vote-btn is-down"><b>비추천</b><em>${fmt(dislikes)}</em></span>`;
    }else if(meta.k==='naver'){
      reactionsExtraCls=' cnui-cd-nv-bar';
      reactionsInner=`<span class="cnui-cd-nv-heart">♥ 좋아요 ${fmt(likes)}</span><span>💬 댓글 ${comments.length}</span><span class="cnui-cd-nv-share">공유</span>`;
    }else{
      reactionsInner=`♡ 추천 ${fmt(likes)}　·　💬 댓글 ${comments.length}`;
    }

    return `<section class="cnui11-soc-board cnui11-soc-${base} cnui11-soc-detail cnui-community cnui-community-${meta.k} cnui-community-detail"><header class="cnui11-soc-board-head cnui-community-detail-head">${detailHeadHtml}</header><article class="cnui11-soc-detail-post"><h3 class="cnui11-soc-post-title cnui11-soc-detail-title cnui-community-posttitle">${catHtml}${communityText(displayTitle,meta.search)}</h3><div class="cnui11-soc-detail-meta cnui-community-postmeta"><b class="cnui11-soc-post-author">${postAuthorHtml}</b><span>${metaStatsText}</span></div><div class="cnui11-soc-detail-body cnui-community-body">${bodyHtml}</div><div class="cnui11-soc-detail-reactions cnui-community-reactions${reactionsExtraCls}">${reactionsInner}</div></article><div class="cnui11-soc-detail-comments cnui-community-comment-heading">댓글 ${comments.length}</div>${commentsHtml||'<div class="cnui-community-empty">아직 댓글이 없습니다.</div>'}${communityModerator(meta,true)}</section>`;
  }
  function communityPart(part){
    const lines=part.match(/[^\r\n]*(?:\r\n|\n|\r)|[^\r\n]+$/g)||[];
    if(!lines.length)return part;
    const head=lines[0].replace(/[\r\n]+$/,'').trim();const meta=communityHeader(head);
    if(!meta||!communityAllowed(meta))return part;
    let end=1,html=null,closeTrail='';
    try{
      if(meta.type==='board'){
        const rows=[];
        const allowReply=meta.k==='reddit'||meta.k==='fourchan'||meta.k==='achan';
        const rowRe=allowReply?/^\s*--?\s+[^\r\n:：]+\s*[:：]\s*\S/:/^\s*-\s+[^\r\n:：]+\s*[:：]\s*\S/;
        while(end<lines.length){const l=lines[end].replace(/[\r\n]+$/,'');
          if(rowRe.test(l)){rows.push(l.trim());end++;continue;}
          if(allowReply&&rows.length){
            if(parseCnuiIllustTag(l.trim(), { allowLegacy: true })){rows[rows.length-1]+='\n'+l.trim();end++;continue;}
            const emb=consumeForeignEmbedLines(lines,end);
            if(emb){
              const nextLine=(lines[emb.endIdx+1]||'').replace(/[\r\n]+$/,'');
              if(rowRe.test(nextLine)){rows[rows.length-1]+='\n'+emb.raw;end=emb.endIdx+1;continue;}
            }
          }
          break;
        }
        html=communityList(meta,rows);
      }else{
        let close=-1;
        for(let i=1;i<lines.length;i++)if(CNUI_COMMUNITY_END.test(lines[i].trim())){close=i;break;}
        if(close<0)return part; // Missing closer: preserve only the malformed block.
        closeTrail=lines[close].replace(/[\r\n]+$/,'').trim().replace(/^\[\/게시글\]/,'');
        html=communityPost(meta,lines.slice(1,close).map(v=>v.replace(/[\r\n]+$/,'')));
        end=close+1;
      }
    }catch(error){console.warn('[CNUI] Community block preserved after rendering error',error);return part;}
    if(!html)return part;
    const newline=lines[end-1].match(/[\r\n]+$/)?.[0]||'';
    const tail=closeTrail+lines.slice(end).join('');
    // Preserve original trailing line endings and unrelated prose exactly.
    return addCompatibilityClasses(html)+newline+renderNonCommunity(tail);
  }

  // CNUI owns the new classes; retained ICUI classes are *HTML compatibility aliases*.
  // Add them only after the legacy 1.1 rules have finished (their input patterns must NOT be renamed).
  function addCompatibilityClasses(html){
    if(typeof html!=='string'||!/(?:cnui11-|cnui12-|cnui-community|cnui-chzzk|cnui-soop|cnui-general|cnui-venus-chat|cnui-yt-|cnui-kick|cnui-tt|cnui-msg|cnui-ai|cnui-soc-card|cnui-wc|cnui-mob|cnui-sf|cnui-phone|cnui-pcframe|cnui-krc|cnui-com|cnui-fb|cnui-mail|cnui-dw|cnui-pt|cnui-md|cnui-wk|cnui-sys|cnui-rt|cnui-bc|cnui-ps|cnui-lf)/.test(html))return html;
    // CommonMark HTML 블록이 내부 빈 줄(\n\n)로 끊기지 않도록 UI 루트 내부만 정리하고,
    // 블록 바깥의 일반 마크다운 문단/제목(###, ** 등) 빈 줄은 그대로 보존한다.
    const root=/<([a-z][\w:-]*)\b[^>]*\bclass\s*=\s*["'][^"']*(?:cnui11-|cnui12-|cnui-community|cnui-chzzk|cnui-soop|cnui-general|cnui-venus-chat|cnui-yt-|cnui-kick|cnui-tt|cnui-msg|cnui-ai|cnui-soc-card|cnui-wc|cnui-mob|cnui-sf|cnui-phone|cnui-pcframe|cnui-krc|cnui-com|cnui-fb|cnui-mail|cnui-dw|cnui-pt|cnui-md|cnui-wk|cnui-sys|cnui-rt|cnui-bc|cnui-ps|cnui-lf)[^"']*["'][^>]*>/ig;
    let cursor=0,out='',match;
    while((match=root.exec(html))){
      if(match.index<cursor)continue;
      const close=findBalancedHtmlEnd(html,match.index);
      if(close<0)continue;
      const before=html.slice(cursor,match.index);
      const block=collapseForeignBlankLines(html.slice(match.index,close));
      out+=before+block;
      // 닫힌 UI 블록 바로 뒤에 단일/무줄바꿈으로 일반 마크다운이 붙으면 빈 줄을 보강해 HTML 블록을 종료시킨다.
      const rest=html.slice(close);
      if(/^\r?\n(?![ \t]*(?:\r?\n|$))/.test(rest))out+='\n';
      else if(/^[^\r\n<]/.test(rest))out+='\n\n';
      cursor=close;root.lastIndex=cursor;
    }
    return out+html.slice(cursor);
  }
  // Do not turn a mixed already-rendered + raw message into an all-or-nothing skip.
  // Protect each balanced, previously generated root element instead.
  function protectExistingUi(text,render,owned=block=>block){
    const root=/<([a-z][\w:-]*)\b[^>]*\bclass\s*=\s*["'][^"']*(?:cnui11-|icui12-|cnui12-|cnui-venus-chat|cnui-yt-|cnui-kick|cnui-tt|cnui-msg|cnui-ai|cnui-soc-card|cnui-wc|cnui-mob|cnui-sf|cnui-phone|cnui-pcframe|cnui-krc|cnui-com|cnui-fb|cnui-mail|cnui-dw|cnui-pt|cnui-md|cnui-wk|cnui-sys|cnui-rt|cnui-bc|cnui-ps|cnui-lf|x-risu-(?:icui|cnui))[^"']*["'][^>]*>/ig;
    let cursor=0,out='',match;
    while((match=root.exec(text))){
      if(match.index<cursor)continue;
      const close=findBalancedHtmlEnd(text,match.index);
      if(close<0)continue; // Unbalanced markup: don't guess where to cut.
      out+=render(text.slice(cursor,match.index))+owned(text.slice(match.index,close));
      cursor=close;root.lastIndex=cursor;
    }
    return out+render(text.slice(cursor));
  }
