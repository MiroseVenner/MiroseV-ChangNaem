  // Korean Markdown Fix 1.1.0: only alter newly generated CNUI HTML.
  // Trial parsing uses a copy; unconsumed source is recovered by exact ranges,
  // not by replacing arbitrary lines or deleting foreign modules' HTML.
  const KMF_SPACER='<span style="margin-left:0.01em">\u2060</span>';
  const SYNTHETIC_SPACER_RE=/<span style="margin-left:0\.01em">\u2060<\/span>|\r?\n[ \t]*<!--\s*(?:bs|br|sp|spacer|blank|nl|gap|line|sep)\s*-->[ \t]*\r?\n(?=\r?\n)|[ \t]*<!--\s*(?:bs|br|sp|spacer|blank|nl|gap|line|sep)\s*-->[ \t]*\r?\n|\r?\n[ \t]*<!--\s*(?:bs|br|sp|spacer|blank|nl|gap|line|sep)\s*-->[ \t]*$|<!--\s*(?:bs|br|sp|spacer|blank|nl|gap|line|sep)\s*-->/gi;
  const SYNTHETIC_COMMENT_HINT_RE=/<!--\s*(?:bs|br|sp|spacer|blank|nl|gap|line|sep)\s*-->/i;
  const KMF_HTML_TOKEN=/<(style|script|pre|code)\b[^>]*>[\s\S]*?<\/\1\s*>|<!--[\s\S]*?-->|<\/?[a-z][\w:-]*(?:"[^"]*"|'[^']*'|[^'"<>])*?>/gi;
  const KMF_TEXT_MARKS=/["'“”‘’「」『』＂＇*]/g;
  const KMF_ENTITY=ch=>`&#${ch.codePointAt(0)};`;
  const FOREIGN_VOLUME=/<span\b[^>]*\bclass\s*=\s*["'][^"']*\bniko-(?:sd|nv)(?:[-\s]|["'])|(?:SD\(\d+\)|TO\(\d+~\d+\)|NV\(\d+\)):/i;

  function protectGeneratedMarkdownSegment(block){
    let cursor=0,out='';
    for(const match of block.matchAll(KMF_HTML_TOKEN)){
      out+=block.slice(cursor,match.index).replace(KMF_TEXT_MARKS,KMF_ENTITY);
      // KMF protects raw style/script/pre/code elements; leave comments intact.
      // Its emphasis pass can scan attributes; entity-encode literal stars there.
      out+=match[1]||match[0].startsWith('<!--')?match[0]:match[0].replace(/("[^"]*"|'[^']*')/g,value=>value.replace(/\*/g,KMF_ENTITY));
      cursor=match.index+match[0].length;
    }
    return out+block.slice(cursor).replace(KMF_TEXT_MARKS,KMF_ENTITY);
  }

  function protectGeneratedMarkdown(block){
    return formatWithForeignEmbeds(block,protectGeneratedMarkdownSegment);
  }

  function renderMarkdownCompatible(raw,render){
    if(!raw)return raw;
    const hasSpacer=raw.includes(KMF_SPACER)||SYNTHETIC_COMMENT_HINT_RE.test(raw),hasVolume=FOREIGN_VOLUME.test(raw);
    const spans=[];
    let clean=raw;
    if(hasSpacer){
      let stripped='',last=0,removed=0,m;
      SYNTHETIC_SPACER_RE.lastIndex=0;
      while((m=SYNTHETIC_SPACER_RE.exec(raw))!==null){
        stripped+=raw.slice(last,m.index);
        const cleanPos=m.index-removed;
        removed+=m[0].length;
        spans.push({pos:cleanPos,cum:removed});
        last=m.index+m[0].length;
      }
      stripped+=raw.slice(last);
      clean=stripped;
    }
    const rendered=render(clean);
    if(rendered===clean)return raw;
    const parts=[];
    protectExistingUi(rendered,part=>{parts.push({text:part,owned:false});return '';},block=>{parts.push({text:block,owned:true});return '';});
    if(!parts.some(part=>part.owned))return raw;
    const eol=raw.includes('\r\n')?'\r\n':'\n';
    if(!spans.length&&!hasVolume){
      let prevOwned=false;
      return parts.map(part=>{
        if(part.owned){prevOwned=true;return protectGeneratedMarkdown(part.text);}
        let txt=part.text;
        if(prevOwned&&/[^\r\n]/.test(txt)){
          const lead=txt.match(/^[\r\n]*/)[0];
          const breaks=(lead.match(/\r\n|\r|\n/g)||[]).length;
          if(breaks<2)txt=eol.repeat(2-breaks)+txt;
        }
        if(/[^\r\n]/.test(txt))prevOwned=false;
        return txt;
      }).join('');
    }

    // Record each synthetic insertion by position in the clean copy. Mapping
    // boundaries to original offsets keeps repeated lines and foreign spans exact.
    const rawOffset=offset=>{let lo=0,hi=spans.length;
      while(lo<hi){const mid=(lo+hi)>>>1;if(spans[mid].pos<=offset)lo=mid+1;else hi=mid;}
      return offset+(lo>0?spans[lo-1].cum:0);};
    let cursor=0,ownedSince=false;
    const output=[];
    for(let i=0;i<parts.length;i++){
      const part=parts[i];
      if(part.owned){output.push(protectGeneratedMarkdown(part.text));ownedSince=true;continue;}
      // Renderers may add structural newlines next to UI roots; leave those
      // separators as generated, while recovering the exact ordinary text run.
      const lead=part.text.match(/^[\r\n]*/)[0];
      const rest=part.text.slice(lead.length),tail=rest.match(/[\r\n]*$/)[0];
      const body=rest.slice(0,rest.length-tail.length);
      if(!body){output.push(part.text);continue;}
      let at;
      if(i===0){at=clean.match(/^[\r\n]*/)[0].length;if(!clean.startsWith(body,at))return raw;}
      else if(i===parts.length-1){at=clean.length-clean.match(/[\r\n]*$/)[0].length-body.length;if(at<cursor||!clean.startsWith(body,at))return raw;}
      else {at=clean.indexOf(body,cursor);if(at<0||clean.indexOf(body,at+1)!==-1)return raw;}
      const gap=clean.slice(cursor,at);
      // If a renderer consumed foreign voice markup/markers, refuse that trial
      // instead of escaping them or dropping a fragment of the dialogue.
      if(at<cursor||(!ownedSince&&/[^\r\n]/.test(gap))||FOREIGN_VOLUME.test(gap))return raw;
      const end=at+body.length;
      // CNUI's renderers can consume the source blank line after a card.
      // CommonMark HTML Block Type 6 only ends at a blank line, so ensure
      // at least 2 line breaks before any following Markdown, text, or spans.
      const breaks=(lead.match(/\r\n|\r|\n/g)||[]).length;
      const separator=ownedSince&&breaks<2
        ?lead+eol.repeat(2-breaks):lead;
      output.push(separator+raw.slice(rawOffset(at),rawOffset(end))+tail);
      cursor=end;ownedSince=false;
    }
    const remainder=clean.slice(cursor);
    if((!ownedSince&&/[^\r\n]/.test(remainder))||FOREIGN_VOLUME.test(remainder))return raw;
    return output.join('');
  }

  const DISPLAY_LRU_MAX=64;
  const DISPLAY_FAST_TTL_MS=2000;
  const DISPLAY_COORD_TTL_MS=15000;
  const displayLru=new Map();
  let displayConfigVersion=1;
  let displayContextCache=null;
  let displayContextInflight=null;

  const NAI_SLOT_KEY_SCAN_RE=/cnui-(?:auto)?slot-(cnimg_[a-z0-9_]+)/g;
  // Hand only non-inlay fallback slot keys to the live painter.
  // Inlay-backed slots render natively via {{inlay::id}} -> host blobUrlCache (0 IPC).
  function requestNaiPaintForHtml(html){
    if(typeof naiScheduleChatPaint!=='function'||typeof html!=='string')return;
    if(!html.includes('cnui-slot-')&&!html.includes('cnui-autoslot-'))return;
    if(typeof cnuiNaiRuntimeEnabled!=='function'||!cnuiNaiRuntimeEnabled())return;
    const keys=new Set();
    for(const m of html.matchAll(NAI_SLOT_KEY_SCAN_RE)){
      const sk=m[1];
      if(!sk)continue;
      const view=typeof naiLookupSlotView==='function'?naiLookupSlotView(sk):null;
      if(view&&view.inlayId&&(view.status==='inlay_ready'||view.status==='done'))continue;
      if(view&&view.status==='done'&&view.dataUri)keys.add(sk);
    }
    if(keys.size)naiScheduleChatPaint(keys);
  }

  function invalidateDisplayCache(){
    displayConfigVersion+=1;
    displayLru.clear();
    displayContextCache=null;
    displayContextInflight=null;
  }

  async function readSafeChatCoord(){
    if(typeof API.getCurrentCharacterIndex!=='function')return null;
    try{
      const charIdx=await API.getCurrentCharacterIndex();
      if(!Number.isInteger(charIdx)||charIdx<0)return 'none';
      const chatIdx=typeof API.getCurrentChatIndex==='function'?await API.getCurrentChatIndex():-1;
      return `${charIdx}:${Number.isInteger(chatIdx)?chatIdx:-1}`;
    }catch{return null;}
  }

  async function resolveDisplayContext(){
    const needsCharacter=config.venusBlessing||config.mode==='manual'||config.avoidLegacyModule;
    if(!needsCharacter){
      return {eligible:true,legacyBlocked:false,heroName:'용사'};
    }
    const now=Date.now();
    if(displayContextCache && displayContextCache.version===displayConfigVersion && (now-displayContextCache.at)<DISPLAY_FAST_TTL_MS){
      return displayContextCache;
    }
    if(displayContextInflight && displayContextInflight.version===displayConfigVersion){
      return displayContextInflight.promise;
    }
    const ver=displayConfigVersion;
    const promise=(async()=>{
      const coord=await readSafeChatCoord();
      const now2=Date.now();
      if(coord!==null && displayContextCache && displayContextCache.version===ver && displayContextCache.coord===coord && (now2-displayContextCache.at)<DISPLAY_COORD_TTL_MS){
        displayContextCache.at=now2;
        return displayContextCache;
      }
      const character=await readDisplayContext(()=>API.getCharacter());
      const eligible=config.mode!=='manual'||botEligible(character);
      const legacyBlocked=config.avoidLegacyModule ? await activeLegacyRenderer(character) : false;
      const heroName=(character&&typeof character.name==='string'&&character.name.trim())?character.name.trim():'용사';
      const next={version:ver,coord,at:Date.now(),eligible,legacyBlocked,heroName};
      if(displayConfigVersion===ver)displayContextCache=next;
      return next;
    })();
    displayContextInflight={version:ver,promise};
    try{return await promise;}
    finally{if(displayContextInflight&&displayContextInflight.promise===promise)displayContextInflight=null;}
  }

  async function displayHandler(text){
    if(!config.enabled||typeof text!=='string'||!/[\[［]/.test(text))return text;
    if(text.length>25000000)return text;
    const hoisted=hoistLargeDataUris(text);
    const workText=hoisted.text;
    if(workText.length>500000)return text;
    try{
      const ctx=await resolveDisplayContext();
      const canRunMain=ctx.eligible && !ctx.legacyBlocked;
      if(!config.venusBlessing && !canRunMain)return text;
      const useLru=workText.length<=180000;
      const naiVer=typeof naiGetRenderVersion==='function'?naiGetRenderVersion():0;
      const lruKey=useLru?`${displayConfigVersion}|${naiVer}|${config.venusBlessing?ctx.heroName:''}|${canRunMain?'1':'0'}|${workText}`:'';
      if(useLru && displayLru.has(lruKey)){
        const cached=displayLru.get(lruKey);
        displayLru.delete(lruKey);
        displayLru.set(lruKey,cached);
        requestNaiPaintForHtml(cached);
        return restoreLargeDataUris(cached,hoisted.slots);
      }
      let out=workText;
      if(config.venusBlessing && /[\[［]\s*(?:비너스|아르케이아|신성|VENUS)/i.test(out)){
        out=renderProtected(out,part=>protectExistingUi(part,raw=>renderMarkdownCompatible(raw,clean=>renderVenusChat(clean,ctx.heroName))));
      }
      if(canRunMain){
        out=renderCnuiMainPipeline(out);
        if(config.ultraLight)out=applyUltraLightClass(out);
        out=attachNaiAutoWindowSlots(out);
        requestNaiPaintForHtml(out);
      }
      if(useLru){
        displayLru.set(lruKey,out);
        if(displayLru.size>DISPLAY_LRU_MAX){
          displayLru.delete(displayLru.keys().next().value);
        }
      }
      return restoreLargeDataUris(out,hoisted.slots);
    }catch(error){
      console.warn('[CNUI] Display failed',error);
      return text;
    }
  }

  async function readDisplayContext(read){
    try{return await read();}catch{return null;}
  }

  async function activeLegacyRenderer(character){
    if(containsLegacyCode(character))return true;
    const db=await readDisplayContext(()=>API.getDatabase(['modules','enabledModules','moduleIntergration','personas']));
    if(!character)return legacyScope(db,null);
    const chat=character.chats?.[character.chatPage];
    if(containsLegacyCode(chat))return true;
    return legacyScope(db,{...character,chats:chat?[chat]:[]});
  }

  const CNUI_ROOT_CLASS_RE=/(?:^|\s)(?:cnui11-stream-box|cnui11-donation-card|cnui11-soc-board|cnui11-soc-feed|cnui11-soc-extfeed|cnui11-msgroom|cnui-msg|cnui-ai|cnui-soc-card|cnui-wc|cnui-yt-live|cnui-yt-comments|cnui-kick|cnui-tt|cnui-mob|cnui-sf|cnui-phone|cnui12-panel|cnui-community|cnui-chzzk-chat|cnui-chzzk-donation|cnui-chzzk-sub|cnui-chzzk-mission|cnui-soop-chat|cnui-soop-card|cnui-soop-donation|cnui-soop-goal|cnui-soop-premium|cnui11-twitch-ui|cnui-general-chat|cnui-krc|cnui-com|cnui-pcframe|cnui-fb|cnui-mail|cnui-dw|cnui-pt|cnui-md|cnui-wk|cnui-sys|cnui-rt|cnui-bc|cnui-ps|cnui-lf|cnui-nai-stream-stage|cnui-nai-standalone)(?=\s|$)/;

  function renderStandaloneNaiIllustSegment(segment){
    if(!segment||typeof segment!=='string'||!/[\[［]/.test(segment))return segment;
    if(typeof parseCnuiIllustTag!=='function'||typeof renderCnuiIllustSlot!=='function')return segment;
    const allowLegacy=typeof cnuiNaiShouldUpgradeLegacy==='function'&&cnuiNaiShouldUpgradeLegacy();
    if(!segment.includes('🖼')&&!allowLegacy)return segment;
    const lines=segment.match(/[^\r\n]*(?:\r\n|\n|\r)|[^\r\n]+$/g);
    if(!lines||!lines.length)return segment;
    let changed=false;
    let inFence=null;
    let ord=0;
    const out=[];
    for(let i=0;i<lines.length;i++){
      const rawLine=lines[i];
      const noEol=rawLine.replace(/[\r\n]+$/,'');
      const trimmed=noEol.trim();
      const fenceMatch=/^ {0,3}(`{3,}|~{3,})/.exec(noEol);
      if(inFence){
        out.push(rawLine);
        if(trimmed.length>=inFence.length&&[...trimmed].every(ch=>ch===inFence[0]))inFence=null;
        continue;
      }
      if(fenceMatch){
        inFence=fenceMatch[1];
        out.push(rawLine);
        continue;
      }
      if(!trimmed||!/[\[［]/.test(trimmed)){
        out.push(rawLine);
        continue;
      }
      const unwrapped=cnuiUnwrapLine(trimmed);
      if(!/^[\[［][\s\S]+[\]］]$/.test(unwrapped)){
        out.push(rawLine);
        continue;
      }
      const parsed=parseCnuiIllustTag(unwrapped,{allowLegacy:true});
      if(!parsed||cnuiUnwrapLine(parsed.raw)!==unwrapped){
        out.push(rawLine);
        continue;
      }
      const slotHtml=renderCnuiIllustSlot(unwrapped,{
        platformId:'general',
        layout:'inline',
        defaultRatio:'mild_wide',
        ordinal:ord++
      });
      if(!slotHtml){
        out.push(rawLine);
        continue;
      }
      changed=true;
      out.push(`\n\n<div class="cnui-nai-standalone cnui12-nai-standalone cnui-win">${slotHtml}</div>\n\n`);
    }
    return changed?out.join(''):segment;
  }

  function renderStandaloneNaiIllusts(text){
    if(!text||typeof text!=='string'||!/[\[［]/.test(text))return text;
    return protectExistingUi(text,seg=>renderStandaloneNaiIllustSegment(seg));
  }

  function renderCnuiMainPipeline(text){
    const renderer=renderMerged;
    let out=renderProtected(
      text,
      part=>protectExistingUi(
        part,
        raw=>renderMarkdownCompatible(
          raw,
          clean=>renderStandaloneNaiIllusts(
            renameOwnedHeaders(
              renderWithPhoneFrames(
                normalizeCustomHeaders(clean),
                seg=>renderWithGrammarRepair(seg,renderer)
              )
            )
          )
        )
      )
    );
    out=tagCnuiRootWindows(out);
    return out;
  }

  function cnuiDetectWinPlatformFromBlock(block){
    const head=String(block||'').slice(0,700);
    const rules=[
      [/(?:^|\s|")cnui-general-chat\b|cnui11-general-ui\b/,'general'],
      [/\bcnui-chzzk-|\bcnui11-chzzk-ui\b|\bcnui12-chzzk\b/,'chzzk'],
      [/\bcnui-soop-|\bcnui11-soop-ui\b|\bcnui12-soop\b/,'soop'],
      [/\bcnui11-twitch-ui\b|\bcnui-tw-|\bcnui12-twitch\b/,'twitch'],
      [/\bcnui-yt-live\b/,'ytlive'],
      [/\bcnui-yt-comments\b|\bcnui11-soc-yt\b/,'ytvideo'],
      [/\bcnui-kick\b/,'kick'],
      [/\bcnui-tt\b/,'tiktok'],
      [/\bcnui-sf-ytshorts\b/,'ytshorts'],
      [/\bcnui-sf-tiktok\b/,'tiktok'],
      [/\bcnui-sf-chzzkclip\b/,'chzzkclip'],
      [/\bcnui-sf-soopclip\b/,'soopclip'],
      [/\bcnui-sf\b/,'ytshorts'],
      [/\bcnui-mob-lock\b/,'lockscreen'],
      [/\bcnui-mob\b/,'mobile'],
      [/\bcnui11-soc-instagram\b|\bcnui-soc-instagram\b/,'instagram'],
      [/\bcnui11-soc-patreon\b/,'patreon'],
      [/\bcnui11-soc-rplay\b/,'rplay'],
      [/\bcnui11-soc-pornhub\b/,'pornhub'],
      [/\bcnui11-soc-onlyfans\b/,'onlyfans'],
      [/\bcnui11-soc-feed\b/,'x'],
      [/\bcnui11-msgroom\b/,'kakao']
    ];
    for(const [re,pid] of rules){
      if(re.test(head))return pid;
    }
    const sub=/\bcnui-(?:msg|community|krc|com|fb|mail|dw|pt|md|wk|sys|rt|bc|ps|lf|ai)-([a-z0-9]+)\b/i.exec(head);
    if(sub){
      const k=sub[1].toLowerCase();
      if(k!=='card'&&k!=='row'&&k!=='head'&&k!=='body'&&k!=='board'&&k!=='detail'&&k!=='post'&&k!=='legacyboard'&&k!=='theme'&&k!=='view')return k;
    }
    const soc=/\bcnui11-soc-(dc|arca|fm|naver|ruli|reddit|four)\b/i.exec(head);
    if(soc){
      const k=soc[1].toLowerCase();
      return k==='four'?'fourchan':(k==='dc'?'dcminor':k);
    }
    return 'general';
  }

  function cnuiMapRootWinBlocks(html,onWin){
    if(!html||typeof html!=='string'||!html.includes('cnui-win'))return html;
    const winRe=/<([a-z][\w:-]*)\b[^>]*\bclass\s*=\s*["'][^"']*\b(?:cnui-win|x-risu-cnui-win)\b[^"']*["'][^>]*>/gi;
    let cursor=0,out='',m;
    while((m=winRe.exec(html))!==null){
      if(m.index<cursor)continue;
      const close=findBalancedHtmlEnd(html,m.index);
      if(close<0)continue;
      out+=html.slice(cursor,m.index)+onWin(html.slice(m.index,close),m[0],m[1]);
      cursor=close;
      winRe.lastIndex=close;
    }
    return cursor===0?html:out+html.slice(cursor);
  }

  function attachNaiAutoWindowSlots(html){
    if(!html||typeof html!=='string'||!html.includes('cnui-win'))return html;
    if(typeof cnuiNaiRuntimeEnabled!=='function'||!cnuiNaiRuntimeEnabled())return html;
    if(config?.nai?.promptMode!=='aux_auto')return html;
    if(typeof cnuiAutoWindowSlotKey!=='function'||typeof renderCnuiAutoSlotByKey!=='function')return html;
    return cnuiMapRootWinBlocks(html,(block,openTag)=>{
      if(/\bcnui-nai-standalone\b|\bcnui-nai-stream-stage\b/.test(openTag))return block;
      const existingMatch=/\bcnui-autoslot-(cnimg_auto_[0-9a-f]{8})\b/.exec(openTag);
      const autoKey=existingMatch?existingMatch[1]:cnuiAutoWindowSlotKey(block);
      const pid=cnuiDetectWinPlatformFromBlock(block);
      const defRatio=typeof naiDefaultRatioForPlatform==='function'?naiDefaultRatioForPlatform(pid,'삽화'):'mild_wide';
      const updatedOpen=existingMatch
        ?openTag
        :openTag.replace(/(\bclass\s*=\s*)(["'])([^"']*)\2/i,(_,pre,q,cls)=>`${pre}${q}${cls} cnui-autoslot-${autoKey}${q}`);
      let innerAndClose=block.slice(openTag.length);
      const slotHtml=renderCnuiAutoSlotByKey(autoKey,{platformId:pid,defaultRatio:defRatio});
      if(slotHtml&&!innerAndClose.includes(`cnui-slot-${autoKey}`)){
        const lastCloseIdx=innerAndClose.lastIndexOf('</');
        if(lastCloseIdx>=0){
          innerAndClose=innerAndClose.slice(0,lastCloseIdx)+slotHtml+innerAndClose.slice(lastCloseIdx);
        }
      }
      return updatedOpen+innerAndClose;
    });
  }
  function tagCnuiRootWindows(html){
    if(!html||typeof html!=='string'||!html.includes('cnui'))return html;
    return html.replace(/<([a-z][\w:-]*)\b([^>]*?)\bclass\s*=\s*(["'])([^"']*)\3/gi,(whole,tag,pre,q,cls)=>{
      if(/(?:^|\s)(?:cnui-win|x-risu-cnui-win|cnui-venus|x-risu-cnui-venus)(?=\s|$)/i.test(cls))return whole;
      if(!CNUI_ROOT_CLASS_RE.test(cls))return whole;
      return `<${tag}${pre}class=${q}${cls} cnui-win${q}`;
    });
  }

  function applyUltraLightClass(html){
    if(!html||typeof html!=='string'||!html.includes('cnui'))return html;
    return html.replace(/<([a-z][\w:-]*)\b([^>]*?)\bclass\s*=\s*(["'])([^"']*)\3/gi,(whole,tag,pre,q,cls)=>{
      if(/cnui-venus|x-risu-cnui-venus|cnui-ultralight/i.test(cls))return whole;
      if(!/(?:^|\s)(?:cnui11-|cnui12-|cnui-|icui11-|x-risu-(?:cnui|icui))/i.test(cls))return whole;
      return `<${tag}${pre}class=${q}${cls} cnui-ultralight${q}`;
    });
  }

  function normalizeCustomHeaders(text){
    if(!Object.values(config.realNames||{}).some(value=>value===false))return text;
    const lines=String(text).split(/(\r?\n)/);
    for(let i=0;i<lines.length;i+=2){
      const raw=lines[i];if(!/^\[[^\[\]\r\n]{1,250}\]$/.test(raw.trim()))continue;
      const match=/^(\s*\[)([^\]|]+)(.*\]\s*)$/.exec(raw);if(!match)continue;
      for(const [id,item] of Object.entries(PLATFORM_INDEX)){
        const v=customValue(id);if(!v||!item.route)continue;
        const original=item.route.startsWith('streaming/') ? (item.en==='YouTube Live'?'YouTube Live':item.en) :
          item.route.startsWith('community/') ? (id.startsWith('dc')?'디시인사이드':item.ko) :
          item.route.startsWith('commerce/') ? item.en :
          item.route.startsWith('mail/') ? (id==='corpmail'?'사내메일':item.en) :
          item.route.startsWith('darkweb/') ? (id==='dwleak'?'기밀문서':item.en) :
          item.route.startsWith('portal/') ? (id==='namuwiki'?'나무위키':id==='news'?'네이버 뉴스':'네이버 검색') :
          item.route.startsWith('media/') ? (id==='steam'?'Steam':id==='webtoon'?'네이버웹툰':id==='ott'?'넷플릭스':'잡플래닛') :
          item.route.startsWith('work/') ? item.en :
          item.route.startsWith('system/') ? (id==='ospopup'?'시스템 팝업':'터미널') :
          item.route.startsWith('realtime/') ? (id==='videocall'?'화상통화':id==='music'?'멜론':'업비트') :
          item.route.startsWith('broadcast/') ? (id==='cctv'?'CCTV':id==='tvnews'?'TV뉴스':'바이탈') :
          item.route.startsWith('pass/') ? (id==='transit'?'보딩패스':id==='ticket'?'티켓팅':'모바일신분증') :
          item.route.startsWith('lifestyle/') ? (id==='files'?'파일탐색기':id==='esports'?'OP.GG':id==='dating'?'틴더':'성적표') :
          item.route.startsWith('messenger/') ? item.en :
          (id==='blog'?'네이버 블로그':id==='creator'?'포스타입':item.en);
        const input=match[2].trim();
        const alias=[v.ko,v.en].find(x=>input.toLowerCase()===x.toLowerCase() ||
          (item.route.startsWith('streaming/') && input.toLowerCase().startsWith(x.toLowerCase()+' ') &&
            /(?:방송|라이브|live|stream|채팅|chat)/i.test(input.slice(x.length+1))));
        if(alias){lines[i]=match[1]+original+input.slice(alias.length)+match[3];break;}
      }
    }
    return lines.join('');
  }
  function renameOwnedHeaders(rendered){
    if(!rendered||!Object.values(config.realNames||{}).some(value=>value===false))return rendered;
    const brands='cnui12-livehead|cnui11-live-brand|cnui11-soc-board-brand|cnui12-header|cnui-community-brand|cnui11-msgroom-head|cnui-pcframe-url|cnui-krc-brand|cnui-com-brand|cnui-fb-brand|cnui-mail-brand|cnui-dw-brand|cnui-pt-brand|cnui-md-brand|cnui-wk-brand|cnui-sys-brand|cnui-rt-brand|cnui-bc-brand|cnui-ps-brand|cnui-lf-brand';
    const re=new RegExp('(<(?:span|div|header|b)\\b[^>]*\\bclass="[^"]*(?:'+brands+')[^"]*"[^>]*>)([^<]*)','g');
    return String(rendered).replace(re,(whole,tag,text)=>{
      let updated=text;
      const isPcUrl=tag.includes('cnui-pcframe-url');
      for(const [id,item] of Object.entries(PLATFORM_INDEX)){
        const custom=customValue(id);if(!custom||!selectedPlatform(id))continue;
        if(isPcUrl){
          const domainMap={blind:'teamblind.com',everytime:'everytime.kr',theqoo:'theqoo.net',pann:'pann.nate.com',inven:'inven.co.kr',bobae:'bobaedream.co.kr',clien:'clien.net',ppomppu:'ppomppu.co.kr',karrot:'daangn.com',coupang:'coupang.com',navershop:'shopping.naver.com',musinsa:'musinsa.com',weverse:'weverse.io',threads:'threads.net',bluesky:'bsky.app',blog:'blog.naver.com',creator:'postype.com',navermail:'mail.naver.com',gmail:'mail.google.com',corpmail:'mail.corp.internal',namuwiki:'namu.wiki',news:'n.news.naver.com',search:'search.naver.com',steam:'store.steampowered.com',webtoon:'comic.naver.com',ott:'netflix.com',career:'jobplanet.co.kr',slack:'app.slack.com',notion:'notion.so',github:'github.com',characterai:'character.ai',novelstory:'novelai.net',novelimage:'novelai.net',risuai:'risuai.xyz',videocall:'zoom.us',music:'melon.com',market:'upbit.com',esports:'op.gg',ticket:'tickets.interpark.com',campus:'portal.univ.ac.kr',dc:'gall.dcinside.com',dcminor:'gall.dcinside.com',dcmini:'gall.dcinside.com',arca:'arca.live',fm:'fmkorea.com',naver:'cafe.naver.com',ruli:'bbs.ruliweb.com',chzzk:'chzzk.naver.com',soop:'sooplive.co.kr',twitch:'twitch.tv',ytlive:'youtube.com',ytvideo:'youtube.com',x:'x.com',instagram:'instagram.com',reddit:'reddit.com'};
          const dom=domainMap[id];
          if(dom && updated.toLowerCase().includes(dom)){
            const hostOnly=String(custom.url||'').replace(/^https?:\/\//i,'').replace(/\/.*$/,'');
            if(hostOnly){updated=updated.replace(new RegExp(dom.replace(/\./g,'\\.'),'i'),esc(hostOnly));break;}
          }
        }
        const candidates=[item.en,item.ko];
        if(id.startsWith('dc'))candidates.push('dcinside','디시인사이드');
        if(id==='naver')candidates.push('NAVER CAFE','NAVER');
        if(id==='karrot')candidates.push('당근','당근마켓');
        if(id==='navershop')candidates.push('네이버쇼핑','스마트스토어');
        if(id==='pann')candidates.push('판 톡톡');
        if(id==='blog')candidates.push('네이버 블로그','티스토리','브런치');
        if(id==='creator')candidates.push('포스타입','픽시브','POSTYPE','pixiv');
        if(id==='corpmail')candidates.push('사내메일','Outlook');
        if(id==='dwforum')candidates.push('ONION FORUM','다크웹 포럼');
        if(id==='dwmarket')candidates.push('ONION MARKET','다크웹 마켓');
        if(id==='dwleak')candidates.push('CLASSIFIED','기밀문서');
        if(id==='namuwiki')candidates.push('나무위키','namuwiki');
        if(id==='news')candidates.push('네이버 뉴스','다음 뉴스','NAVER NEWS');
        if(id==='search')candidates.push('네이버 검색','지식iN','Google');
        if(id==='steam')candidates.push('STEAM','스팀');
        if(id==='webtoon')candidates.push('네이버웹툰','웹툰','문피아','노벨피아');
        if(id==='ott')candidates.push('NETFLIX','넷플릭스','티빙','왓챠');
        if(id==='career')candidates.push('잡플래닛','원티드','사람인','잡코리아');
        if(id==='slack')candidates.push('Slack','슬랙');
        if(id==='notion')candidates.push('Notion','노션');
        if(id==='github')candidates.push('GitHub','깃허브');
        if(id==='ospopup')candidates.push('Windows','macOS','시스템');
        if(id==='terminal')candidates.push('Terminal','PowerShell','CMD','Bash');
        for(const candidate of candidates){
          if(!candidate||candidate.length<2)continue;
          const escaped=candidate.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
          const pattern=new RegExp('(^|[·\\s●])'+escaped+'(?=[·\\s]|$)','i');
          if(pattern.test(updated)){
            updated=updated.replace(pattern,(_,prefix)=>prefix+esc(custom.en));
            break;
          }
        }
        if(updated!==text)break;
      }
      return tag+updated;
    });
  }

  async function saveConfig({syncLore=true}={}){
    invalidateDisplayCache();
    await API.pluginStorage.setItem('cnui.settings',config);
    return syncLore?queueLoreSync():loreSyncState;
  }

