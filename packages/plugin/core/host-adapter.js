  // v0.1.4.0 - shared host adapter. NEVER infer PocketRisu from a denied dbWrite
  // request: on RisuAI that denial is the user's explicit consent decision.
  const CNUI_HOST_PREF_KEY = 'cnui.hostPreference.v1';
  let hostPreference='auto';
  let hostDetection={kind:'unknown',reason:'호스트 정보를 아직 조회하지 않았습니다.',runtime:null};
  let pocketLoreSessionConsent=false;

  function identifyRuntime(info){
    const platform=String(info?.platform||'').toLowerCase();
    const save=String(info?.saveMethod||'').toLowerCase();
    const app=String(info?.app||info?.name||info?.product||'').toLowerCase();
    const label=[platform,save,app].join(' ');
    if(info?.isPocketRisu===true || /pocketrisu|pocket-risu|pocket_risu/.test(label) || /^(server-sqlite|sqlite-server|pocket-sqlite)$/.test(save))
      return {kind:'pocketrisu',reason:'런타임에서 PocketRisu 식별 신호가 확인됐습니다.',runtime:info};
    // PocketRisu server builds use node; upstream RisuAI can also run on node.
    // Therefore node / web / filesystem alone is NOT a vendor signature.
    if(/^(electron|tauri)$/.test(platform) || (/^(indexeddb|opfs)$/.test(save) && platform!=='node'))
      return {kind:'risuai',reason:'RisuAI 클라이언트 저장 환경이 확인됐습니다.',runtime:info};
    return {kind:'unknown',reason:'런타임 정보만으로 두 제품을 구별할 수 없습니다. node 또는 web 표시는 제품명이 아닙니다.',runtime:info};
  }
  async function refreshHostDetection(){
    let info=null;
    try{if(typeof API.getRuntimeInfo==='function')info=await API.getRuntimeInfo();}
    catch(error){console.warn('[CNUI] Runtime identification unavailable',error);}
    hostDetection=identifyRuntime(info);
    return hostDetection;
  }
  function activeHost(){
    if(hostDetection.kind!=='unknown')return {kind:hostDetection.kind,via:'automatic'};
    if(hostPreference==='risuai'||hostPreference==='pocketrisu')return {kind:hostPreference,via:'user-choice'};
    return {kind:'unknown',via:'none'};
  }
  function hostStateLabel(){
    const h=activeHost();
    return h.kind==='pocketrisu'?'PocketRisu · '+(h.via==='automatic'?'자동 인식':'직접 선택'):
      h.kind==='risuai'?'RisuAI · '+(h.via==='automatic'?'자동 인식':'직접 선택'):'미확인 · 실행 환경 선택 필요';
  }
  async function ensureHostForWrite(purpose,{userConfirmed=false}={}){
    const h=activeHost();
    if(h.kind==='unknown')throw new Error(purpose+' 중단: 호스트를 판별할 수 없습니다. 실행 환경에서 RisuAI 또는 PocketRisu를 선택해 주세요.');
    if(h.kind==='risuai'){
      if(typeof API.requestPluginPermission!=='function' || !await API.requestPluginPermission('dbWrite'))
        throw new Error(purpose+' 중단: RisuAI의 dbWrite 권한을 승인하지 않았습니다. 다른 경로로 재시도하지 않습니다.');
    }else{
      if(!userConfirmed)throw new Error(purpose+' 보류: PocketRisu에서는 먼저 설정창에서 이번 세션의 DB 수정을 승인해야 합니다.');
      if(typeof API.setDatabaseLite!=='function')throw new Error('PocketRisu의 setDatabaseLite API가 없습니다.');
    }
    return h.kind;
  }
