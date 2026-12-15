  const GROUPS = {
    streaming: { title:'방송 플랫폼', values:{chzzk:'치지직',soop:'SOOP',twitch:'Twitch',youtube:'YouTube Live',kick:'Kick',tiktok:'TikTok',ytshorts:'유튜브 쇼츠',chzzkclip:'치지직 클립',soopclip:'숲 클립',virtual:'기타·일반 방송'} },
    community: { title:'커뮤니티', values:{dc:'정식 갤러리',dcminor:'마이너 갤러리',dcmini:'미니 갤러리',arca:'아카라이브',fm:'에펨코리아',naver:'네이버 카페',ruli:'루리웹',blind:'블라인드',everytime:'에브리타임',theqoo:'더쿠',pann:'네이트판',inven:'인벤',bobae:'보배드림',clien:'클리앙',ppomppu:'뽐뿌',reddit:'Reddit',fourchan:'4chan',achan:'A챤네루'} },
    social: { title:'소셜·영상', values:{x:'X',youtube:'유튜브 댓글',instagram:'인스타그램',weverse:'위버스',threads:'스레드',bluesky:'블루스카이',blog:'네이버 블로그·티스토리·브런치',creator:'포스타입·픽시브',patreon:'Patreon',rplay:'알플레이',pornhub:'Pornhub',onlyfans:'OnlyFans'} },
    messenger: { title:'메신저·AI 대화', values:{kakao:'카카오톡',line:'라인',telegram:'텔레그램',iosmsg:'iOS 문자',androidmsg:'안드로이드 문자',discord:'Discord',karrotchat:'당근채팅',bubble:'버블',whatsapp:'WhatsApp',instagramdm:'인스타그램 DM',xdm:'X DM',general:'기타 메신저',ai:'ChatGPT·Gemini·Claude·Grok'} },
    mobile: { title:'모바일·일상', values:{lockscreen:'잠금화면·푸시알림',phone:'전화·통화기록',finance:'은행·송금·결제',utility:'메모·캘린더·지도·배달'} },
    commerce: { title:'쇼핑·중고·로컬', values:{karrot:'당근 (중고·동네생활)',coupang:'쿠팡',navershop:'네이버쇼핑',musinsa:'무신사'} },
    mail: { title:'이메일', values:{navermail:'네이버 메일',gmail:'Gmail',corpmail:'사내메일·Outlook'} },
    darkweb: { title:'다크웹 (.onion)', values:{dwforum:'익명 PGP 포럼',dwmarket:'암시장·에스크로 마켓',dwleak:'기밀·폭로 문서'} },
    portal: { title:'지식·포털·뉴스', values:{namuwiki:'나무위키',news:'포털 뉴스·속보',search:'포털 검색·지식iN'} },
    media: { title:'콘텐츠·게임·커리어', values:{steam:'스팀 (Steam)',webtoon:'웹툰·웹소설',ott:'넷플릭스·OTT',career:'잡플래닛·채용공고'} },
    work: { title:'업무·협업', values:{slack:'슬랙 (Slack)',notion:'노션 (Notion)',github:'GitHub (이슈·PR)'} },
    system: { title:'PC OS·터미널', values:{ospopup:'Windows·macOS 시스템 팝업',terminal:'터미널 (CMD·PS·Bash)'} },
    realtime: { title:'화상·음원·시세', values:{videocall:'화상통화·회의 (Zoom·Meet·영통)',music:'음원 플레이어·차트 (멜론·Spotify)',market:'주식·코인 거래소 (업비트·토스증권)'} },
    broadcast: { title:'CCTV·방송·의료', values:{cctv:'CCTV·블랙박스·바디캠',tvnews:'TV 생방송·속보 자막바',medical:'의료 바이탈·처방전·EMR'} },
    pass: { title:'교통·티켓·신분증', values:{transit:'교통 탑승권·택시·택배',ticket:'티켓팅·예매·영수증',mobileid:'모바일 신분증·긴급재난문자'} },
    lifestyle: { title:'파일·전적·데이팅·학사', values:{files:'파일 탐색기·엑셀·PDF',esports:'e스포츠 전적·업적·인게임채팅',dating:'데이팅 앱 (틴더·위피·Pairs)',campus:'대학 성적표·시간표·수강신청'} }
  };
  const PLATFORM_PAGES = {
    video: [
      {key:'kr-live',label:'🇰🇷 한국 전용 · 라이브 스트리밍',items:[
        ['chzzk','치지직','CHZZK','streaming/chzzk'],['soop','숲','SOOP','streaming/soop']]},
      {key:'world-live',label:'🌐 해외 · 라이브 스트리밍',items:[
        ['twitch','트위치','Twitch','streaming/twitch'],['ytlive','유튜브 라이브','YouTube Live','streaming/youtube']]},
      {key:'longform',label:'영상 플랫폼 · 롱폼',items:[
        ['ytvideo','유튜브 영상 댓글','YouTube Comments','social/youtube'],['kick','킥','Kick','streaming/kick']]},
      {key:'shortform',label:'영상 플랫폼 · 숏폼',items:[
        ['ytshorts','유튜브 쇼츠','YouTube Shorts','streaming/ytshorts'],['tiktok','틱톡 (라이브·숏폼)','TikTok Live & Shortform','streaming/tiktok'],
        ['chzzkclip','치지직 클립','CHZZK Clips','streaming/chzzkclip'],['soopclip','숲 클립','SOOP Clips','streaming/soopclip']]},
      {key:'other',label:'기타',items:[['virtualstream','일반·가상 플랫폼','Generic Streaming','streaming/virtual','fixed']]}
    ],
    social: [
      {key:'kr-social',label:'국내 소셜·커뮤니티',items:[
        ['arca','아카라이브','Arca Live','community/arca'],['fm','에펨코리아','FMKorea','community/fm'],
        ['naver','네이버 카페','Naver Cafe','community/naver'],['ruli','루리웹','Ruliweb','community/ruli'],
        ['blind','블라인드','Blind','community/blind'],['everytime','에브리타임','Everytime','community/everytime'],
        ['theqoo','더쿠','Theqoo','community/theqoo'],['pann','네이트판','Nate Pann','community/pann'],
        ['inven','인벤','Inven','community/inven'],['bobae','보배드림','Bobaedream','community/bobae'],
        ['clien','클리앙','Clien','community/clien'],['ppomppu','뽐뿌','Ppomppu','community/ppomppu'],
        ]},
      {key:'dc-galleries',label:'디시인사이드 · 갤러리 유형',items:[
        ['dc','디시인사이드 정식 갤러리','DC Inside Official Gallery','community/dc'],
        ['dcmini','디시인사이드 미니 갤러리','DC Inside Mini Gallery','community/dcmini'],
        ['dcminor','디시인사이드 마이너 갤러리','DC Inside Minor Gallery','community/dcminor','fixed']]},
      {key:'world-social',label:'해외 소셜·커뮤니티',items:[
        ['x','X','X','social/x'],['instagram','인스타그램','Instagram','social/instagram'],
        ['reddit','Reddit','Reddit','community/reddit'],['fourchan','4chan','4chan','community/fourchan'],
        ['achan','A챤네루','A Channel','community/achan']]},
      {key:'fandom-creator',label:'🌟 팬덤·SNS·블로그·창작',items:[
        ['weverse','위버스','Weverse','social/weverse'],
        ['threads','스레드','Threads','social/threads'],
        ['bluesky','블루스카이','Bluesky','social/bluesky'],
        ['blog','네이버 블로그·티스토리·브런치','Blog & Brunch','social/blog'],
        ['creator','포스타입·픽시브','Postype & Pixiv','social/creator']]},
      {key:'other',label:'기타',items:[['virtualcommunity','일반·가상 커뮤니티','Generic Community',null,'fixed']]}
    ],
    dm: [
      {key:'messengers',label:'메신저',items:[
        ['kakao','카카오톡','KakaoTalk','messenger/kakao'],
        ['line','라인','LINE','messenger/line'],
        ['telegram','텔레그램','Telegram','messenger/telegram'],
        ['iosmsg','iOS 문자','iOS Messages','messenger/iosmsg'],
        ['androidmsg','안드로이드 문자','Android Messages','messenger/androidmsg'],
        ['discord','디스코드','Discord','messenger/discord'],
        ['karrotchat','당근채팅','Karrot Chat','messenger/karrotchat'],
        ['bubble','버블 (디어유)','DearU bubble','messenger/bubble']]},
      {key:'social-dm',label:'소셜 네트워크 DM',items:[
        ['instagramdm','인스타그램 DM','Instagram DM','messenger/instagramdm'],['xdm','X DM','X DM','messenger/xdm']]},
      {key:'ai-services',label:'AI 서비스',items:[
        ['chatgpt','챗GPT','ChatGPT','messenger/ai'],['gemini','제미나이','Gemini','messenger/ai'],
        ['claude','클로드','Claude','messenger/ai'],['grok','그록','Grok','messenger/ai'],
        ['characterai','캐릭터.ai','Character.AI','messenger/ai'],['novelstory','Novel AI 소설','NovelAI Story','messenger/ai'],
        ['novelimage','Novel AI 이미지 생성','NovelAI Image','messenger/ai'],['risuai','RisuAI','RisuAI','messenger/ai']]},
      {key:'other',label:'기타',items:[['generalmsg','일반·가상 메신저','Generic Messenger','messenger/general','fixed']]}
    ],
    mobile: [
      {key:'mobile-daily',label:'모바일 · 일상 화면',items:[
        ['lockscreen','잠금화면 · 푸시알림','Lockscreen & Push','mobile/lockscreen'],
        ['phone','전화 · 통화기록','Phone & Call Log','mobile/phone'],
        ['finance','은행 · 송금 · 결제','Finance & Payments','mobile/finance'],
        ['utility','메모 · 캘린더 · 지도 · 배달','Memo · Calendar · Map · Delivery','mobile/utility']]},
      {key:'mobile-pass',label:'🎫 교통 · 티켓 · 신분증 · 재난',items:[
        ['transit','보딩패스 · KTX · 카카오T · 택배','Transit & Parcel','pass/transit'],
        ['ticket','티켓팅 · 예매 · 영수증','Ticketing & Receipt','pass/ticket'],
        ['mobileid','모바일 신분증 · 긴급재난문자','Mobile ID & Alert','pass/mobileid']]},
      {key:'mobile-life',label:'🎵 음원 · 데이팅 앱',items:[
        ['music','음원 플레이어 · 차트 (멜론·Spotify)','Music & Charts','realtime/music'],
        ['dating','데이팅 앱 (틴더·위피·Pairs)','Dating Apps','lifestyle/dating']]}
    ],
    commerce: [
      {key:'kr-commerce',label:'🛒 국내 중고·쇼핑·로컬',items:[
        ['karrot','당근 (중고·동네생활)','Karrot','commerce/karrot'],
        ['coupang','쿠팡','Coupang','commerce/coupang'],
        ['navershop','네이버쇼핑','Naver Shopping','commerce/navershop'],
        ['musinsa','무신사','MUSINSA','commerce/musinsa']]},
      {key:'mail-services',label:'📧 이메일 (네이버·Gmail·사내)',items:[
        ['navermail','네이버 메일','Naver Mail','mail/navermail'],
        ['gmail','Gmail','Gmail','mail/gmail'],
        ['corpmail','사내메일·Outlook','Corporate Mail','mail/corpmail']]},
      {key:'darkweb-onion',label:'🧅 다크웹 (.onion)',items:[
        ['dwforum','익명 PGP 포럼','Darkweb Forum','darkweb/dwforum'],
        ['dwmarket','암시장·에스크로 마켓','Darkweb Market','darkweb/dwmarket'],
        ['dwleak','기밀·폭로 문서','Classified Leaks','darkweb/dwleak']]}
    ],
    portal: [
      {key:'portal-knowledge',label:'📚 지식 · 포털 · 뉴스',items:[
        ['namuwiki','나무위키','Namuwiki','portal/namuwiki'],
        ['news','포털 뉴스·속보','Portal News','portal/news'],
        ['search','포털 검색·지식iN','Portal Search & iN','portal/search']]},
      {key:'media-career',label:'🎮 콘텐츠 · 게임 · 커리어',items:[
        ['steam','스팀 (Steam)','Steam','media/steam'],
        ['webtoon','웹툰·웹소설','Webtoon & Webnovel','media/webtoon'],
        ['ott','넷플릭스·OTT','Netflix & OTT','media/ott'],
        ['career','잡플래닛·채용공고','Jobplanet & Careers','media/career']]},
      {key:'work-collab',label:'💼 업무 · 협업',items:[
        ['slack','슬랙 (Slack)','Slack','work/slack'],
        ['notion','노션 (Notion)','Notion','work/notion'],
        ['github','GitHub (이슈·PR)','GitHub','work/github']]},
      {key:'os-system',label:'🖥️ PC OS · 터미널',items:[
        ['ospopup','Windows·macOS 시스템 팝업','OS System Popup','system/ospopup'],
        ['terminal','터미널 (CMD·PS·Bash)','Terminal','system/terminal']]},
      {key:'realtime-broadcast',label:'📡 화상 · 시세 · CCTV · 방송 · 의료',items:[
        ['videocall','화상통화 · 회의 (Zoom·Meet·영통)','Video Call & Meet','realtime/videocall'],
        ['market','주식 · 코인 거래소 (업비트·토스증권)','Stocks & Crypto','realtime/market'],
        ['cctv','CCTV · 블랙박스 · 바디캠','CCTV & Dashcam','broadcast/cctv'],
        ['tvnews','TV 생방송 · 속보 자막바','TV Breaking News','broadcast/tvnews'],
        ['medical','의료 바이탈 · 처방전 · EMR','Medical & Vitals','broadcast/medical']]},
      {key:'pc-lifestyle',label:'📁 파일 · 오피스 · 전적 · 학사',items:[
        ['files','파일 탐색기 · 엑셀 · PDF','Explorer · Office · PDF','lifestyle/files'],
        ['esports','e스포츠 전적 · 업적 · 인게임채팅','Esports & Gaming HUD','lifestyle/esports'],
        ['campus','대학 성적표 · 시간표 · 수강신청','Campus & Grades','lifestyle/campus']]}
    ],
    adult: [
      {key:'adult-video',label:'영상·음성',items:[
        ['pornhub','폰헙','Pornhub','social/pornhub'],['rplay','알플레이','RPlay','social/rplay']]},
      {key:'adult-support',label:'구독·판매',items:[
        ['onlyfans','온리팬즈','OnlyFans','social/onlyfans'],['patreon','페트리온','Patreon','social/patreon']]},
      {key:'other',label:'기타',items:[['adultgeneral','일반·가상 성인 콘텐츠 플랫폼','Generic Adult Content Platform',null,'fixed']]}
    ]
  };
  const PLATFORM_INDEX = Object.fromEntries(Object.entries(PLATFORM_PAGES).flatMap(([page,sections])=>sections.flatMap(section=>
    section.items.map(([id,ko,en,route,flag])=>[id,{id,ko,en,route,flag,page,section:section.key}]))));
  const PLATFORM_IDS = Object.keys(PLATFORM_INDEX);
  const PAGE_NAMES={video:'영상·스트리밍',social:'소셜·커뮤니티',dm:'DM·메시지',mobile:'모바일·일상',commerce:'쇼핑·메일·웹',portal:'포털·업무·웹',adult:'성인·음란물'};
  function selectedPlatform(id){const item=PLATFORM_INDEX[id];return !!item &&
    (item.flag==='fixed'||(!!item.route&&!!config.platformSelections?.[id]));}
  function syncGroupSelections(){
    for(const [group,meta] of Object.entries(GROUPS))for(const key of Object.keys(meta.values)){
      const ids=PLATFORM_IDS.filter(id=>PLATFORM_INDEX[id].route===group+'/'+key);
      if(ids.length)config.groups[group][key]=ids.some(selectedPlatform);
    }
    config.dcParent=true;config.groups.community.dcminor=true;
  }
  function restoreSelectionsFromGroups(groups){
    for(const [id,item] of Object.entries(PLATFORM_INDEX)){
      if(!item.route||item.flag==='fixed')continue;
      const [group,key]=item.route.split('/');
      if(groups[group] && typeof groups[group][key]==='boolean')config.platformSelections[id]=!!groups[group][key];
    }
    syncGroupSelections();
  }
  function validateCustomName(item,values){
    if(!values||!values.ko?.trim()||!values.en?.trim()||!values.url?.trim())return '한국어·영어·URL을 모두 입력하세요.';
    if([values.ko,values.en,values.url].some(x=>x.length>130))return '각 항목은 130자 이하여야 합니다.';
    if(/[\[\]<>\r\n|]/.test(values.ko+values.en))return '이름에는 괄호·꺾쇠·파이프·줄바꿈을 사용할 수 없습니다.';
    try{const url=new URL(values.url);if(!/^https?:$/.test(url.protocol)||!url.hostname||url.username||url.password)throw Error();}
    catch{return 'URL은 http:// 또는 https://로 시작하는 주소여야 합니다.';}
    return '';
  }
  function customValue(id){const item=PLATFORM_INDEX[id];if(!item||config.realNames?.[item.page]!==false)return null;
    const value=config.customNames?.[id];return validateCustomName(item,value)?null:value;
  }
  function loreSupported(id){return !!PLATFORM_INDEX[id]?.route;}
  function runtimeSpecificAllowed(meta){
    if(meta.type==='messenger' && meta.k==='ai'){
      const rawHead=String(meta.raw||'').split(/[|｜]/)[0].trim().toLowerCase();
      const map={
        chatgpt:'chatgpt',gemini:'gemini',claude:'claude',grok:'grok',
        'character.ai':'characterai','캐릭터.ai':'characterai','캐릭터ai':'characterai','c.ai':'characterai',
        'novelai 소설':'novelstory','novelai story':'novelstory','노벨ai 소설':'novelstory','nai 소설':'novelstory',
        'novelai 이미지':'novelimage','novelai 이미지 생성':'novelimage','novelai image':'novelimage','노벨ai 이미지':'novelimage','nai 이미지':'novelimage',
        risuai:'risuai','리스ai':'risuai','리수ai':'risuai',pocketrisu:'risuai','포켓리스':'risuai'
      };
      const key=map[rawHead];
      return !key||selectedPlatform(key);
    }
    return true;
  }
  const NAI_DEFAULT_OUTFIT_SLOTS = Object.freeze([
    Object.freeze({ id: 'everyday', label: '평상복 / 일상', hint: 'casual clothes, daily wear' }),
    Object.freeze({ id: 'underwear', label: '속옷 / 란제리', hint: 'black lace bra, matching panties' }),
    Object.freeze({ id: 'swimwear', label: '수영복', hint: 'bikini, swimsuit' }),
    Object.freeze({ id: 'sleepwear', label: '잠옷 / 홈웨어', hint: 'pajamas, oversized t-shirt, shorts' }),
    Object.freeze({ id: 'formal', label: '정장 / 파티', hint: 'evening dress, formal wear' }),
    Object.freeze({ id: 'business', label: '출근 / 비즈니스', hint: 'office lady, blazer, pencil skirt' }),
    Object.freeze({ id: 'athletic', label: '운동복', hint: 'tracksuit, sports bra, yoga pants' }),
    Object.freeze({ id: 'outerwear', label: '외출 / 아우터', hint: 'coat, scarf, boots' })
  ]);

  function normalizeNaiCharacter(raw, idx = 0) {
    const c = raw && typeof raw === 'object' ? raw : {};
    const rawOutfits = c.outfits && typeof c.outfits === 'object' ? c.outfits : {};
    const outfits = {};
    for (const def of NAI_DEFAULT_OUTFIT_SLOTS) {
      const entry = rawOutfits[def.id];
      let label = def.label;
      let tags = '';
      if (typeof entry === 'string') {
        tags = entry.trim().slice(0, 600);
      } else if (entry && typeof entry === 'object') {
        label = String(entry.label || def.label).trim().slice(0, 60) || def.label;
        tags = String(entry.tags || '').trim().slice(0, 600);
      }
      outfits[def.id] = { id: def.id, label, tags, custom: false };
    }
    let customCount = 0;
    for (const [k, entry] of Object.entries(rawOutfits)) {
      if (customCount >= 16) break;
      const slotId = String(k || '').trim().slice(0, 40);
      if (!slotId || outfits[slotId]) continue;
      if (typeof entry === 'string') {
        outfits[slotId] = { id: slotId, label: slotId, tags: entry.trim().slice(0, 600), custom: true };
        customCount += 1;
      } else if (entry && typeof entry === 'object') {
        const label = String(entry.label || slotId).trim().slice(0, 60) || slotId;
        const tags = String(entry.tags || '').trim().slice(0, 600);
        outfits[slotId] = { id: slotId, label, tags, custom: true };
        customCount += 1;
      }
    }
    const rawPrompt = String(c.prompt || '').trim();
    const rawAppearance = String(c.appearanceTags || '').trim();
    const appearanceTags = (rawAppearance || rawPrompt).slice(0, 1200);
    const activeOutfitSlot = (typeof c.activeOutfitSlot === 'string' && outfits[c.activeOutfitSlot])
      ? c.activeOutfitSlot
      : 'everyday';
    return {
      id: String(c.id || ('ch_' + idx)).slice(0, 60),
      role: ['main', 'persona', 'extra'].includes(c.role) ? c.role : 'extra',
      name: String(c.name || '').slice(0, 80),
      aliases: Array.isArray(c.aliases)
        ? c.aliases.filter((a) => typeof a === 'string' && a.trim()).map((a) => a.trim().slice(0, 60)).slice(0, 12)
        : [],
      mode: ['auto', 'always', 'default_selfie'].includes(c.mode) ? c.mode : 'auto',
      bodyTags: String(c.bodyTags || '').trim().slice(0, 600),
      appearanceTags,
      accessoryTags: String(c.accessoryTags || '').trim().slice(0, 600),
      prompt: rawPrompt.slice(0, 1200),
      negative: String(c.negative || '').slice(0, 800),
      activeOutfitSlot,
      outfits,
      references: Array.isArray(c.references)
        ? c.references
          .filter((r) => r && typeof r === 'object' && typeof r.dataUri === 'string' && r.dataUri)
          .slice(0, 4)
          .map((r, ri) => ({
            id: String(r.id || ('ref_' + ri)).slice(0, 60),
            label: String(r.label || '레퍼런스').slice(0, 60),
            dataUri: r.dataUri,
            type: ['character&style', 'character', 'style', 'outfit'].includes(r.type) ? r.type : 'character&style',
            preferSameOutfit: Boolean(r.preferSameOutfit),
            strength: Number.isFinite(Number(r.strength)) ? Math.min(5, Math.max(0, Number(r.strength))) : 1.0,
            fidelity: Number.isFinite(Number(r.fidelity)) ? Math.min(1, Math.max(0, Number(r.fidelity))) : 0.6
          }))
        : []
    };
  }

  function defaults(){
    const groups={};
    for(const [k,v] of Object.entries(GROUPS))groups[k]=Object.fromEntries(Object.keys(v.values).map(x=>[x,true]));
    groups.community.dc=false;groups.community.dcmini=false;groups.community.dcminor=true;
    return {
      dcParent:true,enabled:false,venusBlessing:false,loreEnabled:true,svgBadges:true,socialAvatars:true,
      ultraLight:false,autoRuntimeCss:true,fullCssCompat:false,uiTheme:'spotify',messengerTimeMode:'auto24',deviceViewMode:'auto',
      mode:'auto',allowedBots:[],atmosphere:false,
      atmosphereGroups:Object.fromEntries(Object.entries(GROUPS).map(([g,v])=>[g,Object.fromEntries(Object.keys(v.values).map(k=>[k,true]))])),
      legacy:true,avoidLegacyModule:true,groups,
      platformSelections:Object.fromEntries(PLATFORM_IDS.map(id=>{const item=PLATFORM_INDEX[id];const [group,key]=(item.route||'/').split('/');return [id,item.flag==='fixed'||!!(item.route&&groups[group]?.[key])];})),
      loreChoices:{},loreChoiceMode:'legacy',mobileChoices:{},
      realNames:{video:true,social:true,dm:true,mobile:true,commerce:true,portal:true,adult:true},customNames:{},
      venusVfx:{enabled:true,unit:'s',venusMs:38000,crowMs:36000,abyssMs:42000},
      nai:{
        enabled:false,autoUpgradeLegacyTags:true,promptMode:'aux_convert',promptPriority:'danbooru_first',auxFailPolicy:'abort',
        auxProvider:'host',auxModel:'',auxEndpoint:'',auxLocation:'us-central1',auxProject:'',
        model:'NAID5F',resolutionTier:'opus_free',storageFormat:'webp',webpQuality:0.88,storageBackend:'hybrid',
        maxPerTurn:4,maxLogCount:200,uiExclusionNegative:true,uiExclusionCustom:'',
        defaultStyleId:'naia_new_one',customStyles:[],styleGroups:[],groupStyleMap:{},platformStyleMap:{},
        randomScope:'per_image',botProfiles:{},
        params:{steps:24,cfgScale:4.0,cfgRescale:0.5,sampler:'k_euler_ancestral',scheduler:'karras',varPlus:true}
      }
    };
  }
  function normalizedConfig(saved){
    let d=defaults();
    if(!saved||typeof saved!=='object')return d;
    for(let k of ['enabled','loreEnabled','legacy','avoidLegacyModule','svgBadges','socialAvatars','venusBlessing','ultraLight','autoRuntimeCss','fullCssCompat'])
      if(typeof saved[k]==='boolean')d[k]=saved[k];
    if(['auto','all','manual'].includes(saved.mode))d.mode=saved.mode;
    if(['spotify','briar','lily','bw'].includes(saved.uiTheme))d.uiTheme=saved.uiTheme;
    if(['auto24','alwaysTime','alwaysDate'].includes(saved.messengerTimeMode))d.messengerTimeMode=saved.messengerTimeMode;
    if(['auto','mobile','pc'].includes(saved.deviceViewMode))d.deviceViewMode=saved.deviceViewMode;
    if(typeof saved.atmosphere==='boolean')d.atmosphere=saved.atmosphere;
    for(const [group,items] of Object.entries(d.atmosphereGroups))
      for(const key of Object.keys(items))
        if(typeof saved.atmosphereGroups?.[group]?.[key]==='boolean')d.atmosphereGroups[group][key]=saved.atmosphereGroups[group][key];
    if(Array.isArray(saved.allowedBots))d.allowedBots=saved.allowedBots.filter(x=>typeof x==='string');
    for(let [group,meta] of Object.entries(GROUPS))
      for(let k of Object.keys(meta.values))
        if(saved.groups&&saved.groups[group]&&typeof saved.groups[group][k]==='boolean')d.groups[group][k]=saved.groups[group][k];
    d.dcParent=typeof saved.dcParent==='boolean'?saved.dcParent:!saved.groups?.community||['dc','dcminor','dcmini'].some(key=>saved.groups.community[key]===true);
    d.groups.community.dcminor=true;
    d.platformSelections=Object.fromEntries(PLATFORM_IDS.map(id=>{
      const item=PLATFORM_INDEX[id];const [group,key]=(item.route||'/').split('/');
      return [id,item.flag==='fixed'?true:!!item.route && !!d.groups[group]?.[key]];
    }));
    if(saved.platformSelections && typeof saved.platformSelections==='object')for(const id of PLATFORM_IDS){
      if(PLATFORM_INDEX[id].route && PLATFORM_INDEX[id].flag!=='fixed' && typeof saved.platformSelections[id]==='boolean')
        d.platformSelections[id]=saved.platformSelections[id];
    }
    // Migrate legacy settings where tiktok had route=null (saved as false) before v0.1.6.0
    if(!saved._migratedTiktokV016 && d.groups.streaming?.tiktok !== false && d.platformSelections.tiktok === false){
      d.platformSelections.tiktok = true;
    }
    d._migratedTiktokV016 = true;
    // Migrate v0.1.9.x configs to enable new v0.3.0 mobile daily & shortform platforms by default
    if(!saved._migratedV030){
      for(const mid of ['lockscreen','phone','finance','utility']){
        if(saved.groups?.mobile?.[mid] === undefined && saved.platformSelections?.[mid] === undefined){
          d.groups.mobile[mid] = true;
          d.platformSelections[mid] = true;
        }
      }
    }
    d._migratedV030 = true;
    if(!saved._migratedV030S2){
      for(const sid of ['ytshorts','chzzkclip','soopclip']){
        if(saved.groups?.streaming?.[sid] === undefined && (saved.platformSelections?.[sid] === undefined || saved.platformSelections?.[sid] === false)){
          d.groups.streaming[sid] = true;
          d.platformSelections[sid] = true;
        }
      }
    }
    d._migratedV030S2 = true;
    // Migrate v0.1.9.x/v0.3.0 configs to default-enable all 13 new v0.4.0 Stage 1 routes
    if(!saved._migratedV040){
      for(const [g,id] of [
        ['community','blind'],['community','everytime'],['community','theqoo'],['community','pann'],
        ['community','inven'],['community','bobae'],['community','clien'],['community','ppomppu'],
        ['messenger','karrotchat'],
        ['commerce','karrot'],['commerce','coupang'],['commerce','navershop'],['commerce','musinsa']
      ]){
        if(saved.groups?.[g]?.[id] === undefined && (saved.platformSelections?.[id] === undefined || saved.platformSelections?.[id] === false)){
          d.groups[g][id] = true;
          d.platformSelections[id] = true;
        }
      }
    }
    d._migratedV040 = true;
    // Migrate v0.4.0/earlier configs to default-enable all 12 new v0.4.5 Stage 2 routes
    if(!saved._migratedV045){
      for(const [g,id] of [
        ['social','weverse'],['social','threads'],['social','bluesky'],['social','blog'],['social','creator'],
        ['messenger','bubble'],
        ['mail','navermail'],['mail','gmail'],['mail','corpmail'],
        ['darkweb','dwforum'],['darkweb','dwmarket'],['darkweb','dwleak']
      ]){
        if(saved.groups?.[g]?.[id] === undefined && (saved.platformSelections?.[id] === undefined || saved.platformSelections?.[id] === false)){
          d.groups[g][id] = true;
          d.platformSelections[id] = true;
        }
      }
    }
    d._migratedV045 = true;
    // Migrate v0.4.5/earlier configs to default-enable all 7 new v0.5.0 Stage 3 routes
    if(!saved._migratedV050){
      for(const [g,id] of [
        ['portal','namuwiki'],['portal','news'],['portal','search'],
        ['media','steam'],['media','webtoon'],['media','ott'],['media','career']
      ]){
        if(saved.groups?.[g]?.[id] === undefined && (saved.platformSelections?.[id] === undefined || saved.platformSelections?.[id] === false)){
          d.groups[g][id] = true;
          d.platformSelections[id] = true;
        }
      }
    }
    d._migratedV050 = true;
    // Migrate v0.5.0/earlier configs to default-enable Stage 4 work/system routes and 4 newly wired AI slots
    if(!saved._migratedV055){
      for(const [g,id] of [
        ['work','slack'],['work','notion'],['work','github'],
        ['system','ospopup'],['system','terminal']
      ]){
        if(saved.groups?.[g]?.[id] === undefined && (saved.platformSelections?.[id] === undefined || saved.platformSelections?.[id] === false)){
          d.groups[g][id] = true;
          d.platformSelections[id] = true;
        }
      }
      if(d.groups.messenger?.ai !== false){
        for(const aid of ['characterai','novelstory','novelimage','risuai']){
          if(saved.platformSelections?.[aid] === undefined || saved.platformSelections?.[aid] === false){
            d.platformSelections[aid] = true;
          }
        }
      }
    }
    d._migratedV055 = true;
    // Migrate v0.5.5/earlier configs to default-enable all 13 new v0.6.0 routes across 4 new groups
    if(!saved._migratedV060){
      for(const [g,id] of [
        ['realtime','videocall'],['realtime','music'],['realtime','market'],
        ['broadcast','cctv'],['broadcast','tvnews'],['broadcast','medical'],
        ['pass','transit'],['pass','ticket'],['pass','mobileid'],
        ['lifestyle','files'],['lifestyle','esports'],['lifestyle','dating'],['lifestyle','campus']
      ]){
        if(saved.groups?.[g]?.[id] === undefined && (saved.platformSelections?.[id] === undefined || saved.platformSelections?.[id] === false)){
          d.groups[g][id] = true;
          d.platformSelections[id] = true;
        }
      }
    }
    d._migratedV060 = true;
    if(saved.loreChoiceMode==='individual'||saved.loreChoiceMode==='legacy')d.loreChoiceMode=saved.loreChoiceMode;
    else if(saved.loreChoices && Object.keys(saved.loreChoices).length)d.loreChoiceMode='individual';
    for(const key of ['loreChoices','mobileChoices'])if(saved[key]&&typeof saved[key]==='object'){
      for(const id of PLATFORM_IDS)if(typeof saved[key][id]==='boolean')d[key][id]=saved[key][id];
    }
    if(saved.loreChoices&&typeof saved.loreChoices==='object')
      d.loreChoices.dcFamily=typeof saved.loreChoices.dcFamily==='boolean'?saved.loreChoices.dcFamily:!!(saved.loreChoices.dc||saved.loreChoices.dcmini||saved.loreChoices.dcminor);
    for(const page of Object.keys(PLATFORM_PAGES))if(typeof saved.realNames?.[page]==='boolean')d.realNames[page]=saved.realNames[page];
    if(saved.customNames&&typeof saved.customNames==='object')for(const id of PLATFORM_IDS){
      const value=saved.customNames[id];
      if(value&&typeof value==='object')d.customNames[id]=Object.fromEntries(['ko','en','url'].map(key=>[key,typeof value[key]==='string'?value[key].slice(0,130):'']));
    }
    if(saved.venusVfx&&typeof saved.venusVfx==='object'){
      if(typeof saved.venusVfx.enabled==='boolean')d.venusVfx.enabled=saved.venusVfx.enabled;
      if(saved.venusVfx.unit==='ms'||saved.venusVfx.unit==='s')d.venusVfx.unit=saved.venusVfx.unit;
      for(const [vk,fb] of [['venusMs',38000],['crowMs',36000],['abyssMs',42000]]){
        const raw=Number(saved.venusVfx[vk]);
        if(Number.isFinite(raw))d.venusVfx[vk]=raw<=0?0:Math.min(600000,Math.max(2000,Math.round(raw)));
      }
    }
    if(saved.nai&&typeof saved.nai==='object'){
      const sn=saved.nai,tn=d.nai;
      if(typeof sn.enabled==='boolean')tn.enabled=sn.enabled;
      if(typeof sn.autoUpgradeLegacyTags==='boolean')tn.autoUpgradeLegacyTags=sn.autoUpgradeLegacyTags;
      if(['aux_convert','aux_auto','main_direct'].includes(sn.promptMode))tn.promptMode=sn.promptMode;
      if(['danbooru_first','danbooru_only'].includes(sn.promptPriority))tn.promptPriority=sn.promptPriority;
      if(['abort','fallback_warn'].includes(sn.auxFailPolicy))tn.auxFailPolicy=sn.auxFailPolicy;
      if(['host','openai','gemini','vertex','anthropic','openrouter','custom'].includes(sn.auxProvider))tn.auxProvider=sn.auxProvider;
      for(const sk of ['auxModel','auxEndpoint','auxLocation','auxProject','uiExclusionCustom','defaultStyleId']){
        if(typeof sn[sk]==='string')tn[sk]=sn[sk].slice(0,sk==='uiExclusionCustom'?800:200);
      }
      if(!tn.auxLocation)tn.auxLocation='us-central1';
      if(!tn.defaultStyleId||tn.defaultStyleId==='default'||tn.defaultStyleId==='naia_default')tn.defaultStyleId='naia_new_one';
      if(['NAID5F','NAID5C','NAID5FM','NAID4.5F','NAID4.5C','NAID4F'].includes(sn.model))tn.model=sn.model;
      if(['opus_free','small','large'].includes(sn.resolutionTier))tn.resolutionTier=sn.resolutionTier;
      if(['webp','png'].includes(sn.storageFormat))tn.storageFormat=sn.storageFormat;
      if(Number.isFinite(Number(sn.webpQuality)))tn.webpQuality=Math.min(1,Math.max(0.5,Number(sn.webpQuality)));
      if(['hybrid','local'].includes(sn.storageBackend))tn.storageBackend=sn.storageBackend;
      if(Number.isFinite(Number(sn.maxPerTurn)))tn.maxPerTurn=Math.min(20,Math.max(0,Math.round(Number(sn.maxPerTurn))));
      if(Number.isFinite(Number(sn.maxLogCount)))tn.maxLogCount=Math.min(1000,Math.max(20,Math.round(Number(sn.maxLogCount))));
      if(typeof sn.uiExclusionNegative==='boolean')tn.uiExclusionNegative=sn.uiExclusionNegative;
      if(['per_image','per_window'].includes(sn.randomScope))tn.randomScope=sn.randomScope;
      if(Array.isArray(sn.customStyles)){
        tn.customStyles=sn.customStyles.filter(x=>x&&typeof x==='object'&&typeof x.id==='string'&&x.id).slice(0,60).map(x=>({
          id:String(x.id).slice(0,80),
          name:String(x.name||x.id).slice(0,80),
          positive:String(x.positive||'').slice(0,2000),
          negative:String(x.negative||'').slice(0,2000),
          params:x.params&&typeof x.params==='object'?{...x.params}:null,
          builtin:false
        }));
      }
      if(Array.isArray(sn.styleGroups)){
        tn.styleGroups=sn.styleGroups.filter(x=>x&&typeof x==='object'&&typeof x.id==='string'&&x.id).slice(0,40).map(x=>({
          id:String(x.id).slice(0,80),
          name:String(x.name||x.id).slice(0,80),
          styleIds:Array.isArray(x.styleIds)?x.styleIds.filter(s=>typeof s==='string'&&s).slice(0,40):[]
        }));
      }
      for(const mk of ['groupStyleMap','platformStyleMap']){
        if(sn[mk]&&typeof sn[mk]==='object'){
          const out={};
          for(const [k,v] of Object.entries(sn[mk]))if(typeof v==='string'&&v.trim())out[String(k).slice(0,60)]=v.trim().slice(0,100);
          tn[mk]=out;
        }
      }
      if(sn.botProfiles&&typeof sn.botProfiles==='object'){
        const bpOut={};
        for(const [bid,prof] of Object.entries(sn.botProfiles).slice(0,80)){
          if(!prof||typeof prof!=='object')continue;
          const chars=Array.isArray(prof.characters)
            ? prof.characters.filter(c=>c&&typeof c==='object').slice(0,24).map((c,idx)=>normalizeNaiCharacter(c,idx))
            : [];
          bpOut[String(bid).slice(0,120)]={botName:String(prof.botName||'').slice(0,100),characters:chars};
        }
        tn.botProfiles=bpOut;
      }
      if(sn.params&&typeof sn.params==='object'){
        const sp=sn.params,tp=tn.params;
        if(Number.isFinite(Number(sp.steps)))tp.steps=Math.min(50,Math.max(1,Math.round(Number(sp.steps))));
        if(Number.isFinite(Number(sp.cfgScale)))tp.cfgScale=Math.min(15,Math.max(1,Number(sp.cfgScale)));
        if(Number.isFinite(Number(sp.cfgRescale)))tp.cfgRescale=Math.min(1,Math.max(0,Number(sp.cfgRescale)));
        if(typeof sp.sampler==='string'&&sp.sampler)tp.sampler=sp.sampler.slice(0,40);
        if(typeof sp.scheduler==='string'&&sp.scheduler)tp.scheduler=sp.scheduler.slice(0,40);
        if(typeof sp.varPlus==='boolean')tp.varPlus=sp.varPlus;
      }
    }
    d._migratedV070 = true;
    d._migratedV091 = true;
    const restored=config;config=d;syncGroupSelections();config=restored;
    return d;
  }
  let config=defaults();
  let currentBot=null;
