  try{
    try{
      const savedEpoch=await API.pluginStorage.getItem('cnui.storageEpoch');
      if(savedEpoch!==STORAGE_RESET_EPOCH){
        for(const k of ['cnui.settings','icui12.settings','cnui.onboarding.v1','cnui.manualSeenVersion','cnui.hostPref.v1']){
          try{await API.pluginStorage.removeItem(k);}catch{}
        }
        await API.pluginStorage.setItem('cnui.storageEpoch',STORAGE_RESET_EPOCH);
        console.log(`[CNUI] One-time plugin storage reset applied for v${STORAGE_RESET_EPOCH}`);
      }
    }catch(error){console.warn('[CNUI] Storage epoch reset skipped',error);}
    config=normalizedConfig((await API.pluginStorage.getItem('cnui.settings')) ?? (await API.pluginStorage.getItem('icui12.settings')));
    try{
      const savedHost=await API.pluginStorage.getItem(CNUI_HOST_PREF_KEY);
      if(['auto','risuai','pocketrisu'].includes(savedHost))hostPreference=savedHost;
    }catch(error){console.warn('[CNUI] Host preference unavailable',error);}
    await refreshHostDetection();
    const initPerms=await requestAllCnuiPermissions('초기 설치 · 업데이트 권한 확인',{requireDbWrite:false,registerHandlers:true});
    if(typeof naiLoadAuth==='function'){try{await naiLoadAuth();}catch(error){console.warn('[CNUI NAI] Auth load skipped',error);}}
    if(typeof naiInitVault==='function'){try{await naiInitVault();}catch(error){console.warn('[CNUI NAI] Vault init skipped',error);}}
    if(typeof cnuiNaiRuntimeEnabled==='function'&&cnuiNaiRuntimeEnabled()){
      invalidateDisplayCache();
      if(typeof naiTriggerChatRefresh==='function')naiTriggerChatRefresh().catch(()=>{});
    }
    if(config.enabled && config.autoRuntimeCss){
      await applyRuntimeStyle();
    }
    let cnuiMenuObserver=null;
    const initCssReport=initPerms?.db?cssReport(String(initPerms.db.customCSS||'')):null;
    await refreshHostSettingTitle(initCssReport);
    try{
      if(typeof API.getRootDocument==='function'&&typeof API.createMutationObserver==='function'){
        const rdoc=await API.getRootDocument();
        const bodyEl=rdoc&&typeof rdoc.querySelector==='function'?await rdoc.querySelector('body'):null;
        if(bodyEl){
          cnuiMenuObserver=await API.createMutationObserver(()=>{
            if(!cnuiUnloaded&&!cnuiSettingsModalOpen)cnuiMenuBadge.scheduleSync();
          });
          if(cnuiMenuObserver&&typeof cnuiMenuObserver.observe==='function'){
            await cnuiMenuObserver.observe(bodyEl,{childList:true});
          }
        }
      }
    }catch(error){console.warn('[CNUI] Menu badge observer skipped',error);}
    await ensureCnuiScriptHandlers();
    if(typeof naiInitChatDelegation==='function'){
      try{await naiInitChatDelegation();}catch(error){console.warn('[CNUI NAI] Chat delegation skipped',error);}
    }
    if(API.onUnload)await API.onUnload(async()=>{
      cnuiUnloaded=true;
      cnuiSettingsModalOpen=false;
      cnuiDisplayHandlerRegistered=false;
      cnuiOutputHandlerRegistered=false;
      pocketLoreSessionConsent=false;
      if(cnuiMenuObserver&&typeof cnuiMenuObserver.disconnect==='function'){
        try{await cnuiMenuObserver.disconnect();}catch{}
        cnuiMenuObserver=null;
      }
      if(typeof cnuiMenuBadge==='object'&&typeof cnuiMenuBadge.destroy==='function'){
        try{await cnuiMenuBadge.destroy();}catch{}
      }
      if(typeof naiCleanupPipeline==='function'){try{naiCleanupPipeline();}catch{}}
      invalidateDisplayCache();
      await removeRuntimeStyle();
      try{await API.removeRisuScriptHandler('display',displayHandler);}catch{}
      if(typeof naiOutputHandler==='function'){try{await API.removeRisuScriptHandler('output',naiOutputHandler);}catch{}}
      if(typeof API.unregisterUIPart==='function'){try{await API.unregisterUIPart(CNUI_MENU_ID);}catch{}}
    });
    console.log(`[CNUI] beta v${VERSION} loaded; host: ${hostStateLabel()}; runtimeCSS: ${runtimeCssStatus}`);
  }catch(e){console.error('[CNUI] startup failed',e);}
})();
