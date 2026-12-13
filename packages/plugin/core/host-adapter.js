  // v0.1.4.0 - shared host adapter. NEVER infer PocketRisu from a denied dbWrite
  // request: on RisuAI that denial is the user's explicit consent decision.
  const CNUI_HOST_PREF_KEY = 'cnui.hostPreference.v1';
  let hostPreference='auto';
  let hostDetection={kind:'unknown',reason:'호스트 정보를 아직 조회하지 않았습니다.',runtime:null};
  let pocketLoreSessionConsent=false;
  let cnuiSettingsModalOpen=false;
  let cnuiUnloaded=false;
  const cnuiGrantedPerms=new Set();
  let cnuiDisplayHandlerRegistered=false;
  let cnuiOutputHandlerRegistered=false;

  async function withContainerHiddenForPermission(fn){
    const shouldToggle=cnuiSettingsModalOpen&&typeof API.hideContainer==='function'&&typeof API.showContainer==='function';
    if(shouldToggle){
      try{await API.hideContainer();}catch{}
    }
    try{
      return await fn();
    }finally{
      if(shouldToggle&&cnuiSettingsModalOpen&&!cnuiUnloaded){
        try{await API.showContainer('fullscreen');}catch{}
      }
    }
  }

  async function ensureCnuiScriptHandlers(){
    if(!cnuiDisplayHandlerRegistered&&typeof API.addRisuScriptHandler==='function'&&typeof displayHandler==='function'){
      try{
        await API.addRisuScriptHandler('display',displayHandler);
        cnuiDisplayHandlerRegistered=true;
      }catch(error){console.warn('[CNUI] Display handler registration skipped',error);}
    }
    if(!cnuiOutputHandlerRegistered&&typeof API.addRisuScriptHandler==='function'&&typeof naiOutputHandler==='function'){
      try{
        await API.addRisuScriptHandler('output',naiOutputHandler);
        cnuiOutputHandlerRegistered=true;
      }catch(error){console.warn('[CNUI NAI] Output handler skipped',error);}
    }
    return Boolean(cnuiDisplayHandlerRegistered);
  }

  async function requestAllCnuiPermissions(purpose='권한 확인',{requireDbWrite=false,forceHide=false,registerHandlers=true}={}){
    const res={
      supported:typeof API.requestPluginPermission==='function',
      dbRead:false,
      dbWrite:false,
      mainDom:false,
      replacer:false,
      db:null,
      denied:[]
    };
    const run=async()=>{
      if(typeof API.getDatabase==='function'){
        try{
          const db=await API.getDatabase(['customCSS','modules','enabledModules','moduleIntergration','personas']);
          if(db){res.db=db;res.dbRead=true;}
        }catch{}
      }
      if(!res.dbRead)res.denied.push('DB 읽기');
      if(typeof API.getRootDocument==='function'){
        try{
          const doc=await API.getRootDocument();
          if(doc)res.mainDom=true;
        }catch{}
      }
      if(!res.mainDom)res.denied.push('화면(DOM) 제어');
      if(registerHandlers){
        try{res.replacer=await ensureCnuiScriptHandlers();}catch{res.replacer=false;}
      }else{
        res.replacer=Boolean(cnuiDisplayHandlerRegistered);
      }
      if(!res.replacer)res.denied.push('채팅 스크립트 훅');
      if(typeof API.requestPluginPermission==='function'){
        let ok=false;
        try{
          ok=Boolean(await API.requestPluginPermission('dbWrite'));
        }catch(err){
          if(requireDbWrite)throw new Error(purpose+' 중단: dbWrite 권한 확인 오류 ('+(err?.message||String(err))+')');
        }
        if(ok){
          cnuiGrantedPerms.add('dbWrite');
          res.dbWrite=true;
        }else{
          cnuiGrantedPerms.delete('dbWrite');
          res.dbWrite=false;
          res.denied.push('DB 쓰기');
          if(requireDbWrite)throw new Error(purpose+' 중단: RisuAI의 dbWrite 권한을 승인하지 않았습니다. 다른 경로로 재시도하지 않습니다.');
        }
      }else if(activeHost().kind==='pocketrisu'&&typeof API.setDatabaseLite==='function'){
        res.dbWrite=true;
      }else{
        res.denied.push('DB 쓰기');
        if(requireDbWrite)throw new Error(purpose+' 중단: requestPluginPermission("dbWrite") API를 사용할 수 없습니다.');
      }
    };
    const needHide=cnuiSettingsModalOpen&&(forceHide||(typeof API.requestPluginPermission==='function'&&!cnuiGrantedPerms.has('dbWrite')));
    if(needHide)await withContainerHiddenForPermission(run);
    else await run();
    return res;
  }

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
      if(typeof API.requestPluginPermission!=='function')
        throw new Error(purpose+' 중단: RisuAI의 dbWrite 권한 API가 없습니다.');
      const needHide=cnuiSettingsModalOpen&&!cnuiGrantedPerms.has('dbWrite');
      const ok=Boolean(needHide
        ?await withContainerHiddenForPermission(()=>API.requestPluginPermission('dbWrite'))
        :await API.requestPluginPermission('dbWrite'));
      if(!ok){
        cnuiGrantedPerms.delete('dbWrite');
        throw new Error(purpose+' 중단: RisuAI의 dbWrite 권한을 승인하지 않았습니다. 다른 경로로 재시도하지 않습니다.');
      }
      cnuiGrantedPerms.add('dbWrite');
    }else{
      if(!userConfirmed)throw new Error(purpose+' 보류: PocketRisu에서는 먼저 설정창에서 이번 세션의 DB 수정을 승인해야 합니다.');
      if(typeof API.setDatabaseLite!=='function')throw new Error('PocketRisu의 setDatabaseLite API가 없습니다.');
    }
    return h.kind;
  }
