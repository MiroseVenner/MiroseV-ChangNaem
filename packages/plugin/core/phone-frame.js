  // Optional 4-Model PNG Hardware Phone Frame + PC/Tor Browser Frame + View Mode Engine (Phase 4 v0.3.x)
  // Triggered purely by optional header pipe tokens (never mandatory, never touches fields[0]).
  // Supported phone variants:
  //   - iphone-new  (최신 iPhone: Dynamic Island / punch-hole + Home Indicator)
  //   - iphone-old  (구형 iPhone: classic wide bezel, NO punch-hole + Touch ID Home Button)
  //   - galaxy-new  (최신 갤럭시 One UI: ultra-slim bezel + tiny circular punch-hole + gesture bar)
  //   - galaxy-old  (구형 갤럭시 One UI: classic bezel, NO punch-hole + 3-button nav bar)
  // Supported PC / special browser variants:
  //   - pc-browser  (PC 웹 브라우저: 탭 + 주소창 + 보안/새로고침 아이콘)
  //   - pc-win      (Windows 11 다크 타이틀바 창)
  //   - pc-mac      (macOS 트래픽 라이트 타이틀바 창)
  //   - tor-browser (Tor Browser: .onion 주소 + Zero-Lag 3단계 우회 회로 <details>)
  // Supported standalone view mode tokens (no external bezel):
  //   - mobile      (cnui-view-mobile)
  //   - pc          (cnui-view-pc)
  const CNUI_PHONE_QUICK_RE = /(?:아이폰|iphone|갤럭시|galaxy|one\s*ui|다이나믹\s*아일랜드|다이내믹\s*아일랜드|pc\s*브라우저|웹\s*브라우저|브라우저|크롬|chrome|browser|윈도우창?|windows|win11|맥창|맥os|macos|맥북|macbook|토르\s*브라우저|토르|오니온\s*브라우저|오니온|다크웹\s*브라우저|\.onion|\btor\b|모바일뷰?|앱뷰|\bmobile\b|pc뷰?|웹뷰|데스크톱|데스크탑|\bdesktop\b|\bpc\b|(?:폰|휴대폰|스마트폰|기기|기종|프레임|뷰|phone|device|frame|view)\s*[:=])/i;
  const CNUI_PHONE_META = {
    'iphone-new': { label: '최신 iPhone 화면' },
    'iphone-old': { label: '구형 iPhone 화면' },
    'galaxy-new': { label: '최신 갤럭시 One UI 화면' },
    'galaxy-old': { label: '구형 갤럭시 One UI 화면' },
  };
  const CNUI_PC_FRAME_META = {
    'pc-browser': { label: 'PC 웹 브라우저 화면' },
    'pc-win': { label: 'Windows 11 창' },
    'pc-mac': { label: 'macOS 창' },
    'tor-browser': { label: 'Tor Browser 화면' },
  };
  const CNUI_ROOT_CLASS_PATTERN = '(?:cnui11-|icui12-|cnui12-|cnui-community|cnui-yt-|cnui-kick|cnui-tt|cnui-msg|cnui-ai|cnui-soc-card|cnui-wc|cnui-mob|cnui-sf|cnui-chzzk|cnui-soop|cnui-tw|cnui-general|cnui-pcframe|cnui-krc|cnui-com|cnui-fb|cnui-mail|cnui-dw|cnui-pt|cnui-md|cnui-wk|cnui-sys|cnui-rt|cnui-bc|cnui-ps|cnui-lf|x-risu-(?:icui|cnui))';
  const CNUI_RENDERED_ROOT_RE = new RegExp(`^<([a-z][\\w:-]*)\\b[^>]*\\bclass\\s*=\\s*["'][^"']*${CNUI_ROOT_CLASS_PATTERN}[^"']*["'][^>]*>`, 'i');
  const CNUI_RENDERED_ROOT_SCAN_RE = new RegExp(`<([a-z][\\w:-]*)\\b[^>]*\\bclass\\s*=\\s*["'][^"']*(?:cnui-phone|${CNUI_ROOT_CLASS_PATTERN})[^"']*["'][^>]*>`, 'gi');

  const CNUI_TOR_BASE32 = 'abcdefghijklmnopqrstuvwxyz234567';
  const CNUI_TOR_RELAYS = [
    '독일 (Frankfurt)',
    '네덜란드 (Amsterdam)',
    '스위스 (Zurich)',
    '스웨덴 (Stockholm)',
    '아이슬란드 (Reykjavik)',
    '핀란드 (Helsinki)',
    '프랑스 (Paris)',
    '루마니아 (Bucharest)',
    '노르웨이 (Oslo)',
    '오스트리아 (Vienna)',
    '체코 (Prague)',
    '캐나다 (Toronto)',
  ];
  const CNUI_PC_DOMAIN_RULES = [
    { re: /(?:디시인사이드|디시|dcinside)/i, id: 'dcminor', domain: 'https://gall.dcinside.com', path: '/mgallery/board/lists' },
    { re: /(?:아카라이브|arca)/i, id: 'arca', domain: 'https://arca.live', path: '/b/channel' },
    { re: /(?:에펨코리아|펨코|fmkorea)/i, id: 'fm', domain: 'https://www.fmkorea.com', path: '/best' },
    { re: /(?:네이버\s*카페|naver\s*cafe)/i, id: 'naver', domain: 'https://cafe.naver.com', path: '/ArticleList' },
    { re: /(?:루리웹|ruliweb)/i, id: 'ruli', domain: 'https://bbs.ruliweb.com', path: '/community/board' },
    { re: /(?:더쿠|theqoo)/i, id: null, domain: 'https://theqoo.net', path: '/hot' },
    { re: /(?:인벤|inven)/i, id: null, domain: 'https://www.inven.co.kr', path: '/board' },
    { re: /(?:블라인드|blind)/i, id: null, domain: 'https://www.teamblind.com', path: '/kr/topics' },
    { re: /(?:에브리타임|에타|everytime)/i, id: null, domain: 'https://everytime.kr', path: '/board' },
    { re: /(?:클리앙|clien)/i, id: null, domain: 'https://www.clien.net', path: '/service/board' },
    { re: /(?:뽐뿌|ppomppu)/i, id: null, domain: 'https://www.ppomppu.co.kr', path: '/zboard' },
    { re: /(?:인스티즈|instiz)/i, id: null, domain: 'https://www.instiz.net', path: '/pt' },
    { re: /(?:보배드림|bobaedream)/i, id: null, domain: 'https://www.bobaedream.co.kr', path: '/list' },
    { re: /(?:네이트판|pann)/i, id: null, domain: 'https://pann.nate.com', path: '/talk' },
    { re: /(?:레딧|reddit)/i, id: 'reddit', domain: 'https://www.reddit.com', path: '/r/all' },
    { re: /(?:포챈|포챤|4chan)/i, id: 'fourchan', domain: 'https://boards.4chan.org', path: '/g/' },
    { re: /(?:a챤네루|a채널|aちゃんねる|achan)/i, id: 'achan', domain: 'https://bbs.achan.jp', path: '/board' },
    { re: /(?:치지직|chzzk)/i, id: 'chzzk', domain: 'https://chzzk.naver.com', path: '/live' },
    { re: /(?:숲|soop|아프리카)/i, id: 'soop', domain: 'https://play.sooplive.co.kr', path: '/live' },
    { re: /(?:트위치|twitch)/i, id: 'twitch', domain: 'https://www.twitch.tv', path: '/live' },
    { re: /(?:유튜브|youtube|\byt\b)/i, id: 'ytvideo', domain: 'https://www.youtube.com', path: '/watch' },
    { re: /(?:킥|kick)/i, id: 'kick', domain: 'https://kick.com', path: '/live' },
    { re: /(?:틱톡|tiktok)/i, id: 'tiktok', domain: 'https://www.tiktok.com', path: '/live' },
    { re: /(?:^x$|트위터|twitter)/i, id: 'x', domain: 'https://x.com', path: '/home' },
    { re: /(?:인스타그램|instagram|\big\b)/i, id: 'instagram', domain: 'https://www.instagram.com', path: '/p/' },
    { re: /(?:디스코드|discord)/i, id: 'discord', domain: 'https://discord.com', path: '/channels/@me' },
    { re: /(?:카카오톡|카톡|kakao)/i, id: 'kakao', domain: 'https://web.kakao.com', path: '/chat' },
    { re: /(?:텔레그램|telegram)/i, id: 'telegram', domain: 'https://web.telegram.org', path: '/k/' },
    { re: /(?:라인|line)/i, id: 'line', domain: 'https://chat.line.biz', path: '/' },
    { re: /(?:chatgpt|챗gpt)/i, id: 'chatgpt', domain: 'https://chatgpt.com', path: '/c/session' },
    { re: /(?:gemini|제미나이)/i, id: 'gemini', domain: 'https://gemini.google.com', path: '/app' },
    { re: /(?:claude|클로드)/i, id: 'claude', domain: 'https://claude.ai', path: '/chat' },
    { re: /(?:grok|그록)/i, id: 'grok', domain: 'https://grok.com', path: '/chat' },
    { re: /(?:위버스|weverse)/i, id: 'weverse', domain: 'https://weverse.io', path: '/feed' },
    { re: /(?:스레드|threads)/i, id: 'threads', domain: 'https://www.threads.net', path: '/' },
    { re: /(?:블루스카이|bluesky|bsky)/i, id: 'bluesky', domain: 'https://bsky.app', path: '/profile' },
    { re: /(?:네이버\s*블로그|naver\s*blog)/i, id: 'blog', domain: 'https://blog.naver.com', path: '/PostView' },
    { re: /(?:티스토리|tistory)/i, id: 'blog', domain: 'https://www.tistory.com', path: '/entry' },
    { re: /(?:브런치|brunch)/i, id: 'blog', domain: 'https://brunch.co.kr', path: '/@writer' },
    { re: /(?:포스타입|postype)/i, id: 'creator', domain: 'https://www.postype.com', path: '/post' },
    { re: /(?:픽시브|pixiv)/i, id: 'creator', domain: 'https://www.pixiv.net', path: '/artworks' },
    { re: /(?:네이버\s*메일|naver\s*mail)/i, id: 'navermail', domain: 'https://mail.naver.com', path: '/v2/folders/0' },
    { re: /(?:gmail|지메일|구글\s*메일)/i, id: 'gmail', domain: 'https://mail.google.com', path: '/mail/u/0/#inbox' },
    { re: /(?:사내\s*메일|아웃룩|outlook|그룹웨어)/i, id: 'corpmail', domain: 'https://outlook.office.com', path: '/mail/inbox' },
    { re: /(?:나무위키|namuwiki)/i, id: 'namuwiki', domain: 'https://namu.wiki', path: '/w/' },
    { re: /(?:네이버\s*뉴스|naver\s*news)/i, id: 'news', domain: 'https://n.news.naver.com', path: '/article' },
    { re: /(?:다음\s*뉴스|daum\s*news)/i, id: 'news', domain: 'https://v.daum.net', path: '/v/' },
    { re: /(?:지식\s*in|지식인)/i, id: 'search', domain: 'https://kin.naver.com', path: '/qna/detail' },
    { re: /(?:네이버\s*검색|naver\s*search)/i, id: 'search', domain: 'https://search.naver.com', path: '/search.naver' },
    { re: /(?:구글\s*검색|google)/i, id: 'search', domain: 'https://www.google.com', path: '/search' },
    { re: /(?:스팀|steam)/i, id: 'steam', domain: 'https://store.steampowered.com', path: '/app' },
    { re: /(?:문피아|munpia)/i, id: 'webtoon', domain: 'https://novel.munpia.com', path: '/' },
    { re: /(?:노벨피아|novelpia)/i, id: 'webtoon', domain: 'https://novelpia.com', path: '/novel' },
    { re: /(?:네이버\s*웹툰|웹툰|웹소설|webtoon)/i, id: 'webtoon', domain: 'https://comic.naver.com', path: '/webtoon' },
    { re: /(?:티빙|tving)/i, id: 'ott', domain: 'https://www.tving.com', path: '/contents' },
    { re: /(?:왓챠|watcha)/i, id: 'ott', domain: 'https://watcha.com', path: '/contents' },
    { re: /(?:넷플릭스|netflix)/i, id: 'ott', domain: 'https://www.netflix.com', path: '/title' },
    { re: /(?:원티드|wanted)/i, id: 'career', domain: 'https://www.wanted.co.kr', path: '/wd' },
    { re: /(?:사람인|saramin)/i, id: 'career', domain: 'https://www.saramin.co.kr', path: '/zf_user/jobs' },
    { re: /(?:잡코리아|jobkorea)/i, id: 'career', domain: 'https://www.jobkorea.co.kr', path: '/Recruit' },
    { re: /(?:잡플래닛|jobplanet|채용\s*공고)/i, id: 'career', domain: 'https://www.jobplanet.co.kr', path: '/companies' },
    { re: /(?:슬랙|slack)/i, id: 'slack', domain: 'https://app.slack.com', path: '/client' },
    { re: /(?:노션|notion)/i, id: 'notion', domain: 'https://www.notion.so', path: '/' },
    { re: /(?:github|깃허브|깃헙)/i, id: 'github', domain: 'https://github.com', path: '/' },
    { re: /(?:character\.?ai|캐릭터\.?ai)/i, id: 'characterai', domain: 'https://character.ai', path: '/chat' },
    { re: /(?:novel\s*ai\s*이미지|노벨\s*ai\s*이미지|novelai\s*image)/i, id: 'novelimage', domain: 'https://novelai.net', path: '/image' },
    { re: /(?:novel\s*ai|노벨\s*ai|novelai)/i, id: 'novelstory', domain: 'https://novelai.net', path: '/stories' },
    { re: /(?:risu\s*ai|리스\s*ai|risuai)/i, id: 'risuai', domain: 'https://risuai.xyz', path: '/' },
    { re: /(?:zoom|줌|화상통화|화상회의|구글밋|google\s*meet|페이스타임|facetime|영통)/i, id: 'videocall', domain: 'https://zoom.us', path: '/j/meeting' },
    { re: /(?:멜론|melon)/i, id: 'music', domain: 'https://www.melon.com', path: '/chart/' },
    { re: /(?:스포티파이|spotify|애플뮤직|apple\s*music|지니|genie|line\s*music|음원)/i, id: 'music', domain: 'https://open.spotify.com', path: '/track' },
    { re: /(?:업비트|upbit|토스증권|키움|영웅문|주식|코인|시세|포트폴리오)/i, id: 'market', domain: 'https://upbit.com', path: '/exchange' },
    { re: /(?:op\.?gg|전적|롤전적|발로란트)/i, id: 'esports', domain: 'https://www.op.gg', path: '/summoners' },
    { re: /(?:인터파크|티켓팅|멜론티켓|티켓|예매)/i, id: 'ticket', domain: 'https://tickets.interpark.com', path: '/goods' },
    { re: /(?:위키백과|wikipedia)/i, id: 'namuwiki', domain: 'https://ko.wikipedia.org', path: '/wiki/' },
    { re: /(?:야후\s*치에부쿠로|치에부쿠로|yahoo!?\s*知恵袋)/i, id: 'search', domain: 'https://detail.chiebukuro.yahoo.co.jp', path: '/qa/' },
    { re: /(?:링크드인|linkedin)/i, id: 'career', domain: 'https://www.linkedin.com', path: '/in/' },
    { re: /(?:메루카리|mercari)/i, id: 'karrot', domain: 'https://jp.mercari.com', path: '/item/' },
    { re: /(?:직방|다방)/i, id: 'karrot', domain: 'https://www.zigbang.com', path: '/home' },
    { re: /(?:아마존|amazon)/i, id: 'coupang', domain: 'https://www.amazon.com', path: '/dp/' },
    { re: /(?:booth|부스)/i, id: 'creator', domain: 'https://booth.pm', path: '/ko/items' },
    { re: /(?:ao3|아카이브)/i, id: 'creator', domain: 'https://archiveofourown.org', path: '/works' },
    { re: /(?:note\.com|노트닷컴|^note$)/i, id: 'blog', domain: 'https://note.com', path: '/n/' },
    { re: /(?:성적표|학점|시간표|수강신청|학사포털)/i, id: 'campus', domain: 'https://portal.univ.ac.kr', path: '/academic' },
    { re: /(?:패트리온|페트리온|patreon)/i, id: 'patreon', domain: 'https://www.patreon.com', path: '/posts' },
    { re: /(?:알플레이|rplay)/i, id: 'rplay', domain: 'https://rplay.live', path: '/feed' },
    { re: /(?:온리팬즈|onlyfans)/i, id: 'onlyfans', domain: 'https://onlyfans.com', path: '/posts' },
    { re: /(?:폰허브|pornhub)/i, id: 'pornhub', domain: 'https://www.pornhub.com', path: '/view_video' },
  ];

  function pcFrameEsc(x) {
    if (typeof esc === 'function') return esc(x);
    return String(x ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pcFrameFnv(str, seed = 2166136261) {
    let h = seed >>> 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function buildTorOnionUrl(seedText, pathSlug) {
    let host = '';
    for (let k = 0; k < 4; k++) {
      let v = pcFrameFnv(`${seedText}|onion|${k}`, 2166136261 ^ (k * 2654435761));
      for (let j = 0; j < 4; j++) {
        host += CNUI_TOR_BASE32[(v >>> (j * 5)) & 31];
      }
    }
    const cleanPath = String(pathSlug || '').replace(/[^a-z0-9/_-]/gi, '').slice(0, 24);
    return `http://${host}...onion/${cleanPath || 'board'}`;
  }

  function buildTorCircuitRelays(seedText) {
    const pool = CNUI_TOR_RELAYS.slice();
    const picks = [];
    for (let i = 0; i < 3; i++) {
      const idx = pcFrameFnv(`${seedText}|relay|${i}`, 0x811c9dc5 + i * 97) % pool.length;
      picks.push(pool.splice(idx, 1)[0]);
    }
    return picks;
  }

  function derivePlatformBrowserMeta(headerRaw) {
    const cleaned = String(headerRaw || '').trim().replace(/^[\[［]/, '').replace(/[\]］]$/, '').trim();
    const parts = cleaned ? cleaned.split(/[|｜]/).map((v) => v.trim()).filter(Boolean) : [];
    const platformRaw = parts[0] || '';
    const sectionRaw = parts[1] || '';
    const postPart = parts.slice(2).find((p) => /^(?:게시글|post)\s*[:：]/i.test(p));
    const postTitle = postPart ? postPart.replace(/^(?:게시글|post)\s*[:：]\s*/i, '').trim() : '';

    let title = '웹 페이지';
    if (postTitle && sectionRaw) title = `${postTitle} - ${sectionRaw}`;
    else if (sectionRaw && platformRaw) title = `${sectionRaw} - ${platformRaw}`;
    else if (platformRaw) title = platformRaw;

    let baseUrl = 'https://web.cnui.local';
    let pathSuffix = '';
    for (const rule of CNUI_PC_DOMAIN_RULES) {
      if (rule.re.test(platformRaw)) {
        const custom = (rule.id && typeof customValue === 'function') ? customValue(rule.id) : null;
        if (custom && custom.url) {
          baseUrl = String(custom.url).trim().replace(/\/+$/, '');
        } else {
          baseUrl = rule.domain;
        }
        pathSuffix = rule.path || '';
        break;
      }
    }
    const url = `${baseUrl}${pathSuffix}`;
    return {
      title: title.slice(0, 72),
      url: url.slice(0, 140),
      seed: `${platformRaw}|${sectionRaw}|${postTitle}`,
      torSlug: postTitle ? 'thread' : (sectionRaw ? 'board' : 'index'),
    };
  }

  function parsePhoneFrameToken(rawToken) {
    const t = String(rawToken || '').trim();
    if (!t) return null;
    const kv = /^(?:폰|휴대폰|스마트폰|기기|기종|프레임|phone|device|frame)\s*[:=]\s*(.+)$/i.exec(t);
    const val = (kv ? kv[1] : t).trim().replace(/\s+/g, '').toLowerCase();
    if (!val) return null;
    if (/^(?:구형아이폰|아이폰구형|구아이폰|iphone구형|oldiphone|iphoneold|iphoneclassic|classic-?iphone|아이폰se|iphonese|iphone8|iphone7|iphone6|iphone-old)$/.test(val)) {
      return 'iphone-old';
    }
    if (/^(?:최신아이폰|신형아이폰|아이폰최신|아이폰신형|아이폰|iphone|iphone신형|iphone최신|newiphone|iphonenew|iphonepro|iphone15|iphone16|iphone17|다이나믹아일랜드|다이내믹아일랜드|dynamicisland|iphone-new)$/.test(val)) {
      return 'iphone-new';
    }
    if (/^(?:구형갤럭시|갤럭시구형|구갤럭시|galaxy구형|oldgalaxy|galaxyold|oneui구형|구형oneui|구oneui|oldoneui|galaxy-old)$/.test(val)) {
      return 'galaxy-old';
    }
    if (/^(?:최신갤럭시|신형갤럭시|갤럭시최신|갤럭시신형|갤럭시|galaxy|galaxy신형|galaxy최신|newgalaxy|galaxynew|oneui|oneui신형|최신oneui|신형oneui|newoneui|galaxys|galaxyultra|galaxy-new)$/.test(val)) {
      return 'galaxy-new';
    }
    return null;
  }

  function parsePcFrameToken(rawToken) {
    const t = String(rawToken || '').trim();
    if (!t) return null;
    const kv = /^(?:프레임|창|기기|frame|window|browser)\s*[:=]\s*(.+)$/i.exec(t);
    const val = (kv ? kv[1] : t).trim().replace(/\s+/g, '').toLowerCase();
    if (!val) return null;
    if (/^(?:pc브라우저|브라우저|웹브라우저|크롬|chrome|browser|pcbrowser|webbrowser|pc-browser)$/.test(val)) {
      return 'pc-browser';
    }
    if (/^(?:윈도우창|윈도우|windows|win11|windows11|윈도우11|pc-win)$/.test(val)) {
      return 'pc-win';
    }
    if (/^(?:맥창|맥os|macos|맥북|macbook|mac|맥|pc-mac)$/.test(val)) {
      return 'pc-mac';
    }
    if (/^(?:토르브라우저|토르|오니온|오니온브라우저|tor|torbrowser|onion|onionbrowser|다크웹브라우저|\.onion|tor-browser)$/.test(val)) {
      return 'tor-browser';
    }
    return null;
  }

  function parseViewModeToken(rawToken) {
    const t = String(rawToken || '').trim();
    if (!t) return null;
    const kv = /^(?:뷰|화면|모드|view|mode)\s*[:=]\s*(.+)$/i.exec(t);
    const val = (kv ? kv[1] : t).trim().replace(/\s+/g, '').toLowerCase();
    if (!val) return null;
    if (/^(?:모바일|모바일뷰|앱뷰|mobile|모바일모드)$/.test(val)) {
      return 'mobile';
    }
    if (/^(?:pc|pc뷰|웹뷰|데스크톱|데스크탑|desktop|pc모드)$/.test(val)) {
      return 'pc';
    }
    return null;
  }

  function resolveDefaultViewMode() {
    const raw = (typeof config !== 'undefined' && config && typeof config.deviceViewMode === 'string')
      ? config.deviceViewMode.trim().toLowerCase()
      : 'auto';
    if (raw === 'mobile' || raw === 'pc') return raw;
    return 'auto';
  }

  function injectViewModeClass(html, viewMode) {
    if (!html || typeof html !== 'string') return html;
    const mode = (viewMode === 'mobile' || viewMode === 'pc' || viewMode === 'auto') ? viewMode : resolveDefaultViewMode();
    const clsName = `cnui-view-${mode}`;
    const re = new RegExp(`<([a-z][\\w:-]*)\\b[^>]*\\bclass\\s*=\\s*["'][^"']*${CNUI_ROOT_CLASS_PATTERN}[^"']*["'][^>]*>`, 'i');
    const m = re.exec(html);
    if (!m) return html;
    const openTag = m[0];
    if (/\b(?:x-risu-)?cnui-view-(?:mobile|pc|auto)\b/i.test(openTag)) return html;
    const updatedTag = openTag.replace(/(\bclass\s*=\s*)(["'])([^"']*)\2/i, (_, pre, q, cls) => `${pre}${q}${cls} ${clsName}${q}`);
    return html.slice(0, m.index) + updatedTag + html.slice(m.index + openTag.length);
  }

  function injectDefaultViewModeAll(html, viewMode) {
    if (!html || typeof html !== 'string' || !/(?:cnui|icui)/i.test(html)) return html;
    const mode = (viewMode === 'mobile' || viewMode === 'pc' || viewMode === 'auto') ? viewMode : resolveDefaultViewMode();
    const clsName = `cnui-view-${mode}`;
    const re = new RegExp(CNUI_RENDERED_ROOT_SCAN_RE.source, 'gi');
    let out = '';
    let cursor = 0;
    let m;
    while ((m = re.exec(html)) !== null) {
      const idx = m.index;
      if (idx < cursor) continue;
      const openTag = m[0];
      const close = findBalancedHtmlEnd(html, idx);
      const endPos = close > idx ? close : idx + openTag.length;
      out += html.slice(cursor, idx);
      if (/\b(?:x-risu-)?cnui-phone\b/i.test(openTag) || /\b(?:x-risu-)?cnui-view-(?:mobile|pc|auto)\b/i.test(openTag)) {
        out += html.slice(idx, endPos);
      } else {
        const updatedTag = openTag.replace(/(\bclass\s*=\s*)(["'])([^"']*)\2/i, (_, pre, q, cls) => `${pre}${q}${cls} ${clsName}${q}`);
        out += updatedTag + html.slice(idx + openTag.length, endPos);
      }
      cursor = endPos;
      re.lastIndex = endPos;
    }
    if (cursor === 0) return html;
    return out + html.slice(cursor);
  }

  function stripPhoneFrameOption(line) {
    const raw = String(line || '');
    if (!raw || raw.length > 1500) return null;
    const nl = raw.match(/[\r\n]+$/)?.[0] || '';
    const trimmed = cnuiUnwrapLine(raw.slice(0, raw.length - nl.length));
    const inner = typeof unwrapBalancedBracketHeader === 'function'
      ? (unwrapBalancedBracketHeader(trimmed) || '')
      : ((/^(?:\[([^\[\]［］\r\n]+)\]|［([^\[\]［］\r\n]+)］)$/.exec(trimmed) || [])[1] || (/^(?:\[([^\[\]［］\r\n]+)\]|［([^\[\]［］\r\n]+)］)$/.exec(trimmed) || [])[2] || '');
    if (!inner || !/[|｜]/.test(inner)) return null;
    const fields = inner.split(/[|｜]/).map((v) => v.trim());
    if (fields.length < 2) return null;
    let variant = null;
    let pcVariant = null;
    let viewMode = null;
    const kept = [fields[0]];
    for (let i = 1; i < fields.length; i++) {
      const phoneHit = (!variant && !pcVariant) ? parsePhoneFrameToken(fields[i]) : null;
      if (phoneHit) {
        variant = phoneHit;
        continue;
      }
      const pcHit = (!variant && !pcVariant) ? parsePcFrameToken(fields[i]) : null;
      if (pcHit) {
        pcVariant = pcHit;
        continue;
      }
      const viewHit = !viewMode ? parseViewModeToken(fields[i]) : null;
      if (viewHit) {
        viewMode = viewHit;
        continue;
      }
      kept.push(fields[i]);
    }
    if (!variant && !pcVariant && !viewMode) return null;
    const headerRaw = kept.join('|');
    return {
      variant,
      pcVariant,
      viewMode,
      headerRaw,
      strippedLine: `[${headerRaw}]${nl}`,
      originalLine: raw,
    };
  }

  function wrapPhoneFrame(renderedHtml, variant) {
    const meta = CNUI_PHONE_META[variant];
    if (!meta || !renderedHtml) return renderedHtml;
    return `<div class="cnui-phone cnui-phone-${variant}" role="region" aria-label="${meta.label}"><div class="cnui-phone-top" aria-hidden="true"></div><div class="cnui-phone-mid"><div class="cnui-phone-screen">${renderedHtml}</div></div><div class="cnui-phone-bot" aria-hidden="true"></div></div>`;
  }

  function wrapPcFrame(renderedHtml, variant, headerRaw) {
    const meta = CNUI_PC_FRAME_META[variant];
    if (!meta || !renderedHtml) return renderedHtml;
    const info = derivePlatformBrowserMeta(headerRaw);
    const safeTitle = pcFrameEsc(info.title);

    if (variant === 'pc-browser') {
      const safeUrl = pcFrameEsc(info.url);
      return `<div class="cnui-pcframe cnui-pcframe-browser cnui-view-pc" role="region" aria-label="${meta.label}"><div class="cnui-pcframe-tabs"><div class="cnui-pcframe-tab"><i class="cnui-sp cnui-sp-pc-globe" aria-hidden="true"></i><span class="cnui-pcframe-tab-text">${safeTitle}</span></div><div class="cnui-pcframe-winctrl" aria-hidden="true"><span>—</span><span>□</span><span class="cnui-pcframe-close">×</span></div></div><div class="cnui-pcframe-addrbar"><div class="cnui-pcframe-nav" aria-hidden="true"><span>‹</span><span>›</span><i class="cnui-sp cnui-sp-pc-refresh"></i></div><div class="cnui-pcframe-url"><i class="cnui-sp cnui-sp-pc-lock" aria-hidden="true"></i><span class="cnui-pcframe-url-text">${safeUrl}</span></div></div><div class="cnui-pcframe-body">${renderedHtml}</div></div>`;
    }

    if (variant === 'pc-win') {
      return `<div class="cnui-pcframe cnui-pcframe-win cnui-view-pc" role="region" aria-label="${meta.label}"><div class="cnui-pcframe-titlebar"><i class="cnui-sp cnui-sp-pc-win" aria-hidden="true"></i><span class="cnui-pcframe-title">${safeTitle}</span><span class="cnui-pcframe-winctrl" aria-hidden="true"><span>—</span><span>□</span><span class="cnui-pcframe-close">×</span></span></div><div class="cnui-pcframe-body">${renderedHtml}</div></div>`;
    }

    if (variant === 'pc-mac') {
      return `<div class="cnui-pcframe cnui-pcframe-mac cnui-view-pc" role="region" aria-label="${meta.label}"><div class="cnui-pcframe-titlebar"><span class="cnui-pcframe-dots" aria-hidden="true"><i class="cnui-pcframe-dot cnui-pcframe-dot-r"></i><i class="cnui-pcframe-dot cnui-pcframe-dot-y"></i><i class="cnui-pcframe-dot cnui-pcframe-dot-g"></i></span><span class="cnui-pcframe-title">${safeTitle}</span><span class="cnui-pcframe-spacer" aria-hidden="true"></span></div><div class="cnui-pcframe-body">${renderedHtml}</div></div>`;
    }

    if (variant === 'tor-browser') {
      const onionUrl = buildTorOnionUrl(info.seed, info.torSlug);
      const relays = buildTorCircuitRelays(info.seed);
      const safeOnion = pcFrameEsc(onionUrl);
      const relayHtml = `<span class="cnui-tor-hop"><b>Guard</b> ${pcFrameEsc(relays[0])}</span><span class="cnui-tor-arrow" aria-hidden="true">→</span><span class="cnui-tor-hop"><b>Middle</b> ${pcFrameEsc(relays[1])}</span><span class="cnui-tor-arrow" aria-hidden="true">→</span><span class="cnui-tor-hop"><b>Exit</b> ${pcFrameEsc(relays[2])}</span><span class="cnui-tor-arrow" aria-hidden="true">→</span><span class="cnui-tor-hop"><b>.onion</b> ${safeOnion}</span>`;
      return `<div class="cnui-pcframe cnui-pcframe-tor cnui-view-pc" role="region" aria-label="${meta.label}"><div class="cnui-pcframe-tabs"><div class="cnui-pcframe-tab"><i class="cnui-sp cnui-sp-pc-tor" aria-hidden="true"></i><span class="cnui-pcframe-tab-text">${safeTitle}</span></div><div class="cnui-pcframe-winctrl" aria-hidden="true"><span>—</span><span>□</span><span class="cnui-pcframe-close">×</span></div></div><div class="cnui-pcframe-addrbar"><div class="cnui-pcframe-url"><i class="cnui-sp cnui-sp-pc-tor" aria-hidden="true"></i><span class="cnui-pcframe-url-text">${safeOnion}</span></div><div class="cnui-pcframe-tor-badge"><i class="cnui-sp cnui-sp-pc-shield" aria-hidden="true"></i><span>안전</span></div></div><details class="cnui-tor-circuit"><summary class="cnui-tor-circuit-btn">Tor 우회 회로 (3단계 경유)</summary><div class="cnui-tor-circuit-body">${relayHtml}</div></details><div class="cnui-pcframe-body">${renderedHtml}</div></div>`;
    }

    return renderedHtml;
  }

  function renderWithPhoneFrames(text, innerRenderer) {
    const defaultViewMode = resolveDefaultViewMode();
    if (typeof text !== 'string' || !/[|｜]/.test(text) || !CNUI_PHONE_QUICK_RE.test(text)) {
      const rendered = innerRenderer(text);
      return rendered === text ? rendered : injectDefaultViewModeAll(rendered, defaultViewMode);
    }
    const lines = text.match(/[^\r\n]*(?:\r\n|\n|\r)|[^\r\n]+$/g) || [];
    const anchors = [];
    let inPost = false;
    for (let i = 0; i < lines.length; i++) {
      const trimmed = lines[i].trim();
      if (inPost) {
        if (CNUI_COMMUNITY_END_RE.test(trimmed)) inPost = false;
        continue;
      }
      const stripped = stripPhoneFrameOption(lines[i]);
      const effectiveLine = stripped ? stripped.strippedLine.trim() : trimmed;
      const isPostStart = typeof isCnuiPostStartHeader === 'function'
        ? isCnuiPostStartHeader(effectiveLine)
        : (communityHeader(effectiveLine)?.type === 'post');
      if (isPostStart) {
        for (let k = i + 1; k < lines.length; k++) {
          if (CNUI_COMMUNITY_END_RE.test(lines[k].trim())) { inPost = true; break; }
        }
      }
      if (stripped) {
        anchors.push({ index: i, ...stripped });
      }
    }
    if (!anchors.length) {
      const rendered = innerRenderer(text);
      return rendered === text ? rendered : injectDefaultViewModeAll(rendered, defaultViewMode);
    }

    const out = [];
    if (anchors[0].index > 0) {
      const prefixRaw = lines.slice(0, anchors[0].index).join('');
      const prefixRendered = innerRenderer(prefixRaw);
      out.push(prefixRendered === prefixRaw ? prefixRaw : injectDefaultViewModeAll(prefixRendered, defaultViewMode));
    }
    for (let a = 0; a < anchors.length; a++) {
      const cur = anchors[a];
      const nextIdx = a + 1 < anchors.length ? anchors[a + 1].index : lines.length;
      const originalChunk = lines.slice(cur.index, nextIdx).join('');
      const cleanChunk = cur.strippedLine + lines.slice(cur.index + 1, nextIdx).join('');
      const rendered = innerRenderer(cleanChunk);
      if (rendered === cleanChunk) {
        const fallbackRendered = innerRenderer(originalChunk);
        out.push(fallbackRendered === originalChunk ? originalChunk : injectDefaultViewModeAll(fallbackRendered, defaultViewMode));
        continue;
      }
      const leadWs = /^[ \t\r\n]*/.exec(rendered)?.[0] || '';
      const afterLead = rendered.slice(leadWs.length);
      if (CNUI_RENDERED_ROOT_RE.test(afterLead)) {
        const close = findBalancedHtmlEnd(rendered, leadWs.length);
        if (close > leadWs.length) {
          const rootHtml = rendered.slice(leadWs.length, close);
          const restRaw = rendered.slice(close);
          const restHtml = injectDefaultViewModeAll(restRaw, defaultViewMode);
          let wrapped;
          if (cur.variant) {
            wrapped = wrapPhoneFrame(injectViewModeClass(rootHtml, 'mobile'), cur.variant);
          } else if (cur.pcVariant) {
            wrapped = wrapPcFrame(injectViewModeClass(rootHtml, 'pc'), cur.pcVariant, cur.headerRaw);
          } else {
            wrapped = injectViewModeClass(rootHtml, cur.viewMode || defaultViewMode);
          }
          out.push(leadWs + wrapped + restHtml);
          continue;
        }
      }
      const tailRaw = lines.slice(cur.index + 1, nextIdx).join('');
      const tailRendered = innerRenderer(tailRaw);
      out.push(cur.originalLine + (tailRendered === tailRaw ? tailRaw : injectDefaultViewModeAll(tailRendered, defaultViewMode)));
    }
    return out.join('');
  }
