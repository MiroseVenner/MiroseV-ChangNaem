  // RisuAI / PocketRisu 플러그인 메뉴 1줄 라벨 + 상태 알약 배지 컨트롤러 (Zero-Lag)
  // - 형제 프로젝트 RisuPotify / BriarStudy v1.3.7 규격 일치
  // - 0단계 1-IPC 조기 종료 가드: 설정/메뉴 미오픈 시 즉시 반환
  // - SafeElement.setAttribute()에는 오직 x- 접두사 속성만 사용
  const CNUI_MENU_LABEL = '창냄';
  const CNUI_MENU_ANCHOR_KEY = 'cnui_menu_anchor';
  const CNUI_MENU_BADGE_ATTR = 'x-cnui-menu-badge';
  const CNUI_MENU_BADGE_STATE_ATTR = 'x-cnui-menu-state';

  const CNUI_MENU_STATUS_PRESETS = Object.freeze({
    active: Object.freeze({
      key: 'active',
      text: '작동 중',
      border: 'rgba(156,163,175,0.58)',
      bg: 'rgba(156,163,175,0.13)',
      color: '#d4d8de'
    }),
    update: Object.freeze({
      key: 'update',
      text: '업뎃 필요',
      border: 'rgba(174,168,154,0.64)',
      bg: 'rgba(174,168,154,0.14)',
      color: '#e2dcd0'
    }),
    repair: Object.freeze({
      key: 'repair',
      text: '점검 필요',
      border: 'rgba(186,158,158,0.66)',
      bg: 'rgba(186,158,158,0.14)',
      color: '#e8d4d4'
    }),
    nocss: Object.freeze({
      key: 'nocss',
      text: 'CSS 필요',
      border: 'rgba(174,168,154,0.64)',
      bg: 'rgba(174,168,154,0.14)',
      color: '#e2dcd0'
    }),
    paused: Object.freeze({
      key: 'paused',
      text: '꺼짐',
      border: 'rgba(148,154,164,0.54)',
      bg: 'rgba(148,154,164,0.09)',
      color: '#bcc2cc'
    }),
    needed: Object.freeze({
      key: 'needed',
      text: '초기 설정',
      border: 'rgba(148,154,164,0.54)',
      bg: 'rgba(148,154,164,0.09)',
      color: '#bcc2cc'
    })
  });

  function cnuiMenuStartIcon(){
    const k = CNUI_MENU_ANCHOR_KEY;
    return `<img src="${MENU_ICON_PNG_URI}" width="18" height="18" class="${k}" data-menu-anchor="${k}" aria-label="${k}" alt="" style="width:18px;height:18px;object-fit:contain;display:inline-block;vertical-align:middle;flex-shrink:0;" />`;
  }

  function buildCnuiMenuBadgeStyle(st){
    const preset = st || CNUI_MENU_STATUS_PRESETS.needed;
    return (
      `display:inline-flex;align-items:center;justify-content:center;margin-left:5px;padding:1px 5px;` +
      `border:1px solid ${preset.border};border-radius:5px;background:${preset.bg};color:${preset.color};` +
      `font-family:var(--font-ui,-apple-system,BlinkMacSystemFont,"Pretendard","Noto Sans KR",sans-serif);` +
      `font-size:10px;font-weight:600;line-height:1.35;letter-spacing:-0.01em;` +
      `white-space:nowrap;flex-shrink:0;pointer-events:none;vertical-align:middle;`
    );
  }

  async function cnuiUnwrapSafeArray(safeArr){
    if(!safeArr)return [];
    if(Array.isArray(safeArr))return safeArr;
    if(API && typeof API.unwarpSafeArray==='function'){
      try{const res=await API.unwarpSafeArray(safeArr);if(Array.isArray(res))return res;}catch{}
    }
    if(API && typeof API.unwrapSafeArray==='function'){
      try{const res=await API.unwrapSafeArray(safeArr);if(Array.isArray(res))return res;}catch{}
    }
    return [];
  }

  async function cnuiReadSafeText(el){
    if(!el)return '';
    try{
      if(typeof el.textContent==='function')return String((await el.textContent())||'');
      if(typeof el.getTextContent==='function')return String((await el.getTextContent())||'');
      if(typeof el.innerText==='function')return String((await el.innerText())||'');
      if(typeof el.textContent==='string')return el.textContent;
    }catch{}
    return '';
  }

  async function cnuiSetSafeStyle(el, css){
    if(!el)return;
    if(typeof el.setStyleAttribute==='function')await el.setStyleAttribute(css);
    else if(typeof el.setStyle==='function')await el.setStyle(css);
  }

  const cnuiMenuBadge = (() => {
    let currentLabel = CNUI_MENU_LABEL;
    let currentStatus = CNUI_MENU_STATUS_PRESETS.needed;
    let syncing = false;
    let stopped = false;
    let timer = null;
    let cachedRootDoc = null;

    async function ensureRootDoc(){
      if(cachedRootDoc)return cachedRootDoc;
      if(!API || typeof API.getRootDocument!=='function')return null;
      try{cachedRootDoc = await API.getRootDocument();}catch{cachedRootDoc = null;}
      return cachedRootDoc;
    }

    async function findMenuButtons(doc){
      const out = [];
      const seen = new Set();
      const pushBtn = el => {if(el && !seen.has(el)){seen.add(el);out.push(el);}};
      const k = CNUI_MENU_ANCHOR_KEY;
      const anchorSel = `[data-menu-anchor="${k}"], [class*="${k}"], [aria-label="${k}"]`;

      // 0단계 Zero-Lag 가드: 1 IPC로 설정/메뉴 미오픈 시 즉시 종료
      try{
        const host = await doc.querySelector(`.rs-setting-cont, [role="menu"], ${anchorSel}`);
        if(!host)return out;
      }catch{return out;}

      // 1순위: 아이콘 앵커를 품은 <button> 즉시 탐색
      try{
        const viaHas = await cnuiUnwrapSafeArray(await doc.querySelectorAll(
          `button:has([data-menu-anchor="${k}"]), button:has([class*="${k}"]), button:has([aria-label="${k}"])`
        ));
        for(const b of viaHas)pushBtn(b);
      }catch{}
      if(out.length)return out;

      // 2순위: 앵커 요소에서 getParent() 최대 4단계 상위 BUTTON/A 탐색
      try{
        const anchors = await cnuiUnwrapSafeArray(await doc.querySelectorAll(anchorSel));
        for(const a of anchors){
          let cur = a;
          for(let depth=0; depth<4 && cur; depth++){
            cur = typeof cur.getParent==='function' ? await cur.getParent() : null;
            if(!cur)break;
            let tag = '';
            try{
              if(typeof cur.getNodeName==='function')tag = String((await cur.getNodeName())||'').toUpperCase();
              else if(typeof cur.nodeName==='string')tag = cur.nodeName.toUpperCase();
            }catch{tag = '';}
            if(tag==='BUTTON'||tag==='A'){pushBtn(cur);break;}
          }
        }
      }catch{}
      if(out.length)return out;

      // 3순위: 설정/메뉴 영역 한정 텍스트 폴백 (.rs-sidebar/.setting-area 스캔 금지)
      if(!currentLabel)return out;
      try{
        const btns = await cnuiUnwrapSafeArray(await doc.querySelectorAll('.rs-setting-cont button, [role="menu"] button'));
        for(const b of btns){
          const clean = (await cnuiReadSafeText(b)).replace(/\s+/g,' ').trim();
          if(clean===currentLabel || clean.startsWith(currentLabel+' '))pushBtn(b);
        }
      }catch{}
      return out;
    }

    function setStatus(statusKeyOrPreset, nextLabel){
      if(typeof nextLabel==='string' && nextLabel.trim())currentLabel = nextLabel.trim();
      if(typeof statusKeyOrPreset==='string'){
        currentStatus = CNUI_MENU_STATUS_PRESETS[statusKeyOrPreset] || CNUI_MENU_STATUS_PRESETS.needed;
      }else if(statusKeyOrPreset && typeof statusKeyOrPreset==='object'){
        currentStatus = statusKeyOrPreset;
      }else{
        currentStatus = CNUI_MENU_STATUS_PRESETS.needed;
      }
    }

    async function sync(){
      if(stopped || syncing)return false;
      syncing = true;
      try{
        const doc = await ensureRootDoc();
        if(!doc)return false;
        const btns = await findMenuButtons(doc);
        if(!btns.length)return false;
        const st = currentStatus || CNUI_MENU_STATUS_PRESETS.needed;
        const sig = `${st.key}|${st.text}`;
        for(const btn of btns){
          let badge = null;
          try{badge = await btn.querySelector(`[${CNUI_MENU_BADGE_ATTR}="1"]`);}catch{badge = null;}
          if(!badge){
            badge = await doc.createElement('span');
            await badge.setAttribute(CNUI_MENU_BADGE_ATTR, '1');
            await btn.appendChild(badge);
          }
          const prev = typeof badge.getAttribute==='function' ? await badge.getAttribute(CNUI_MENU_BADGE_STATE_ATTR) : '';
          if(prev !== sig){
            await badge.setAttribute(CNUI_MENU_BADGE_STATE_ATTR, sig);
            await cnuiSetSafeStyle(badge, buildCnuiMenuBadgeStyle(st));
            if(typeof badge.setTextContent==='function')await badge.setTextContent(st.text);
          }
        }
        return true;
      }catch{
        return false;
      }finally{
        syncing = false;
      }
    }

    function scheduleSync(delayMs = 180){
      if(stopped)return;
      if(timer)clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        sync().catch(() => {});
      }, delayMs);
    }

    async function destroy(){
      stopped = true;
      if(timer){clearTimeout(timer);timer = null;}
      try{
        const doc = await ensureRootDoc();
        if(!doc)return;
        const badges = await cnuiUnwrapSafeArray(await doc.querySelectorAll(`[${CNUI_MENU_BADGE_ATTR}="1"]`));
        for(const b of badges){
          try{if(b && typeof b.remove==='function')await b.remove();}catch{}
        }
      }catch{}finally{
        cachedRootDoc = null;
      }
    }

    return {PRESETS: CNUI_MENU_STATUS_PRESETS, setStatus, sync, scheduleSync, destroy};
  })();
