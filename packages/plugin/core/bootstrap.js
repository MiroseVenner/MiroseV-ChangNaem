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
    if(typeof naiLoadAuth==='function'){try{await naiLoadAuth();}catch(error){console.warn('[CNUI NAI] Auth load skipped',error);}}
    if(typeof naiInitVault==='function'){try{await naiInitVault();}catch(error){console.warn('[CNUI NAI] Vault init skipped',error);}}
    if(config.enabled && config.autoRuntimeCss){
      await applyRuntimeStyle();
    }
    await refreshHostSettingTitle();
    await API.addRisuScriptHandler('display',displayHandler);
    if(typeof naiOutputHandler==='function'){
      try{await API.addRisuScriptHandler('output',naiOutputHandler);}catch(error){console.warn('[CNUI NAI] Output handler skipped',error);}
    }
    if(typeof naiInitChatDelegation==='function'){
      try{await naiInitChatDelegation();}catch(error){console.warn('[CNUI NAI] Chat delegation skipped',error);}
    }
    if(API.onUnload)await API.onUnload(async()=>{
      pocketLoreSessionConsent=false;
      if(typeof naiCleanupPipeline==='function'){try{naiCleanupPipeline();}catch{}}
      invalidateDisplayCache();
      await removeRuntimeStyle();
      try{await API.removeRisuScriptHandler('display',displayHandler);}catch{}
      if(typeof naiOutputHandler==='function'){try{await API.removeRisuScriptHandler('output',naiOutputHandler);}catch{}}
      if(typeof API.unregisterUIPart==='function'){try{await API.unregisterUIPart(CNUI_MENU_ID);}catch{}}
    });
    console.log(`[CNUI] alpha v${VERSION} loaded; host: ${hostStateLabel()}; runtimeCSS: ${runtimeCssStatus}`);
  }catch(e){console.error('[CNUI] startup failed',e);}
})();
