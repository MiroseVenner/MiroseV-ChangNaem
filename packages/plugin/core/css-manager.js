  const RUNTIME_STYLE_ATTR = 'x-cnui-runtime-css';
  const CSS_BEGIN_RE = /\/\*(?:(?!\*\/)[\s\S])*?\bICUI12-MANAGED-BEGIN\b(?:(?!\*\/)[\s\S])*?\*\//g;
  const CSS_END_RE = /\/\*(?:(?!\*\/)[\s\S])*?\bICUI12-MANAGED-END\b(?:(?!\*\/)[\s\S])*?\*\//g;
  const FONT_BEGIN_RE = /\/\*(?:(?!\*\/)[\s\S])*?\bCNUI-FONTS-BEGIN\b(?:(?!\*\/)[\s\S])*?\*\//g;
  const FONT_END_RE = /\/\*(?:(?!\*\/)[\s\S])*?\bCNUI-FONTS-END\b(?:(?!\*\/)[\s\S])*?\*\//g;
  let runtimeCssStatus = 'idle'; // 'idle' | 'active' | 'blocked' | 'disabled'
  let runtimeCssError = '';
  let lastAppliedRuntimeCss = '';

  function findManagedSpan(css, beginRe, endRe){
    const src = String(css || '');
    const starts = [...src.matchAll(beginRe)];
    const ends = [...src.matchAll(endRe)];
    if(starts.length === 0 && ends.length === 0){
      return {exists:false, broken:false, start:-1, end:-1, startCount:0, endCount:0};
    }
    if(starts.length !== 1 || ends.length !== 1){
      return {exists:false, broken:true, start:-1, end:-1, startCount:starts.length, endCount:ends.length};
    }
    const a = starts[0].index;
    const bStart = ends[0].index;
    const bEnd = bStart + ends[0][0].length;
    if(bStart <= a){
      return {exists:false, broken:true, start:a, end:bEnd, startCount:1, endCount:1};
    }
    return {exists:true, broken:false, start:a, end:bEnd, startCount:1, endCount:1};
  }

  async function readSafeStyleText(el){
    if(!el)return '';
    if(typeof el.textContent==='function')return String(await el.textContent()||'');
    if(typeof el.getTextContent==='function')return String(await el.getTextContent()||'');
    return typeof el.textContent==='string'?el.textContent:'';
  }

  async function applyRuntimeStyle(){
    if(!config.enabled || !config.autoRuntimeCss){
      await removeRuntimeStyle();
      runtimeCssStatus='disabled';
      return {ok:false,mode:'disabled',reason:'런타임 CSS 주입이 비활성화되어 있습니다.'};
    }
    if(typeof API.getRootDocument!=='function'){
      runtimeCssStatus='blocked';
      runtimeCssError='getRootDocument API 미제공';
      return {ok:false,mode:'blocked',reason:runtimeCssError};
    }
    try{
      const activeCss=getActiveBundledCss();
      const rootDoc=await API.getRootDocument();
      if(!rootDoc || typeof rootDoc.createElement!=='function'){
        runtimeCssStatus='blocked';
        runtimeCssError='SafeDocument 미제공';
        return {ok:false,mode:'blocked',reason:runtimeCssError};
      }
      let styleEl=typeof rootDoc.querySelector==='function'
        ?(await rootDoc.querySelector(`style[${RUNTIME_STYLE_ATTR}="1"]`))||(await rootDoc.querySelector('#'+RUNTIME_STYLE_ID))
        :null;
      if(styleEl && runtimeCssStatus==='active' && lastAppliedRuntimeCss===activeCss){
        return {ok:true,mode:'runtime',needsReload:false};
      }
      if(!styleEl){
        styleEl=await rootDoc.createElement('style');
        if(!styleEl){
          runtimeCssStatus='blocked';
          runtimeCssError='SafeDocument style 생성 거부';
          return {ok:false,mode:'blocked',reason:runtimeCssError};
        }
        // SafeDocument replaces disallowed tags (like 'style' in sandboxed builds) with 'div'.
        const tag=typeof styleEl.getTagName==='function'?await styleEl.getTagName():
          (styleEl.tagName!==undefined?String(styleEl.tagName):'');
        if(tag && tag.toLowerCase()!=='style'){
          try{if(typeof styleEl.remove==='function')await styleEl.remove();}catch{}
          runtimeCssStatus='blocked';
          runtimeCssError='SafeDocument가 <style> 태그 생성을 차단함('+tag+')';
          return {ok:false,mode:'blocked',reason:runtimeCssError};
        }
        if(typeof styleEl.setAttribute==='function')await styleEl.setAttribute(RUNTIME_STYLE_ATTR,'1');
        const head=typeof rootDoc.querySelector==='function'?await rootDoc.querySelector('head'):null;
        const container=head||(typeof rootDoc.querySelector==='function'?await rootDoc.querySelector('body'):null);
        if(!container || typeof container.appendChild!=='function'){
          runtimeCssStatus='blocked';
          runtimeCssError='head/body appendChild 불가';
          return {ok:false,mode:'blocked',reason:runtimeCssError};
        }
        await container.appendChild(styleEl);
      }
      if(typeof styleEl.setTextContent==='function')await styleEl.setTextContent(activeCss);
      else if(typeof styleEl.setInnerHTML==='function')await styleEl.setInnerHTML(activeCss);
      else if('textContent' in styleEl)styleEl.textContent=activeCss;
      else{
        runtimeCssStatus='blocked';
        runtimeCssError='SafeElement 스타일 본문 기록 불가';
        return {ok:false,mode:'blocked',reason:runtimeCssError};
      }
      // Verify style content actually persisted if readable
      if(typeof styleEl.textContent==='function' || typeof styleEl.getTextContent==='function'){
        const check=await readSafeStyleText(styleEl);
        if(!check || !check.includes(CSS_BEGIN)){
          runtimeCssStatus='blocked';
          runtimeCssError='SafeElement 스타일 본문 검증 실패';
          return {ok:false,mode:'blocked',reason:runtimeCssError};
        }
      }
      runtimeCssStatus='active';
      runtimeCssError='';
      lastAppliedRuntimeCss=activeCss;
      return {ok:true,mode:'runtime',needsReload:false};
    }catch(error){
      runtimeCssStatus='blocked';
      runtimeCssError=error?.message||String(error);
      return {ok:false,mode:'blocked',reason:runtimeCssError};
    }
  }

  async function removeRuntimeStyle(){
    lastAppliedRuntimeCss='';
    try{
      if(typeof API.getRootDocument!=='function')return false;
      const rootDoc=await API.getRootDocument();
      let removed=false;
      if(rootDoc && typeof rootDoc.querySelector==='function'){
        for(const sel of [`style[${RUNTIME_STYLE_ATTR}="1"]`, '#'+RUNTIME_STYLE_ID]){
          const el=await rootDoc.querySelector(sel);
          if(el && typeof el.remove==='function'){await el.remove();removed=true;}
        }
      }
      return removed;
    }catch(error){console.warn('[CNUI] Runtime style removal skipped',error);}
    return false;
  }

  function findLegacy(css,ownedStart=-1,ownedEnd=-1){
    let best=null;
    for(const k of KNOWN_LEGACY){let i=0;while((i=css.indexOf(k.prefix,i))>=0){
      const overlap=ownedStart>=0&&i<ownedEnd&&i+k.length>ownedStart;
      if(!overlap&&hash(css.slice(i,i+k.length))===k.hash&&css.slice(i,i+k.length).length===k.length){
        if(!best||k.length>best.length)best={start:i,length:k.length,label:k.label};
      }i++;}}
    return best;
  }
  function cssReport(css){
    const span=findManagedSpan(css,CSS_BEGIN_RE,CSS_END_RE);
    const exists=span.exists,broken=span.broken;
    const own=exists&&!broken?css.slice(span.start,span.end):'';
    const legacy=findLegacy(css,exists?span.start:-1,exists?span.end:-1);
    const outside=exists&&!broken?css.slice(0,span.start)+css.slice(span.end):css;
    const legacyHint=!!legacy||outside.includes('icui11-stream-box')||outside.includes('cnui11-stream-box')||outside.includes('.soc-fm-');
    const targetCss=getActiveBundledCss();
    return {exists,broken,updated:own===targetCss,legacy,legacyExact:!!legacy,legacyHint,oldLength:css.length,revision:hash(css),ownSize:own.length,runtimeActive:runtimeCssStatus==='active'};
  }
  async function scanCss({includeLegacyScope=false}={}){
    const keys=includeLegacyScope?['customCSS','modules','enabledModules','moduleIntergration','personas']:['customCSS'];
    const db=await API.getDatabase(keys);
    if(!db)throw new Error('CSS 읽기 권한이 거부되었거나 DB를 조회할 수 없습니다.');
    const css=String(db.customCSS||'');
    return {report:cssReport(css),css,legacyActive:includeLegacyScope?legacyScope(db,await readDisplayContext(()=>API.getCharacter())):false};
  }
  async function planCssChange(operation,snapshot){
    const {css,report}=snapshot;
    if(report.broken&&operation!=='compare')throw new Error('관리 마커가 손상되거나 중복되어 CSS를 안전하게 변경할 수 없습니다.');
    let next=css,backup=null;
    if(operation==='install'){
      let other=css;
      const fSpan=findManagedSpan(other,FONT_BEGIN_RE,FONT_END_RE);
      if(fSpan.exists)other=other.slice(0,fSpan.start)+other.slice(fSpan.end);
      if(report.exists){
        const cSpan=findManagedSpan(other,CSS_BEGIN_RE,CSS_END_RE);
        if(cSpan.exists)other=other.slice(0,cSpan.start)+other.slice(cSpan.end);
      }
      for(let match=findLegacy(other);match;match=findLegacy(other)){
        other=other.slice(0,match.start)+other.slice(match.start+match.length);
      }
      const imports=[];
      other=other.replace(/^[ \t]*@import\s+[^;]+;\s*/gm,m=>{imports.push(m.trim());return '';});
      next=(imports.length?imports.join('\n')+'\n\n':'')+getActiveBundledCss()+(other.trim()?'\n\n'+other.trim():'');
    }else if(operation==='remove'){
      if(!report.exists)throw new Error('삭제할 플러그인 관리 CSS가 없습니다.');
      let other=css;
      const fSpan=findManagedSpan(other,FONT_BEGIN_RE,FONT_END_RE);
      if(fSpan.exists)other=other.slice(0,fSpan.start)+other.slice(fSpan.end);
      const cSpan=findManagedSpan(other,CSS_BEGIN_RE,CSS_END_RE);
      if(!cSpan.exists)throw new Error('삭제할 플러그인 관리 CSS 마커를 찾지 못했습니다.');
      let before=other.slice(0,cSpan.start);if(before.endsWith('\n\n'))before=before.slice(0,-2);
      next=(before+other.slice(cSpan.end)).replace(/^\n+/,'');
    }else if(operation==='remove-legacy'){
      if(!report.legacyExact)throw new Error('정확히 일치하는 1.1 레거시 CSS가 없습니다. 사용자 CSS는 자동 삭제하지 않습니다.');
      const m=report.legacy;next=css.slice(0,m.start)+css.slice(m.start+m.length);
    }else if(operation==='restore'){
      backup=await API.pluginStorage.getItem('cnui.cssBackup')||await API.pluginStorage.getItem('icui12.cssBackup');
      if(!backup||typeof backup.previous!=='string')throw new Error('복원 가능한 CSS 백업이 없습니다.');
      if(hash(css)!==backup.afterHash)throw new Error('백업 이후 CSS가 바뀌어 복원할 수 없습니다. 현재 테마를 덮어쓰지 않습니다.');
      next=backup.previous;
    }else if(operation!=='compare')throw new Error('지원하지 않는 CSS 작업입니다.');
    return {operation,current:css,next,sourceHash:hash(css),backup,changed:next!==css};
  }
  async function flushCustomCssLive(){
    try{
      if(typeof API.getTextTheme!=='function')return false;
      const cur=await API.getTextTheme();
      if(typeof cur==='string'&&cur&&cur!=='custom'&&typeof API.changeTextTheme==='function'){
        await API.changeTextTheme(cur);
        return true;
      }
      if(cur==='custom'&&typeof API.setCustomTextTheme==='function'){
        await API.setCustomTextTheme({});
        return true;
      }
    }catch(error){console.warn('[CNUI] Live CSS theme flush skipped',error);}
    return false;
  }
  async function commitCssPlan(plan){
    if(!plan||plan.operation==='compare'||!plan.changed)return '변경 내용이 없습니다.';
    const verified=await API.getDatabase(['customCSS']);
    if(!verified||String(verified.customCSS||'')!==plan.current)throw new Error('비교를 연 뒤 CSS가 변경되었습니다. 다시 검사하고 차이를 확인해 주세요.');
    await ensureHostForWrite('CSS 변경',{userConfirmed:true});
    const checkBefore=await API.getDatabase(['customCSS']);
    if(!checkBefore||String(checkBefore.customCSS||'')!==plan.current)throw new Error('권한 승인 중 CSS가 변경되었습니다. 안전을 위해 중단합니다.');
    if(plan.operation!=='restore'){
      await API.pluginStorage.setItem('cnui.cssBackup',{previous:plan.current,afterHash:hash(plan.next),at:new Date().toISOString()});
    }
    try{
      await API.setDatabaseLite({customCSS:plan.next});
    }catch(err){
      if(String(err?.message||'').includes('dbWrite permission was just granted')){
        const recheck=await API.getDatabase(['customCSS']);
        if(!recheck||String(recheck.customCSS||'')!==plan.current)throw new Error('권한 승인 직후 CSS가 변경되었습니다. 안전을 위해 중단합니다.');
        await API.setDatabaseLite({customCSS:plan.next});
      }else{
        throw err;
      }
    }
    const check=await API.getDatabase(['customCSS']);
    if(!check||String(check.customCSS||'')!==plan.next)throw new Error('CSS 저장 후 값 검증에 실패했습니다.');
    if(plan.operation==='restore')await API.pluginStorage.removeItem('cnui.cssBackup');
    await flushCustomCssLive();
    return 'CSS 변경 및 저장값 확인을 완료했습니다.';
  }
  async function autoInstallCss({userConfirmed=true,forceDb=false}={}){
    if(!forceDb){
      const rt=await applyRuntimeStyle();
      if(rt.ok){
        return {ok:true,mode:'runtime',needsReload:false,message:'런타임 CSS를 즉시 적용했습니다. 새로고침(F5) 없이 바로 사용 가능합니다.'};
      }
    }
    const snapshot=await scanCss();
    if(snapshot.report.exists && snapshot.report.updated && !snapshot.report.broken){
      return {ok:true,mode:'customCSS',needsReload:false,message:'이미 최신 디자인 CSS가 customCSS에 설치되어 있습니다.'};
    }
    const plan=await planCssChange('install',snapshot);
    if(!plan.changed){
      return {ok:true,mode:'customCSS',needsReload:false,message:'이미 최신 디자인 CSS가 설치되어 있습니다.'};
    }
    await commitCssPlan(plan);
    return {ok:true,mode:'customCSS',needsReload:true,message:'customCSS에 디자인 CSS를 자동 설치했습니다. 호스트 보안 정책상 런타임 주입이 제한되어 1회 새로고침(F5) 후 반영됩니다.'};
  }
  async function closePanelsAndReload(){
    let requested=false;
    const reloadHost=(target)=>{
      try{
        if(target&&target!==window&&target.location&&typeof target.location.reload==='function'){
          target.location.reload();return true;
        }
      }catch(error){console.warn('[CNUI] Host reload blocked by sandbox',error);}
      return false;
    };
    try{requested=reloadHost(window.top);}catch(error){console.warn('[CNUI] Cannot reach top window',error);}
    if(!requested){try{requested=reloadHost(window.parent);}catch(error){console.warn('[CNUI] Cannot reach parent window',error);}}
    if(requested){
      try{await API.hideContainer();}catch(error){console.warn('[CNUI] Container hide failed',error);}
      return true;
    }
    return false;
  }
