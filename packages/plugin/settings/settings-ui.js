  const CNUI_MENU_ID='cnui-settings';
  const ONBOARDING_KEY = 'cnui.onboarding.v1';
  const CNUI_MANUAL_KEY = 'cnui.manualSeenVersion';
  const SETTINGS_TAB_GROUPS = Object.freeze({video:[],social:[],dm:[],mobile:[],commerce:[],portal:[],adult:[]});
  const SETTINGS_GROUP_HELP = Object.freeze({});

  const CNUI_TAB_HEADER_COPY = Object.freeze({
    general: Object.freeze({
      title: '창냄 일반 설정',
      subtitle: '디스플레이 창 작동, 화면 테마, CSS·로어북 원클릭 설치를 간편하게 관리합니다.'
    }),
    platforms: Object.freeze({
      title: '창냄 플랫폼 설정',
      subtitle: '7개 카테고리별 세부 플랫폼 출력, 분위기 로어북(R), 가상 서비스 이름 치환을 조절합니다.'
    }),
    nai: Object.freeze({
      title: '창냄 NovelAI 삽화',
      subtitle: '채팅 내 창냄 디스플레이 창에 NovelAI V5/V4.5 삽화를 자동 생성합니다. (기능 OFF 시 비용 0)'
    }),
    advanced: Object.freeze({
      title: '창냄 고급 설정',
      subtitle: '실행 환경, 호환성 옵션, 로어북 내용 확인 뷰어, 디자인 CSS 수동 비교·복원을 관리합니다.'
    }),
    misc: Object.freeze({
      title: '창냄 비너스 호환',
      subtitle: 'ARCHEIA 비너스 v0.5.1 신성 중계 채팅 호환 모드와 연출 주기를 설정합니다.'
    })
  });

  let cnuiMenuRegistered=false;
  let cachedOnboardingState=undefined;
  let cachedManualSeen=undefined;
  let cnuiKeydownBound=false;

  async function refreshHostSettingTitle(cssReportOverride=null){
    try{
      let onboarding=cachedOnboardingState;
      if(onboarding===undefined){
        try{onboarding=await API.pluginStorage.getItem(ONBOARDING_KEY);cachedOnboardingState=onboarding;}
        catch(error){console.warn('[CNUI] Onboarding state unreadable',error);onboarding=null;}
      }
      let statusKey='needed';
      if(!onboarding){
        statusKey='needed';
      }else if(!config.enabled){
        statusKey='paused';
      }else if(runtimeCssStatus==='active'){
        statusKey='active';
      }else{
        let report=cssReportOverride;
        if(!report){
          try{
            const db=await API.getDatabase(['customCSS']);
            report=cssReport(String(db?.customCSS||''));
          }catch(error){console.warn('[CNUI] CSS status unreadable at menu registration',error);}
        }
        if(report?.broken)statusKey='repair';
        else if(report?.exists && report?.updated)statusKey='active';
        else if(report?.exists)statusKey='update';
        else statusKey='nocss';
      }
      if(!cnuiMenuRegistered){
        await API.registerSetting(CNUI_MENU_LABEL,showSettings,cnuiMenuStartIcon(),'html',CNUI_MENU_ID);
        cnuiMenuRegistered=true;
      }
      cnuiMenuBadge.setStatus(statusKey,CNUI_MENU_LABEL);
      await cnuiMenuBadge.sync();
      cnuiMenuBadge.scheduleSync();
    }catch(error){console.warn('[CNUI] Menu label update failed',error);}
  }

  function settingIcon(name){
    const allowed=new Set(['home','radio','community','sparkle','window','messages','video','lock','sliders','paint','book','shield','check','arrow','info','close','refresh','menu-start','ui-phone','ui-commerce','ui-portal']);
    const safe=allowed.has(name)?name:'info';
    return `<i class="cnui-set-sp cnui-set-sp-${safe}" aria-hidden="true"></i>`;
  }
  function spSwitchMarkup(id,label,checked,extraAttr=''){
    return `<label class="cn-sp-switch"><input type="checkbox" ${id?`id="${id}"`:''} ${extraAttr} aria-label="${esc(label)}" ${checked?'checked':''}><span class="cn-sp-switch-track"><span class="cn-sp-switch-thumb"></span></span></label>`;
  }
  function settingsToggle(id,title,detail,checked){
    return `<div class="cn-sp-row"><div class="cn-sp-row-text"><span class="cn-sp-row-title">${esc(title)}</span>${detail?`<span class="cn-sp-row-desc">${esc(detail)}</span>`:''}</div><div class="cn-sp-row-ctrl">${spSwitchMarkup(id,title,checked)}</div></div>`;
  }
  function quickCategoryRow(attrName,cat,title,detail,checked){
    return `<div class="cn-sp-row"><div class="cn-sp-row-text"><span class="cn-sp-row-title">${esc(title)}</span><span class="cn-sp-row-desc">${esc(detail)}</span></div><div class="cn-sp-row-ctrl">${spSwitchMarkup('',title,checked,`${attrName}="${cat}"`)}</div></div>`;
  }
  const GENERIC_PLATFORM_ICONS = Object.freeze({
    virtualstream:'video',virtualcommunity:'community',generalmsg:'messages',adultgeneral:'lock'
  });
  function platformLogo(id){
    const generic=GENERIC_PLATFORM_ICONS[id];
    if(generic)return `<span class="cn-platform-generic-icon" aria-hidden="true">${settingIcon(generic)}</span>`;
    return `<i class="cnui-set-sp cnui-set-sp-brand-${esc(id)} cnui-platform-logo" aria-hidden="true"></i>`;
  }
  const SECTION_EMOJIS = Object.freeze({
    'kr-live':'🇰🇷','world-live':'🌐','longform':'🎬','shortform':'📱',
    'kr-social':'🏠','dc-galleries':'🗂️','world-social':'🌍','fandom-creator':'🌟',
    messengers:'💬','social-dm':'✉️','ai-services':'🤖',
    'mobile-daily':'📱','mobile-pass':'🎫','mobile-life':'🎵',
    'kr-commerce':'🛒','mail-services':'📧','darkweb-onion':'🧅',
    'portal-knowledge':'📚','media-career':'🎮','work-collab':'💼','os-system':'🖥️','realtime-broadcast':'📡','pc-lifestyle':'📁',
    'adult-video':'🎞️','adult-support':'💎',other:'🧩'
  });
  function sectionTitle(section){
    const text=section.label.replace(/^(?:🇰🇷|🌐)\s*/, '');
    return `${SECTION_EMOJIS[section.key]||'📁'} ${esc(text)}`;
  }
  function platformNameInputs(item){
    const data=config.customNames[item.id]||{};
    const warning=validateCustomName(item,data);
    return `<div class="cn-custom-fields" data-custom-panel="${item.page}">
      ${[['ko','한국어 이름'],['en','영어 이름'],['url','URL 주소']].map(([key,name])=>`<label>${name}<input type="text" data-custom-name="${item.id}" data-name-field="${key}" maxlength="130" value="${esc(data[key]||'')}" placeholder="${name}" autocomplete="off"></label>`).join('')}
      <small class="cn-name-warning" data-name-warning="${item.id}">${esc(warning||'가상 서비스의 이름과 주소를 로어북에 동기화합니다. 토큰이 추가로 사용됩니다.')}</small>
    </div>`;
  }
  function platformLine(item,loreCaps,hideLore=false){
    const supported=!!item.route, fixed=item.flag==='fixed';
    const enabledNow=selectedPlatform(item.id);
    const cap=loreCaps[item.id];
    const availableLore=!!cap?.entryIds?.length&&!fixed;
    const loreChecked=availableLore&&effectiveLoreChoice(item.id);
    const estimate=Number.isSafeInteger(cap?.tokens)?`약 ${cap.tokens} 토큰`:`R ${cap?.entryIds?.length||0}개`;
    const hint=!supported&&!fixed?'출력 기능 미구현':fixed?'항상 활성화':undefined;
    const loreHint=availableLore?`분위기 보강(R) 항목 ${cap.entryIds.length}개 · ${estimate}${cap.shared?' · 공통 로어북 항목 공유':''}`:
      (!supported?'출력 기능 미구현':fixed?'고정 플랫폼은 기본 문법(S)으로 항상 지원':'전용 분위기 로어북(R) 또는 모듈 미연결');
    return `<div class="cn-platform-line ${!supported?'cn-unavailable':''}" data-platform-row="${item.id}">
      <label class="cn-platform-primary"><input type="checkbox" data-platform="${item.id}" ${enabledNow?'checked':''} ${fixed||!supported?'disabled':''} title="${esc(hint||'플랫폼 활성화')}"><span><strong class="cn-platform-name">${platformLogo(item.id)}<span>${esc(item.ko)}</span></strong><small>${esc(item.en)}${hint?' · '+esc(hint):''}</small></span></label>
      <div class="cn-platform-flags">${hideLore?'':`<label title="${esc(loreHint)}"><input type="checkbox" data-lore-choice="${item.id}" ${loreChecked?'checked':''} ${!availableLore||!enabledNow?'disabled':''}>추가 로어북 ${availableLore?`(<span data-lore-token-label="${item.id}">${estimate}</span>)`:''}${cap?.shared?' <small>공통</small>':''}</label>`}</div>
      ${!fixed&&supported?platformNameInputs(item):''}
    </div>`;
  }
  function dcLoreParentLine(loreCaps){
    const cap=loreCaps.dcfamily;
    const available=!!cap?.entryIds?.length;
    const estimate=Number.isSafeInteger(cap?.tokens)?`약 ${cap.tokens} 토큰`:`R ${cap?.entryIds?.length||0}개`;
    return `<div class="cn-platform-line" data-dc-family><div class="cn-platform-primary"><span><strong class="cn-platform-name">${platformLogo('dc')}<span>디시인사이드</span></strong><small>세 유형의 갤러리에 공통 적용되는 분위기 보강</small></span></div><div class="cn-platform-flags"><label title="기본 문법(S)은 유지합니다. 디시인사이드 관련 분위기 로어북(R) ${cap?.entryIds?.length||0}개"><input type="checkbox" data-lore-dc-family ${available&&effectiveDcFamilyLoreChoice()?'checked':''} ${!available?'disabled':''}>추가 로어북 ${available?`(<span data-lore-token-label="dcfamily">${estimate}</span>)`:''}</label></div></div>`;
  }
  function platformPageMarkup(tab,title,loreCaps,isDefault){
    const all=PLATFORM_PAGES[tab];
    return `<div class="cn-platform-page" data-platform-page="${tab}" ${isDefault?'':'hidden'}>
      <div class="cn-sp-inset" style="margin-bottom:14px">
        <div class="cn-sp-row">
          <div class="cn-sp-row-text">
            <span class="cn-sp-row-title">${esc(title)} · 현실 플랫폼 이름 사용 <span class="cn-sp-badge muted" id="count-${tab}">0/0</span></span>
            <span class="cn-sp-row-desc">기본값은 실제 플랫폼 이름입니다. 끄면 각 플랫폼의 한국어·영어 명칭과 URL을 가상 이름으로 입력할 수 있습니다.</span>
          </div>
          <div class="cn-sp-row-ctrl">${spSwitchMarkup('',title+' 현실 플랫폼 이름 사용',config.realNames[tab],`data-real-names="${tab}"`)}</div>
        </div>
      </div>
      <p class="cn-hint" data-venus-pause hidden>비너스의 가호가 켜져 있어 다른 플랫폼은 일시 정지되었습니다. 설정은 해제할 때 복원됩니다.</p>
      ${all.filter(section=>!(tab==='social'&&section.key==='dc-galleries')).map(section=>{
        const child=tab==='social'&&section.key==='kr-social'?all.find(s=>s.key==='dc-galleries'):null;
        const renderSection=(group,nested=false)=>`<section class="${nested?'cn-nested-box':'cn-sp-section'}" style="${nested?'':'margin-bottom:16px'}">
          <div class="cn-sp-sec-head">
            <span class="cn-sp-sec-head-left">${sectionTitle(group)} <span class="cn-sp-badge muted" data-section-count="${tab}:${group.key}">0/0</span></span>
            <div class="cn-row">
              <button type="button" class="cn-sp-outline-btn sm" data-bulk="all" data-bulk-section="${tab}:${group.key}">전체 켜기</button>
              <button type="button" class="cn-sp-outline-btn sm" data-bulk="lore" data-bulk-section="${tab}:${group.key}">로어북 켜기</button>
              <button type="button" class="cn-sp-outline-btn sm" data-bulk="off" data-bulk-section="${tab}:${group.key}">전부 끄기</button>
            </div>
          </div>
          <div class="${nested?'cn-platform-list':'cn-sp-inset'}">
            ${group.key==='dc-galleries'?dcLoreParentLine(loreCaps):''}
            ${group.items.map(([id])=>platformLine(PLATFORM_INDEX[id],loreCaps,group.key==='dc-galleries')).join('')}
            ${child&&!nested?renderSection(child,true):''}
          </div>
        </section>`;
        return renderSection(section);
      }).join('')}
    </div>`;
  }

  async function nativeLoreTokenCount(content){
    const countFn=typeof API.getTokenCount==='function'?API.getTokenCount:null;
    if(!countFn)return null;
    try{
      const value=await countFn.call(API,content);
      if(Number.isSafeInteger(value)&&value>=0)return value;
      if(Number.isSafeInteger(value?.tokens)&&value.tokens>=0)return value.tokens;
    }catch(error){console.warn('[CNUI] Native lore token count unavailable',error);}
    return null;
  }
  function buildSyncLoreCaps(entriesOverride=null){
    const caps={};
    const entries=Array.isArray(entriesOverride)&&entriesOverride.length?entriesOverride:CNUI_EMBEDDED_LORE_ENTRIES;
    const contentById=new Map();
    for(const entry of entries){
      const rule=resolveEntryActivation(entry);
      if(rule?.kind!=='R')continue;
      const routes=new Set(rule.scopes.flat());
      contentById.set(entry.id,String(entry.content||''));
      for(const [id,item] of Object.entries(PLATFORM_INDEX)){
        if(!item.route||!routes.has(item.route))continue;
        const cap=caps[id]||(caps[id]={entryIds:[],shared:false,tokens:null});
        cap.entryIds.push(entry.id);
        if(routes.size>1 || PLATFORM_IDS.filter(k=>PLATFORM_INDEX[k].route===item.route).length>1)cap.shared=true;
      }
    }
    const dcIds=[...new Set(['dc','dcminor','dcmini'].flatMap(id=>caps[id]?.entryIds||[]))];
    if(dcIds.length)caps.dcfamily={entryIds:dcIds,shared:true,tokens:null};
    return {caps,contentById};
  }
  async function enrichLoreCapsTokens(caps,contentById){
    if(typeof API.getTokenCount!=='function')return;
    const pairs=Object.entries(caps);
    for(let i=0;i<pairs.length;i+=8){
      const chunk=pairs.slice(i,i+8);
      await Promise.all(chunk.map(async([id,cap])=>{
        if(Number.isSafeInteger(cap.tokens))return;
        const text=cap.entryIds.map(eid=>contentById.get(eid)||'').join('\n');
        const tok=await nativeLoreTokenCount(text);
        if(Number.isSafeInteger(tok)){
          cap.tokens=tok;
          const el=typeof document!=='undefined'?document.querySelector(`[data-lore-token-label="${id}"]`):null;
          if(el)el.textContent=`약 ${tok} 토큰`;
        }
      }));
    }
  }
  async function platformLoreCapabilities(){
    const {caps}=buildSyncLoreCaps();
    try{
      const db=await readLoreDb();
      const mods=findChangNaemLoreModules(db.modules);
      if(mods.length===1){
        const built=buildSyncLoreCaps(catalogActivation(mods[0].module));
        return built.caps;
      }
    }catch(error){console.warn('[CNUI] Lore capabilities fallback to embedded catalog',error);}
    return caps;
  }

  function settingsWizardMarkup(){
    const host=activeHost();
    const hostKnown=host.kind!=='unknown';
    return `<div class="cn-submodal-backdrop" id="cnui-wizard" hidden><div class="cn-submodal" role="dialog" aria-modal="true" aria-labelledby="cnui-wizard-title" tabindex="-1">
      <header class="cn-submodal-head">
        <div>
          <h2 id="cnui-wizard-title">창냄 간편 시작 마법사</h2>
          <div class="cn-hint">v${VERSION} by ${BRAND_NAME} · 공식 RisuAI / PocketRisu 전용</div>
        </div>
        <button class="cn-sp-outline-btn sm" id="wizard-close" type="button">닫기 ✕</button>
      </header>
      <div class="cn-steps" aria-label="진행 단계">
        <div class="cn-step" data-wizard-progress="0" data-step-state="active">1. 시작 · 범위</div>
        <div class="cn-step" data-wizard-progress="1">2. 창 · 성능</div>
        <div class="cn-step" data-wizard-progress="2">3. 자동 설치</div>
      </div>
      <div class="cn-submodal-body">
        <div class="cn-hint" id="wizard-counter" style="text-align:right">1 / 3 단계</div>
        <section class="cn-sp-section" data-wizard-step="0">
          <div class="cn-sp-inset">
            ${settingsToggle('wizard-enabled','플러그인 바로 활성화','완료 시 즉시 채팅창의 방송·커뮤니티·메신저 문법을 UI로 변환합니다.',true)}
            <div class="cn-sp-row">
              <div class="cn-sp-row-text"><span class="cn-sp-row-title">적용 범위</span><span class="cn-sp-row-desc">기본값(모든 봇) 그대로 진행해도 바로 사용할 수 있습니다.</span></div>
              <div class="cn-sp-row-ctrl"><select class="cn-sp-select" id="wizard-mode"><option value="all">모든 봇에 적용 (추천)</option><option value="auto">자동 · 호환 봇만 적용</option><option value="manual">허용한 봇만 적용</option></select></div>
            </div>
          </div>
          <div class="cn-sp-inset">
            <div class="cn-sp-row-text">
              <span class="cn-sp-row-title">실행 중인 앱: <span id="wizard-host-badge">${esc(hostStateLabel())}</span></span>
              <span class="cn-sp-row-desc">${hostKnown?'현재 실행 환경이 자동 인식되었습니다.':'자동 인식이 어려운 환경입니다. 사용 중인 앱을 한 번만 선택해 주세요.'}</span>
            </div>
            ${hostKnown?'':`<div class="cn-host-choice-row" id="wizard-host-btns">
              <button type="button" class="cn-btn ${hostPreference==='risuai'?'active':''}" data-wizard-host="risuai">공식 RisuAI</button>
              <button type="button" class="cn-btn ${hostPreference==='pocketrisu'?'active':''}" data-wizard-host="pocketrisu">PocketRisu</button>
            </div>`}
          </div>
          <div class="cn-notice-warn">공식 RisuAI와 PocketRisu만 공식 지원합니다. 그 외 비공식 RisuAI 포크는 지원하지 않습니다.</div>
        </section>
        <section class="cn-sp-section" data-wizard-step="1" hidden>
          <div class="cn-sp-inset">
            ${quickCategoryRow('data-wizard-cat','streaming','📺 방송 · 인방','치지직·SOOP·트위치·유튜브',true)}
            ${quickCategoryRow('data-wizard-cat','community_social','🗂️ 커뮤니티 · SNS · 팬덤','디시·아카·국내8종·위버스·스레드·블로그',true)}
            ${quickCategoryRow('data-wizard-cat','messenger','💬 메신저 · AI 대화','카톡·라인·텔레그램·당근채팅·버블·AI',true)}
            ${quickCategoryRow('data-wizard-cat','mobile','📱 모바일 · 일상 · 패스','잠금·은행·탑승권·티켓·신분증·음원·데이팅',true)}
            ${quickCategoryRow('data-wizard-cat','commerce','🛒 쇼핑 · 메일 · 다크웹','당근·쇼핑·메루카리·직방·메일·다크웹',true)}
            ${quickCategoryRow('data-wizard-cat','portal','📚 포털 · 방송 · 업무 · OS','위키·화상·시세·CCTV·의료·탐색기·전적·학사',true)}
            ${quickCategoryRow('data-wizard-cat','adult','🔞 성인 플랫폼','알플레이·페트리온 등',true)}
          </div>
          <div class="cn-sp-inset">${settingsToggle('wizard-ultralight','초경량 모드','창이 수십 개 쌓일 때 그림자·애니메이션 효과를 꺼서 최고 속도로 표시합니다.',config.ultraLight)}</div>
        </section>
        <section class="cn-sp-section" data-wizard-step="2" hidden>
          <div class="cn-guide">완료 버튼 한 번으로 다음 작업을 순서대로 자동 실행합니다:

1. 플러그인 활성화 및 선택 설정 저장
2. 디자인 CSS 자동 적용 (새로고침 없는 런타임 주입 우선, 차단 시 customCSS 안전 저장)
3. 창냄 v${VERSION} 로어북 자동 설치 (기존 로어북이 있으면 버전을 확인해 중복 없이 동기화)</div>
          <p class="cn-hint">RisuAI에서는 DB 쓰기 권한 확인창이 뜰 수 있습니다. 기존 사용자 CSS와 타 모듈은 안전하게 보존됩니다.</p>
        </section>
        <div id="wizard-feedback" class="cn-status-box" role="status" aria-live="polite" hidden></div>
      </div>
      <footer class="cn-submodal-foot">
        <button class="cn-sp-outline-btn" type="button" id="wizard-cancel">건너뛰기</button>
        <div class="cn-row">
          <button class="cn-sp-outline-btn" type="button" id="wizard-back" hidden>← 이전</button>
          <button class="cn-btn primary" type="button" id="wizard-next">다음 단계로 →</button>
          <button class="cn-btn primary" type="button" id="wizard-finish" hidden>완료 및 자동 설치 ✓</button>
        </div>
      </footer>
    </div></div>`;
  }

  function versionManualMarkup(){
    return `<div class="cn-submodal-backdrop" id="cnui-manual-modal" hidden><div class="cn-submodal" role="dialog" aria-modal="true" aria-labelledby="cnui-manual-title" tabindex="-1">
      <header class="cn-submodal-head">
        <div>
          <h2 id="cnui-manual-title">창냄 v${VERSION} 베타 · 변경 사항 및 사용 설명서</h2>
          <div class="cn-hint">v0.1.9.3 → v${VERSION} 누적 9개 버전 요약 · by ${BRAND_NAME}</div>
        </div>
        <button class="cn-sp-outline-btn sm" id="manual-close-top" type="button">닫기 ✕</button>
      </header>
      <div class="cn-submodal-body">
        <div class="cn-guide" style="border-color:rgba(245,158,11,.55);background:rgba(245,158,11,.10)"><strong>⚠️ v${VERSION} 업데이트 필수 안내 — 로어북 동기화 필수</strong>
• 이번 버전은 <strong>NovelAI 삽화 유도 로어북(#328~#330, <code>insertorder: 135</code>, 기존 <code>[장면:]</code>·<code>[사진:]</code> 오버라이드 및 창 내부 배치 예시)</strong>이 갱신되었습니다.
• 업데이트 후 반드시 <strong>설정 창 하단 [변경 적용]</strong> 또는 <strong>‘🎨 NovelAI 삽화’ 탭 상단의 [로어북 지금 동기화]</strong> 버튼을 눌러 로어북을 <code>v${VERSION}</code>으로 동기화해 주세요. (동기화하지 않으면 구버전 로어북이 남아 LLM이 삽화 태그를 정상 유도하지 못합니다.)</div>
        <div class="cn-guide"><strong>v0.1.9.3 → v${VERSION} 베타 누적 변경 요약 (v0.3.0 → v0.4.0 → v0.4.5 → v0.5.0 → v0.5.5 → v0.6.0 → v0.7.0 → v0.9.0 → v0.9.1 → v${VERSION})</strong>
• <strong>NovelAI V5 / V4.5 삽화 생성 엔진 (v0.7.0~v${VERSION}, 기본 OFF · Zero-Cost)</strong>: 19개 플랫폼 <b>[🖼장면:]</b>·<b>[🖼방송화면:]</b>·<b>[🖼짤방:]</b>·<b>[🖼사진:]</b>·<b>[🖼배경:]</b> 및 단독 산문 <b>[🖼삽화:]</b> 슬롯 자동 렌더링, 기존 <b>[장면:]</b>·<b>[사진:]</b>·<b>[짤방:]</b> 태그 자동 삽화 변환 옵션, SafeElement 실시간 페인팅 &amp; 보관함 즉시 복원, 로어북 #328~#330 원클릭 동기화 진단, 다중 API 키 라운드로빈, 내장 14종 그림체 + NAIA <code>.json</code> 프리셋, 랜덤 그림체 그룹·플랫폼별 매트릭스, 봇별 캐릭터 &amp; V5 Reference, 7종 보조 LLM, 생성 로그·갤러리 뷰어.
• <strong>베타 전환 · 설정 창 개편 · 초기 권한 (v${VERSION})</strong>: 1줄 플러그인 메뉴(창냄) + 상태 알약 배지, RisuPotify 스타일 단일 컬럼 설정 창 &amp; 4종 화면 테마(리스포티파이·장미서재·백합정원·블랙앤화이트), 설치·업데이트 시 초기 4종 권한 일괄 요청(DB 읽기·화면 DOM 제어·채팅 스크립트 훅·DB 쓰기), 네이티브 자동 업데이트(<code>dist/cnui.js</code>).
• <strong>휴대폰 4기종 프레임 · 모바일 일상 · 숏폼 (v0.3.0)</strong>: 4기종 PNG 휴대폰 베젤(<code>|최신아이폰</code>·<code>|구형아이폰</code>·<code>|최신갤럭시</code>·<code>|구형갤럭시</code>), 모바일 일상 4종(잠금·전화·은행·메모/지도/배달), 숏폼 4종(유튜브 쇼츠·틱톡·치지직/숲 클립).
• <strong>모바일/PC 듀얼 뷰 &amp; 외부 프레임 4종 (v0.4.0~v0.5.5)</strong>: <code>|모바일</code>/<code>|PC</code>, <code>|PC브라우저</code>·<code>|윈도우창</code>·<code>|맥창</code>·<code>|토르브라우저</code>, 휴대폰 4기종 실비율 고정·내부 스크롤.
• <strong>플랫폼 대확장 (v0.3.0~v0.6.0, 로어북 194 → 330개 / S 169 · R 161)</strong>: 국내 커뮤니티 8종·당근 3종·쇼핑 3종 / 팬덤·SNS·블로그·이메일 3종·다크웹 <code>.onion</code> 3종 / 나무위키·뉴스·검색/지식iN·스팀·웹툰·OTT·잡플래닛 / 슬랙·노션·GitHub·OS 팝업·터미널·AI 4종 / 화상통화·음원·주식/코인 순수 CSS 차트·CCTV·TV 속보·의료 EMR·탑승권/티켓/신분증/재난문자·탐색기/엑셀/PDF·e스포츠·데이팅·학사 + 글로벌/JP 프리셋 8종.
• <strong>Zero-Lag 경량화 &amp; 안정화 (v0.3.0~v0.7.0)</strong>: 2트랙 드래프트 UI, 활성 플랫폼 동적 CSS 조립(<code>fullCssCompat</code>), 교차 렌더러·<code>&lt;!--bs--&gt;</code>·마크다운·비너스 병행 허용·로어북 답글 오출력 방지, 공식 RisuAI / PocketRisu 전용 지원.</div>
        <div class="cn-field">
          <label>빠른 문법 요약 (NovelAI 삽화 슬롯 &amp; 최신 플랫폼 예시)</label>
          <pre class="cn-log-box">[치지직|심야 잡담 방송|스트리머=미로즈|시청자=3,420|PC브라우저]
[🖼방송화면: 네온 조명이 비치는 방에서 헤드셋을 쓰고 웃는 스트리머]
- 치즈단1(구독6개월): 오늘 방송 텐션 미쳤다 ㅋㅋ

[Zoom|긴급 기획 회의|시간=00:24:10|인원=4]
- 김팀장(발언중|화면공유): 3분기 일정표 공유합니다.
- 나(음소거): (고개 끄덕임)

[CCTV|지하주차장 B2|카메라=CAM-04|시각=2026-12-13 02:14:08|경보=움직임 감지]
[🖼장면: 검은 세단이 출구 차단기 앞에서 멈춰 서 있다.]

[보딩패스|대한항공|KE703|출발=ICN|도착=NRT|게이트=24|좌석=12A|탑승=14:20|상태=탑승중]</pre>
        </div>
        <p class="cn-hint">세부 플랫폼 토글은 상단 ‘플랫폼 설정’ 탭에서, NovelAI 삽화 설정은 ‘NovelAI 삽화’ 탭에서, 로어북 뷰어·수동 CSS 비교는 ‘고급 설정’ 탭에서 확인할 수 있습니다.</p>
      </div>
      <footer class="cn-submodal-foot"><span class="cn-hint">이 버전에서는 다시 자동으로 뜨지 않습니다.</span><button class="cn-btn primary" type="button" id="manual-confirm">확인했습니다 ✓</button></footer>
    </div></div>`;
  }

  function reloadWarningModalMarkup(){
    return `<div class="cn-submodal-backdrop" id="cnui-reload-modal" hidden><div class="cn-submodal" role="dialog" aria-modal="true" aria-labelledby="cnui-reload-title" tabindex="-1">
      <header class="cn-submodal-head">
        <div>
          <h2 id="cnui-reload-title">새로고침(F5)이 필요합니다</h2>
          <div class="cn-hint">디자인 CSS 반영을 위한 1회 새로고침 안내</div>
        </div>
        <span class="cn-sp-badge warn">REFRESH</span>
      </header>
      <div class="cn-submodal-body">
        <div class="cn-notice-warn">이번 <strong>v${VERSION}</strong> 업데이트에는 디자인 CSS 변경이 포함되어 있습니다.
플러그인 보안 정책상 자동 새로고침이 차단될 수 있으므로, 아래 <strong>[지금 새로고침 시도]</strong>를 누르거나 <strong>키보드 F5 (브라우저 새로고침 / RisuAI·PocketRisu 재시작)</strong>를 1회 실행해 주세요.</div>
        <div class="cn-status-box" id="reload-modal-reason">디자인 CSS 및 로어북 설치가 완료되었습니다. 지금 새로고침(F5)하여 변경 사항을 반영하세요.</div>
      </div>
      <footer class="cn-submodal-foot">
        <button type="button" class="cn-sp-outline-btn warn" id="reload-modal-now">지금 새로고침 시도 ↻</button>
        <button type="button" class="cn-btn primary" id="reload-modal-ok">확인 (직접 F5 누를게요)</button>
      </footer>
    </div></div>`;
  }

  function cloneConfig(src){return JSON.parse(JSON.stringify(src));}
  function countDraftDiff(base,next){
    if(!base||!next)return {count:0,cssNeedsUpdate:false,loreNeedsSync:false};
    let count=0;
    const scalars=['enabled','legacy','avoidLegacyModule','svgBadges','socialAvatars','atmosphere','ultraLight','autoRuntimeCss','fullCssCompat','uiTheme','mode','messengerTimeMode','deviceViewMode','venusBlessing','loreChoiceMode'];
    for(const k of scalars)if(base[k]!==next[k])count++;
    for(const id of PLATFORM_IDS){
      if(!!base.platformSelections?.[id]!==!!next.platformSelections?.[id])count++;
      if(!!base.loreChoices?.[id]!==!!next.loreChoices?.[id])count++;
      if(!equal(base.customNames?.[id]||null,next.customNames?.[id]||null))count++;
    }
    if(!!base.loreChoices?.dcFamily!==!!next.loreChoices?.dcFamily)count++;
    for(const page of Object.keys(PLATFORM_PAGES))if(!!base.realNames?.[page]!==!!next.realNames?.[page])count++;
    if(!equal(base.venusVfx,next.venusVfx))count++;
    if(!equal(base.allowedBots,next.allowedBots))count++;
    const naiLegacyUpgradeDiff=!!base.nai?.autoUpgradeLegacyTags!==!!next.nai?.autoUpgradeLegacyTags;
    if(naiLegacyUpgradeDiff)count++;
    const baseNaiRest=base.nai?{...base.nai,autoUpgradeLegacyTags:undefined}:null;
    const nextNaiRest=next.nai?{...next.nai,autoUpgradeLegacyTags:undefined}:null;
    if(!equal(baseNaiRest,nextNaiRest))count++;
    const cssNeedsUpdate=base.enabled!==next.enabled||base.autoRuntimeCss!==next.autoRuntimeCss||base.venusBlessing!==next.venusBlessing||!!base.fullCssCompat!==!!next.fullCssCompat||!!base.nai?.enabled!==!!next.nai?.enabled||(!next.fullCssCompat&&!equal(base.platformSelections,next.platformSelections));
    const loreNeedsSync=!equal(base.platformSelections,next.platformSelections)||!equal(base.loreChoices,next.loreChoices)||base.loreChoiceMode!==next.loreChoiceMode||base.atmosphere!==next.atmosphere||!equal(base.realNames,next.realNames)||!equal(base.customNames,next.customNames)||!!base.nai?.enabled!==!!next.nai?.enabled||(base.nai?.promptMode||'aux_convert')!==(next.nai?.promptMode||'aux_convert');
    return {count,cssNeedsUpdate,loreNeedsSync};
  }

  function cnuiCopyTextSync(text, existingEl){
    if(typeof document==='undefined'||typeof document.execCommand!=='function')return false;
    try{
      if(existingEl&&typeof existingEl.select==='function'){
        if(existingEl.focus)existingEl.focus();
        existingEl.select();
        if(typeof existingEl.setSelectionRange==='function')existingEl.setSelectionRange(0,String(existingEl.value||'').length);
        if(document.execCommand('copy'))return true;
      }
      if(document.body&&typeof document.createElement==='function'){
        const ta=document.createElement('textarea');
        ta.value=String(text);
        ta.setAttribute('readonly','');
        ta.style.position='fixed';ta.style.top='-9999px';ta.style.left='-9999px';
        document.body.appendChild(ta);
        if(ta.focus)ta.focus();
        if(ta.select)ta.select();
        const ok=Boolean(document.execCommand('copy'));
        if(ta.parentNode)ta.parentNode.removeChild(ta);
        return ok;
      }
    }catch{}
    return false;
  }
  async function cnuiCopyTextReliable(text, existingEl=null){
    const str=String(text??'');
    if(cnuiCopyTextSync(str,existingEl))return true;
    try{
      if(typeof navigator!=='undefined'&&navigator.clipboard&&typeof navigator.clipboard.writeText==='function'){
        await navigator.clipboard.writeText(str);
        return true;
      }
    }catch{}
    return false;
  }
  async function cnuiOpenExternalWithFallback(url,{selectEl=null,label='페이지'}={}){
    const target=String(url||'').trim();
    if(!target)return {opened:false,copied:false,message:'열 수 있는 주소가 없습니다.'};
    let opened=false;
    if(API&&typeof API.openURL==='function'){
      try{const res=await API.openURL(target);if(res!==false)opened=true;}catch{opened=false;}
    }
    if(!opened&&typeof window!=='undefined'&&typeof window.open==='function'){
      try{const win=window.open(target,'_blank','noopener,noreferrer');if(win&&!win.closed)opened=true;}catch{opened=false;}
    }
    if(opened)return {opened:true,copied:false,message:`${label}을(를) 새 창에서 열었습니다. 창이 보이지 않으면 아래 [주소 복사] 버튼을 이용해 주세요.`};
    const copied=await cnuiCopyTextReliable(target,selectEl);
    if(copied)return {opened:false,copied:true,message:`RisuAI 보안 정책상 새 창 열기가 차단되어 ${label} 주소를 클립보드에 자동 복사했습니다! 브라우저 새 탭에 붙여넣어(Ctrl+V) 열어 주세요.`};
    return {opened:false,copied:false,message:`새 창 열기와 자동 복사가 제한된 환경입니다. 아래 주소 칸을 길게 눌러 직접 복사해 주세요.`};
  }

  let settingsMounted=false;
  let settingsApi=null;

  async function showSettings(options={}){
    cnuiSettingsModalOpen=true;
    if(cachedOnboardingState===undefined){
      try{cachedOnboardingState=await API.pluginStorage.getItem(ONBOARDING_KEY);}catch{cachedOnboardingState=null;}
    }
    if(cachedManualSeen===undefined){
      try{cachedManualSeen=String(await API.pluginStorage.getItem(CNUI_MANUAL_KEY)||'');}catch{cachedManualSeen='';}
    }
    const isFirstRun=!cachedOnboardingState;
    const manualSeen=cachedManualSeen;
    if(settingsMounted && settingsApi && document.getElementById('cnui-settings-root')){
      settingsApi.reopen(options,{isFirstRun,manualSeen});
      await API.showContainer('fullscreen');
      settingsApi.scanQuickStatus();
      return;
    }

    syncGroupSelections();
    const syncLore=buildSyncLoreCaps();
    const loreCaps=syncLore.caps;
    const loreContentById=syncLore.contentById;
    let draft=cloneConfig(config);
    const withDraft=fn=>{const saved=config;config=draft;try{return fn();}finally{config=saved;}};
    const activeTheme=resolveCnuiUiTheme(draft);
    ensureCnuiModalStylesheet(document,activeTheme);

    const catOn=g=>Object.values(draft.groups[g]||{}).some(Boolean);
    const themeOptionsHtml=CNUI_UI_THEME_ORDER.map(id=>{
      const pal=CNUI_UI_THEMES[id];
      return pal?`<option value="${esc(id)}" ${activeTheme.id===id?'selected':''}>${esc(pal.name)}</option>`:'';
    }).join('');
    const platformSubtabs=['video','social','dm','mobile','commerce','portal','adult'];

    document.body.innerHTML=`<!-- ${PLUGIN_COMMENT_TAG} | CNUI-SETTINGS-HTML-BEGIN | v${VERSION} -->
    <div class="cn-sp-page" id="cnui-settings-root" data-cn-tab="general" data-cn-theme="${esc(activeTheme.id)}" data-cn-pending="0">
      <div class="cn-sp-shell">
        <header class="cn-sp-header">
          <div class="cn-sp-title-wrap">
            <div class="cn-crest"><img src="${MENU_ICON_PNG_URI}" width="22" height="22" alt="창냄" style="display:block;width:22px;height:22px;object-fit:contain;"></div>
            <div>
              <h1 id="cnui-settings-title">${esc(CNUI_TAB_HEADER_COPY.general.title)}</h1>
              <div class="cn-sp-title-sub" id="cnui-settings-subtitle">${esc(CNUI_TAB_HEADER_COPY.general.subtitle)}</div>
              <div style="margin-top:6px"><span class="cn-brand-pill"><img class="cn-brand-mark" src="${BRAND_LOGO_URI}" width="18" height="18" alt="${BRAND_NAME}">v${VERSION} · by ${BRAND_NAME}</span></div>
            </div>
          </div>
          <div class="cn-sp-header-actions">
            <button type="button" class="cn-sp-outline-btn sm" id="cnui-reload-top">새로고침 ↻</button>
            <button type="button" class="cn-sp-outline-btn sm" id="open-manual-btn">설명서</button>
            <button type="button" class="cn-sp-outline-btn sm" data-open-wizard>간편 마법사</button>
            <button type="button" class="cn-sp-outline-btn" id="close">닫기 ✕</button>
          </div>
        </header>

        <nav class="cn-sp-tabs" role="tablist" aria-label="설정 탭">
          <button type="button" class="cn-btn active" id="cnui-tab-general" data-tab="general" role="tab" aria-selected="true" aria-controls="cnui-panel-general">일반 설정</button>
          <button type="button" class="cn-btn" id="cnui-tab-platforms" data-tab="platforms" role="tab" aria-selected="false" aria-controls="cnui-panel-platforms" tabindex="-1">플랫폼 설정</button>
          <button type="button" class="cn-btn" id="cnui-tab-nai" data-tab="nai" role="tab" aria-selected="false" aria-controls="cnui-panel-nai" tabindex="-1">NovelAI 삽화 <span class="cn-sp-badge muted" id="nai-tab-badge">OFF</span></button>
          <button type="button" class="cn-btn" id="cnui-tab-advanced" data-tab="advanced" role="tab" aria-selected="false" aria-controls="cnui-panel-advanced" tabindex="-1">고급 설정</button>
          <button type="button" class="cn-btn" id="cnui-tab-misc" data-tab="misc" role="tab" aria-selected="false" aria-controls="cnui-panel-misc" tabindex="-1">비너스 호환</button>
        </nav>

        <div class="cn-notice-warn" id="cnui-reload-banner" role="alert" hidden>
          <div class="cn-row-between">
            <div><strong>디자인 CSS 반영을 위해 새로고침(F5)이 필요합니다.</strong> 자동 새로고침이 차단되는 환경에서는 키보드 F5 또는 앱 재시작을 실행해 주세요.</div>
            <button type="button" class="cn-sp-outline-btn warn sm" id="reload-banner-now">지금 새로고침 ↻</button>
          </div>
        </div>

        <!-- 1. 일반 설정 탭 -->
        <section id="cnui-panel-general" data-panel="general" role="tabpanel" aria-labelledby="cnui-tab-general">
          <div class="cn-sp-section">
            <h2 class="cn-sp-sec-head"><span class="cn-sp-sec-head-left">작동 상태 · 원클릭 설치 <span class="cn-sp-badge" id="general-status-badge">${config.enabled?'작동 중':'꺼짐'}</span></span></h2>
            <div class="cn-sp-inset" id="general-activation" data-state="${config.enabled?'good':'bad'}">
              <div class="cn-status-bar">
                <div class="cn-status-tile" id="status-enabled"><span class="cn-status-tile-label">플러그인</span><span class="cn-status-tile-val"><span class="cn-status-dot"></span><span id="status-enabled-text">확인 중</span></span></div>
                <div class="cn-status-tile" id="status-css"><span class="cn-status-tile-label">디자인 CSS</span><span class="cn-status-tile-val"><span class="cn-status-dot"></span><span id="status-css-text">검사 중</span></span></div>
                <div class="cn-status-tile" id="status-lore"><span class="cn-status-tile-label">로어북</span><span class="cn-status-tile-val"><span class="cn-status-dot"></span><span id="status-lore-text">확인 중</span></span></div>
              </div>
              <div class="cn-row">
                <button type="button" class="cn-btn primary" id="quick-auto-css">디자인 CSS 자동 적용</button>
                <button type="button" class="cn-sp-outline-btn" id="quick-auto-lore">로어북 자동 설치 · 동기화</button>
                <button type="button" class="cn-sp-outline-btn" data-open-wizard>3단계 마법사</button>
                <button type="button" class="cn-sp-outline-btn" id="goto-advanced-btn">고급 설정 →</button>
              </div>
              <div id="scanstatus" class="cn-status-box" aria-live="polite">CSS 상태 확인 중...</div>
              <div id="lorestatus" class="cn-status-box" aria-live="polite">${esc(loreSyncState)}</div>
            </div>
          </div>

          <div class="cn-sp-section">
            <h2 class="cn-sp-sec-head">기본 작동 및 화면</h2>
            <div class="cn-sp-row">
              <div class="cn-sp-row-text">
                <span class="cn-sp-row-title">화면 테마</span>
                <span class="cn-sp-row-desc">창냄 설정 창의 색상을 리스포티파이·장미서재·백합정원·블랙앤화이트 중에서 즉시 전환합니다.</span>
              </div>
              <div class="cn-sp-row-ctrl"><select class="cn-sp-select" id="uiTheme" aria-label="화면 테마">${themeOptionsHtml}</select></div>
            </div>
            ${settingsToggle('enabled','플러그인 활성화','채팅창의 방송·커뮤니티·메신저 문법을 디스플레이 창 UI로 변환합니다.',config.enabled)}
            ${settingsToggle('ultraLight','초경량 모드 (Zero-Lag 극대화)','창이 수십 개 이상일 때 그림자·애니메이션 효과를 꺼서 반응 속도를 최대로 높입니다.',config.ultraLight)}
            ${settingsToggle('autoRuntimeCss','새로고침 없는 런타임 CSS 우선 적용','지원 환경에서 DB 수정·F5 없이 디자인 CSS를 즉시 주입합니다.',config.autoRuntimeCss)}
            ${settingsToggle('fullCssCompat','비활성 플랫폼 CSS도 함께 포함 (구 로그 호환)','끄면 활성화된 플랫폼의 CSS만 경량 조립해 모바일 파싱 속도를 높입니다.',config.fullCssCompat)}
            <div class="cn-sp-row">
              <div class="cn-sp-row-text">
                <span class="cn-sp-row-title">렌더러 적용 범위</span>
                <span class="cn-sp-row-desc" id="bot-summary">현재 봇: ${esc(currentBot?.name||'선택되지 않음')} · 허용 봇 ${config.allowedBots.length}개</span>
              </div>
              <div class="cn-sp-row-ctrl">
                <select class="cn-sp-select" id="mode" aria-label="렌더러 적용 범위"><option value="auto" ${config.mode==='auto'?'selected':''}>자동 · 인식된 UI 표시</option><option value="all" ${config.mode==='all'?'selected':''}>모든 봇에 적용</option><option value="manual" ${config.mode==='manual'?'selected':''}>허용한 봇만</option></select>
                <button class="cn-sp-outline-btn" type="button" id="allowbot">현재 봇 허용 / 해제</button>
              </div>
            </div>
            <div class="cn-sp-row">
              <div class="cn-sp-row-text">
                <span class="cn-sp-row-title">메신저 헤더 시각 표시</span>
                <span class="cn-sp-row-desc">메신저 창 상단의 날짜·시각(YYMMDD HH:mm:ss) 표기 방식을 고릅니다.</span>
              </div>
              <div class="cn-sp-row-ctrl"><select class="cn-sp-select" id="messengerTimeMode" aria-label="메신저 헤더 시각 표시"><option value="auto24" ${config.messengerTimeMode==='auto24'?'selected':''}>자동 24시간 분기 (권장)</option><option value="alwaysTime" ${config.messengerTimeMode==='alwaysTime'?'selected':''}>항상 시각(HH:mm)만 표시</option><option value="alwaysDate" ${config.messengerTimeMode==='alwaysDate'?'selected':''}>항상 날짜(YY.MM.DD) 표시</option></select></div>
            </div>
            <div class="cn-sp-row">
              <div class="cn-sp-row-text">
                <span class="cn-sp-row-title">기본 화면 디자인 (모바일/PC 뷰)</span>
                <span class="cn-sp-row-desc">모바일 앱 뷰와 PC 웹 뷰 중 기본 우선 표시 모드를 선택합니다.</span>
              </div>
              <div class="cn-sp-row-ctrl"><select class="cn-sp-select" id="deviceViewMode" aria-label="기본 화면 디자인"><option value="auto" ${config.deviceViewMode==='auto'?'selected':''}>스마트 자동 (권장)</option><option value="mobile" ${config.deviceViewMode==='mobile'?'selected':''}>모바일 앱 뷰 우선</option><option value="pc" ${config.deviceViewMode==='pc'?'selected':''}>PC 웹 뷰 우선</option></select></div>
            </div>
          </div>

          <div class="cn-sp-section">
            <div class="cn-sp-sec-head">
              <span>창 카테고리 간편 켜기/끄기</span>
              <button type="button" class="cn-sp-outline-btn sm" id="goto-platforms-btn">세부 플랫폼 설정 →</button>
            </div>
            <div class="cn-sp-inset">
              ${quickCategoryRow('data-quick-cat','streaming','📺 방송 · 인방','치지직·SOOP·트위치·유튜브·쇼츠·클립',catOn('streaming'))}
              ${quickCategoryRow('data-quick-cat','community_social','🗂️ 커뮤니티 · SNS · 팬덤','디시·아카·국내8종·위버스·스레드·블로그',catOn('community')||catOn('social'))}
              ${quickCategoryRow('data-quick-cat','messenger','💬 메신저 · AI 대화','카톡·라인·텔레그램·당근채팅·버블·AI',catOn('messenger'))}
              ${quickCategoryRow('data-quick-cat','mobile','📱 모바일 · 일상 · 패스','잠금·은행·탑승권·티켓·신분증·음원·데이팅',catOn('mobile')||catOn('pass')||draft.platformSelections.music||draft.platformSelections.dating)}
              ${quickCategoryRow('data-quick-cat','commerce','🛒 쇼핑 · 메일 · 다크웹','당근·쇼핑·메루카리·직방·메일·다크웹',catOn('commerce')||catOn('mail')||catOn('darkweb'))}
              ${quickCategoryRow('data-quick-cat','portal','📚 포털 · 방송 · 업무 · OS','위키·화상·시세·CCTV·의료·탐색기·전적·학사',catOn('portal')||catOn('media')||catOn('work')||catOn('system')||catOn('broadcast')||draft.platformSelections.videocall||draft.platformSelections.market||draft.platformSelections.files||draft.platformSelections.esports||draft.platformSelections.campus)}
              ${quickCategoryRow('data-quick-cat','adult','🔞 성인 플랫폼','알플레이·페트리온 등',config.platformSelections.pornhub||config.platformSelections.rplay||config.platformSelections.onlyfans||config.platformSelections.patreon)}
            </div>
          </div>

          <!-- MiroseV 브랜드 푸터 (일반 설정 첫 페이지 전용) -->
          <footer class="cn-brand-card" id="cnui-brand-footer" aria-label="브랜드 및 프로젝트 정보" style="margin-top:18px">
            <img class="cn-brand-banner" src="${BRAND_HEADER_URI}" width="560" height="240" loading="lazy" decoding="async" alt="MiroseV Brand Banner">
            <div class="cn-brand-body">
              <div class="cn-brand-head">
                <img class="cn-brand-avatar" src="${BRAND_AVATAR_URI}" width="48" height="48" loading="lazy" decoding="async" alt="${BRAND_NAME}">
                <div class="cn-sp-row-text">
                  <span class="cn-sp-row-title">창냄(ChangNaem) v${VERSION} by ${BRAND_NAME}</span>
                  <span class="cn-sp-row-desc">${esc(BRAND_FULL_NAME)} · 공식 RisuAI · PocketRisu 전용 · 네이티브 자동 업데이트 지원 · GNU AGPL-3.0</span>
                </div>
              </div>
              <div class="cn-brand-links">
                <div class="cn-field">
                  <label for="cnui-repo-url-input">프로젝트 GitHub 저장소 (자동 업데이트 원본)</label>
                  <div class="cn-brand-link-row">
                    <input id="cnui-repo-url-input" class="cn-input cn-brand-url" type="text" readonly value="${esc(BRAND_REPO_URL)}">
                    <button type="button" class="cn-sp-outline-btn" id="cnui-open-repo-url">GitHub 열기 ↗</button>
                    <button type="button" class="cn-sp-outline-btn" id="cnui-copy-repo-url">주소 복사</button>
                  </div>
                </div>
                <div class="cn-field">
                  <label for="cnui-profile-url-input">제작자 ${BRAND_NAME} 프로필</label>
                  <div class="cn-brand-link-row">
                    <input id="cnui-profile-url-input" class="cn-input cn-brand-url" type="text" readonly value="${esc(BRAND_PROFILE_URL)}">
                    <button type="button" class="cn-sp-outline-btn" id="cnui-open-profile-url">${BRAND_NAME} 열기 ↗</button>
                    <button type="button" class="cn-sp-outline-btn" id="cnui-copy-profile-url">주소 복사</button>
                  </div>
                </div>
              </div>
              <p class="cn-hint" id="message"><span id="message-text">옵션 선택 시 화면만 즉시 반영됩니다(Zero-Lag). [변경 적용] 또는 [닫기]를 누르면 설정·CSS·로어북이 한 번에 저장됩니다.</span></p>
            </div>
          </footer>
        </section>

        <!-- 2. 플랫폼 설정 탭 -->
        <section id="cnui-panel-platforms" data-panel="platforms" role="tabpanel" aria-labelledby="cnui-tab-platforms" hidden>
          <div class="cn-subtabs" role="tablist" aria-label="플랫폼 분류">
            ${platformSubtabs.map((pt,idx)=>`<button type="button" class="cn-btn sm ${idx===0?'active':''}" data-subtab="${pt}" aria-selected="${idx===0?'true':'false'}">${esc(PAGE_NAMES[pt])} <small data-tab-count="${pt}"></small></button>`).join('')}
          </div>
          ${platformSubtabs.map((pt,idx)=>platformPageMarkup(pt,PAGE_NAMES[pt],loreCaps,idx===0)).join('')}
        </section>

        <!-- 3. NovelAI 삽화 탭 -->
        <section id="cnui-panel-nai" data-panel="nai" role="tabpanel" aria-labelledby="cnui-tab-nai" hidden>
          <div id="cnui-nai-mount"></div>
        </section>

        <!-- 4. 고급 설정 탭 -->
        <section id="cnui-panel-advanced" data-panel="advanced" role="tabpanel" aria-labelledby="cnui-tab-advanced" hidden>
          <div class="cn-notice-warn" style="margin-bottom:16px"><strong>초심자 권장 안내:</strong> 이 화면의 항목을 잘 모르시거나 처음 사용하시는 경우, 일반 설정의 원클릭 자동 설치와 기본값을 그대로 사용하시는 것을 권장합니다.</div>

          <div class="cn-sp-section">
            <h2 class="cn-sp-sec-head">1. 실행 환경 및 호환성</h2>
            <div class="cn-sp-inset" id="cnui-host-adapter">
              <div class="cn-sp-row">
                <div class="cn-sp-row-text">
                  <span class="cn-sp-row-title">실행 중인 앱 (RisuAI / PocketRisu)</span>
                  <span class="cn-sp-row-desc" id="cnui-host-explanation">${esc(hostDetection.reason)}</span>
                </div>
                <div class="cn-sp-row-ctrl">
                  <select class="cn-sp-select" id="cnui-host-choice" aria-label="실행 환경"><option value="auto" ${hostPreference==='auto'?'selected':''}>자동 인식 (권장)</option><option value="risuai" ${hostPreference==='risuai'?'selected':''}>RisuAI · 직접 선택</option><option value="pocketrisu" ${hostPreference==='pocketrisu'?'selected':''}>PocketRisu · 직접 선택</option></select>
                </div>
              </div>
              <div class="cn-status-box" id="cnui-host-status">${esc(hostStateLabel())}</div>
              <div class="cn-divider"></div>
              ${settingsToggle('legacy','1.0 · 1.1 문법 호환','기존 방송/커뮤니티 문법도 함께 변환합니다.',config.legacy)}
              ${settingsToggle('avoidLegacyModule','구형 모듈 중복 렌더링 방지','기존 렌더링 모듈과 겹치지 않게 보호합니다.',config.avoidLegacyModule)}
              ${settingsToggle('svgBadges','구독 배지 표시','방송 카드에 기본 구독 배지 아이콘을 표시합니다.',config.svgBadges)}
              ${settingsToggle('socialAvatars','SNS 프로필 원형 표시','소셜 화면에 기본 프로필 아이콘을 표시합니다.',config.socialAvatars)}
              ${settingsToggle('atmosphere','플랫폼별 현실성 보강(R)','지정한 플랫폼에 추가 분위기 로어북을 적용합니다.',config.atmosphere)}
              <div class="cn-divider"></div>
              <div class="cn-row">
                <button class="cn-sp-outline-btn" type="button" id="check-all-perms">권한 4종 확인</button>
                <button class="cn-sp-outline-btn" type="button" id="loresync">내부 S/R 항목만 동기화 ↻</button>
                <button type="button" class="cn-sp-outline-btn danger" id="resetsettings">설정 초기화</button>
              </div>
            </div>
          </div>

          <div class="cn-sp-section">
            <details class="cn-details" id="adv-lore-viewer">
              <summary>2. 로어북 내용 확인 뷰어 & PocketRisu 진단</summary>
              <div class="cn-details-body">
                <p class="cn-hint">PocketRisu·RisuAI에 설치된 창냄 로어북의 실제 본문·키워드·활성 상태(<code>@@dont_activate</code>)를 직접 조회합니다.</p>
                <div id="lore-diag-box" class="cn-status-box">로어북 정보를 불러오는 중입니다...</div>
                <div class="cn-lore-toolbar">
                  <input type="search" id="lore-viewer-search" class="cn-lore-search" placeholder="항목명·키워드·본문 검색 (예: 치지직, SOOP, R-008, 카톡)">
                  <select id="lore-viewer-filter" class="cn-sp-select" style="min-width:130px">
                    <option value="all">전체 보기</option>
                    <option value="S">기본 문법 (S)</option>
                    <option value="R">현실성 보강 (R)</option>
                    <option value="active">활성 항목만</option>
                    <option value="inactive">비활성 항목만</option>
                  </select>
                  <button type="button" class="cn-sp-outline-btn sm" id="lore-viewer-refresh">새로 조회 ↻</button>
                  <button type="button" class="cn-sp-outline-btn sm" id="lore-download-risum">.risum 다운로드</button>
                </div>
                <div id="lore-viewer-list" class="cn-lore-list"></div>
              </div>
            </details>
          </div>

          <div class="cn-sp-section">
            <details class="cn-details" id="css-settings" data-state="bad">
              <summary>3. 디자인 CSS 수동 비교 · 삭제 · 백업 복원</summary>
              <div class="cn-details-body">
                <div class="cn-notice-warn" id="css-removal-warning" hidden>플러그인 삭제 전, 반드시 아래 [삭제 / 제거] 작업으로 customCSS의 창냄 CSS를 먼저 정리해 주세요.</div>
                <div class="cn-css-choices" aria-label="CSS 작업 선택">
                  <button type="button" class="cn-sp-outline-btn sm" data-css-choice="install" aria-pressed="true">설치 / 업데이트</button>
                  <button type="button" class="cn-sp-outline-btn sm" data-css-choice="remove" aria-pressed="false">삭제 / 제거</button>
                  <button type="button" class="cn-sp-outline-btn sm" data-css-choice="remove-legacy" aria-pressed="false">기존 1.1 CSS 정리</button>
                  <button type="button" class="cn-sp-outline-btn sm" data-css-choice="restore" aria-pressed="false">직전 백업 복원</button>
                  <button type="button" class="cn-sp-outline-btn sm" data-css-choice="compare" aria-pressed="false">변경 없이 비교</button>
                </div>
                <p class="cn-hint" id="css-choice-note">선택: 설치 / 업데이트</p>
                <div class="cn-css-diff" id="css-diff" data-expanded="false">
                  <div class="cn-css-diff-head"><strong>CSS 변경 전후 비교</strong><div class="cn-row"><button class="cn-sp-outline-btn sm" id="css-expand" type="button" aria-expanded="false">확대</button><button type="button" class="cn-sp-outline-btn sm" data-css-scan>다시 검사 ↻</button></div></div>
                  <div class="cn-css-diff-columns">
                    <div class="cn-css-diff-pane"><div class="cn-css-pane-head" id="css-before-label">현재 테마 CSS</div><pre class="cn-css-code" id="css-before" tabindex="0"></pre></div>
                    <div class="cn-css-diff-pane"><div class="cn-css-pane-head" id="css-after-label">적용할 테마 CSS</div><pre class="cn-css-code" id="css-after" tabindex="0"></pre></div>
                  </div>
                </div>
                <div class="cn-row">
                  <button type="button" class="cn-btn primary" id="css-apply" disabled>선택 작업 적용</button>
                  <span class="cn-hint" id="css-plan-info">차이를 읽어 오는 중입니다.</span>
                </div>
              </div>
            </details>
          </div>
        </section>

        <!-- 5. 비너스 호환 탭 -->
        <section id="cnui-panel-misc" data-panel="misc" role="tabpanel" aria-labelledby="cnui-tab-misc" hidden>
          <div class="cn-sp-section">
            <h2 class="cn-sp-sec-head">비너스의 가호 <span class="cn-sp-badge muted">ARCHEIA v0.5.1</span></h2>
            <div class="cn-sp-inset">
              ${settingsToggle('venusBlessing','비너스의 가호 활성화','기존 창냄 플랫폼·로어북을 유지한 채 ARCHEIA 비너스 신성 중계 채팅과 CSS·VFX를 함께 사용합니다.',config.venusBlessing)}
              <div class="cn-status-box" id="venus-mode-status" aria-live="polite"></div>
              <div class="cn-divider"></div>
              ${settingsToggle('venus-vfx-enabled','특수 연출 루핑 활성화','신좌 관전 특수 연출의 반복 주기를 제어합니다.',config.venusVfx?.enabled!==false)}
              <div class="cn-row">
                <button type="button" class="cn-sp-outline-btn sm" data-vvfx-preset="6000">6초</button>
                <button type="button" class="cn-sp-outline-btn sm" data-vvfx-preset="15000">15초</button>
                <button type="button" class="cn-sp-outline-btn sm" data-vvfx-preset="default">기본값 (36~42초)</button>
                <button type="button" class="cn-sp-outline-btn sm" data-vvfx-preset="60000">60초</button>
                <button type="button" class="cn-sp-outline-btn sm" data-vvfx-preset="120000">120초</button>
              </div>
              <div class="cn-grid-4">
                <div class="cn-field"><label for="vvfx-unit">단위</label><select class="cn-sp-select full" id="vvfx-unit"><option value="s" ${config.venusVfx?.unit!=='ms'?'selected':''}>초 (s)</option><option value="ms" ${config.venusVfx?.unit==='ms'?'selected':''}>밀리초 (ms)</option></select></div>
                <div class="cn-field"><label for="vvfx-venus">🌹 비너스</label><input class="cn-input" type="number" id="vvfx-venus" min="0" step="any" value="${config.venusVfx?.unit==='ms'?(config.venusVfx?.venusMs??38000):Number(((config.venusVfx?.venusMs??38000)/1000).toFixed(2))}"></div>
                <div class="cn-field"><label for="vvfx-crow">✦ 모리안</label><input class="cn-input" type="number" id="vvfx-crow" min="0" step="any" value="${config.venusVfx?.unit==='ms'?(config.venusVfx?.crowMs??36000):Number(((config.venusVfx?.crowMs??36000)/1000).toFixed(2))}"></div>
                <div class="cn-field"><label for="vvfx-abyss">👁️ 외신</label><input class="cn-input" type="number" id="vvfx-abyss" min="0" step="any" value="${config.venusVfx?.unit==='ms'?(config.venusVfx?.abyssMs??42000):Number(((config.venusVfx?.abyssMs??42000)/1000).toFixed(2))}"></div>
              </div>
              <div class="cn-row-between">
                <span class="cn-hint">최소 2초 ~ 최대 600초, 0 입력 시 개별 비활성화</span>
                <button type="button" class="cn-btn primary sm" id="vvfx-apply">주기 저장 · 미리보기</button>
              </div>
              <div class="cn-divider"></div>
              <div class="cn-row-between">
                <strong id="vvfx-preview-label" style="font-size:13.5px">신좌 관전 실시간 미리보기</strong>
                <button type="button" class="cn-sp-outline-btn sm" id="vvfx-next-pin">📌 고정 공지 전환</button>
              </div>
              <div id="venus-live-preview"></div>
            </div>
          </div>
        </section>
      </div>

      <div class="cn-pending-bar" id="cnui-pending-bar" role="region" aria-label="변경 대기 설정" hidden>
        <span class="cn-pending-summary" id="cnui-pending-text">변경 대기 0건</span>
        <div class="cn-pending-actions">
          <button type="button" class="cn-sp-outline-btn" id="cnui-discard-changes">변경 취소</button>
          <button type="button" class="cn-btn primary" id="cnui-apply-changes">변경 적용</button>
        </div>
      </div>
      <div class="cn-floating-toast" id="cnui-toast" role="status" aria-live="polite" hidden></div>
      ${settingsWizardMarkup()}
      ${versionManualMarkup()}
      ${reloadWarningModalMarkup()}
    </div><!-- CNUI-SETTINGS-HTML-END v${VERSION} | ${PLUGIN_COMMENT_TAG} -->`;

    const $=id=>document.getElementById(id);
    const root=$('cnui-settings-root');
    let toastTimer=null;
    const msg=t=>{const p=$('message-text');if(p)p.textContent=t;const toast=$('cnui-toast');if(toast){toast.textContent=t;toast.hidden=false;if(toastTimer)clearTimeout(toastTimer);toastTimer=setTimeout(()=>{toast.hidden=true;},3400);}};
    if($('cnui-open-repo-url'))$('cnui-open-repo-url').onclick=async()=>{const r=await cnuiOpenExternalWithFallback(BRAND_REPO_URL,{selectEl:$('cnui-repo-url-input'),label:'창냄 GitHub 저장소'});msg(r.message);};
    if($('cnui-copy-repo-url'))$('cnui-copy-repo-url').onclick=async()=>{const ok=await cnuiCopyTextReliable(BRAND_REPO_URL,$('cnui-repo-url-input'));msg(ok?'창냄 GitHub 저장소 주소를 복사했습니다.':'자동 복사가 제한되어 있습니다. 주소 칸을 길게 눌러 직접 복사해 주세요.');};
    if($('cnui-open-profile-url'))$('cnui-open-profile-url').onclick=async()=>{const r=await cnuiOpenExternalWithFallback(BRAND_PROFILE_URL,{selectEl:$('cnui-profile-url-input'),label:'MiroseV GitHub 프로필'});msg(r.message);};
    if($('cnui-copy-profile-url'))$('cnui-copy-profile-url').onclick=async()=>{const ok=await cnuiCopyTextReliable(BRAND_PROFILE_URL,$('cnui-profile-url-input'));msg(ok?'MiroseV 프로필 주소를 복사했습니다.':'자동 복사가 제한되어 있습니다. 주소 칸을 길게 눌러 직접 복사해 주세요.');};

    let cssState='unknown',cssChoice='install',cssPlan=null,cssRefreshing=false,lastCssSnapshot=null;
    let wizardStep=0,wizardDraft=null,wizardSelectedHost=hostPreference==='risuai'||hostPreference==='pocketrisu'?hostPreference:'';
    let venusTabReady=false,naiTabReady=false,loreTokensEnriched=false,committingDraft=false;
    let naiAuthDraft=null,naiAuthDirty=false,naiSelectedBotId='',naiEditingStyleId='',naiLoreDiag=null;
    const wizardSteps=[...root.querySelectorAll('[data-wizard-step]')];

    function applyThemePreview(themeId){
      const pal=CNUI_UI_THEMES[themeId]||CNUI_UI_THEMES.spotify;
      ensureCnuiModalStylesheet(document,pal);
      if(root)root.setAttribute('data-cn-theme',pal.id);
    }

    function refreshPendingBar(){
      const diff=countDraftDiff(config,draft);
      const totalCount=diff.count+(naiAuthDirty?1:0);
      const bar=$('cnui-pending-bar'),txt=$('cnui-pending-text');
      if(bar)bar.hidden=totalCount===0;
      if(root)root.setAttribute('data-cn-pending',totalCount>0?'1':'0');
      if(txt&&totalCount>0){
        const tags=[];
        if(naiAuthDirty)tags.push('API 키');
        if(diff.cssNeedsUpdate)tags.push('CSS');
        if(diff.loreNeedsSync||naiAuthDirty)tags.push('로어북');
        const extra=tags.length?` (${tags.join('·')} 동기화 포함)`:'';
        txt.textContent=`변경 대기 ${totalCount}건${extra}`;
      }
      return {...diff,count:totalCount};
    }

    function updateStatus(){
      withDraft(()=>{
        const put=(name,value,state)=>{const outer=$('status-'+name),el=$('status-'+name+'-text');if(outer)outer.dataset.state=state;if(el)el.textContent=value;};
        put('enabled',config.enabled?(config.ultraLight?'초경량 ON':'작동 중'):'꺼짐',config.enabled?'good':'warn');
        const genBadge=$('general-status-badge');
        if(genBadge){
          genBadge.textContent=config.enabled?(config.ultraLight?'초경량 ON':'작동 중'):'꺼짐';
          genBadge.className='cn-sp-badge '+(config.enabled?'':'muted');
        }
        const naiBadge=$('nai-tab-badge');
        if(naiBadge){
          naiBadge.textContent=config.nai?.enabled?'ON':'OFF';
          naiBadge.className='cn-sp-badge '+(config.nai?.enabled?'':'muted');
        }
        const venusModeStatus=$('venus-mode-status');if(venusModeStatus)venusModeStatus.textContent=config.venusBlessing?'비너스의 가호 활성 · 기존 플랫폼 및 로어북과 함께 작동합니다.':'비활성 · 비너스 CSS를 제외하고 기존 플랫폼 설정만 사용합니다.';
        const activationCard=$('general-activation');if(activationCard)activationCard.dataset.state=config.enabled?'good':'bad';
        put('css',runtimeCssStatus==='active'?'런타임 즉시':cssState==='good'?'최신 적용':cssState==='stale'?'업데이트 필요':cssState==='bad'?'점검 필요':cssState==='warn'?'미설치':'확인 불가',runtimeCssStatus==='active'?'good':cssState);
        put('lore',/실패|오류|중복/.test(loreSyncState)?'확인 필요':/미설치|않았습니다/.test(loreSyncState)?'미설치':/설치 완료|동기화|최신|업그레이드/.test(loreSyncState)?'연결됨':'대기 중',/실패|오류|중복/.test(loreSyncState)?'bad':/설치 완료|동기화|최신|업그레이드/.test(loreSyncState)?'good':'warn');
      });
    }

    function ensureVenusTabReady(){
      if(venusTabReady)return;
      venusTabReady=true;
      if(!document.getElementById('cnui-venus-preview-style')){
        const st=document.createElement('style');
        st.id='cnui-venus-preview-style';
        st.textContent=VENUS_CHAT_CSS;
        (document.head||document.body).appendChild(st);
      }
      rerenderVvfxPreview();
    }

    function updateNaiLoreBadgeDom(){
      const badgeEl=$('nai-lore-sync-badge'),descEl=$('nai-lore-sync-desc');
      if(!badgeEl||!descEl)return;
      const fmtIds=ids=>ids.length?ids.map(id=>CNUI_NAI_LORE_LABELS[id]||id).join(', '):'없음(전부 비활성)';
      if(!naiLoreDiag){
        badgeEl.textContent='확인 중';
        badgeEl.className='cn-sp-badge muted';
        descEl.textContent='로어북 #328~#330 동기화 상태를 확인하고 있습니다...';
        return;
      }
      const draftHasKey=Array.isArray(naiAuthDraft?.keys)&&naiAuthDraft.keys.some(k=>k&&k.enabled!==false&&String(k.token||'').trim().length>0);
      const draftRuntimeOn=!!(draft.nai?.enabled&&draftHasKey);
      const draftExpected=computeExpectedNaiLoreIds(draft,draftRuntimeOn);
      if(!naiLoreDiag.installed){
        badgeEl.textContent='미설치';
        badgeEl.className='cn-sp-badge warn';
        descEl.textContent=naiLoreDiag.summaryText;
        return;
      }
      if(!naiLoreDiag.hasNaiEntries||compareVersions(naiLoreDiag.version,CNUI_LORE_VERSION)<0){
        badgeEl.textContent='업그레이드 필요';
        badgeEl.className='cn-sp-badge warn';
        descEl.textContent=naiLoreDiag.summaryText;
        return;
      }
      const draftMatchesDb=naiLoreDiag.activeNaiIds.length===draftExpected.length&&draftExpected.every(id=>naiLoreDiag.activeNaiIds.includes(id));
      if(!draftMatchesDb){
        const pending=(!!draft.nai?.enabled!==!!config.nai?.enabled)||((draft.nai?.promptMode||'aux_convert')!==(config.nai?.promptMode||'aux_convert'))||naiAuthDirty;
        badgeEl.textContent=pending?'변경 대기 · 동기화 필요':'동기화 필요';
        badgeEl.className='cn-sp-badge warn';
        descEl.textContent=`선택 모드 기준 필요: [${fmtIds(draftExpected)}] (현재 DB 활성: [${fmtIds(naiLoreDiag.activeNaiIds)}]) · [로어북 지금 동기화] 또는 [변경 적용]을 눌러 반영하세요.`;
        return;
      }
      badgeEl.textContent='동기화됨';
      badgeEl.className='cn-sp-badge';
      descEl.textContent=naiLoreDiag.summaryText;
    }

    async function refreshNaiLoreStatus(){
      if(typeof naiInspectLoreSyncStatus!=='function')return null;
      try{
        naiLoreDiag=await naiInspectLoreSyncStatus();
      }catch(err){
        naiLoreDiag={installed:false,version:'',totalEntries:0,hasNaiEntries:false,activeNaiIds:[],expectedActiveIds:[],synced:false,summaryText:'로어북 상태 확인 실패: '+(err?.message||err)};
      }
      updateNaiLoreBadgeDom();
      return naiLoreDiag;
    }

    async function ensureNaiTabReady(forceReloadAuth=false){
      if(!naiAuthDraft||forceReloadAuth){
        try{
          const rawAuth=typeof naiLoadAuth==='function'?await naiLoadAuth():{keys:[],auxKeys:{}};
          naiAuthDraft=JSON.parse(JSON.stringify(rawAuth||{keys:[],auxKeys:{}}));
        }catch{naiAuthDraft={keys:[],auxKeys:{}};}
      }
      naiTabReady=true;
      renderNaiTab();
      await refreshNaiLoreStatus();
    }

    function naiStyleSelectOptions(selectedVal,allowEmpty=false,emptyLabel='(상위 설정 상속)'){
      const builtins=Array.isArray(NAI_BUILTIN_STYLES)?NAI_BUILTIN_STYLES:[];
      const customs=Array.isArray(draft.nai?.customStyles)?draft.nai.customStyles:[];
      const groups=Array.isArray(draft.nai?.styleGroups)?draft.nai.styleGroups:[];
      const opts=[];
      if(allowEmpty)opts.push(`<option value="" ${!selectedVal?'selected':''}>${esc(emptyLabel)}</option>`);
      if(groups.length){
        opts.push(`<optgroup label="🎲 랜덤 그림체 그룹">${groups.map(g=>`<option value="group:${esc(g.id)}" ${selectedVal==='group:'+g.id?'selected':''}>🎲 ${esc(g.name)} (${(g.styleIds||[]).length}종)</option>`).join('')}</optgroup>`);
      }
      opts.push(`<optgroup label="내장 그림체 (${builtins.length}종)">${builtins.map(s=>`<option value="${esc(s.id)}" ${selectedVal===s.id?'selected':''}>${esc(s.name)}</option>`).join('')}</optgroup>`);
      if(customs.length){
        opts.push(`<optgroup label="사용자 그림체">${customs.map(s=>`<option value="${esc(s.id)}" ${selectedVal===s.id?'selected':''}>★ ${esc(s.name)}</option>`).join('')}</optgroup>`);
      }
      return opts.join('');
    }

    function renderNaiTab(){
      const mount=$('cnui-nai-mount');
      if(!mount)return;
      const n=draft.nai||(draft.nai=defaults().nai);
      const auth=naiAuthDraft||{keys:[],auxKeys:{}};
      const keys=Array.isArray(auth.keys)?auth.keys:[];
      const auxMeta=(typeof NAI_LLM_PROVIDERS!=='undefined'&&NAI_LLM_PROVIDERS[n.auxProvider])||null;
      const allStyles=[...(Array.isArray(NAI_BUILTIN_STYLES)?NAI_BUILTIN_STYLES:[]),...(Array.isArray(n.customStyles)?n.customStyles:[])];
      const editingStyle=allStyles.find(s=>s.id===naiEditingStyleId)||null;
      const botIds=Object.keys(n.botProfiles||{});
      if(!naiSelectedBotId&&botIds.length)naiSelectedBotId=botIds[0];
      const curBotProf=naiSelectedBotId&&n.botProfiles?.[naiSelectedBotId]?n.botProfiles[naiSelectedBotId]:null;
      const curSpec=typeof getNaiModelSpec==='function'?getNaiModelSpec(n.model):{supportsCr:true,crStrengthMax:5,crFidelity:false,crOutfit:true};

      mount.innerHTML=`
        <section class="cn-sp-section">
          <h2 class="cn-sp-sec-head"><span class="cn-sp-sec-head-left">1. 기본 설정 & 다중 API 키 관리 <span class="cn-sp-badge ${n.enabled?'':'muted'}">${n.enabled?'ON':'OFF'}</span></span></h2>
          <div class="cn-sp-inset">
            <div class="cn-nai-item" id="nai-lore-sync-card">
              <div class="cn-row-between" style="gap:10px;flex-wrap:wrap">
                <div class="cn-sp-row-text" style="flex:1;min-width:210px">
                  <span class="cn-sp-row-title">로어북 NAI 지시 상태 (#328~#330) <span class="cn-sp-badge muted" id="nai-lore-sync-badge">확인 중</span></span>
                  <span class="cn-sp-row-desc" id="nai-lore-sync-desc">로어북 #328~#330 동기화 상태를 확인하고 있습니다...</span>
                </div>
                <div class="cn-row">
                  <button type="button" class="cn-btn primary sm" id="nai-lore-sync-now">로어북 지금 동기화</button>
                </div>
              </div>
            </div>
            ${settingsToggle('nai-enabled','NovelAI 삽화 생성 활성화','켜고 유효한 API 키를 등록하면 채팅 내 [🖼...] 슬롯을 자동으로 렌더링합니다. 끄면 비용·IPC·CSS 0.',n.enabled)}
            ${settingsToggle('nai-auto-legacy','기존 [장면:]·[사진:]·[짤방:] 태그도 자동 삽화 변환 (권장)','메인 AI가 🖼 기호 없이 기존 [장면: ...]·[사진: ...]·[짤방: ...]·[방송화면: ...] 태그를 출력해도 자동으로 NovelAI 삽화로 변환합니다.',n.autoUpgradeLegacyTags!==false)}
            <div class="cn-grid-2">
              <div class="cn-field"><label for="nai-prompt-mode">프롬프트 생성 모드</label><select class="cn-sp-select full" id="nai-prompt-mode">
                <option value="aux_convert" ${n.promptMode==='aux_convert'?'selected':''}>보조 모델 변환 (권장 · 태그 자동 번역)</option>
                <option value="aux_auto" ${n.promptMode==='aux_auto'?'selected':''}>보조 모델 자율 (응답 분석 후 자동 삽입)</option>
                <option value="main_direct" ${n.promptMode==='main_direct'?'selected':''}>메인 모델 직접 (보조 LLM 호출 0)</option>
              </select></div>
              <div class="cn-field"><label for="nai-model">NovelAI 모델</label><select class="cn-sp-select full" id="nai-model">
                ${Object.values(typeof NAI_MODEL_SPECS!=='undefined'?NAI_MODEL_SPECS:{}).map(m=>`<option value="${esc(m.key)}" ${n.model===m.key?'selected':''}>${esc(m.label)} (${esc(m.key)})</option>`).join('')}
              </select></div>
              <div class="cn-field"><label for="nai-res-tier">해상도 티어</label><select class="cn-sp-select full" id="nai-res-tier">
                <option value="opus_free" ${n.resolutionTier==='opus_free'?'selected':''}>Opus 무료 표준 (~1MP, 기본)</option>
                <option value="small" ${n.resolutionTier==='small'?'selected':''}>소형 (빠름 · 저용량)</option>
                <option value="large" ${n.resolutionTier==='large'?'selected':''}>대형 (고해상도 · Anlas 소모)</option>
              </select></div>
              <div class="cn-field"><label for="nai-max-turn">턴당 최대 자동 생성 수 (0=무제한)</label><input type="number" class="cn-input" id="nai-max-turn" min="0" max="20" value="${Number(n.maxPerTurn??4)}"></div>
              <div class="cn-field"><label for="nai-format">저장 포맷</label><select class="cn-sp-select full" id="nai-format">
                <option value="webp" ${n.storageFormat==='webp'?'selected':''}>WebP (권장 · 용량 75% 절감)</option>
                <option value="png" ${n.storageFormat==='png'?'selected':''}>PNG 원본 (무손실)</option>
              </select></div>
              <div class="cn-field"><label for="nai-webp-q">WebP 품질 (${Math.round((n.webpQuality??0.88)*100)}%)</label><input type="range" id="nai-webp-q" min="0.5" max="1" step="0.02" value="${n.webpQuality??0.88}" style="width:100%"></div>
              <div class="cn-field"><label for="nai-backend">이미지 저장 백엔드</label><select class="cn-sp-select full" id="nai-backend">
                <option value="hybrid" ${n.storageBackend!=='local'?'selected':''}>영구 보관 모듈/Inlay + 로컬 IndexedDB 폴백 (권장)</option>
                <option value="local" ${n.storageBackend==='local'?'selected':''}>로컬 IndexedDB 전용 (기기 내 저장)</option>
              </select></div>
              <div class="cn-field"><label for="nai-aux-provider">보조 모델 제공자 (7종)</label><select class="cn-sp-select full" id="nai-aux-provider">
                ${Object.values(typeof NAI_LLM_PROVIDERS!=='undefined'?NAI_LLM_PROVIDERS:{}).map(p=>`<option value="${esc(p.id)}" ${n.auxProvider===p.id?'selected':''}>${esc(p.label)}</option>`).join('')}
              </select></div>
            </div>
            ${auxMeta&&auxMeta.isExternal?`<div class="cn-nai-item">
              <div class="cn-grid-2">
                <div class="cn-field"><label for="nai-aux-model">보조 모델 이름</label><input type="text" class="cn-input" id="nai-aux-model" value="${esc(n.auxModel||'')}" placeholder="${esc(auxMeta.placeholderModel||auxMeta.defaultModel||'')}"></div>
                <div class="cn-field"><label for="nai-aux-key">${esc(auxMeta.keyLabel||'API 키')} ${auth.auxKeys?.[n.auxProvider]?`(저장됨: ${esc(naiMaskToken(auth.auxKeys[n.auxProvider]))})`:'(미등록)'}</label><input type="password" class="cn-input" id="nai-aux-key" placeholder="새 키 입력 시 덮어쓰기 (비워두면 유지)" autocomplete="off"></div>
                ${auxMeta.editableEndpoint?`<div class="cn-field"><label for="nai-aux-endpoint">호출 엔드포인트 URL</label><input type="text" class="cn-input" id="nai-aux-endpoint" value="${esc(n.auxEndpoint||'')}" placeholder="https://.../v1/chat/completions"></div>`:''}
                ${n.auxProvider==='vertex'?`<div class="cn-field"><label for="nai-aux-project">Vertex 프로젝트 ID</label><input type="text" class="cn-input" id="nai-aux-project" value="${esc(n.auxProject||'')}" placeholder="my-gcp-project"></div><div class="cn-field"><label for="nai-aux-location">Vertex 리전</label><input type="text" class="cn-input" id="nai-aux-location" value="${esc(n.auxLocation||'us-central1')}" placeholder="us-central1"></div>`:''}
              </div>
            </div>`:''}
            <div class="cn-divider"></div>
            <div class="cn-sp-row-title">다중 NovelAI API 키 (429/401/402 시 자동 라운드로빈 전환 · 설정 외부 격리 저장)</div>
            <div id="nai-key-list">${keys.length?keys.map((k,idx)=>`<div class="cn-nai-item">
              <div class="cn-row-between">
                <div class="cn-row"><strong>${esc(k.label||('NAI 키 #'+(idx+1)))}</strong> <span class="cn-sp-badge muted">${esc(naiMaskToken(k.token)||'토큰 없음')}</span> ${k.lastError?`<span class="cn-sp-badge bad">${esc(k.lastError.slice(0,48))}</span>`:''}</div>
                <div class="cn-row">
                  <label class="cn-chip-check"><input type="checkbox" data-nai-key-toggle="${esc(k.id)}" ${k.enabled!==false?'checked':''}> 사용</label>
                  <button type="button" class="cn-sp-outline-btn sm" data-nai-key-test="${esc(k.id)}">연결·Anlas 확인</button>
                  <button type="button" class="cn-sp-outline-btn danger sm" data-nai-key-del="${esc(k.id)}">삭제</button>
                </div>
              </div>
            </div>`).join(''):'<p class="cn-hint">등록된 NovelAI API 키가 없습니다. 아래에서 Persistent API Token(pst-...)을 추가하세요.</p>'}</div>
            <div class="cn-grid-3" style="align-items:end">
              <div class="cn-field"><label for="nai-new-key-label">키 라벨</label><input type="text" class="cn-input" id="nai-new-key-label" placeholder="예: 메인 Opus 계정"></div>
              <div class="cn-field"><label for="nai-new-key-token">NovelAI Persistent Token</label><input type="password" class="cn-input" id="nai-new-key-token" placeholder="pst-..." autocomplete="off"></div>
              <button type="button" class="cn-btn primary" id="nai-add-key-btn">+ API 키 추가</button>
            </div>
            <div id="nai-key-test-status" class="cn-status-box" aria-live="polite"></div>
          </div>
        </section>

        <section class="cn-sp-section">
          <h2 class="cn-sp-sec-head">2. 그림체 관리 & 플랫폼/그룹 매트릭스</h2>
          <div class="cn-sp-inset">
            <div class="cn-row">
              <button type="button" class="cn-btn primary sm" id="nai-style-new">+ 새 그림체 추가</button>
              <label class="cn-sp-outline-btn sm" style="cursor:pointer">📥 NAIA .json 불러오기<input type="file" id="nai-naia-import" accept=".json,application/json" hidden></label>
              <button type="button" class="cn-sp-outline-btn sm" id="nai-style-export">📤 선택 그림체 JSON 내보내기</button>
            </div>
            <div class="cn-sp-row">
              <div class="cn-field" style="flex:1"><label for="nai-style-picker">그림체 목록 (${allStyles.length}종)</label><select class="cn-sp-select full" id="nai-style-picker">${allStyles.map(s=>`<option value="${esc(s.id)}" ${(naiEditingStyleId||allStyles[0]?.id)===s.id?'selected':''}>${s.builtin?'[내장] ':'[사용자] '}${esc(s.name)}</option>`).join('')}</select></div>
              <div class="cn-row" style="align-self:flex-end">
                <button type="button" class="cn-sp-outline-btn sm" id="nai-style-dup">복제</button>
                <button type="button" class="cn-sp-outline-btn danger sm" id="nai-style-del" ${!editingStyle||editingStyle.builtin?'disabled':''}>삭제</button>
              </div>
            </div>
            ${editingStyle?`<div class="cn-nai-item">
              <div class="cn-field"><label for="nai-st-name">그림체 이름 ${editingStyle.builtin?'(내장 프리셋 · 복제 후 편집 가능)':''}</label><input type="text" class="cn-input" id="nai-st-name" value="${esc(editingStyle.name)}" ${editingStyle.builtin?'disabled':''}></div>
              <div class="cn-field"><label for="nai-st-pos">긍정 화풍 태그 (Positive Style)</label><textarea class="cn-textarea" id="nai-st-pos" ${editingStyle.builtin?'disabled':''}>${esc(editingStyle.positive||'')}</textarea></div>
              <div class="cn-field"><label for="nai-st-neg">네거티브 태그 (Negative)</label><textarea class="cn-textarea" id="nai-st-neg" ${editingStyle.builtin?'disabled':''}>${esc(editingStyle.negative||'')}</textarea></div>
              ${!editingStyle.builtin?'<div class="cn-row" style="justify-content:flex-end"><button type="button" class="cn-btn primary sm" id="nai-st-save">그림체 수정 반영</button></div>':''}
            </div>`:''}

            <details class="cn-details">
              <summary>🎲 그림체 그룹 (랜덤 풀) 관리 (${(n.styleGroups||[]).length}개)</summary>
              <div class="cn-details-body">
                <div class="cn-field"><label for="nai-random-scope">랜덤 적용 단위</label><select class="cn-sp-select full" id="nai-random-scope">
                  <option value="per_image" ${n.randomScope!=='per_window'?'selected':''}>매 이미지마다 랜덤 선택</option>
                  <option value="per_window" ${n.randomScope==='per_window'?'selected':''}>동일 창 내 화풍 일관성 유지</option>
                </select></div>
                ${(n.styleGroups||[]).map(g=>`<div class="cn-nai-item">
                  <div class="cn-row-between"><strong>🎲 ${esc(g.name)}</strong><button type="button" class="cn-sp-outline-btn danger sm" data-nai-sg-del="${esc(g.id)}">그룹 삭제</button></div>
                  <div class="cn-row">${allStyles.map(s=>`<label class="cn-chip-check"><input type="checkbox" data-nai-sg-id="${esc(g.id)}" data-nai-sg-style="${esc(s.id)}" ${(g.styleIds||[]).includes(s.id)?'checked':''}> ${esc(s.name)}</label>`).join('')}</div>
                </div>`).join('')}
                <div class="cn-sp-row">
                  <div class="cn-field" style="flex:1"><label for="nai-new-sg-name">새 랜덤 그룹 이름</label><input type="text" class="cn-input" id="nai-new-sg-name" placeholder="예: 실사·방송용 랜덤 풀"></div>
                  <button type="button" class="cn-sp-outline-btn" id="nai-add-sg-btn" style="align-self:flex-end">+ 그룹 추가</button>
                </div>
              </div>
            </details>

            <div class="cn-divider"></div>
            <div class="cn-field"><label for="nai-default-style">전역 기본 그림체</label><select class="cn-sp-select full" id="nai-default-style">${naiStyleSelectOptions(n.defaultStyleId||'naia_new_one',false)}</select></div>
            <details class="cn-details">
              <summary>🗂️ 16개 플랫폼 그룹 일괄 그림체 지정</summary>
              <div class="cn-details-body"><div class="cn-grid-2">${Object.entries(GROUPS).map(([gk,gm])=>`<div class="cn-field"><label>${esc(gm.title)}</label><select class="cn-sp-select full" data-nai-group-style="${esc(gk)}">${naiStyleSelectOptions(n.groupStyleMap?.[gk]||'',true,'(전역 기본 그림체 사용)')}</select></div>`).join('')}</div></div>
            </details>
            <details class="cn-details">
              <summary>🎯 개별 플랫폼 덮어쓰기 지정</summary>
              <div class="cn-details-body"><div class="cn-grid-2">${PLATFORM_IDS.filter(id=>PLATFORM_INDEX[id].route).map(id=>`<div class="cn-field"><label>${esc(PLATFORM_INDEX[id].ko)} (${esc(id)})</label><select class="cn-sp-select full" data-nai-plat-style="${esc(id)}">${naiStyleSelectOptions(n.platformStyleMap?.[id]||'',true,'(그룹/전역 상속)')}</select></div>`).join('')}</div></div>
            </details>
          </div>
        </section>

        <section class="cn-sp-section">
          <h2 class="cn-sp-sec-head">3. 봇 카드별 캐릭터 프롬프트 & V5 레퍼런스</h2>
          <div class="cn-sp-inset">
            <div class="cn-row">
              <button type="button" class="cn-btn primary sm" id="nai-load-cur-bot">현재 열린 봇 불러오기</button>
              <select class="cn-sp-select" id="nai-bot-select">${botIds.length?botIds.map(bid=>`<option value="${esc(bid)}" ${bid===naiSelectedBotId?'selected':''}>${esc(n.botProfiles[bid]?.botName||bid)}</option>`).join(''):'<option value="">저장된 봇 없음</option>'}</select>
              ${curBotProf?'<button type="button" class="cn-sp-outline-btn sm" id="nai-add-char-btn">+ 인물 추가</button>':''}
            </div>
            <p class="cn-hint">안내: Character Reference 사용 시 NovelAI 정책에 따라 이미지당 추가 Anlas가 소모될 수 있으며, VAR+(skip_cfg_above_sigma)는 자동 해제됩니다.</p>
            <div id="nai-bot-chars">${curBotProf?(curBotProf.characters||[]).map((ch,ci)=>`<div class="cn-nai-item">
              <div class="cn-row-between">
                <strong>${ch.role==='main'?'[메인 봇]':ch.role==='persona'?'[페르소나]':'[추가 인물]'} ${esc(ch.name||'이름 없음')}</strong>
                <button type="button" class="cn-sp-outline-btn danger sm" data-nai-char-del="${ci}">인물 삭제</button>
              </div>
              <div class="cn-grid-3">
                <div class="cn-field"><label>역할</label><select class="cn-sp-select full" data-nai-ch-f="role" data-nai-ch-i="${ci}"><option value="main" ${ch.role==='main'?'selected':''}>메인 봇</option><option value="extra" ${ch.role==='extra'?'selected':''}>추가 인물</option><option value="persona" ${ch.role==='persona'?'selected':''}>페르소나</option></select></div>
                <div class="cn-field"><label>이름</label><input type="text" class="cn-input" data-nai-ch-f="name" data-nai-ch-i="${ci}" value="${esc(ch.name||'')}"></div>
                <div class="cn-field"><label>포함 조건</label><select class="cn-sp-select full" data-nai-ch-f="mode" data-nai-ch-i="${ci}"><option value="auto" ${ch.mode!=='always'?'selected':''}>언급 시 자동</option><option value="always" ${ch.mode==='always'?'selected':''}>항상 포함</option></select></div>
              </div>
              <div class="cn-field"><label>별칭 (쉼표로 구분)</label><input type="text" class="cn-input" data-nai-ch-f="aliases" data-nai-ch-i="${ci}" value="${esc((ch.aliases||[]).join(', '))}" placeholder="예: 소연, 소연이, Soyeon"></div>
              <div class="cn-grid-2">
                <div class="cn-field"><label>고정 외형 프롬프트 (영문 태그)</label><textarea class="cn-textarea" data-nai-ch-f="prompt" data-nai-ch-i="${ci}">${esc(ch.prompt||'')}</textarea></div>
                <div class="cn-field"><label>인물 네거티브</label><textarea class="cn-textarea" data-nai-ch-f="negative" data-nai-ch-i="${ci}">${esc(ch.negative||'')}</textarea></div>
              </div>
              <div class="cn-divider"></div>
              <div class="cn-row">
                <strong style="font-size:12.5px">레퍼런스 이미지 (${(ch.references||[]).length}/4)</strong>
                <button type="button" class="cn-sp-outline-btn sm" data-nai-ref-avatar="${ci}">봇 아바타 자동 가져오기</button>
                <label class="cn-sp-outline-btn sm" style="cursor:pointer">📁 이미지 업로드<input type="file" accept="image/*" data-nai-ref-upload="${ci}" hidden></label>
              </div>
              ${(ch.references||[]).map((rf,ri)=>`<div class="cn-nai-item" style="flex-direction:row;align-items:flex-start;flex-wrap:wrap">
                <img class="cn-nai-ref-thumb" src="${esc(rf.dataUri)}" alt="">
                <div style="flex:1;min-width:200px;display:flex;flex-direction:column;gap:8px">
                  <div class="cn-grid-2">
                    <div class="cn-field"><label>레퍼런스 유형</label><select class="cn-sp-select full" data-nai-ref-f="type" data-nai-ch-i="${ci}" data-nai-ref-i="${ri}">
                      <option value="character&style" ${rf.type==='character&style'?'selected':''}>Character & Style</option>
                      <option value="character" ${rf.type==='character'?'selected':''}>Character</option>
                      <option value="style" ${rf.type==='style'?'selected':''}>Style</option>
                      ${curSpec.crOutfit?`<option value="outfit" ${rf.type==='outfit'?'selected':''}>Outfit (V5 전용)</option>`:''}
                    </select></div>
                    <div class="cn-field"><label>Strength (${Number(rf.strength??1).toFixed(2)} / 최대 ${curSpec.crStrengthMax||5})</label><input type="range" min="0" max="${curSpec.crStrengthMax||5}" step="0.05" value="${Number(rf.strength??1)}" data-nai-ref-f="strength" data-nai-ch-i="${ci}" data-nai-ref-i="${ri}" style="width:100%"></div>
                  </div>
                  <div class="cn-row-between">
                    <label class="cn-chip-check"><input type="checkbox" data-nai-ref-f="preferSameOutfit" data-nai-ch-i="${ci}" data-nai-ref-i="${ri}" ${rf.preferSameOutfit?'checked':''}> Prefer same outfit</label>
                    ${curSpec.crFidelity?`<label class="cn-hint">Fidelity (${Number(rf.fidelity??0.6).toFixed(2)}) <input type="range" min="0" max="1" step="0.05" value="${Number(rf.fidelity??0.6)}" data-nai-ref-f="fidelity" data-nai-ch-i="${ci}" data-nai-ref-i="${ri}"></label>`:''}
                    <button type="button" class="cn-sp-outline-btn danger sm" data-nai-ref-del="${ci}:${ri}">제거</button>
                  </div>
                </div>
              </div>`).join('')}
            </div>`).join(''):'<p class="cn-hint">[현재 열린 봇 불러오기]를 눌러 현재 봇 카드의 캐릭터 프로필을 생성하세요.</p>'}</div>
          </div>
        </section>

        <section class="cn-sp-section">
          <h2 class="cn-sp-sec-head">4. 생성 로그 & 갤러리 뷰어</h2>
          <div class="cn-sp-inset">
            <div id="nai-vault-stats" class="cn-status-box">통계 불러오는 중...</div>
            <div class="cn-lore-toolbar">
              <input type="search" id="nai-log-search" class="cn-lore-search" placeholder="장면 묘사·그림체·프롬프트·플랫폼·시드 검색">
              <select id="nai-log-plat" class="cn-sp-select" style="min-width:120px"><option value="">전체 플랫폼</option>${PLATFORM_IDS.map(id=>`<option value="${esc(id)}">${esc(PLATFORM_INDEX[id].ko)}</option>`).join('')}</select>
              <button type="button" class="cn-sp-outline-btn sm" id="nai-log-refresh">새로고침</button>
              <button type="button" class="cn-sp-outline-btn sm" id="nai-log-prune">오래된 로그 정리</button>
              <button type="button" class="cn-sp-outline-btn sm" id="nai-log-export">로그 JSON 내보내기</button>
              <button type="button" class="cn-sp-outline-btn danger sm" id="nai-log-clear">전체 삭제</button>
            </div>
            <div id="nai-log-list" class="cn-nai-log-grid"></div>
          </div>
        </section>

        <section class="cn-sp-section">
          <h2 class="cn-sp-sec-head">5. UI 제외 네거티브 가드 & 고급 파라미터</h2>
          <div class="cn-sp-inset">
            ${settingsToggle('nai-ui-excl','UI 제외 네거티브 자동 병합','이미지 안에 가짜 채팅창·HUD·워터마크·자막이 그려지지 않도록 방지합니다.',n.uiExclusionNegative!==false)}
            <div class="cn-field"><label for="nai-ui-excl-custom">커스텀 UI 제외 네거티브 (비워두면 기본값 사용)</label><textarea class="cn-textarea" id="nai-ui-excl-custom" placeholder="${esc(typeof NAI_UI_EXCLUSION_NEGATIVE==='string'?NAI_UI_EXCLUSION_NEGATIVE:'')}">${esc(n.uiExclusionCustom||'')}</textarea></div>
            <div class="cn-grid-3">
              <div class="cn-field"><label for="nai-p-steps">Steps (1~50)</label><input type="number" class="cn-input" id="nai-p-steps" min="1" max="50" value="${n.params?.steps??24}"></div>
              <div class="cn-field"><label for="nai-p-cfg">CFG Scale (1~15)</label><input type="number" class="cn-input" id="nai-p-cfg" min="1" max="15" step="0.1" value="${n.params?.cfgScale??4.0}"></div>
              <div class="cn-field"><label for="nai-p-rescale">CFG Rescale (0~1)</label><input type="number" class="cn-input" id="nai-p-rescale" min="0" max="1" step="0.05" value="${n.params?.cfgRescale??0.5}"></div>
              <div class="cn-field"><label for="nai-p-sampler">Sampler</label><select class="cn-sp-select full" id="nai-p-sampler">
                ${['k_euler_ancestral','k_euler','k_dpmpp_2s_ancestral','k_dpmpp_2m_sde','k_dpmpp_sde','ddim_v3'].map(v=>`<option value="${v}" ${(n.params?.sampler||'k_euler_ancestral')===v?'selected':''}>${v}</option>`).join('')}
              </select></div>
              <div class="cn-field"><label for="nai-p-sched">Scheduler</label><select class="cn-sp-select full" id="nai-p-sched">
                ${['karras','native','exponential','polyexponential'].map(v=>`<option value="${v}" ${(n.params?.scheduler||'karras')===v?'selected':''}>${v}</option>`).join('')}
              </select></div>
              <div class="cn-field"><label for="nai-max-logs">최대 보관 로그 수</label><input type="number" class="cn-input" id="nai-max-logs" min="20" max="1000" value="${n.maxLogCount??200}"></div>
            </div>
            ${settingsToggle('nai-p-varplus','VAR+ (Variety+ / skip_cfg_above_sigma)','V4.5/V4에서 구도 다양성을 높입니다. Character Reference 활성 시 자동 해제됩니다.',n.params?.varPlus!==false)}
          </div>
        </section>`;

      bindNaiTabEvents();
      updateNaiLoreBadgeDom();
      renderNaiLogsView();
    }

    function bindNaiTabEvents(){
      const n=draft.nai;
      const touch=()=>{updateStatus();refreshPendingBar();updateNaiLoreBadgeDom();};
      const bindVal=(id,fn)=>{const el=$(id);if(el)el.onchange=()=>{fn(el);touch();};};
      bindVal('nai-enabled',el=>{n.enabled=!!el.checked;renderNaiTab();});
      bindVal('nai-auto-legacy',el=>{n.autoUpgradeLegacyTags=!!el.checked;});
      bindVal('nai-prompt-mode',el=>{n.promptMode=el.value;});
      if($('nai-lore-sync-now'))$('nai-lore-sync-now').onclick=async()=>{
        const btn=$('nai-lore-sync-now');btn.disabled=true;
        try{
          const host=activeHost();
          if(host.kind==='unknown')throw new Error('고급 설정에서 실행 환경(RisuAI / PocketRisu)을 먼저 선택해 주세요.');
          if(host.kind==='risuai'&&!cnuiGrantedPerms.has('dbWrite')){
            await requestAllCnuiPermissions('로어북 NAI 지시 동기화',{requireDbWrite:true});
          }
          if(host.kind==='pocketrisu'&&!pocketLoreSessionConsent){
            if(!window.confirm('PocketRisu에 창냄 로어북(#328~#330 NAI 지시 포함)을 설치/동기화할까요?'))return;
            pocketLoreSessionConsent=true;
          }
          if(refreshPendingBar().count>0){
            await commitDraftChanges({quiet:true});
          }
          const cur=await naiInspectLoreSyncStatus();
          if(!cur.installed||!cur.hasNaiEntries||compareVersions(cur.version,CNUI_LORE_VERSION)<0){
            const up=await installOrUpgradeLoreModule({userConfirmed:true});
            if($('lorestatus'))$('lorestatus').textContent=up.message;
          }
          await queueLoreSync();
          if($('lorestatus'))$('lorestatus').textContent=loreSyncState;
          updateStatus();
          await refreshNaiLoreStatus();
          if($('adv-lore-viewer')?.open)await renderLoreViewer();
          msg(naiLoreDiag?.synced?'로어북 NAI 지시(#328~#330) 동기화를 완료했습니다.':(naiLoreDiag?.summaryText||loreSyncState));
        }catch(err){
          msg('로어북 동기화 실패: '+(err?.message||String(err)));
        }finally{btn.disabled=false;}
      };
      bindVal('nai-model',el=>{n.model=el.value;renderNaiTab();});
      bindVal('nai-res-tier',el=>{n.resolutionTier=el.value;});
      bindVal('nai-max-turn',el=>{n.maxPerTurn=Math.min(20,Math.max(0,Math.round(Number(el.value)||0)));});
      bindVal('nai-format',el=>{n.storageFormat=el.value;});
      bindVal('nai-webp-q',el=>{n.webpQuality=Math.min(1,Math.max(0.5,Number(el.value)||0.88));renderNaiTab();});
      bindVal('nai-backend',el=>{n.storageBackend=el.value;});
      bindVal('nai-aux-provider',el=>{n.auxProvider=el.value;renderNaiTab();});
      bindVal('nai-aux-model',el=>{n.auxModel=el.value.trim();});
      bindVal('nai-aux-endpoint',el=>{n.auxEndpoint=el.value.trim();});
      bindVal('nai-aux-project',el=>{n.auxProject=el.value.trim();});
      bindVal('nai-aux-location',el=>{n.auxLocation=el.value.trim()||'us-central1';});
      if($('nai-aux-key'))$('nai-aux-key').onchange=e=>{
        const v=e.target.value.trim();
        if(!v||!naiAuthDraft)return;
        if(!naiAuthDraft.auxKeys)naiAuthDraft.auxKeys={};
        naiAuthDraft.auxKeys[n.auxProvider]=v;
        naiAuthDirty=true;refreshPendingBar();msg('보조 AI 키를 대기열에 반영했습니다. [변경 적용]을 누르면 저장됩니다.');
      };

      if($('nai-add-key-btn'))$('nai-add-key-btn').onclick=()=>{
        const tok=String($('nai-new-key-token')?.value||'').trim();
        if(!tok){msg('NovelAI Persistent Token을 입력하세요.');return;}
        const lbl=String($('nai-new-key-label')?.value||'').trim()||`NAI 키 #${(naiAuthDraft.keys?.length||0)+1}`;
        if(!Array.isArray(naiAuthDraft.keys))naiAuthDraft.keys=[];
        naiAuthDraft.keys.push({id:'key_'+Date.now().toString(36),label:lbl,token:tok,enabled:true,cooldownUntil:0,lastError:'',lastUsedAt:0});
        naiAuthDirty=true;refreshPendingBar();renderNaiTab();
        msg('API 키를 추가했습니다. [변경 적용]을 누르면 저장됩니다.');
      };
      root.querySelectorAll('[data-nai-key-toggle]').forEach(el=>el.onchange=()=>{
        const k=(naiAuthDraft.keys||[]).find(x=>x.id===el.dataset.naiKeyToggle);
        if(k){k.enabled=!!el.checked;naiAuthDirty=true;refreshPendingBar();updateNaiLoreBadgeDom();}
      });
      root.querySelectorAll('[data-nai-key-del]').forEach(el=>el.onclick=()=>{
        naiAuthDraft.keys=(naiAuthDraft.keys||[]).filter(x=>x.id!==el.dataset.naiKeyDel);
        naiAuthDirty=true;refreshPendingBar();renderNaiTab();
      });
      root.querySelectorAll('[data-nai-key-test]').forEach(el=>el.onclick=async()=>{
        const k=(naiAuthDraft.keys||[]).find(x=>x.id===el.dataset.naiKeyTest);
        if(!k||!k.token){msg('테스트할 토큰이 없습니다.');return;}
        const box=$('nai-key-test-status');if(box)box.textContent='NovelAI 서버 연결 및 Anlas 확인 중...';
        try{
          const res=await naiTestSubscription(k.token);
          const txt=res.ok?`연결 성공 (${k.label}) · 티어: ${res.tierName||res.tier} · 잔여 Anlas: ${res.anlas}`:`연결 실패 (${k.label}): ${res.error||res.status}`;
          if(box)box.textContent=txt;msg(txt);
        }catch(err){if(box)box.textContent='연결 오류: '+(err?.message||err);}
      });

      if($('nai-style-picker'))$('nai-style-picker').onchange=e=>{naiEditingStyleId=e.target.value;renderNaiTab();};
      if($('nai-style-new'))$('nai-style-new').onclick=()=>{
        const id='custom_'+Date.now().toString(36);
        n.customStyles.push({id,name:'새 사용자 그림체',positive:'',negative:'',params:null,builtin:false});
        naiEditingStyleId=id;touch();renderNaiTab();
      };
      if($('nai-style-dup'))$('nai-style-dup').onclick=()=>{
        const all=[...(NAI_BUILTIN_STYLES||[]),...(n.customStyles||[])];
        const src=all.find(s=>s.id===($('nai-style-picker')?.value||naiEditingStyleId))||all[0];
        if(!src)return;
        const id='custom_'+Date.now().toString(36);
        n.customStyles.push({id,name:src.name+' (복사본)',positive:src.positive||'',negative:src.negative||'',params:src.params?{...src.params}:null,builtin:false});
        naiEditingStyleId=id;touch();renderNaiTab();
      };
      if($('nai-style-del'))$('nai-style-del').onclick=()=>{
        n.customStyles=(n.customStyles||[]).filter(s=>s.id!==naiEditingStyleId);
        naiEditingStyleId='';touch();renderNaiTab();
      };
      if($('nai-st-save'))$('nai-st-save').onclick=()=>{
        const target=(n.customStyles||[]).find(s=>s.id===naiEditingStyleId);
        if(!target)return;
        target.name=String($('nai-st-name')?.value||target.name).trim().slice(0,80);
        target.positive=String($('nai-st-pos')?.value||'').trim().slice(0,2000);
        target.negative=String($('nai-st-neg')?.value||'').trim().slice(0,2000);
        touch();renderNaiTab();msg('그림체 변경을 대기열에 반영했습니다.');
      };
      if($('nai-naia-import'))$('nai-naia-import').onchange=async e=>{
        const file=e.target.files?.[0];if(!file)return;
        try{
          const text=await file.text();
          const parsed=parseNaiaPresetJson(text,file.name.replace(/\.json$/i,''));
          if(!parsed)throw new Error('유효한 NAIA 프리셋 JSON이 아닙니다.');
          parsed.id='naia_'+Date.now().toString(36);parsed.builtin=false;
          n.customStyles.push(parsed);naiEditingStyleId=parsed.id;
          touch();renderNaiTab();msg(`NAIA 프리셋 "${parsed.name}"을 불러왔습니다.`);
        }catch(err){msg('NAIA JSON 불러오기 실패: '+(err?.message||err));}
      };
      if($('nai-style-export'))$('nai-style-export').onclick=()=>{
        const all=[...(NAI_BUILTIN_STYLES||[]),...(n.customStyles||[])];
        const cur=all.find(s=>s.id===($('nai-style-picker')?.value||naiEditingStyleId))||all[0];
        if(!cur)return;
        const payload={name:cur.name,main_settings:{prompt:cur.positive||'',negative:cur.negative||''},module_settings:{post_prompt:cur.positive||''}};
        const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
        const url=URL.createObjectURL(blob);const a=document.createElement('a');
        a.href=url;a.download=`${cur.id}.json`;document.body.appendChild(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),3000);
      };

      bindVal('nai-random-scope',el=>{n.randomScope=el.value;});
      bindVal('nai-default-style',el=>{n.defaultStyleId=el.value;});
      if($('nai-add-sg-btn'))$('nai-add-sg-btn').onclick=()=>{
        const nm=String($('nai-new-sg-name')?.value||'').trim();if(!nm)return;
        n.styleGroups.push({id:'sg_'+Date.now().toString(36),name:nm.slice(0,80),styleIds:[]});
        touch();renderNaiTab();
      };
      root.querySelectorAll('[data-nai-sg-del]').forEach(el=>el.onclick=()=>{
        n.styleGroups=(n.styleGroups||[]).filter(g=>g.id!==el.dataset.naiSgDel);touch();renderNaiTab();
      });
      root.querySelectorAll('[data-nai-sg-id]').forEach(el=>el.onchange=()=>{
        const g=(n.styleGroups||[]).find(x=>x.id===el.dataset.naiSgId);if(!g)return;
        const sid=el.dataset.naiSgStyle;
        g.styleIds=el.checked?[...new Set([...(g.styleIds||[]),sid])]:(g.styleIds||[]).filter(x=>x!==sid);
        touch();
      });
      root.querySelectorAll('[data-nai-group-style]').forEach(el=>el.onchange=()=>{
        const gk=el.dataset.naiGroupStyle;
        if(el.value)n.groupStyleMap[gk]=el.value;else delete n.groupStyleMap[gk];
        touch();
      });
      root.querySelectorAll('[data-nai-plat-style]').forEach(el=>el.onchange=()=>{
        const pk=el.dataset.naiPlatStyle;
        if(el.value)n.platformStyleMap[pk]=el.value;else delete n.platformStyleMap[pk];
        touch();
      });

      if($('nai-bot-select'))$('nai-bot-select').onchange=e=>{naiSelectedBotId=e.target.value;renderNaiTab();};
      if($('nai-load-cur-bot'))$('nai-load-cur-bot').onclick=async()=>{
        try{
          const ch=typeof API.getCharacter==='function'?await API.getCharacter():null;
          if(!ch){msg('현재 열려 있는 봇이 없습니다.');return;}
          const bid=botIdentity(ch);if(!bid){msg('봇 ID를 확인할 수 없습니다.');return;}
          if(!n.botProfiles[bid]){
            n.botProfiles[bid]={botName:String(ch.name||bid),characters:[{id:'main_'+Date.now().toString(36),role:'main',name:String(ch.name||'메인 캐릭터'),aliases:[],prompt:'',negative:'',mode:'auto',references:[]}]};
            touch();
          }
          naiSelectedBotId=bid;renderNaiTab();msg(`현재 봇(${ch.name||bid}) 프로필을 불러왔습니다.`);
        }catch(err){msg('봇 불러오기 실패: '+(err?.message||err));}
      };
      if($('nai-add-char-btn'))$('nai-add-char-btn').onclick=()=>{
        const prof=n.botProfiles?.[naiSelectedBotId];if(!prof)return;
        prof.characters.push({id:'ch_'+Date.now().toString(36),role:'extra',name:'새 인물',aliases:[],prompt:'',negative:'',mode:'auto',references:[]});
        touch();renderNaiTab();
      };
      root.querySelectorAll('[data-nai-char-del]').forEach(el=>el.onclick=()=>{
        const prof=n.botProfiles?.[naiSelectedBotId];if(!prof)return;
        prof.characters.splice(Number(el.dataset.naiCharDel),1);touch();renderNaiTab();
      });
      root.querySelectorAll('[data-nai-ch-f]').forEach(el=>el.onchange=()=>{
        const prof=n.botProfiles?.[naiSelectedBotId];const ch=prof?.characters?.[Number(el.dataset.naiChI)];
        if(!ch)return;
        const f=el.dataset.naiChF;
        if(f==='aliases')ch.aliases=el.value.split(/[,，]/).map(s=>s.trim()).filter(Boolean);
        else ch[f]=el.value;
        touch();
      });
      root.querySelectorAll('[data-nai-ref-avatar]').forEach(el=>el.onclick=async()=>{
        const prof=n.botProfiles?.[naiSelectedBotId];const ch=prof?.characters?.[Number(el.dataset.naiRefAvatar)];
        if(!ch)return;
        try{
          const cur=typeof API.getCharacter==='function'?await API.getCharacter():null;
          const imgRef=cur?.image;
          if(!imgRef){msg('현재 봇에 아바타 이미지가 없습니다.');return;}
          let dataUri='';
          if(/^data:image\//i.test(String(imgRef))){dataUri=String(imgRef);}
          else if(typeof API.readAsset==='function'){
            const bytes=await API.readAsset(imgRef);
            if(bytes)dataUri='data:image/png;base64,'+naiBytesToBase64(new Uint8Array(bytes));
          }
          if(!dataUri){msg('봇 아바타 이미지를 읽을 수 없습니다. 파일 업로드를 이용해 주세요.');return;}
          if(!Array.isArray(ch.references))ch.references=[];
          if(ch.references.length>=4){msg('인물당 최대 4개의 레퍼런스만 등록할 수 있습니다.');return;}
          ch.references.push({id:'ref_'+Date.now().toString(36),label:'봇 아바타',dataUri,type:'character&style',preferSameOutfit:false,strength:1.0,fidelity:0.6});
          touch();renderNaiTab();msg('봇 아바타를 레퍼런스로 가져왔습니다.');
        }catch(err){msg('아바타 가져오기 실패: '+(err?.message||err));}
      });
      root.querySelectorAll('[data-nai-ref-upload]').forEach(el=>el.onchange=e=>{
        const file=e.target.files?.[0];if(!file)return;
        const prof=n.botProfiles?.[naiSelectedBotId];const ch=prof?.characters?.[Number(el.dataset.naiRefUpload)];
        if(!ch)return;
        if((ch.references||[]).length>=4){msg('인물당 최대 4개의 레퍼런스만 등록할 수 있습니다.');return;}
        const reader=new FileReader();
        reader.onload=()=>{
          if(typeof reader.result==='string'){
            if(!Array.isArray(ch.references))ch.references=[];
            ch.references.push({id:'ref_'+Date.now().toString(36),label:file.name.slice(0,40),dataUri:reader.result,type:'character&style',preferSameOutfit:false,strength:1.0,fidelity:0.6});
            touch();renderNaiTab();
          }
        };
        reader.readAsDataURL(file);
      });
      root.querySelectorAll('[data-nai-ref-f]').forEach(el=>el.onchange=()=>{
        const prof=n.botProfiles?.[naiSelectedBotId];
        const rf=prof?.characters?.[Number(el.dataset.naiChI)]?.references?.[Number(el.dataset.naiRefI)];
        if(!rf)return;
        const f=el.dataset.naiRefF;
        if(f==='preferSameOutfit')rf[f]=!!el.checked;
        else if(f==='strength'||f==='fidelity')rf[f]=Number(el.value);
        else rf[f]=el.value;
        touch();if(f==='strength'||f==='fidelity')renderNaiTab();
      });
      root.querySelectorAll('[data-nai-ref-del]').forEach(el=>el.onclick=()=>{
        const [ci,ri]=el.dataset.naiRefDel.split(':').map(Number);
        const prof=n.botProfiles?.[naiSelectedBotId];
        if(prof?.characters?.[ci]?.references){prof.characters[ci].references.splice(ri,1);touch();renderNaiTab();}
      });

      if($('nai-log-search'))$('nai-log-search').oninput=renderNaiLogsView;
      if($('nai-log-plat'))$('nai-log-plat').onchange=renderNaiLogsView;
      if($('nai-log-refresh'))$('nai-log-refresh').onclick=renderNaiLogsView;
      if($('nai-log-prune'))$('nai-log-prune').onclick=async()=>{
        await naiPruneVault(n.maxLogCount||200);await renderNaiLogsView();msg('오래된 로그를 정리했습니다.');
      };
      if($('nai-log-export'))$('nai-log-export').onclick=()=>{
        const json=typeof naiExportLogsJson==='function'?naiExportLogsJson():'[]';
        const blob=new Blob([json],{type:'application/json'});const url=URL.createObjectURL(blob);
        const a=document.createElement('a');a.href=url;a.download='cnui_nai_logs.json';document.body.appendChild(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),3000);
      };
      if($('nai-log-clear'))$('nai-log-clear').onclick=async()=>{
        if(!window.confirm('생성된 NovelAI 로그와 로컬 이미지 캐시를 모두 삭제할까요?'))return;
        await naiClearLogs();await renderNaiLogsView();msg('모든 생성 로그를 삭제했습니다.');
      };

      bindVal('nai-ui-excl',el=>{n.uiExclusionNegative=!!el.checked;});
      bindVal('nai-ui-excl-custom',el=>{n.uiExclusionCustom=el.value.trim().slice(0,800);});
      bindVal('nai-p-steps',el=>{n.params.steps=Math.min(50,Math.max(1,Math.round(Number(el.value)||24)));});
      bindVal('nai-p-cfg',el=>{n.params.cfgScale=Math.min(15,Math.max(1,Number(el.value)||4.0));});
      bindVal('nai-p-rescale',el=>{n.params.cfgRescale=Math.min(1,Math.max(0,Number(el.value)||0.5));});
      bindVal('nai-p-sampler',el=>{n.params.sampler=el.value;});
      bindVal('nai-p-sched',el=>{n.params.scheduler=el.value;});
      bindVal('nai-max-logs',el=>{n.maxLogCount=Math.min(1000,Math.max(20,Math.round(Number(el.value)||200)));});
      bindVal('nai-p-varplus',el=>{n.params.varPlus=!!el.checked;});
    }

    async function renderNaiLogsView(){
      const statsBox=$('nai-vault-stats'),listEl=$('nai-log-list');
      if(!statsBox||!listEl)return;
      try{
        const st=typeof naiGetVaultStats==='function'?naiGetVaultStats():{count:0,totalBytes:0};
        const mb=(Number(st.totalBytes||0)/1048576).toFixed(2);
        statsBox.textContent=`저장된 삽화: ${st.count||0}장 · 총 용량: ${mb} MB · 메모리 LRU 캐시 활성`;
        const q=String($('nai-log-search')?.value||'').trim();
        const plat=String($('nai-log-plat')?.value||'').trim();
        const logs=typeof naiListLogs==='function'?naiListLogs({search:q,platform:plat}):[];
        if(!logs.length){listEl.innerHTML='<p class="cn-hint">조건에 맞는 생성 로그가 없습니다.</p>';return;}
        const styleNameMap=new Map([...(Array.isArray(NAI_BUILTIN_STYLES)?NAI_BUILTIN_STYLES:[]),...(Array.isArray(draft.nai?.customStyles)?draft.nai.customStyles:[])].map(s=>[s.id,s.name]));
        listEl.innerHTML=logs.slice(0,60).map(l=>{
          const resolvedStyle=l.styleName||styleNameMap.get(l.styleId)||l.styleId||'기본';
          const descText=typeof l.desc==='string'?l.desc.trim():'';
          return `<div class="cn-nai-log-card" data-log-id="${esc(l.id)}">
          <div class="cn-nai-log-thumb" data-log-thumb="${esc(l.slotKey)}"><span class="cn-hint">미리보기 로딩...</span></div>
          <div class="cn-nai-log-body">
            <div><b>${esc(l.platform||'general')}</b> · ${esc(l.modelKey||'')} · ${l.width||0}×${l.height||0} · ${esc((l.format||'webp').toUpperCase())} (${Math.round((l.byteLength||0)/1024)}KB)</div>
            <div>그림체: <b>${esc(resolvedStyle)}</b> · 시드: <b>${esc(l.seed||'-')}</b></div>
            ${descText?`<div style="font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(descText)}">장면: ${esc(descText.slice(0,85))}</div>`:''}
            <div class="cn-hint" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(l.prompt||'')}">${esc((l.prompt||'').slice(0,90))}</div>
            <div class="cn-row" style="margin-top:auto;padding-top:4px">
              <button type="button" class="cn-sp-outline-btn sm" data-log-dl="${esc(l.slotKey)}">다운로드</button>
              <button type="button" class="cn-sp-outline-btn sm" data-log-regen="${esc(l.id)}">재생성</button>
              <button type="button" class="cn-sp-outline-btn danger sm" data-log-del="${esc(l.id)}">삭제</button>
            </div>
          </div>
        </div>`;}).join('');
        listEl.querySelectorAll('[data-log-thumb]').forEach(async holder=>{
          const item=typeof naiLoadSlotImage==='function'?await naiLoadSlotImage(holder.dataset.logThumb):null;
          if(item&&item.dataUri)holder.innerHTML=`<img src="${esc(item.dataUri)}" alt="">`;
          else holder.innerHTML='<span class="cn-hint">이미지 없음</span>';
        });
        listEl.querySelectorAll('[data-log-dl]').forEach(btn=>btn.onclick=async()=>{
          const item=await naiLoadSlotImage(btn.dataset.logDl);
          if(!item||!item.dataUri){msg('다운로드할 이미지가 없습니다.');return;}
          const a=document.createElement('a');a.href=item.dataUri;a.download=`${btn.dataset.logDl}.${item.format||'webp'}`;
          document.body.appendChild(a);a.click();a.remove();
        });
        listEl.querySelectorAll('[data-log-regen]').forEach(btn=>btn.onclick=async()=>{
          if(!cnuiNaiRuntimeEnabled()){msg('NovelAI 기능과 API 키를 먼저 활성화·적용하세요.');return;}
          await naiRegenerateLogById(btn.dataset.logRegen);msg('해당 슬롯의 재생성을 대기열에 추가했습니다.');
        });
        listEl.querySelectorAll('[data-log-del]').forEach(btn=>btn.onclick=async()=>{
          await naiDeleteLog(btn.dataset.logDel);await renderNaiLogsView();msg('로그를 삭제했습니다.');
        });
      }catch(err){statsBox.textContent='로그 조회 실패: '+(err?.message||err);}
    }

    function selectPlatformSubtab(pageKey){
      root.querySelectorAll('[data-subtab]').forEach(b=>{
        const on=b.dataset.subtab===pageKey;
        b.classList.toggle('active',on);
        b.setAttribute('aria-selected',on?'true':'false');
      });
      root.querySelectorAll('[data-platform-page]').forEach(el=>{
        el.hidden=el.dataset.platformPage!==pageKey;
      });
    }

    function selectTab(name){
      if(!root.querySelector(`[data-panel="${name}"]`))return;
      root.setAttribute('data-cn-tab',name);
      const copy=CNUI_TAB_HEADER_COPY[name]||CNUI_TAB_HEADER_COPY.general;
      if($('cnui-settings-title'))$('cnui-settings-title').textContent=copy.title;
      if($('cnui-settings-subtitle'))$('cnui-settings-subtitle').textContent=copy.subtitle;
      root.querySelectorAll('[data-tab]').forEach(b=>{
        const on=b.dataset.tab===name;
        b.classList.toggle('active',on);
        b.setAttribute('aria-selected',on?'true':'false');
        b.tabIndex=on?0:-1;
      });
      root.querySelectorAll('[data-panel]').forEach(el=>{el.hidden=el.dataset.panel!==name;});
      if(name==='misc')ensureVenusTabReady();
      if(name==='nai')ensureNaiTabReady();
      if(name==='platforms'&&!loreTokensEnriched){
        loreTokensEnriched=true;
        enrichLoreCapsTokens(loreCaps,loreContentById).catch(()=>{});
      }
      window.scrollTo(0,0);
    }

    root.querySelectorAll('[data-tab]').forEach(b=>{b.onclick=()=>selectTab(b.dataset.tab);});
    root.querySelectorAll('[data-subtab]').forEach(b=>{b.onclick=()=>selectPlatformSubtab(b.dataset.subtab);});
    if($('goto-advanced-btn'))$('goto-advanced-btn').onclick=()=>selectTab('advanced');
    if($('goto-platforms-btn'))$('goto-platforms-btn').onclick=()=>selectTab('platforms');

    const hostSelector=$('cnui-host-choice');
    const updateHostPanel=()=>{
      if(!hostSelector)return;
      const autodetected=hostDetection.kind!=='unknown';
      hostSelector.disabled=autodetected;
      hostSelector.value=autodetected?'auto':hostPreference;
      $('cnui-host-status').textContent=hostStateLabel();
      $('cnui-host-explanation').textContent=hostDetection.reason+' '+(autodetected?'런타임에서 자동 인식되었습니다.':'환경 선택 전에는 DB 쓰기를 중단합니다.');
    };
    updateHostPanel();
    if(hostSelector)hostSelector.onchange=async()=>{
      const previous=hostPreference,choice=hostSelector.value;
      if(hostDetection.kind!=='unknown'){updateHostPanel();return;}
      if(choice==='pocketrisu'&&!window.confirm('현재 설치 환경이 PocketRisu임을 직접 확인했습니까?\n이 선택은 RisuAI의 dbWrite 거부에 대한 자동 우회 경로가 아닙니다.')){updateHostPanel();return;}
      try{
        await API.pluginStorage.setItem(CNUI_HOST_PREF_KEY,choice);
        hostPreference=choice;pocketLoreSessionConsent=false;updateHostPanel();
        msg('실행 환경 저장: '+hostStateLabel());
      }catch(error){hostPreference=previous;updateHostPanel();msg('실행 환경 저장 실패: '+(error?.message||error));}
    };

    async function commitDraftChanges({quiet=false}={}){
      if(committingDraft)return false;
      const diff=refreshPendingBar();
      if(diff.count===0)return true;
      committingDraft=true;
      const applyBtn=$('cnui-apply-changes');
      if(applyBtn)applyBtn.disabled=true;
      try{
        const authWasDirty=naiAuthDirty;
        if(naiAuthDirty&&naiAuthDraft&&typeof naiSaveAuth==='function'){
          await naiSaveAuth(naiAuthDraft);
          naiAuthDirty=false;
        }
        withDraft(()=>syncGroupSelections());
        config=cloneConfig(draft);
        invalidateDisplayCache();
        await API.pluginStorage.setItem('cnui.settings',config);
        if(diff.cssNeedsUpdate){
          if(config.enabled&&config.autoRuntimeCss)await applyRuntimeStyle();
          else await removeRuntimeStyle();
        }
        if(diff.loreNeedsSync||authWasDirty){
          await queueLoreSync();
          if($('lorestatus'))$('lorestatus').textContent=loreSyncState;
        }
        await refreshHostSettingTitle(lastCssSnapshot?.report||null);
        refreshPendingBar();
        updateStatus();
        if(naiTabReady){
          await refreshNaiLoreStatus();
          renderNaiTab();
        }
        if(!quiet)msg(`변경 사항 ${diff.count}건을 일괄 적용했습니다.`);
        return true;
      }catch(error){
        msg('설정 일괄 적용 실패: '+(error?.message||String(error)));
        return false;
      }finally{
        committingDraft=false;
        if(applyBtn)applyBtn.disabled=false;
      }
    }

    function syncQuickCategoryCheckboxes(){
      const catOnDraft=g=>Object.values(draft.groups[g]||{}).some(Boolean);
      root.querySelectorAll('[data-quick-cat]').forEach(el=>{
        const c=el.dataset.quickCat;
        if(c==='streaming')el.checked=catOnDraft('streaming');
        else if(c==='community_social')el.checked=catOnDraft('community')||catOnDraft('social');
        else if(c==='messenger')el.checked=catOnDraft('messenger');
        else if(c==='mobile')el.checked=catOnDraft('mobile')||catOnDraft('pass')||!!draft.platformSelections.music||!!draft.platformSelections.dating;
        else if(c==='commerce')el.checked=catOnDraft('commerce')||catOnDraft('mail')||catOnDraft('darkweb');
        else if(c==='portal')el.checked=catOnDraft('portal')||catOnDraft('media')||catOnDraft('work')||catOnDraft('system')||catOnDraft('broadcast')||!!draft.platformSelections.videocall||!!draft.platformSelections.market||!!draft.platformSelections.files||!!draft.platformSelections.esports||!!draft.platformSelections.campus;
        else if(c==='adult')el.checked=!!(draft.platformSelections.pornhub||draft.platformSelections.rplay||draft.platformSelections.onlyfans||draft.platformSelections.patreon);
      });
    }

    function syncUiFromDraft(){
      withDraft(()=>syncGroupSelections());
      for(const key of ['enabled','legacy','avoidLegacyModule','svgBadges','socialAvatars','atmosphere','ultraLight','autoRuntimeCss','fullCssCompat','venusBlessing']){
        if($(key))$(key).checked=!!draft[key];
      }
      if($('uiTheme'))$('uiTheme').value=draft.uiTheme||'spotify';
      applyThemePreview(draft.uiTheme||'spotify');
      if($('mode'))$('mode').value=draft.mode;
      if($('messengerTimeMode'))$('messengerTimeMode').value=draft.messengerTimeMode;
      if($('deviceViewMode'))$('deviceViewMode').value=draft.deviceViewMode||'auto';
      if($('bot-summary'))$('bot-summary').textContent=`현재 봇: ${currentBot?.name||'선택되지 않음'} · 허용 봇 ${draft.allowedBots.length}개`;
      if($('lorestatus'))$('lorestatus').textContent=loreSyncState;
      root.querySelectorAll('[data-real-names]').forEach(el=>{el.checked=!!draft.realNames[el.dataset.realNames];});
      root.querySelectorAll('[data-custom-name]').forEach(el=>{
        const id=el.dataset.customName,field=el.dataset.nameField;
        el.value=String(draft.customNames?.[id]?.[field]||'');
      });
      syncQuickCategoryCheckboxes();
      syncVvfxInputs();
      refreshPlatformUI();
      updateHostPanel();
      updateStatus();
      refreshPendingBar();
    }

    function updateDraftLocal(mutator){
      mutator();
      withDraft(()=>syncGroupSelections());
      syncQuickCategoryCheckboxes();
      refreshPlatformUI();
      updateStatus();
      refreshPendingBar();
    }

    async function closeSettingsModal(){
      if(refreshPendingBar().count>0){
        await commitDraftChanges({quiet:true});
      }
      cnuiSettingsModalOpen=false;
      await API.hideContainer();
      cnuiMenuBadge.scheduleSync();
    }

    if($('cnui-apply-changes'))$('cnui-apply-changes').onclick=()=>commitDraftChanges();
    if($('cnui-discard-changes'))$('cnui-discard-changes').onclick=()=>{
      draft=cloneConfig(config);
      naiAuthDraft=null;naiAuthDirty=false;
      syncUiFromDraft();
      if(naiTabReady)ensureNaiTabReady(true);
      msg('적용 전 변경 사항을 되돌렸습니다.');
    };
    $('close').onclick=()=>closeSettingsModal();

    if(!cnuiKeydownBound){
      cnuiKeydownBound=true;
      document.addEventListener('keydown',ev=>{
        if(!ev||String(ev.key||'').toLowerCase()!=='escape'||!cnuiSettingsModalOpen)return;
        if($('cnui-reload-modal')&&!$('cnui-reload-modal').hidden){$('cnui-reload-modal').hidden=true;return;}
        if($('cnui-manual-modal')&&!$('cnui-manual-modal').hidden){closeManual();return;}
        if($('cnui-wizard')&&!$('cnui-wizard').hidden){dismissWizard();return;}
        closeSettingsModal();
      });
    }

    if($('uiTheme'))$('uiTheme').onchange=e=>{
      const nextTheme=e.target.value;
      draft.uiTheme=nextTheme;
      applyThemePreview(nextTheme);
      refreshPendingBar();
    };
    for(const key of ['enabled','legacy','avoidLegacyModule','svgBadges','socialAvatars','atmosphere','ultraLight','autoRuntimeCss','fullCssCompat']){
      if(!$(key))continue;
      $(key).onchange=e=>{
        const value=!!e.target.checked;
        updateDraftLocal(()=>{
          draft[key]=value;
          if(key==='atmosphere')draft.loreChoiceMode='legacy';
        });
      };
    }
    $('mode').onchange=e=>updateDraftLocal(()=>{draft.mode=e.target.value;});
    if($('messengerTimeMode'))$('messengerTimeMode').onchange=e=>updateDraftLocal(()=>{draft.messengerTimeMode=e.target.value;});
    if($('deviceViewMode'))$('deviceViewMode').onchange=e=>updateDraftLocal(()=>{draft.deviceViewMode=e.target.value;});

    function setCategoryPresetOn(targetCfg, cat, on){
      const pageMap={streaming:'video',community_social:'social',messenger:'dm',mobile:'mobile',commerce:'commerce',portal:'portal',adult:'adult'};
      const targetPage=pageMap[cat];
      if(!targetPage)return;
      for(const id of PLATFORM_IDS)if(PLATFORM_INDEX[id].page===targetPage&&PLATFORM_INDEX[id].flag!=='fixed'&&PLATFORM_INDEX[id].route)targetCfg.platformSelections[id]=on;
    }
    root.querySelectorAll('[data-quick-cat]').forEach(el=>el.onchange=()=>updateDraftLocal(()=>{
      setCategoryPresetOn(draft,el.dataset.quickCat,el.checked);
    }));

    function openReloadModal(reasonText){
      if($('cnui-reload-banner'))$('cnui-reload-banner').hidden=false;
      if($('reload-modal-reason')&&reasonText)$('reload-modal-reason').textContent=reasonText;
      if($('cnui-reload-modal'))$('cnui-reload-modal').hidden=false;
    }
    async function triggerReloadOrWarn(){
      const reloading=await closePanelsAndReload();
      if(!reloading){
        const w='호스트 보안 샌드박스에서 자동 새로고침이 차단되었습니다.\n지금 바로 키보드 F5 (브라우저 새로고침) 또는 RisuAI / PocketRisu 앱을 재시작해 주세요!';
        openReloadModal(w);
        msg('자동 새로고침 차단됨 — F5를 눌러 새로고침해 주세요!');
      }
    }
    if($('cnui-reload-top'))$('cnui-reload-top').onclick=triggerReloadOrWarn;
    if($('reload-banner-now'))$('reload-banner-now').onclick=triggerReloadOrWarn;
    if($('reload-modal-now'))$('reload-modal-now').onclick=triggerReloadOrWarn;
    if($('reload-modal-ok'))$('reload-modal-ok').onclick=()=>{if($('cnui-reload-modal'))$('cnui-reload-modal').hidden=true;};

    $('quick-auto-css').onclick=async()=>{
      const btn=$('quick-auto-css');btn.disabled=true;
      try{
        if(activeHost().kind==='risuai'&&!cnuiGrantedPerms.has('dbWrite')){
          await requestAllCnuiPermissions('디자인 CSS 자동 적용',{requireDbWrite:true});
        }
        if(countDraftDiff(config,draft).count>0)await commitDraftChanges({quiet:true});
        const res=await autoInstallCss({userConfirmed:true});
        msg(res.message);
        await scanQuickStatus();
        if($('css-settings')?.open)await scan();
        if(res.needsReload || res.mode==='customCSS'){
          openReloadModal(res.message+'\n\n지금 바로 새로고침(F5)하거나 RisuAI/PocketRisu를 재시작해야 새 디자인 CSS가 반영됩니다.');
        }
      }catch(error){msg('CSS 자동 적용 실패: '+(error?.message||String(error)));}
      finally{btn.disabled=false;}
    };
    $('quick-auto-lore').onclick=async()=>{
      const btn=$('quick-auto-lore');btn.disabled=true;
      try{
        if(activeHost().kind==='risuai'&&!cnuiGrantedPerms.has('dbWrite')){
          await requestAllCnuiPermissions('로어북 자동 설치',{requireDbWrite:true});
        }
        if(countDraftDiff(config,draft).count>0)await commitDraftChanges({quiet:true});
        if(activeHost().kind==='pocketrisu'&&!pocketLoreSessionConsent){
          if(!window.confirm('PocketRisu에 창냄 로어북을 설치/동기화할까요?\n기존 창냄 로어북이 있으면 버전을 확인해 중복 생성하지 않고 안전하게 동기화합니다.'))return;
          pocketLoreSessionConsent=true;
        }
        const res=await installOrUpgradeLoreModule({userConfirmed:true});
        $('lorestatus').textContent=res.message;
        msg(res.message);
        updateStatus();
        if($('adv-lore-viewer')?.open)await renderLoreViewer();
      }catch(error){msg('로어북 자동 설치 실패: '+(error?.message||String(error)));}
      finally{btn.disabled=false;}
    };

    let loreViewerData=null;
    function drawLoreEntries(){
      const listEl=$('lore-viewer-list');if(!listEl||!loreViewerData)return;
      const q=String($('lore-viewer-search')?.value||'').trim().toLowerCase();
      const f=$('lore-viewer-filter')?.value||'all';
      const filtered=(loreViewerData.entries||[]).filter(e=>{
        if(f==='S'&&e.kind!=='S')return false;
        if(f==='R'&&e.kind!=='R')return false;
        if(f==='active'&&!e.active)return false;
        if(f==='inactive'&&e.active)return false;
        if(!q)return true;
        return (e.comment+'\n'+e.key+'\n'+e.content).toLowerCase().includes(q);
      });
      if(!filtered.length){listEl.innerHTML='<p class="cn-hint" style="padding:10px">조건에 맞는 로어북 항목이 없습니다.</p>';return;}
      listEl.innerHTML=filtered.slice(0,300).map(e=>`<details class="cn-lore-entry"><summary><span class="cn-lore-tag ${e.kind==='R'?'kind-r':''}">${e.kind}</span><span class="cn-lore-tag ${e.active?'':'off'}">${e.active?'활성':'비활성'}</span><strong>#${e.index} ${esc(e.comment)}</strong></summary><div class="cn-lore-body"><div><b>키워드:</b> ${esc(e.key||'(없음)')} · <b>상시활성:</b> ${e.alwaysActive?'예':'아니오'}</div><pre>${esc(e.content)}</pre></div></details>`).join('');
    }
    async function renderLoreViewer(){
      const box=$('lore-diag-box');if(!box)return;
      loreViewerData=await inspectLorebookForViewer();
      const d=loreViewerData;
      const nativeInfo=d.nativeCount===null?'미조회':`${d.nativeCount}개`;
      box.textContent=`호스트: ${d.host} | 상태: ${d.installed?'설치됨':'미설치'} (${d.via})\n모듈: ${d.moduleName} (ID: ${d.moduleId||'-'} · v${d.version||'?'})\n연결: ${d.linkedText} | 활성 S ${d.syntaxCount} / R ${d.realismCount} | 채팅 원시 엔트리: ${nativeInfo}${d.error?'\n오류: '+d.error:''}`;
      drawLoreEntries();
    }
    if($('lore-viewer-search'))$('lore-viewer-search').oninput=drawLoreEntries;
    if($('lore-viewer-filter'))$('lore-viewer-filter').onchange=drawLoreEntries;
    if($('lore-viewer-refresh'))$('lore-viewer-refresh').onclick=renderLoreViewer;
    if($('adv-lore-viewer'))$('adv-lore-viewer').addEventListener('toggle',()=>{if($('adv-lore-viewer').open&&!loreViewerData)renderLoreViewer();});
    if($('lore-download-risum'))$('lore-download-risum').onclick=()=>{
      try{
        const bytes=buildRisumBlobBytes();
        const blob=new Blob([bytes],{type:'application/octet-stream'});
        const url=URL.createObjectURL(blob);
        const a=document.createElement('a');a.href=url;a.download=`창냄_로어북_v${CNUI_LORE_VERSION}.risum`;
        document.body.appendChild(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),4000);
        msg('창냄 v'+CNUI_LORE_VERSION+' .risum 파일을 생성했습니다.');
      }catch(error){msg('.risum 파일 생성 실패: '+(error?.message||error));}
    };

    const vvfxSample="[비너스 신성 중계 CHAT|128]\n[비너스: 후후, 내 귀여운 용사님들~ 오늘도 아름다운 밤을 피워볼까요?]\n[모리안: 전장의 까마귀가 지켜보고 있다.]\n[아테나: 냉정하게 진형을 유지하십시오.]\n[토르: 크하하! 시원하게 뚫릴 텐데!]";
    const fmtVvfxInput=(ms,unit)=>unit==='ms'?String(ms):String(Number((ms/1000).toFixed(3)));
    let venusPreviewPinCursor=0;
    const rerenderVvfxPreview=()=>{
      if(!venusTabReady)return;
      const box=$('venus-live-preview');
      if(box)withDraft(()=>{box.innerHTML=renderVenusChat(vvfxSample,'아르케이아',venusPreviewPinCursor);});
    };
    $('venusBlessing').onchange=e=>{
      updateDraftLocal(()=>{draft.venusBlessing=!!e.target.checked;});
    };
    if($('vvfx-next-pin'))$('vvfx-next-pin').onclick=()=>{venusPreviewPinCursor=(venusPreviewPinCursor+1)%VENUS_PINNED_NOTICES.length;rerenderVvfxPreview();};
    const parseVvfxField=(id,unit,fallback)=>{
      const raw=Number($(id)?.value);if(!Number.isFinite(raw))return fallback;if(raw<=0)return 0;
      const ms=unit==='ms'?raw:raw*1000;return Math.min(600000,Math.max(2000,Math.round(ms)));
    };
    const syncVvfxInputs=()=>{
      const v=draft.venusVfx;
      if($('venus-vfx-enabled'))$('venus-vfx-enabled').checked=!!v.enabled;
      if($('vvfx-unit'))$('vvfx-unit').value=v.unit;
      if($('vvfx-venus'))$('vvfx-venus').value=fmtVvfxInput(v.venusMs,v.unit);
      if($('vvfx-crow'))$('vvfx-crow').value=fmtVvfxInput(v.crowMs,v.unit);
      if($('vvfx-abyss'))$('vvfx-abyss').value=fmtVvfxInput(v.abyssMs,v.unit);
    };
    if($('vvfx-unit'))$('vvfx-unit').onchange=()=>{
      const prev=draft.venusVfx.unit,next=$('vvfx-unit').value==='ms'?'ms':'s';
      draft.venusVfx.venusMs=parseVvfxField('vvfx-venus',prev,draft.venusVfx.venusMs);
      draft.venusVfx.crowMs=parseVvfxField('vvfx-crow',prev,draft.venusVfx.crowMs);
      draft.venusVfx.abyssMs=parseVvfxField('vvfx-abyss',prev,draft.venusVfx.abyssMs);
      draft.venusVfx.unit=next;syncVvfxInputs();refreshPendingBar();rerenderVvfxPreview();
    };
    if($('venus-vfx-enabled'))$('venus-vfx-enabled').onchange=e=>{
      draft.venusVfx.enabled=!!e.target.checked;refreshPendingBar();rerenderVvfxPreview();
    };
    if($('vvfx-apply'))$('vvfx-apply').onclick=()=>{
      const u=$('vvfx-unit')?.value==='ms'?'ms':'s';draft.venusVfx.unit=u;
      draft.venusVfx.venusMs=parseVvfxField('vvfx-venus',u,38000);
      draft.venusVfx.crowMs=parseVvfxField('vvfx-crow',u,36000);
      draft.venusVfx.abyssMs=parseVvfxField('vvfx-abyss',u,42000);
      syncVvfxInputs();refreshPendingBar();rerenderVvfxPreview();
      msg('비너스 연출 주기를 미리보기에 반영했습니다. [변경 적용]을 누르면 저장됩니다.');
    };
    root.querySelectorAll('[data-vvfx-preset]').forEach(btn=>btn.onclick=()=>{
      const p=btn.dataset.vvfxPreset;draft.venusVfx.enabled=true;
      if(p==='default'){draft.venusVfx.venusMs=38000;draft.venusVfx.crowMs=36000;draft.venusVfx.abyssMs=42000;}
      else{const ms=Number(p)||36000;draft.venusVfx.venusMs=ms;draft.venusVfx.crowMs=ms;draft.venusVfx.abyssMs=ms;}
      syncVvfxInputs();refreshPendingBar();rerenderVvfxPreview();
    });

    function refreshPlatformUI(){
      withDraft(()=>{
        root.querySelectorAll('[data-platform-page]').forEach(panel=>{
          panel.inert=false;
          const notice=panel.querySelector('[data-venus-pause]');if(notice)notice.hidden=true;
        });
        for(const id of PLATFORM_IDS){
          const item=PLATFORM_INDEX[id],row=root.querySelector(`[data-platform-row="${id}"]`);
          if(!row)continue;
          const platform=row.querySelector('[data-platform]');platform.checked=selectedPlatform(id);platform.disabled=item.flag==='fixed';
          const lore=row.querySelector('[data-lore-choice]');
          if(lore){lore.checked=!!loreCaps[id]?.entryIds?.length&&effectiveLoreChoice(id);lore.disabled=!selectedPlatform(id)||!loreCaps[id]?.entryIds?.length||item.flag==='fixed';}
          const fields=row.querySelector('[data-custom-panel]');if(fields)fields.hidden=config.realNames[item.page]!==false;
          const warning=row.querySelector('[data-name-warning]');if(warning){warning.textContent=validateCustomName(item,config.customNames[id])||'로어북 및 출력 헤더에 사용자 이름을 연결합니다.';warning.hidden=config.realNames[item.page]!==false;}
        }
        const dcLore=root.querySelector('[data-lore-dc-family]');
        if(dcLore){dcLore.checked=!!loreCaps.dcfamily?.entryIds?.length&&effectiveDcFamilyLoreChoice();dcLore.disabled=!loreCaps.dcfamily?.entryIds?.length;}
        for(const [page,sections] of Object.entries(PLATFORM_PAGES)){
          const candidates=sections.flatMap(s=>s.items).map(([id])=>PLATFORM_INDEX[id]).filter(item=>item.flag!=='fixed');
          const label=`${candidates.filter(item=>selectedPlatform(item.id)).length}/${candidates.length}`;
          const text=$('count-'+page);if(text)text.textContent=label;
          const badge=root.querySelector(`[data-tab-count="${page}"]`);if(badge)badge.textContent=label;
          for(const section of sections){
            const nested=page==='social'&&section.key==='kr-social'?sections.find(s=>s.key==='dc-galleries')?.items||[]:[];
            const items=[...section.items,...nested].map(([id])=>PLATFORM_INDEX[id]).filter(item=>item.flag!=='fixed');
            const el=root.querySelector(`[data-section-count="${page}:${section.key}"]`);
            if(el)el.textContent=`${items.filter(item=>selectedPlatform(item.id)).length}/${items.length}`;
          }
        }
      });
    }
    root.querySelectorAll('[data-platform]').forEach(el=>el.onchange=()=>updateDraftLocal(()=>{
      const item=PLATFORM_INDEX[el.dataset.platform];if(!item.route||item.flag==='fixed')return;
      draft.platformSelections[item.id]=el.checked;if(!el.checked)draft.loreChoices[item.id]=false;
    }));
    root.querySelectorAll('[data-lore-choice]').forEach(el=>el.onchange=()=>updateDraftLocal(()=>{
      const id=el.dataset.loreChoice;if(!loreCaps[id]?.entryIds?.length||!withDraft(()=>selectedPlatform(id)))return;
      withDraft(()=>useIndividualLoreChoices(loreCaps));draft.loreChoices[id]=el.checked;
    }));
    const dcLoreControl=root.querySelector('[data-lore-dc-family]');
    if(dcLoreControl)dcLoreControl.onchange=()=>updateDraftLocal(()=>{if(!loreCaps.dcfamily?.entryIds?.length)return;withDraft(()=>useIndividualLoreChoices(loreCaps));draft.loreChoices.dcFamily=dcLoreControl.checked;});
    root.querySelectorAll('[data-real-names]').forEach(el=>el.onchange=()=>updateDraftLocal(()=>{draft.realNames[el.dataset.realNames]=el.checked;}));
    root.querySelectorAll('[data-custom-name]').forEach(el=>el.onchange=()=>updateDraftLocal(()=>{const id=el.dataset.customName,key=el.dataset.nameField;if(!draft.customNames[id])draft.customNames[id]={ko:'',en:'',url:''};draft.customNames[id][key]=el.value.trim();}));
    root.querySelectorAll('[data-bulk]').forEach(el=>el.onclick=()=>updateDraftLocal(()=>{
      const [page,sectionKey]=el.dataset.bulkSection.split(':');const section=PLATFORM_PAGES[page].find(s=>s.key===sectionKey);
      if(sectionKey==='dc-galleries'&&el.dataset.bulk==='lore'){withDraft(()=>useIndividualLoreChoices(loreCaps));draft.loreChoices.dcFamily=true;}
      if(sectionKey==='dc-galleries'&&el.dataset.bulk==='off'){withDraft(()=>useIndividualLoreChoices(loreCaps));draft.loreChoices.dcFamily=false;}
      const targets=page==='social'&&sectionKey==='kr-social'?[...section.items,...(PLATFORM_PAGES.social.find(s=>s.key==='dc-galleries')?.items||[])]:section.items;
      for(const [id] of targets){
        const item=PLATFORM_INDEX[id];if(!item.route||item.flag==='fixed')continue;
        if(el.dataset.bulk==='all')draft.platformSelections[id]=true;
        else if(el.dataset.bulk==='off'){withDraft(()=>useIndividualLoreChoices(loreCaps));draft.platformSelections[id]=false;draft.loreChoices[id]=false;}
        else if(el.dataset.bulk==='lore'&&sectionKey!=='dc-galleries'&&withDraft(()=>selectedPlatform(id))&&loreCaps[id]?.entryIds?.length){withDraft(()=>useIndividualLoreChoices(loreCaps));draft.loreChoices[id]=true;}
      }
    }));

    if($('check-all-perms'))$('check-all-perms').onclick=async()=>{
      const btn=$('check-all-perms');btn.disabled=true;
      try{
        const permRes=await requestAllCnuiPermissions('권한 4종 사전 확인',{requireDbWrite:false,forceHide:true});
        const summary=`DB 읽기:${permRes.dbRead?'허용':'거부'} · 화면 제어:${permRes.mainDom?'허용':'거부'} · 스크립트 훅:${permRes.replacer?'허용':'거부'} · DB 쓰기:${permRes.dbWrite?'허용':'거부'}`;
        msg(permRes.denied.length?`권한 확인 완료 (일부 미허용: ${permRes.denied.join(', ')}) — ${summary}`:`권한 4종 모두 허용됨 — ${summary}`);
        await scanQuickStatus();
      }catch(error){msg('권한 확인 실패: '+(error?.message||String(error)));}
      finally{btn.disabled=false;}
    };
    $('loresync').onclick=async()=>{
      const btn=$('loresync');btn.disabled=true;
      try{
        if(countDraftDiff(config,draft).count>0)await commitDraftChanges({quiet:true});
        const host=activeHost();if(host.kind==='unknown')throw new Error('실행 환경을 먼저 선택해 주세요.');
        if(host.kind==='pocketrisu'&&!pocketLoreSessionConsent){
          if(!window.confirm('PocketRisu 로어북 내부 S/R 항목을 동기화하시겠습니까?'))return;
          pocketLoreSessionConsent=true;
        }
        await queueLoreSync();$('lorestatus').textContent=loreSyncState;
        updateStatus();msg('로어북 내부 S/R 항목 동기화를 완료했습니다.');
      }catch(error){msg('로어북 동기화 실패: '+(error?.message||String(error)));}
      finally{btn.disabled=false;}
    };
    $('allowbot').onclick=async()=>{
      const bot=await getBot();currentBot=bot;
      if(!bot?.id){msg('현재 선택된 봇이 없습니다.');return;}
      const keys=new Set([bot.id,bot.name].filter(Boolean));
      draft.allowedBots=draft.allowedBots.some(k=>keys.has(k))?draft.allowedBots.filter(k=>!keys.has(k)):[...draft.allowedBots,bot.id];
      $('bot-summary').textContent=`현재 봇: ${bot.name} · 허용 봇 ${draft.allowedBots.length}개`;
      await commitDraftChanges({quiet:true});
      msg(`현재 봇(${bot.name}) 허용 상태를 저장했습니다.`);
    };

    function formatCssForViewer(css){return String(css||'').replace(/\r\n/g,'\n').replace(/\s*\{\s*/g,' {\n  ').replace(/;\s*/g,';\n  ').replace(/\s*\}\s*/g,'\n}\n').replace(/\n[ \t]*\n/g,'\n').trim();}
    function drawCssDiff(before,after){
      const a=formatCssForViewer(before).split('\n'),b=formatCssForViewer(after).split('\n');
      const freqA=new Map(),freqB=new Map();
      for(let i=0;i<a.length;i++){const x=a[i];const hit=freqA.get(x);freqA.set(x,hit===undefined?i:-1);}
      for(let i=0;i<b.length;i++){const x=b[i];const hit=freqB.get(x);freqB.set(x,hit===undefined?i:-1);}
      const matches=[];for(let i=0;i<a.length;i++){const x=a[i],j=freqB.get(x);if(freqA.get(x)===i&&j>=0)matches.push([i,j]);}
      const tails=[],tailIndices=[],previous=new Array(matches.length).fill(-1);
      for(let i=0;i<matches.length;i++){const t=matches[i][1];let lo=0,hi=tails.length;while(lo<hi){const m=(lo+hi)>>1;if(tails[m]<t)lo=m+1;else hi=m;}if(lo>0)previous[i]=tailIndices[lo-1];tails[lo]=t;tailIndices[lo]=i;}
      const anchors=[];if(tails.length){let k=tailIndices[tails.length-1];while(k>=0){anchors.push(matches[k]);k=previous[k];}anchors.reverse();}
      anchors.unshift([-1,-1]);anchors.push([a.length,b.length]);
      const changesA=[],changesB=[];
      const group=(arr,t,from,to)=>{if(to<=from)return;const prev=arr[arr.length-1];if(prev&&prev[0]===t&&prev[2]===from)prev[2]=to;else arr.push([t,from,to]);};
      for(let z=1;z<anchors.length;z++){const [ai,bi]=anchors[z-1],[aj,bj]=anchors[z];let i=ai+1,j=bi+1;while(i<aj&&j<bj&&a[i]===b[j]){group(changesA,'diff-equal',i,i+1);group(changesB,'diff-equal',j,j+1);i++;j++;}let ae=aj,be=bj;while(ae>i&&be>j&&a[ae-1]===b[be-1]){ae--;be--;}group(changesA,'diff-removed',i,ae);group(changesB,'diff-added',j,be);group(changesA,'diff-equal',ae,aj);group(changesB,'diff-equal',be,bj);if(aj<a.length){group(changesA,'diff-equal',aj,aj+1);group(changesB,'diff-equal',bj,bj+1);}}
      const draw=(id,lines,groups)=>{const el=$(id);el.textContent='';const frag=document.createDocumentFragment();for(const [name,from,to] of groups){const span=document.createElement('span');span.className=name;span.textContent=lines.slice(from,to).join('\n')+'\n';frag.appendChild(span);}el.appendChild(frag);};
      draw('css-before',a,changesA);draw('css-after',b,changesB);
      $('css-before-label').textContent='현재 테마 CSS · '+a.length.toLocaleString()+'줄';
      $('css-after-label').textContent='적용할 테마 CSS · '+b.length.toLocaleString()+'줄';
    }
    async function refreshCssPreview(snapshot=null){
      const x=snapshot||lastCssSnapshot||await scanCss({includeLegacyScope:false});
      lastCssSnapshot=x;
      try{
        cssPlan=await planCssChange(cssChoice,x);drawCssDiff(cssPlan.current,cssPlan.next);
        const title={'install':'설치 / 업데이트','remove':'삭제 / 제거','remove-legacy':'기존 1.1 CSS 정리','restore':'직전 백업 복원','compare':'변경 없이 비교'}[cssChoice];
        $('css-choice-note').textContent='선택: '+title+' · 적용 전까지 실제 CSS는 변경되지 않습니다.';
        $('css-plan-info').textContent=cssPlan.changed?`변경 예정 · 현재 ${fmt(cssPlan.current.length)}자 → 적용 ${fmt(cssPlan.next.length)}자`:'변경할 CSS가 없습니다.';
        $('css-apply').disabled=!cssPlan.changed||cssChoice==='compare';
      }catch(error){cssPlan=null;$('css-apply').disabled=true;$('css-plan-info').textContent='미리보기 불가: '+(error?.message||String(error));drawCssDiff(x.css,x.css);}
    }
    async function scanQuickStatus(){
      if(cssRefreshing)return null;cssRefreshing=true;
      try{
        const x=await scanCss({includeLegacyScope:false}),z=x.report;
        lastCssSnapshot=x;
        const activeKb=Math.round(getActiveBundledCss().length/1024);
        const modeTag=config.fullCssCompat?'전체 호환':'활성 경량 조립';
        const rtNote=runtimeCssStatus==='active'?'런타임 CSS 즉시 적용 중 (새로고침 불필요)':'런타임 주입 미사용/차단 ('+(runtimeCssError||'customCSS 모드')+')';
        const info=z.broken?'관리 마커 손상/중복 발견 — 자동 편집 중지':z.exists?(z.updated?'최신 디자인 CSS가 customCSS에 설치되어 있습니다.':'구버전 CSS가 설치되어 있습니다. 업데이트를 권장합니다.'):'customCSS에는 아직 설치되지 않았습니다.';
        $('scanstatus').textContent=rtNote+' · 활성 CSS 약 '+activeKb+' KB ('+modeTag+')\n'+info+' · 전체 '+fmt(z.oldLength)+'자';
        cssState=z.broken?'bad':z.exists?(z.updated?'good':'stale'):'warn';
        $('css-settings').dataset.state=(runtimeCssStatus==='active'||(z.exists&&!z.broken))?'good':'bad';
        $('css-removal-warning').hidden=!z.exists;
        updateStatus();
        await refreshHostSettingTitle(z);
        return x;
      }catch(error){
        cssPlan=null;$('css-apply').disabled=true;cssState=runtimeCssStatus==='active'?'good':'unknown';
        $('scanstatus').textContent=(runtimeCssStatus==='active'?'런타임 CSS 적용 중 · ':'')+'DB CSS 검사 불가: '+(error?.message||String(error));
        updateStatus();return null;
      }finally{cssRefreshing=false;}
    }
    async function scan(){
      const x=await scanQuickStatus();
      if(x)await refreshCssPreview(x);
      return x;
    }
    if($('css-settings'))$('css-settings').addEventListener('toggle',()=>{if($('css-settings').open)scan();});
    root.querySelectorAll('[data-css-choice]').forEach(b=>b.onclick=async()=>{cssChoice=b.dataset.cssChoice;root.querySelectorAll('[data-css-choice]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));await refreshCssPreview();});
    root.querySelectorAll('[data-css-scan]').forEach(b=>b.onclick=()=>{lastCssSnapshot=null;scan();});
    $('css-expand').onclick=()=>{const box=$('css-diff'),ex=box.dataset.expanded==='true';box.dataset.expanded=String(!ex);$('css-expand').setAttribute('aria-expanded',String(!ex));$('css-expand').textContent=ex?'확대':'축소';};
    $('css-apply').onclick=async()=>{
      if(!cssPlan||cssChoice==='compare'||!cssPlan.changed)return;
      if(!window.confirm('선택한 CSS 변경 작업을 customCSS에 적용할까요?'))return;
      const b=$('css-apply');b.disabled=true;
      try{
        const result=await commitCssPlan(cssPlan);msg(result);lastCssSnapshot=null;await refreshHostSettingTitle();
        const reloading=await closePanelsAndReload();
        if(!reloading){await scan();const w='CSS 저장 완료. 호스트 보안상 자동 새로고침이 차단되어 F5를 눌러주세요.';msg(w);$('css-plan-info').textContent=w;openReloadModal(w+'\n\n키보드 F5를 누르거나 RisuAI / PocketRisu를 재시작해 주세요.');}
      }catch(error){msg('CSS 변경 실패: '+(error?.message||String(error)));await scan();}
      finally{b.disabled=false;}
    };

    function wizardNotice(message){if($('cnui-wizard').hidden)return;const f=$('wizard-feedback');f.textContent=message;f.hidden=false;}
    function showWizardStep(step){
      $('wizard-feedback').hidden=true;
      wizardStep=Math.max(0,Math.min(wizardSteps.length-1,step));
      wizardSteps.forEach((el,i)=>{el.hidden=i!==wizardStep;});
      root.querySelectorAll('[data-wizard-progress]').forEach((el,i)=>{
        el.dataset.stepState=i===wizardStep?'active':i<wizardStep?'done':'';
      });
      $('wizard-back').hidden=wizardStep===0;
      $('wizard-next').hidden=wizardStep===wizardSteps.length-1;
      $('wizard-finish').hidden=wizardStep!==wizardSteps.length-1;
      $('wizard-cancel').textContent=wizardStep===0?'건너뛰기':'취소';
      $('wizard-counter').textContent=`${wizardStep+1} / ${wizardSteps.length} 단계`;
    }
    function openWizard(){
      wizardDraft={enabled:true,mode:draft.mode==='manual'?'manual':'all',ultraLight:!!draft.ultraLight,cats:{streaming:true,community_social:true,messenger:true,mobile:true,commerce:true,portal:true,adult:true}};
      $('wizard-enabled').checked=true;$('wizard-mode').value=wizardDraft.mode;$('wizard-ultralight').checked=wizardDraft.ultraLight;
      showWizardStep(0);$('cnui-wizard').hidden=false;
    }
    async function dismissWizard(state='dismissed'){
      const rec={state,at:new Date().toISOString()};
      try{await API.pluginStorage.setItem(ONBOARDING_KEY,rec);cachedOnboardingState=rec;await refreshHostSettingTitle(lastCssSnapshot?.report||null);}
      catch(error){wizardNotice('마법사 상태 저장 실패: '+(error?.message||error));return false;}
      $('cnui-wizard').hidden=true;wizardDraft=null;return true;
    }
    root.querySelectorAll('[data-open-wizard]').forEach(b=>b.onclick=()=>openWizard());
    root.querySelectorAll('[data-wizard-host]').forEach(b=>b.onclick=()=>{
      wizardSelectedHost=b.dataset.wizardHost;
      root.querySelectorAll('[data-wizard-host]').forEach(x=>x.classList.toggle('active',x===b));
    });
    $('wizard-close').onclick=()=>dismissWizard();
    $('wizard-cancel').onclick=()=>dismissWizard();
    $('wizard-back').onclick=()=>showWizardStep(wizardStep-1);
    $('wizard-next').onclick=async()=>{
      if(wizardStep===0 && wizardSelectedHost && hostDetection.kind==='unknown'){
        hostPreference=wizardSelectedHost;
        try{await API.pluginStorage.setItem(CNUI_HOST_PREF_KEY,hostPreference);}catch{}
        updateHostPanel();
      }
      showWizardStep(wizardStep+1);
    };
    $('wizard-finish').onclick=async()=>{
      const btn=$('wizard-finish');btn.disabled=true;
      try{
        if(activeHost().kind==='unknown' && wizardSelectedHost){
          hostPreference=wizardSelectedHost;
          try{await API.pluginStorage.setItem(CNUI_HOST_PREF_KEY,hostPreference);}catch{}
        }
        config.enabled=!!$('wizard-enabled').checked;
        config.mode=$('wizard-mode').value||'all';
        config.ultraLight=!!$('wizard-ultralight').checked;
        root.querySelectorAll('[data-wizard-cat]').forEach(el=>setCategoryPresetOn(config,el.dataset.wizardCat,el.checked));
        syncGroupSelections();
        invalidateDisplayCache();
        await API.pluginStorage.setItem('cnui.settings',config);
        draft=cloneConfig(config);
        if(activeHost().kind==='pocketrisu')pocketLoreSessionConsent=true;
        const notes=[];
        let needsReloadAfter=false;
        if(activeHost().kind!=='unknown'){
          if(activeHost().kind==='risuai'&&!cnuiGrantedPerms.has('dbWrite')){
            try{await requestAllCnuiPermissions('창냄 간편 설치',{requireDbWrite:true});}
            catch(e){notes.push('권한 확인 보류: '+(e?.message||e));}
          }
          try{
            const cssRes=await autoInstallCss({userConfirmed:true});
            notes.push('CSS: '+cssRes.message);
            if(cssRes.needsReload||cssRes.mode==='customCSS')needsReloadAfter=true;
          }catch(e){notes.push('CSS 자동 설치 보류: '+(e?.message||e));}
          try{const loreRes=await installOrUpgradeLoreModule({userConfirmed:true});notes.push('로어북: '+loreRes.message);}
          catch(e){notes.push('로어북 자동 설치 보류: '+(e?.message||e));}
        }else{
          if(config.enabled&&config.autoRuntimeCss){const rt=await applyRuntimeStyle();notes.push(rt.ok?'런타임 CSS 적용됨':'실행 환경 미확인으로 DB 설치 보류');}
        }
        await dismissWizard('completed');
        syncUiFromDraft();
        lastCssSnapshot=null;
        await scanQuickStatus();
        const summary='초기 설정 완료!\n'+notes.join('\n');
        if(needsReloadAfter){
          openReloadModal(summary);
          msg('초기 설정 완료! 새로고침(F5)을 실행해 주세요.');
        }else{
          msg('초기 설정 완료! 새로고침 없이 바로 사용할 수 있습니다.');
        }
      }finally{btn.disabled=false;}
    };

    function openManual(){$('cnui-manual-modal').hidden=false;}
    async function closeManual(){
      try{await API.pluginStorage.setItem(CNUI_MANUAL_KEY,VERSION);cachedManualSeen=VERSION;}catch{}
      $('cnui-manual-modal').hidden=true;
    }
    $('open-manual-btn').onclick=openManual;
    $('manual-close-top').onclick=closeManual;
    $('manual-confirm').onclick=closeManual;

    $('resetsettings').onclick=async()=>{
      if(!window.confirm('창냄의 모든 설정을 초기값으로 되돌릴까요? (사용자 CSS와 로어북 데이터는 유지됩니다.)'))return;
      try{
        config=defaults();
        draft=cloneConfig(config);
        invalidateDisplayCache();
        await API.pluginStorage.setItem('cnui.settings',config);
        await API.pluginStorage.removeItem(ONBOARDING_KEY);
        await API.pluginStorage.removeItem(CNUI_MANUAL_KEY);
        cachedOnboardingState=null;
        cachedManualSeen='';
        await removeRuntimeStyle();
        await refreshHostSettingTitle();
        syncUiFromDraft();
        lastCssSnapshot=null;
        await scanQuickStatus();
        msg('설정을 초기화했습니다. 다시 설정창을 열면 간편 마법사가 실행됩니다.');
      }catch(error){msg('초기화 실패: '+(error?.message||error));}
    };

    function applyOpenModals(opts,state){
      if(opts.openReloadAfter){
        openReloadModal(opts.reloadReason||'');
      }else if(state.isFirstRun && !opts.suppressWizard){
        openWizard();
      }else if(!state.isFirstRun && state.manualSeen!==VERSION && !opts.suppressManual){
        openManual();
      }
    }

    settingsMounted=true;
    settingsApi={
      reopen(opts,state){
        draft=cloneConfig(config);
        syncUiFromDraft();
        applyOpenModals(opts,state);
      },
      scanQuickStatus
    };

    syncUiFromDraft();
    await API.showContainer('fullscreen');
    applyOpenModals(options,{isFirstRun,manualSeen});
    scanQuickStatus().catch(()=>{});
  }
