  const CATALOG_NAMESPACE = 'icui124_lore_catalog';
  const CNUI_LORE_MODULE_ID = 'cnui-lorebook-module-v1';
  const CNUI_LORE_NAMESPACE = 'cnui_lore_catalog';
  const CNUI_LORE_VERSION = '0.9.2';
  const CNUI_LORE_COUNTS = {syntax:169,realism:161,total:330};
  const CNUI_KNOWN_LORE_IDS = new Set([
    CNUI_LORE_MODULE_ID,
    '69658e3b-5b2c-4216-952c-107b7b5c1446',
    'beea6d2d-83a2-564a-a2d9-260a5a4a3e08'
  ]);
  const CNUI_LORE_META_RE = /<!--\s*CNUI-LORE-META\b([^>]*)-->/i;
  const CNUI_EMBEDDED_LORE_ENTRIES = __CNUI_LORE_ENTRIES_JSON__;
  const CNUI_EMBEDDED_BY_ID = new Map(CNUI_EMBEDDED_LORE_ENTRIES.map(e=>[e.id,e]));
  const CNUI_EMBEDDED_BY_COMMENT = new Map(CNUI_EMBEDDED_LORE_ENTRIES.map(e=>[String(e.comment||''),e]));

  const LORE_DB_KEYS = ['modules','enabledModules','moduleIntergration','personas'];
  let loreSyncState = '대기 중 · 설정 적용 또는 로어북 동기화 버튼 클릭 시 동기화합니다.';
  let loreSyncPromise = Promise.resolve();
  const list = value => Array.isArray(value) ? value : [];
  const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);

  function botIdentity(character) {
    return String(character?.chaId||character?.id||character?.name||'');
  }

  function botEligible(character) {
    if(config.mode === 'all')return true;
    if(!character)return false;
    const id = botIdentity(character);
    if(id && config.allowedBots.includes(id))return true;
    if(character.name && config.allowedBots.includes(character.name))return true;
    if(config.mode !== 'auto')return false;
    const fields = [character.description,character.scenario,character.firstMessage,
      character.first_mes,character.creatorNotes,character.creator_notes];
    const marker = /\[(?:INBANG_COMMUNITY_UI_COMPAT|ICUI_COMPAT):1\.2(?:\.\d+)?\]/i;
    return fields.some(value => typeof value === 'string' && marker.test(value));
  }

  function moduleRefs(db, character) {
    const refs = new Set([...list(db?.enabledModules),
      ...(typeof db?.moduleIntergration === 'string' ? db.moduleIntergration.split(',').map(s=>s.trim()) : []),
      ...list(character?.modules)]);
    for(const chat of list(character?.chats)) {
      for(const id of list(chat?.modules))refs.add(id);
      if(!chat?.bindedPersona)continue;
      const persona = list(db?.personas).find(p => p?.id === chat.bindedPersona);
      if(persona?.embeddedModule?.id)refs.add(persona.embeddedModule.id);
    }
    return refs;
  }

  function containsLegacyCode(container) {
    if(!container)return false;
    const scripts = [...list(container.regex), ...list(container.customscript)];
    const triggers = [...list(container.trigger), ...list(container.triggerscript)];
    return scripts.some(rule => typeof rule?.out === 'string' && rule.out.includes('cnui11-') &&
      LEGACY_REGEX.some(original => rule.in === original.in && rule.out === original.out))
      || triggers.some(trigger => list(trigger?.effect).some(effect =>
        effect?.type === 'triggerlua' && typeof effect.code === 'string' && effect.code.includes('CNUI11_LIVE_END')));
  }

  function legacyScope(db,character,legacyLoreIds) {
    const matches = container => containsLegacyCode(container) ||
      (legacyLoreIds && [...list(container?.lorebook),...list(container?.globalLore),...list(container?.localLore)]
        .some(entry=>legacyLoreIds.has(entry?.id)));
    if(matches(character) || (legacyLoreIds && list(character?.chats).some(matches)))return true;
    const refs=moduleRefs(db,character);
    return list(db?.modules).some(module=>
      (refs.has(module?.id)||refs.has(module?.namespace)) && matches(module));
  }

  function isOldManaged(module) {
    if(typeof module?.id !== 'string')return false;
    if(module.id.startsWith('icui123-lorebook-') && module.icuiOwner==='inbang-community-ui' &&
       module.namespace===module.id)return true;
    return module.id.startsWith('icui12-lorebook-') && module.namespace==='icui12_lorebook_managed' &&
      module.name==='인방/커뮤 UI v1.2 · 자동 로어북 (플러그인 전용)' &&
      Array.isArray(module.lorebook) && module.lorebook.every(entry=>entry.icuiManaged===true) &&
      list(module.regex).length===0 && list(module.trigger).length===0;
  }

  function parseLoreMetaTag(description){
    const m=CNUI_LORE_META_RE.exec(String(description||''));
    if(!m)return null;
    const out={};
    for(const part of m[1].trim().split(/\s+/)){
      const kv=/^([a-zA-Z0-9_-]+)=([^\s]+)$/.exec(part);
      if(kv)out[kv[1]]=kv[2];
    }
    return out;
  }

  function detectLoreModuleVersion(module,meta){
    if(meta?.version)return meta.version;
    if(typeof module?.icuiCatalogVersion==='string'&&module.icuiCatalogVersion.trim())return module.icuiCatalogVersion.trim();
    const nm=/(?:v|버전\s*)?(\d+\.\d+\.\d+(?:\.\d+)?)/.exec(String(module?.name||''));
    if(nm)return nm[1];
    const len=list(module?.lorebook).length;
    if(len===330)return '0.9.2';
    if(len===327||len===321)return '0.6.0';
    if(len===295)return '0.5.5';
    if(len===281)return '0.5.0';
    if(len===267)return '0.4.5';
    if(len===243)return '0.4.0';
    if(len===216||len===208)return '0.3.0';
    if(len===194)return '0.1.5.0';
    if(len===186)return (module?.namespace||module?.icuiCatalog)?'0.1.4.0':'0.1.3.1';
    if(len===183)return '1.2.4';
    return '0.0.0';
  }

  function compareVersions(a,b){
    const pa=String(a||'0').split('.').map(x=>parseInt(x,10)||0);
    const pb=String(b||'0').split('.').map(x=>parseInt(x,10)||0);
    const n=Math.max(pa.length,pb.length);
    for(let i=0;i<n;i++){
      const va=pa[i]||0,vb=pb[i]||0;
      if(va!==vb)return va<vb?-1:1;
    }
    return 0;
  }

  // Multi-signal identification: works even if PocketRisu or .charx export strips custom top-level fields.
  function identifyChangNaemModule(module){
    if(!module || typeof module!=='object')return {matched:false,via:'',version:''};
    const entries=list(module.lorebook);
    if(!entries.length || list(module.regex).length || list(module.trigger).length || module.cjs)
      return {matched:false,via:'',version:''};
    const meta=parseLoreMetaTag(module.description);
    let via='';
    if(module.icuiCatalog===CATALOG_NAMESPACE || module.namespace===CNUI_LORE_NAMESPACE ||
       module.namespace===CATALOG_NAMESPACE || /^icui124_lore_catalog_[a-z0-9]+$/.test(String(module.namespace||''))){
      via='namespace/catalog';
    }else if(meta?.id==='cnui-lore-catalog'){
      via='description-meta';
    }else if(CNUI_KNOWN_LORE_IDS.has(String(module.id||''))){
      via='known-id';
    }else if(/창냄\(ChangNaem\)\s*전용\s*로어북|인방\/커뮤\s*UI\s*v1\.2\.\d+\s*·\s*로어북/i.test(String(module.name||''))){
      via='module-name';
    }else if(entries.length>=180 && (
      entries.some(e=>e?.icuiActivation && ['S','R'].includes(e.icuiActivation.kind)) ||
      (entries.some(e=>String(e?.comment||'').includes('인방/커뮤 UI v1.1 | 라이브 채팅')) &&
       entries.some(e=>String(e?.comment||'').includes('R-088')||String(e?.comment||'').includes('카카오톡')))
    )){
      via='entry-fingerprint';
    }
    if(!via)return {matched:false,via:'',version:''};
    return {matched:true,via,version:detectLoreModuleVersion(module,meta)};
  }

  function findChangNaemLoreModules(modules){
    const found=[];
    for(const module of list(modules)){
      const info=identifyChangNaemModule(module);
      if(info.matched)found.push({module,info});
    }
    return found;
  }

  function resolveEntryActivation(entry){
    if(entry?.icuiActivation)return entry.icuiActivation;
    const base=CNUI_EMBEDDED_BY_ID.get(entry?.id) || CNUI_EMBEDDED_BY_COMMENT.get(String(entry?.comment||''));
    return base?.icuiActivation || null;
  }

  function catalogActivation(module) {
    const entries = list(module.lorebook);
    const idInfo=identifyChangNaemModule(module);
    if(!entries.length || !idInfo.matched) {
      throw new Error('가져온 로어북 모듈의 형식을 확인할 수 없습니다.');
    }
    const seen=new Set();
    const normalized=[];
    for(const entry of entries){
      const rule=resolveEntryActivation(entry);
      const eid=entry?.id || CNUI_EMBEDDED_BY_COMMENT.get(String(entry?.comment||''))?.id;
      if(!rule||!['S','R'].includes(rule.kind)||typeof rule.key!=='string'||!rule.key||
         typeof rule.alwaysActive!=='boolean'||!eid||seen.has(eid)||
         !Array.isArray(rule.scopes)||!rule.scopes.length||!rule.scopes.every(paths=>
           Array.isArray(paths)&&paths.length&&paths.every(path=>{
             if(typeof path!=='string')return false;
             if(path==='nai/illust')return true;
             const [group,platform,extra]=path.split('/');
             return !extra && Object.hasOwn(GROUPS,group) && Object.hasOwn(GROUPS[group].values,platform);
           })))throw new Error('가져온 로어북 항목의 활성화 정보가 올바르지 않습니다.');
      seen.add(eid);
      normalized.push(entry.icuiActivation&&entry.id?entry:{...entry,id:eid,icuiActivation:rule});
    }
    return normalized;
  }

  function selectActivation(entries) {
    const chosen=entries.map(entry=>{
      const rule=resolveEntryActivation(entry);
      if(!rule)return false;
      const isNai=rule.scope==='nai/illust'||(Array.isArray(rule.scopes)&&rule.scopes.some(paths=>Array.isArray(paths)&&paths.includes('nai/illust')));
      if(isNai){
        if(typeof cnuiNaiRuntimeEnabled!=='function'||!cnuiNaiRuntimeEnabled())return false;
        const pMode=config?.nai?.promptMode||'aux_convert';
        if(pMode==='aux_auto')return false;
        if(rule.kind==='R')return pMode==='aux_convert'||pMode==='main_direct';
        return rule.naiMode===pMode;
      }
      return rule.scopes.some(paths=>paths.every(path=>{
        const [group,platform]=path.split('/');
        return enabled(group,platform) || (group==='community'&&platform==='dc'&&enabled('community','dcminor'));
      }) && (rule.kind==='S'||paths.some(path=>{
        const [group,platform]=path.split('/');
        if(config.loreChoiceMode!=='individual'&&config.atmosphere&&config.atmosphereGroups[group]?.[platform])return true;
        if(['community/dc','community/dcmini','community/dcminor'].includes(path) && config.loreChoices.dcFamily && enabled('community','dcminor'))return true;
        return PLATFORM_IDS.some(id=>!['dc','dcmini','dcminor'].includes(id)&&PLATFORM_INDEX[id].route===path && selectedPlatform(id)&&!!config.loreChoices[id]);
      })));
    });
    const syntax=chosen.filter((active,i)=>active&&resolveEntryActivation(entries[i])?.kind==='S').length;
    return {selected:chosen,syntax,realism:chosen.filter(Boolean).length-syntax};
  }
  function effectiveLoreChoice(id){
    if(!selectedPlatform(id))return false;
    if(config.loreChoiceMode==='individual')return !!config.loreChoices[id];
    const route=PLATFORM_INDEX[id]?.route;
    const [group,platform]=(route||'/').split('/');
    return !!config.loreChoices[id] || !!(config.atmosphere && config.atmosphereGroups[group]?.[platform]);
  }
  function effectiveDcFamilyLoreChoice(){
    if(config.loreChoiceMode==='individual')return !!config.loreChoices.dcFamily;
    return !!config.loreChoices.dcFamily || !!(config.atmosphere && ['dc','dcminor','dcmini'].some(k=>config.atmosphereGroups.community?.[k]));
  }
  function useIndividualLoreChoices(caps){
    if(config.loreChoiceMode==='individual')return;
    const dcFamily=effectiveDcFamilyLoreChoice();
    for(const id of PLATFORM_IDS)if(caps[id])config.loreChoices[id]=effectiveLoreChoice(id);
    config.loreChoices.dcFamily=dcFamily;
    config.loreChoiceMode='individual';
  }

  function cnuiCommunityLoreSupplement(entry){
    const rule=resolveEntryActivation(entry);
    if(rule?.kind!=='S'||!rule.scopes.some(group=>group.some(path=>path.startsWith('community/'))))return '';
    const keys=new Set(Object.keys(GROUPS.community.values));
    const enabledKeys=[...keys].filter(key=>enabled('community',key));
    if(!enabledKeys.length)return '';
    let rules=['[CNUI 알파 UI 문법: 이 지시는 활성화된 커뮤니티에만 적용. 분위기/현실성 OFF와 독립.]'];
    if(enabledKeys.includes('dc'))rules.push('정식 갤러리 헤더: [디시인사이드|갤러리 이름(ofc)].');
    if(enabledKeys.includes('dcminor'))rules.push('마이너 갤러리 헤더: [디시인사이드|갤러리 이름] 또는 [디시인사이드|갤러리 이름(my)].');
    if(enabledKeys.includes('dcmini'))rules.push('미니 갤러리 헤더: [디시인사이드|갤러리 이름(min)].');
    if(enabledKeys.includes('naver'))rules.push('네이버 카페: [네이버카페|카페 이름].');
    if(enabledKeys.includes('ruli'))rules.push('루리웹: [루리웹|게시판 이름].');
    if(enabledKeys.includes('arca'))rules.push('아카라이브: [아카라이브|채널 이름].');
    for(const [key,name] of [['fm','에펨코리아'],['blind','블라인드'],['everytime','에브리타임'],['theqoo','더쿠'],['pann','네이트판'],['inven','인벤'],['bobae','보배드림'],['clien','클리앙'],['ppomppu','뽐뿌'],['reddit','Reddit'],['fourchan','4chan'],['achan','A챤네루']])if(enabledKeys.includes(key))rules.push(name+': ['+name+'|게시판 이름].');
    rules.push('목록: - 작성자: [공지] 글 제목 [댓글수] (1줄 1항목).');
    rules.push('상세(각 항목 반드시 줄바꿈):');
    rules.push('[플랫폼|게시판명|게시글:제목]');
    rules.push('작성자: 닉네임');
    rules.push('본문: 내용');
    rules.push('[댓글]');
    rules.push('- 닉네임: 댓글');
    rules.push('-- 닉네임: 대댓글');
    rules.push('[/게시글]');
    rules.push('댓글(- )과 대댓글(-- )은 반드시 줄바꿈해 새 줄에 하나씩 작성하며 같은 줄에 이어 쓰지 않는다.');
    rules.push('관리자 화면은 헤더에 독립 필드 |관리 가 있을 때만 표시하며 이름이나 본문 속 관리 단어는 무시한다.');
    return '\n'+rules.join('\n');
  }

  function virtualBrandPhrase(item,data){
    const source=item.id.startsWith('dc')?'DCinside':item.en;
    return `${source}가 모티브인 ${data.en} (${data.ko}, ${data.url})`;
  }
  function customLoreAliases(item){
    const extra=item.id.startsWith('dc')?['DCinside','디시인사이드']:
      item.id==='naver'?['NAVER 카페','NAVER Cafe']:
      item.id==='chzzk'?['네이버 치지직','Naver CHZZK']:[];
    return [...new Set([item.en,item.ko,...extra].filter(word=>word&&word.length>=2))]
      .sort((a,b)=>b.length-a.length);
  }
  function replaceLoreProse(source,entry){
    const rule=resolveEntryActivation(entry);
    if(!rule)return source;
    let result=source;
    const scoped=new Set(rule.scopes.flat());
    const usedAliases=new Set();
    for(const [id,item] of Object.entries(PLATFORM_INDEX)){
      const data=customValue(id);
      if(!data||!selectedPlatform(id)||!item.route||!scoped.has(item.route))continue;
      const replacement=virtualBrandPhrase(item,data);
      const aliases=customLoreAliases(item).filter(alias=>!usedAliases.has(alias.toLowerCase()));
      aliases.forEach(alias=>usedAliases.add(alias.toLowerCase()));
      result=result.split(/(\[[^\]\n]{1,200}\])/g).map(part=>{
        if(/^\[[^\]\n]{1,200}\]$/.test(part))return part;
        for(const alias of aliases){
          const quoted=alias.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
          part=part.replace(new RegExp(`(^|[^\\p{L}\\p{N}_])${quoted}(?=$|[^\\p{L}\\p{N}_])`,'giu'),(_,prefix)=>prefix+replacement);
        }
        return part;
      }).join('');
    }
    return result;
  }
  function cnuiCustomLoreSupplement(){
    const output=[];
    for(const [id,item] of Object.entries(PLATFORM_INDEX)){
      if(!selectedPlatform(id))continue;
      const data=customValue(id);if(!data)continue;
      output.push(`- ${virtualBrandPhrase(item,data)}. 원본 서비스의 UI 디자인·사용 규칙은 유지하고 서비스 명칭과 주소만 가상으로 설정한다. 원본 대괄호 출력 문법은 파서 호환을 위해 유지한다.`);
    }
    return output.length?'\n[CNUI 알파 가상 플랫폼 명칭: 원본의 디자인·규칙은 유지, 실제 플랫폼과 혼동하지 않음]\n'+output.join('\n'):'';
  }

  const LORE_DISABLED_DIRECTIVE = '@@dont_activate\n';
  function loreBodyWithoutCNUIDirective(entry) {
    const content=String(entry.content??'');
    if(entry.icuiDisableDecoratorAdded===true){
      if(!content.startsWith(LORE_DISABLED_DIRECTIVE))
        throw new Error('로어북 항목의 비활성화 지시문이 외부에서 변경되었습니다. 내용을 보존하기 위해 동기화를 중단합니다.');
      return content.slice(LORE_DISABLED_DIRECTIVE.length);
    }
    return content;
  }
  function updateCatalog(module, entries, selection) {
    const communitySyntaxIndex=entries.findIndex((entry,i)=>selection.selected[i]&&resolveEntryActivation(entry)?.kind==='S'&&resolveEntryActivation(entry).scopes.some(group=>group.some(path=>path.startsWith('community/'))));
    const customLore=cnuiCustomLoreSupplement();
    const firstSyntaxIndex=entries.findIndex((entry,i)=>selection.selected[i]&&resolveEntryActivation(entry)?.kind==='S');
    const lorebook=entries.map((entry,i)=>{
      const active=selection.selected[i];
      const rule=resolveEntryActivation(entry);
      const storedBody=loreBodyWithoutCNUIDirective(entry);
      const migratingOldDisabled=entry.icuiEntryEnabled===undefined &&
        entry.icuiDisableDecoratorAdded===undefined && entry.key==='' &&
        typeof entry.icuiBaseContent==='string' && rule.key!=='';
      const key=migratingOldDisabled?rule.key:entry.key;
      const alwaysActive=migratingOldDisabled?rule.alwaysActive:entry.alwaysActive;
      const sourceBody=storedBody.split('\n[CNUI 알파 UI 문법:')[0].split('\n[CNUI 알파 가상 플랫폼 명칭:')[0];
      const priorBase=typeof entry.icuiBaseContent==='string'?entry.icuiBaseContent:null;
      const priorRenderedUnchanged=typeof entry.icuiLastRenderedHash==='number' &&
        hash(storedBody)===entry.icuiLastRenderedHash;
      const originalRender=priorBase===null?null:replaceLoreProse(priorBase,entry);
      const previouslyGenerated=priorBase!==null &&
        (sourceBody===priorBase || sourceBody===originalRender);
      const base=priorBase!==null && (priorRenderedUnchanged ||
        (entry.icuiLastRenderedHash===undefined && previouslyGenerated))
        ?priorBase:sourceBody;
      const body=replaceLoreProse(base,entry)+
        (active&&i===communitySyntaxIndex?cnuiCommunityLoreSupplement(entry):'')+
        (active&&i===firstSyntaxIndex?customLore:'');
      const injected=!active && !body.startsWith(LORE_DISABLED_DIRECTIVE);
      const content=injected?LORE_DISABLED_DIRECTIVE+body:body;
      if(entry.key===key && entry.alwaysActive===alwaysActive &&
         entry.content===content && entry.icuiBaseContent===base &&
         entry.icuiLastRenderedHash===hash(body) &&
         entry.icuiEntryEnabled===active && entry.icuiDisableDecoratorAdded===injected &&
         entry.icuiActivation===rule)return entry;
      return {...entry,key,alwaysActive,icuiActivation:rule,icuiBaseContent:base,
        icuiLastRenderedHash:hash(body),
        icuiEntryEnabled:active,icuiDisableDecoratorAdded:injected,content};
    });
    if(lorebook.every((entry,i)=>entry===entries[i]))return module;
    return {...module,lorebook};
  }

  function buildCanonicalLoreDescription(){
    return `창냄(ChangNaem) 통합 로어북 v${CNUI_LORE_VERSION} by ${BRAND_NAME} (기본 문법 S ${CNUI_LORE_COUNTS.syntax}개 + 현실성 보강 R ${CNUI_LORE_COUNTS.realism}개)\n<!-- CNUI-LORE-META id=cnui-lore-catalog version=${CNUI_LORE_VERSION} s=${CNUI_LORE_COUNTS.syntax} r=${CNUI_LORE_COUNTS.realism} -->`;
  }

  function buildCanonicalLoreModule(entriesOverride=null){
    const rawEntries=(entriesOverride||CNUI_EMBEDDED_LORE_ENTRIES).map(e=>({...e}));
    const selection=selectActivation(rawEntries);
    const mod={
      id: CNUI_LORE_MODULE_ID,
      namespace: CNUI_LORE_NAMESPACE,
      name: `창냄(ChangNaem) 전용 로어북 v${CNUI_LORE_VERSION}`,
      description: buildCanonicalLoreDescription(),
      icuiCatalog: CATALOG_NAMESPACE,
      icuiCatalogVersion: CNUI_LORE_VERSION,
      lorebook: rawEntries,
      regex: [],
      trigger: [],
      assets: []
    };
    return updateCatalog(mod, rawEntries, selection);
  }

  function moduleAttachmentSummary(db,catalog){
    const refs=new Set([catalog.id,catalog.namespace].filter(Boolean));
    const linked=values=>list(values).some(value=>refs.has(value));
    const global=linked(db.enabledModules) ||
      (typeof db.moduleIntergration==='string' && db.moduleIntergration.split(',').some(ref=>refs.has(ref.trim())));
    const personaCount=list(db.personas).filter(persona=>refs.has(persona?.embeddedModule?.id)).length;
    return {global,botCount:0,chatCount:0,personaCount,linked:global||personaCount>0};
  }

  function desiredEntryState(db,catalog,entries,selection) {
    const modules=list(db.modules);
    const sameId=modules.filter(module=>module?.id===catalog.id);
    if(sameId.length!==1)throw new Error('로어북 모듈 ID가 중복됩니다. 원본 연결을 수정하지 않았습니다.');
    const updated=updateCatalog(catalog,entries,selection);
    const next=updated===catalog?{}:{modules:modules.map(module=>module===catalog?updated:module)};
    return {next,updated,...moduleAttachmentSummary(db,catalog)};
  }

  async function readLoreDb() {
    const db = await API.getDatabase(LORE_DB_KEYS);
    if(!db)throw new Error('RisuAI 데이터베이스 읽기 권한이 필요합니다.');
    return db;
  }

  async function writeLoreDb(before,next,{allowInstallNew=false,allowUpgradeMeta=false,userConfirmed=false}={}) {
    const allowedTop=allowInstallNew?new Set(['modules','enabledModules']):new Set(['modules']);
    if(Object.keys(next).some(key=>!allowedTop.has(key)))
      throw new Error('로어북 전체 연결 변경 차단: 허용되지 않은 DB 키 수정 시도.');
    if(Object.hasOwn(next,'enabledModules')){
      const prevEn=list(before.enabledModules),nextEn=list(next.enabledModules);
      if(!allowInstallNew || nextEn.length<prevEn.length || !prevEn.every(id=>nextEn.includes(id)))
        throw new Error('기존 활성 모듈 목록 삭제·변경을 차단했습니다.');
    }
    if(Object.hasOwn(next,'modules')){
      const prev=list(before.modules),future=list(next.modules);
      if(allowInstallNew && future.length===prev.length+1){
        for(let i=0;i<prev.length;i++){
          if(prev[i]!==future[i] && !equal(prev[i],future[i]))
            throw new Error('신규 설치 중 기존 타 모듈 수정을 차단했습니다.');
        }
        const added=future[future.length-1];
        if(!identifyChangNaemModule(added).matched)
          throw new Error('창냄 소유가 아닌 모듈 생성은 차단했습니다.');
      }else{
        if(prev.length!==future.length)throw new Error('로어북 전체 모듈 수 변경을 차단했습니다.');
        for(let i=0;i<prev.length;i++){
          const a=prev[i],b=future[i];
          if(a===b)continue;
          if(!a||!b||a.id!==b.id)
            throw new Error('로어북 모듈 ID 변경을 차단했습니다.');
          if(!identifyChangNaemModule(a).matched || !identifyChangNaemModule(b).matched)
            throw new Error('창냄 소유가 아닌 로어북 수정은 차단했습니다.');
          const allowedModKeys=allowUpgradeMeta
            ?new Set(['lorebook','name','description','namespace','icuiCatalog','icuiCatalogVersion'])
            :new Set(['lorebook']);
          const keys=new Set([...Object.keys(a),...Object.keys(b)]);
          if([...keys].some(key=>!allowedModKeys.has(key)&&!equal(a[key],b[key])))
            throw new Error('로어북 모듈 허용 속성 외 변경을 차단했습니다.');
          const oldEntries=list(a.lorebook),newEntries=list(b.lorebook);
          if(!allowUpgradeMeta){
            if(oldEntries.length!==newEntries.length || oldEntries.some((entry,j)=>entry?.id!==newEntries[j]?.id))
              throw new Error('로어북 내부 항목 추가·삭제·재정렬을 차단했습니다.');
            for(let j=0;j<oldEntries.length;j++){
              const original=oldEntries[j],revised=newEntries[j];
              const fields=new Set([...Object.keys(original),...Object.keys(revised)]);
              const oldFormat=original.icuiEntryEnabled===undefined &&
                original.icuiDisableDecoratorAdded===undefined && original.key==='' &&
                typeof original.icuiBaseContent==='string' && original.icuiActivation?.key;
              if(original.key!==revised.key || original.alwaysActive!==revised.alwaysActive){
                if(!oldFormat || revised.key!==original.icuiActivation.key ||
                   revised.alwaysActive!==original.icuiActivation.alwaysActive)
                  throw new Error('사용자 키워드·alwaysActive 변경을 차단했습니다.');
              }
              if([...fields].some(key=>!['id','key','alwaysActive','content','icuiBaseContent',
                'icuiEntryEnabled','icuiDisableDecoratorAdded','icuiLastRenderedHash','icuiActivation'].includes(key)&&!equal(original[key],revised[key])))
                throw new Error('로어북 내부 허용 필드 외 변경을 차단했습니다.');
            }
          }
        }
      }
    }
    const fields = Object.keys(next).filter(key => !equal(before[key] ?? [],next[key]));
    if(!fields.length)return false;
    const update = Object.fromEntries(fields.map(key => [key,next[key]]));
    await ensureHostForWrite('로어북 동기화',{userConfirmed:userConfirmed||pocketLoreSessionConsent});
    const fresh = await readLoreDb();
    if(!LORE_DB_KEYS.every(key => equal(fresh[key],before[key]))) {
      throw new Error('외부 편집이 감지되었습니다. 다시 동기화하세요.');
    }
    try {
      await API.setDatabaseLite(update);
      const saved = await readLoreDb();
      if(!fields.every(key => equal(saved[key],update[key]))) {
        throw new Error('로어북 내부 항목 저장 검증에 실패했습니다.');
      }
      return true;
    } catch(error) {
      let rollbackStatus;
      try {
        const observed = await readLoreDb();
        const restored = {};
        for(const key of fields) {
          if(equal(observed[key],update[key]))restored[key]=before[key] ?? [];
        }
        if(Object.keys(restored).length)await API.setDatabaseLite(restored);
        const checked = await readLoreDb();
        rollbackStatus = fields.every(key => equal(checked[key]??[],before[key]??[]))
          ? '이전 저장 상태가 확인되었습니다.' : '일부 저장 상태를 확인할 수 없습니다. 백업을 확인하세요.';
      } catch {
        rollbackStatus = '저장 상태를 확인할 수 없습니다. 백업을 확인하세요.';
      }
      throw new Error((error?.message||String(error))+' '+rollbackStatus);
    }
  }

  async function nativeVisibility(module) {
    if(typeof API.getCurrentLorebookEntries!=='function')return '';
    try{
      const ids=new Set(list(module?.lorebook).filter(entry=>entry.icuiEntryEnabled!==false && (entry.key||entry.alwaysActive)).map(entry=>entry.id));
      const visible=list(await API.getCurrentLorebookEntries()).filter(entry=>ids.has(entry?.id)).length;
      return '\n현재 채팅에서 확인된 원시 로어북 '+visible+'개 · 키워드·예산 적용 전';
    }catch{return '\n현재 채팅의 원시 로어북을 조회하지 못했습니다.';}
  }

  async function installOrUpgradeLoreModule({userConfirmed=false,enableGlobally=true}={}) {
    const db=await readLoreDb();
    const matches=findChangNaemLoreModules(db.modules);
    if(matches.length>1){
      return {ok:false,action:'duplicate',message:`창냄 로어북 모듈이 ${matches.length}개 중복되어 있습니다. RisuAI/PocketRisu 모듈 목록에서 1개만 남긴 뒤 다시 시도하세요.`};
    }
    if(matches.length===0){
      const freshModule=buildCanonicalLoreModule();
      const nextModules=[...list(db.modules),freshModule];
      const nextEnabled=list(db.enabledModules);
      const next={modules:nextModules};
      if(enableGlobally && !nextEnabled.includes(freshModule.id)){
        next.enabledModules=[...nextEnabled,freshModule.id];
      }
      await writeLoreDb(db,next,{allowInstallNew:true,userConfirmed});
      const selection=selectActivation(freshModule.lorebook);
      loreSyncState=`로어북 v${CNUI_LORE_VERSION} 자동 설치 완료 · 문법(S) ${selection.syntax}개 / 현실성(R) ${selection.realism}개 · 전역 활성화됨`;
      return {ok:true,action:'installed',module:freshModule,message:loreSyncState};
    }
    const [{module:existing,info}]=matches;
    const cmp=compareVersions(info.version,CNUI_LORE_VERSION);
    if(cmp>=0){
      const entries=catalogActivation(existing);
      const selection=selectActivation(entries);
      const state=desiredEntryState(db,existing,entries,selection);
      const saved=await writeLoreDb(db,state.next,{userConfirmed});
      const loc=state.global?'전역 연결':state.personaCount>0?`페르소나 ${state.personaCount}개`:'전역 미연결 (모듈 화면에서 켜기 권장)';
      loreSyncState=`로어북 v${info.version} (${saved?'동기화 완료':'최신 상태'}, ${info.via}) · 문법(S) ${selection.syntax}개 / 현실성(R) ${selection.realism}개 · ${loc}`;
      return {ok:true,action:saved?'synced':'noop',module:state.updated,message:loreSyncState};
    }
    // Older version detected -> upgrade in-place while preserving user module ID, attachments, and edited entries
    const existingEntries=catalogActivation(existing);
    const existingById=new Map(existingEntries.map(e=>[e.id,e]));
    const existingByComment=new Map(existingEntries.map(e=>[String(e.comment||''),e]));
    const mergedRaw=CNUI_EMBEDDED_LORE_ENTRIES.map(canonical=>{
      const old=existingById.get(canonical.id) || existingByComment.get(String(canonical.comment||''));
      if(!old)return {...canonical};
      const oldClean=loreBodyWithoutCNUIDirective(old).split('\n[CNUI 알파 UI 문법:')[0].split('\n[CNUI 알파 가상 플랫폼 명칭:')[0];
      const priorBase=typeof old.icuiBaseContent==='string'?old.icuiBaseContent:null;
      const userEdited=priorBase!==null && oldClean!==priorBase &&
        !(typeof old.icuiLastRenderedHash==='number' && hash(loreBodyWithoutCNUIDirective(old))===old.icuiLastRenderedHash);
      return {
        ...canonical,
        key: old.key || canonical.key,
        alwaysActive: typeof old.alwaysActive==='boolean'?old.alwaysActive:canonical.alwaysActive,
        content: userEdited?oldClean:canonical.content,
        icuiBaseContent: userEdited?oldClean:canonical.content
      };
    });
    const selection=selectActivation(mergedRaw);
    const upgradedBase={
      ...existing,
      namespace: existing.namespace || CNUI_LORE_NAMESPACE,
      name: `창냄(ChangNaem) 전용 로어북 v${CNUI_LORE_VERSION}`,
      description: buildCanonicalLoreDescription(),
      icuiCatalog: CATALOG_NAMESPACE,
      icuiCatalogVersion: CNUI_LORE_VERSION,
      lorebook: mergedRaw
    };
    const upgraded=updateCatalog(upgradedBase,mergedRaw,selection);
    const next={modules:list(db.modules).map(m=>m===existing?upgraded:m)};
    await writeLoreDb(db,next,{allowUpgradeMeta:true,userConfirmed});
    loreSyncState=`구버전 로어북(${info.version}) → v${CNUI_LORE_VERSION} 안전 업그레이드 완료 (연결·사용자 편집 보존) · S ${selection.syntax} / R ${selection.realism}`;
    return {ok:true,action:'upgraded',module:upgraded,message:loreSyncState};
  }

  async function synchronizeLoreModule() {
    const db=await readLoreDb();
    const matches=findChangNaemLoreModules(db.modules);
    if(!matches.length)return '창냄 로어북 모듈이 아직 설치되지 않았습니다. ‘자동 설치 / 동기화’ 버튼 또는 설정 마법사 완료로 즉시 설치할 수 있습니다.';
    if(matches.length!==1)return '로어북 모듈이 중복되어 있습니다. RisuAI/PocketRisu에서 사용자가 원하는 연결과 원본을 확인하고 한 개만 남긴 뒤 동기화하세요.';
    const [{module:catalog,info}]=matches;
    const entries=catalogActivation(catalog);
    const selection=selectActivation(entries);
    const state=desiredEntryState(db,catalog,entries,selection);
    const saved=await writeLoreDb(db,state.next);
    const location=state.global?'전역 연결':
      state.personaCount>0?'페르소나 '+state.personaCount+'개':
      '전역 미연결 (RisuAI/PocketRisu 모듈 화면에서 켜기 권장)';
    const verNote=compareVersions(info.version,CNUI_LORE_VERSION)<0?` (구버전 v${info.version} · 업그레이드 권장)`:` (v${info.version} · 식별:${info.via})`;
    return '로어북 내부 항목 '+(saved?'저장 완료':'최신 상태')+verNote+
      ' · 문법(S) '+selection.syntax+'개 / 현실성(R) '+selection.realism+
      '개 · 전체 모듈 ON/OFF는 사용자 관리 · '+location+await nativeVisibility(state.updated);
  }

  function queueLoreSync() {
    loreSyncPromise=loreSyncPromise.then(async ()=>{
      try{
        loreSyncState=await synchronizeLoreModule();
      }catch(error){
        loreSyncState='로어북 항목 동기화 실패 · '+(error?.message||String(error));
        console.warn('[ICUI] '+loreSyncState);
      }
      const status=typeof document!=='undefined'?document.getElementById('lorestatus'):null;
      if(status)status.textContent=loreSyncState;
      const venusStatus=typeof document!=='undefined'?document.getElementById('venus-mode-status'):null;
      if(venusStatus&&config.venusBlessing)venusStatus.textContent='비너스의 가호 활성 (타 플랫폼 병행) · 로어북 동기화: '+loreSyncState;
      return loreSyncState;
    });
    return loreSyncPromise;
  }

  // Pure JS RisuAI rpack (.risum) encoder for one-click export fallback
  const RPACK_HEX='2c f7 84 8b c9 65 fb b6 9f ae b3 03 2d 01 69 74 1f e4 a3 ec ee 5c 34 21 93 4a 0f 6a e2 62 02 9e 22 9c fd 3c fc 71 c7 c6 ad 59 67 05 70 6d 8a 44 12 fa 24 86 5f af d1 7a 47 ce fe 50 63 dd 51 06 6f 18 e0 52 a8 09 9d 56 73 4c b8 53 6c c3 a0 0e 19 cf 3e 0d 7e 07 32 68 46 ea 48 f9 99 2e ab a4 49 20 5e 55 35 38 0c bc d3 b1 58 16 79 28 0a 1a e1 f2 cd c4 39 db a2 ba 60 72 76 7d 95 ef 7f c8 c0 de 37 94 bf b5 14 81 92 25 45 ac e7 f5 66 a7 2b 36 5a c1 13 e3 4b 3a e8 8d 83 1b 7c 27 b0 9a 42 eb 87 aa dc 54 8e 78 26 d2 57 29 d4 b7 f8 2f 8f 89 75 f0 41 77 c2 1e ff d8 15 11 e5 04 97 17 f3 31 d0 9b 00 d7 ca b4 4f 2a 3b d9 b2 6b da 5d a1 3f 30 61 bd 91 3d 4e e6 df be 4d 82 8c 1d 23 10 98 64 f4 85 33 7b 90 43 bb a9 88 f1 d6 a5 1c f6 cc 6e b9 5b 0b 96 ed d5 e9 c5 cb 08 a6 80 40';
  const RPACK_ENC=new Uint8Array(256);
  {
    const map=RPACK_HEX.split(/\s+/).map(x=>parseInt(x,16));
    for(let i=0;i<256;i++)RPACK_ENC[map[i]]=i;
  }
  function buildRisumBlobBytes(modObj=null){
    const module=modObj||buildCanonicalLoreModule();
    const jsonBytes=new TextEncoder().encode(JSON.stringify({module,type:'risuModule'}));
    const out=new Uint8Array(6+jsonBytes.length+1);
    out[0]=0x6f;out[1]=0x00;
    const len=jsonBytes.length;
    out[2]=len&0xff;out[3]=(len>>>8)&0xff;out[4]=(len>>>16)&0xff;out[5]=(len>>>24)&0xff;
    for(let i=0;i<len;i++)out[6+i]=RPACK_ENC[jsonBytes[i]];
    out[6+len]=0x00;
    return out;
  }

  const CNUI_NAI_LORE_IDS = ['cnui-nai-s-guide-aux','cnui-nai-s-guide-main','cnui-nai-r-realism'];
  const CNUI_NAI_LORE_LABELS = {
    'cnui-nai-s-guide-aux':'#328 보조변환(S)',
    'cnui-nai-s-guide-main':'#329 메인직접(S)',
    'cnui-nai-r-realism':'#330 현실성(R)'
  };
  function computeExpectedNaiLoreIds(cfgOverride=null,runtimeOnOverride=null){
    const cfg=cfgOverride||config;
    const runtimeOn=typeof runtimeOnOverride==='boolean'
      ?runtimeOnOverride
      :(typeof cnuiNaiRuntimeEnabled==='function'&&cnuiNaiRuntimeEnabled());
    if(!runtimeOn)return [];
    const pMode=cfg?.nai?.promptMode||'aux_convert';
    if(pMode==='aux_auto')return [];
    if(pMode==='main_direct')return ['cnui-nai-s-guide-main','cnui-nai-r-realism'];
    return ['cnui-nai-s-guide-aux','cnui-nai-r-realism'];
  }
  async function naiInspectLoreSyncStatus(){
    const expectedActiveIds=computeExpectedNaiLoreIds();
    const fmtIds=ids=>ids.length?ids.map(id=>CNUI_NAI_LORE_LABELS[id]||id).join(', '):'없음(전부 비활성)';
    try{
      const db=await readLoreDb();
      const matches=findChangNaemLoreModules(db.modules);
      if(!matches.length){
        return {
          installed:false,version:'',totalEntries:0,hasNaiEntries:false,
          activeNaiIds:[],expectedActiveIds,synced:false,
          summaryText:`창냄 로어북 미설치 · [로어북 지금 동기화]를 누르면 v${CNUI_LORE_VERSION} 로어북(#328~#330 포함)을 자동 설치합니다.`
        };
      }
      if(matches.length>1){
        return {
          installed:true,version:matches.map(m=>m.info.version).join(', '),
          totalEntries:list(matches[0].module?.lorebook).length,hasNaiEntries:false,
          activeNaiIds:[],expectedActiveIds,synced:false,
          summaryText:`창냄 로어북 중복(${matches.length}개) 감지 · 모듈 목록에서 1개만 남긴 뒤 동기화해 주세요.`
        };
      }
      const [{module,info}]=matches;
      const entries=list(module.lorebook);
      const totalEntries=entries.length;
      const naiEntries=CNUI_NAI_LORE_IDS.map(id=>entries.find(e=>e?.id===id)).filter(Boolean);
      const hasNaiEntries=naiEntries.length===CNUI_NAI_LORE_IDS.length;
      const activeNaiIds=naiEntries.filter(e=>{
        const body=String(e.content||'');
        return e.icuiEntryEnabled!==undefined?!!e.icuiEntryEnabled:!body.startsWith(LORE_DISABLED_DIRECTIVE);
      }).map(e=>e.id);
      const idsMatch=hasNaiEntries && activeNaiIds.length===expectedActiveIds.length && expectedActiveIds.every(id=>activeNaiIds.includes(id));
      const isLatest=compareVersions(info.version,CNUI_LORE_VERSION)>=0;
      const synced=idsMatch && isLatest;
      const att=moduleAttachmentSummary(db,module);
      const linkNote=att.global?' · 전역 연결됨':att.personaCount>0?` · 페르소나 ${att.personaCount}개 연결`:' · 전역 미연결(개별 봇 연결 가능)';
      let summaryText='';
      if(!hasNaiEntries){
        summaryText=`구버전 로어북(v${info.version||'?'}, ${totalEntries}개)에 NAI 항목(#328~#330)이 없습니다 · [로어북 지금 동기화]로 v${CNUI_LORE_VERSION} 업그레이드 필요`;
      }else if(!isLatest){
        summaryText=`구버전 로어북(v${info.version}) 감지 · v${CNUI_LORE_VERSION} [🖼...] 우선순위(135) 반영을 위해 [로어북 지금 동기화]를 눌러 주세요.`;
      }else if(!idsMatch){
        summaryText=`로어북 #328~#330 동기화 필요 · 현재 활성 [${fmtIds(activeNaiIds)}] → 필요 [${fmtIds(expectedActiveIds)}]`;
      }else{
        summaryText=`로어북 v${info.version} 동기화 완료 · 활성 [${fmtIds(activeNaiIds)}]${linkNote}`;
      }
      return {
        installed:true,version:info.version,totalEntries,hasNaiEntries,
        activeNaiIds,expectedActiveIds,synced,summaryText
      };
    }catch(error){
      return {
        installed:false,version:'',totalEntries:0,hasNaiEntries:false,
        activeNaiIds:[],expectedActiveIds,synced:false,
        summaryText:'로어북 상태 조회 실패: '+(error?.message||String(error))
      };
    }
  }

  async function inspectLorebookForViewer(){
    const host=hostStateLabel();
    try{
      const db=await readLoreDb();
      const matches=findChangNaemLoreModules(db.modules);
      const nativeCount=typeof API.getCurrentLorebookEntries==='function'
        ?list(await API.getCurrentLorebookEntries()).length:null;
      if(!matches.length){
        const previewMod=buildCanonicalLoreModule();
        const sel=selectActivation(previewMod.lorebook);
        return {
          installed:false,duplicate:false,host,nativeCount,
          moduleName:previewMod.name,moduleId:previewMod.id,version:CNUI_LORE_VERSION,via:'embedded-preview',
          linkedText:'미설치 (내장 카탈로그 미리보기)',
          syntaxCount:sel.syntax,realismCount:sel.realism,
          entries:previewMod.lorebook.map((e,i)=>({
            index:i+1,id:e.id,comment:e.comment||e.id,kind:resolveEntryActivation(e)?.kind||'S',
            active:!!sel.selected[i],key:e.key,alwaysActive:!!e.alwaysActive,
            scopes:(resolveEntryActivation(e)?.scopes||[]).flat(),
            content:String(e.content||'')
          }))
        };
      }
      if(matches.length>1){
        return {
          installed:true,duplicate:true,host,nativeCount,
          moduleName:`중복 모듈 ${matches.length}개 감지`,
          moduleId:matches.map(m=>m.module.id).join(', '),
          version:matches.map(m=>m.info.version).join(', '),
          via:'duplicate',linkedText:'중복 해결 필요',syntaxCount:0,realismCount:0,entries:[]
        };
      }
      const [{module,info}]=matches;
      const entries=catalogActivation(module);
      const att=moduleAttachmentSummary(db,module);
      const linkedText=att.global?'전역 연결됨':att.personaCount>0?`페르소나 ${att.personaCount}개 연결`:'전역 미연결 (RisuAI/PocketRisu 모듈 목록에서 켜기 권장)';
      const mapped=entries.map((e,i)=>{
        const rule=resolveEntryActivation(e);
        const body=String(e.content||'');
        const active=e.icuiEntryEnabled!==undefined?!!e.icuiEntryEnabled:!body.startsWith(LORE_DISABLED_DIRECTIVE);
        return {
          index:i+1,id:e.id,comment:e.comment||e.id,kind:rule?.kind||'S',
          active,key:e.key,alwaysActive:!!e.alwaysActive,
          scopes:(rule?.scopes||[]).flat(),content:body
        };
      });
      return {
        installed:true,duplicate:false,host,nativeCount,
        moduleName:module.name||CNUI_LORE_MODULE_ID,moduleId:module.id,version:info.version,via:info.via,
        linkedText,
        syntaxCount:mapped.filter(x=>x.kind==='S'&&x.active).length,
        realismCount:mapped.filter(x=>x.kind==='R'&&x.active).length,
        entries:mapped
      };
    }catch(error){
      return {installed:false,duplicate:false,error:error?.message||String(error),host,nativeCount:null,moduleName:'조회 불가',moduleId:'',version:'',via:'error',linkedText:'DB 읽기 실패',syntaxCount:0,realismCount:0,entries:[]};
    }
  }

  async function getBot(){
    try{
      const character=await API.getCharacter();
      if(!character)return null;
      return {id:botIdentity(character),name:String(character.name||'')};
    }catch{return null;}
  }
