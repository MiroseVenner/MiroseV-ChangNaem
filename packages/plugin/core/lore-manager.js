  const CATALOG_NAMESPACE = 'icui124_lore_catalog';
  const CNUI_LORE_MODULE_ID = 'cnui-lorebook-module-v1';
  const CNUI_LORE_NAMESPACE = 'cnui_lore_catalog';
  const CNUI_LORE_VERSION = '0.9.8';
  const CNUI_LORE_MARKS_KEY = 'cnui.loreModuleMarks.v1';
  const CNUI_LEGACY_RENAME_LABEL = '창냄 레거시 모듈(사용자가 수정한적 없다면 삭제해도 됩니다)';
  const CNUI_LORE_COUNTS = {syntax:169,realism:161,total:330};
  const CNUI_LORE_PARTS = Object.freeze(['syntax','atmosphere','illust']);
  const CNUI_SPLIT_LORE_DEFS = Object.freeze({
    syntax: Object.freeze({
      part: 'syntax',
      id: 'cnui-lore-syntax-v1',
      namespace: 'cnui_lore_syntax',
      catalog: 'cnui_lore_split_syntax',
      name: `창냄(ChangNaem) 문법 로어북 v${CNUI_LORE_VERSION}`,
      label: '문법(S)',
      shortLabel: '문법',
      filename: `창냄_로어북_문법_v${CNUI_LORE_VERSION}.risum`,
      summaryLabel: '플랫폼 기본 문법 S',
      nameRe: /창냄\(ChangNaem\)\s*문법\s*로어북/i
    }),
    atmosphere: Object.freeze({
      part: 'atmosphere',
      id: 'cnui-lore-atmosphere-v1',
      namespace: 'cnui_lore_atmosphere',
      catalog: 'cnui_lore_split_atmosphere',
      name: `창냄(ChangNaem) 분위기 로어북 v${CNUI_LORE_VERSION}`,
      label: '분위기(R)',
      shortLabel: '분위기',
      filename: `창냄_로어북_분위기_v${CNUI_LORE_VERSION}.risum`,
      summaryLabel: '플랫폼 현실성·분위기 보강 R',
      nameRe: /창냄\(ChangNaem\)\s*분위기\s*로어북/i
    }),
    illust: Object.freeze({
      part: 'illust',
      id: 'cnui-lore-illust-v1',
      namespace: 'cnui_lore_illust',
      catalog: 'cnui_lore_split_illust',
      name: `창냄(ChangNaem) 삽화 로어북 v${CNUI_LORE_VERSION}`,
      label: '삽화(NAI)',
      shortLabel: '삽화',
      filename: `창냄_로어북_삽화_v${CNUI_LORE_VERSION}.risum`,
      summaryLabel: 'NovelAI 삽화 지시 S 2개 + R 1개',
      nameRe: /창냄\(ChangNaem\)\s*삽화\s*로어북/i
    })
  });
  const CNUI_SPLIT_ALL_REFS = Object.freeze(
    CNUI_LORE_PARTS.flatMap(p=>[CNUI_SPLIT_LORE_DEFS[p].id,CNUI_SPLIT_LORE_DEFS[p].namespace])
  );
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
    if(len===167||len===160||len===3)return '0.9.5';
    if(len===330)return '0.9.4';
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

  function resolveEntryActivation(entry){
    if(entry?.icuiActivation)return entry.icuiActivation;
    const base=CNUI_EMBEDDED_BY_ID.get(entry?.id) || CNUI_EMBEDDED_BY_COMMENT.get(String(entry?.comment||''));
    return base?.icuiActivation || null;
  }

  function isNaiLoreEntry(entry){
    const rule=resolveEntryActivation(entry);
    if(!rule)return false;
    return rule.scope==='nai/illust'||(Array.isArray(rule.scopes)&&rule.scopes.some(paths=>Array.isArray(paths)&&paths.includes('nai/illust')));
  }

  function loreEntryPartKey(entry){
    if(isNaiLoreEntry(entry))return 'illust';
    const rule=resolveEntryActivation(entry);
    return rule?.kind==='R'?'atmosphere':'syntax';
  }

  const CNUI_EMBEDDED_SPLIT_ENTRIES = Object.freeze({
    syntax: CNUI_EMBEDDED_LORE_ENTRIES.filter(e=>loreEntryPartKey(e)==='syntax'),
    atmosphere: CNUI_EMBEDDED_LORE_ENTRIES.filter(e=>loreEntryPartKey(e)==='atmosphere'),
    illust: CNUI_EMBEDDED_LORE_ENTRIES.filter(e=>loreEntryPartKey(e)==='illust')
  });
  const CNUI_SPLIT_CANONICAL_HASH = Object.freeze({
    syntax: String(hash(JSON.stringify(CNUI_EMBEDDED_SPLIT_ENTRIES.syntax))),
    atmosphere: String(hash(JSON.stringify(CNUI_EMBEDDED_SPLIT_ENTRIES.atmosphere))),
    illust: String(hash(JSON.stringify(CNUI_EMBEDDED_SPLIT_ENTRIES.illust)))
  });

  // v0.9.5 — Identify the 3 split lorebook modules (syntax / atmosphere / illust).
  // Never overlaps with legacy unified modules or the 4th module (cnui-image-vault-v1).
  function identifySplitLoreModule(module){
    if(!module || typeof module!=='object')return {matched:false,part:'',via:'',version:'',digest:''};
    const entries=list(module.lorebook);
    if(!entries.length || list(module.regex).length || list(module.trigger).length || module.cjs)
      return {matched:false,part:'',via:'',version:'',digest:''};
    const meta=parseLoreMetaTag(module.description);
    for(const part of CNUI_LORE_PARTS){
      const def=CNUI_SPLIT_LORE_DEFS[part];
      let via='';
      if(module.id===def.id || module.namespace===def.namespace){
        via='id/namespace';
      }else if(module.icuiCatalog===def.catalog){
        via='catalog';
      }else if(meta?.id===def.id || meta?.part===part){
        via='description-meta';
      }else if(def.nameRe.test(String(module.name||''))){
        via='module-name';
      }
      if(via)return {matched:true,part,via,version:detectLoreModuleVersion(module,meta),digest:meta?.digest||''};
    }
    return {matched:false,part:'',via:'',version:'',digest:''};
  }

  // Multi-signal identification for legacy unified ChangNaem lorebook modules.
  // Explicitly excludes the 3 new v0.9.5 split modules so they are never misidentified as legacy.
  function identifyChangNaemModule(module){
    if(!module || typeof module!=='object')return {matched:false,via:'',version:''};
    if(identifySplitLoreModule(module).matched)return {matched:false,via:'',version:''};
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
    }else if(/창냄\(ChangNaem\)\s*전용\s*로어북|인방\/커뮤\s*UI\s*v1\.2\.\d+\s*·\s*로어북|창냄\s*레거시\s*모듈/i.test(String(module.name||''))){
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

  function findSplitLoreModules(modules){
    const res={syntax:[],atmosphere:[],illust:[],legacy:[]};
    for(const module of list(modules)){
      const splitInfo=identifySplitLoreModule(module);
      if(splitInfo.matched){
        res[splitInfo.part].push({module,info:splitInfo});
        continue;
      }
      const legInfo=identifyChangNaemModule(module);
      if(legInfo.matched)res.legacy.push({module,info:legInfo});
    }
    return res;
  }

  function catalogActivation(module) {
    const entries = list(module.lorebook);
    const splitInfo=identifySplitLoreModule(module);
    const legInfo=splitInfo.matched?null:identifyChangNaemModule(module);
    if(!entries.length || (!splitInfo.matched && !legInfo?.matched)) {
      throw new Error('가져온 로어북 모듈의 형식을 확인할 수 없습니다.');
    }
    const seen=new Set();
    const normalized=[];
    for(const entry of entries){
      const rule=resolveEntryActivation(entry);
      const eid=entry?.id || CNUI_EMBEDDED_BY_COMMENT.get(String(entry?.comment||''))?.id;
      if(!rule && !CNUI_EMBEDDED_BY_ID.has(entry?.id) && !CNUI_EMBEDDED_BY_COMMENT.has(String(entry?.comment||''))){
        // Preserve user-added custom entries untouched
        normalized.push(entry);
        continue;
      }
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
    rules.push('커뮤니티 게시글에 단일 짤방·사진([🖼짤방: ...])을 첨부할 때는 반드시 본문: 바로 아래 첫 줄(글 본문 위)에 배치하고 그 아래에 본문 텍스트를 작성한다.');
    rules.push('댓글(- )과 대댓글(-- )은 반드시 줄바꿈해 새 줄에 하나씩 작성하며 같은 줄에 이어 쓰지 않는다.');
    rules.push('게시글 제목 안에 [념글]·[공지] 같은 대괄호 말머리를 넣지 않으며, 대댓글은 절대 같은 줄에 이어 쓰지 말고 반드시 줄바꿈 뒤 -- 닉네임: 내용으로 작성한다.');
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
  function loreBodyWithoutCNUIDirectiveSafe(entry) {
    const content=String(entry?.content??'');
    if(entry?.icuiDisableDecoratorAdded===true && content.startsWith(LORE_DISABLED_DIRECTIVE)){
      return content.slice(LORE_DISABLED_DIRECTIVE.length);
    }
    return content;
  }
  function updateCatalog(module, entries, selection) {
    const communitySyntaxIndex=entries.findIndex((entry,i)=>selection.selected[i]&&resolveEntryActivation(entry)?.kind==='S'&&resolveEntryActivation(entry).scopes.some(group=>group.some(path=>path.startsWith('community/'))));
    const customLore=cnuiCustomLoreSupplement();
    const firstSyntaxIndex=entries.findIndex((entry,i)=>selection.selected[i]&&resolveEntryActivation(entry)?.kind==='S'&&!isNaiLoreEntry(entry));
    const lorebook=entries.map((entry,i)=>{
      const rule=resolveEntryActivation(entry);
      if(!rule)return entry;
      const active=selection.selected[i];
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

  function buildSplitLoreDescription(partKey, count){
    const def=CNUI_SPLIT_LORE_DEFS[partKey];
    const cnt=typeof count==='number'?count:CNUI_EMBEDDED_SPLIT_ENTRIES[partKey].length;
    return `${def.name} by ${BRAND_NAME} (${def.summaryLabel} ${cnt}개)\n<!-- CNUI-LORE-META id=${def.id} part=${def.part} version=${CNUI_LORE_VERSION} count=${cnt} digest=${CNUI_SPLIT_CANONICAL_HASH[partKey]} -->`;
  }

  function isEntryUserEdited(old, canonical){
    const cleanFull=loreBodyWithoutCNUIDirectiveSafe(old);
    const oldClean=cleanFull.split('\n[CNUI 알파 UI 문법:')[0].split('\n[CNUI 알파 가상 플랫폼 명칭:')[0];
    const priorBase=typeof old.icuiBaseContent==='string'?old.icuiBaseContent:null;
    const contentEdited=priorBase!==null && oldClean!==priorBase &&
      !(typeof old.icuiLastRenderedHash==='number' && hash(cleanFull)===old.icuiLastRenderedHash);
    const origKey=old.icuiActivation?.key ?? canonical?.key;
    const keyEdited=Boolean(canonical && typeof old.key==='string' && old.key!=='' && old.key!==origKey && old.key!==canonical.key);
    const origAlways=typeof old.icuiActivation?.alwaysActive==='boolean'?old.icuiActivation.alwaysActive:canonical?.alwaysActive;
    const alwaysEdited=Boolean(canonical && typeof old.alwaysActive==='boolean' && old.alwaysActive!==origAlways && old.alwaysActive!==canonical.alwaysActive);
    return {contentEdited,keyEdited,alwaysEdited,anyEdited:contentEdited||keyEdited||alwaysEdited,oldClean};
  }

  function extractUserEditedEntries(sourceModules){
    const byId=new Map();
    const byComment=new Map();
    for(const item of list(sourceModules)){
      const mod=item?.module||item;
      for(const old of list(mod?.lorebook)){
        if(!old||typeof old!=='object')continue;
        const cleanFull=loreBodyWithoutCNUIDirectiveSafe(old);
        const oldClean=cleanFull.split('\n[CNUI 알파 UI 문법:')[0].split('\n[CNUI 알파 가상 플랫폼 명칭:')[0];
        const priorBase=typeof old.icuiBaseContent==='string'?old.icuiBaseContent:null;
        const userEdited=priorBase!==null && oldClean!==priorBase &&
          !(typeof old.icuiLastRenderedHash==='number' && hash(cleanFull)===old.icuiLastRenderedHash);
        const canonical=CNUI_EMBEDDED_BY_ID.get(old.id) || CNUI_EMBEDDED_BY_COMMENT.get(String(old.comment||''));
        const keyEdited=!!(canonical && old.key && old.key!==canonical.key);
        const aaEdited=!!(canonical && typeof old.alwaysActive==='boolean' && old.alwaysActive!==canonical.alwaysActive);
        if(userEdited||keyEdited||aaEdited){
          const rec={
            userEdited,
            content:userEdited?oldClean:null,
            key:keyEdited?old.key:null,
            alwaysActive:aaEdited?old.alwaysActive:null
          };
          if(old.id && !byId.has(old.id))byId.set(old.id,rec);
          const cm=String(old.comment||'');
          if(cm && !byComment.has(cm))byComment.set(cm,rec);
        }
      }
    }
    return {byId,byComment};
  }

  function buildSplitLoreModule(partKey, entriesOverride=null, userEdits=null){
    const def=CNUI_SPLIT_LORE_DEFS[partKey];
    if(!def)throw new Error(`알 수 없는 분할 로어북 파트입니다: ${partKey}`);
    const baseEntries=entriesOverride||CNUI_EMBEDDED_SPLIT_ENTRIES[partKey];
    const rawEntries=baseEntries.map(e=>{
      const copy={...e};
      const edited=userEdits&&(userEdits.byId.get(e.id)||userEdits.byComment.get(String(e.comment||'')));
      if(edited){
        if(edited.key)copy.key=edited.key;
        if(typeof edited.alwaysActive==='boolean')copy.alwaysActive=edited.alwaysActive;
        if(edited.userEdited&&typeof edited.content==='string'){
          copy.content=edited.content;
          copy.icuiBaseContent=edited.content;
        }
      }
      return copy;
    });
    const selection=selectActivation(rawEntries);
    const mod={
      id: def.id,
      namespace: def.namespace,
      name: def.name,
      description: buildSplitLoreDescription(partKey, rawEntries.length),
      icuiCatalog: def.catalog,
      icuiCatalogVersion: CNUI_LORE_VERSION,
      lorebook: rawEntries,
      regex: [],
      trigger: [],
      assets: []
    };
    return updateCatalog(mod, rawEntries, selection);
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

  async function writeLoreDb(before,next,{allowInstallNew=false,allowUpgradeMeta=false,allowRenameLegacy=false,userConfirmed=false,allowEnableToggle=null,allowDisableLegacy=null}={}) {
    const allowedTop=(allowInstallNew||allowEnableToggle||allowDisableLegacy)?new Set(['modules','enabledModules']):new Set(['modules']);
    if(Object.keys(next).some(key=>!allowedTop.has(key)))
      throw new Error('로어북 전체 연결 변경 차단: 허용되지 않은 DB 키 수정 시도.');
    if(Object.hasOwn(next,'enabledModules')){
      const prevEn=list(before.enabledModules),nextEn=list(next.enabledModules);
      if(allowEnableToggle||allowDisableLegacy){
        // v0.9.5 auto management: only ChangNaem-owned split module IDs/namespaces may be toggled,
        // and legacy unified lorebook IDs/namespaces may ONLY be removed (disabled as backup).
        // Every other enabled module ID and its order must stay byte-identical.
        const allowedSet=new Set([...(allowEnableToggle||[]),...(allowDisableLegacy||[])]);
        const others=ids=>ids.filter(id=>!allowedSet.has(id));
        if(!equal(others(prevEn),others(nextEn)))
          throw new Error('창냄 로어북 외 다른 활성 모듈 목록 변경을 차단했습니다.');
        if(allowDisableLegacy && nextEn.some(id=>allowDisableLegacy.has(id)))
          throw new Error('구버전 통합 로어북 재활성화를 차단했습니다.');
        for(const part of CNUI_LORE_PARTS){
          const def=CNUI_SPLIT_LORE_DEFS[part];
          const partRefs=new Set([def.id,def.namespace]);
          if(nextEn.filter(id=>partRefs.has(id)).length>1)
            throw new Error(`창냄 ${def.label} 로어북 중복 활성화를 차단했습니다.`);
        }
      }else if(!allowInstallNew || nextEn.length<prevEn.length || !prevEn.every(id=>nextEn.includes(id)))
        throw new Error('기존 활성 모듈 목록 삭제·변경을 차단했습니다.');
    }
    if(Object.hasOwn(next,'modules')){
      const prev=list(before.modules),future=list(next.modules);
      const addedCount=future.length-prev.length;
      if(addedCount<0)throw new Error('로어북 모듈 삭제를 차단했습니다.');
      if(addedCount>0 && (!allowInstallNew || addedCount>3))
        throw new Error('로어북 전체 모듈 수 변경을 차단했습니다.');
      for(let i=0;i<prev.length;i++){
        const a=prev[i],b=future[i];
        if(a===b)continue;
        if(!a||!b||a.id!==b.id)
          throw new Error('로어북 모듈 ID 변경을 차단했습니다.');
        const splitA=identifySplitLoreModule(a),splitB=identifySplitLoreModule(b);
        if(!splitA.matched || !splitB.matched || splitA.part!==splitB.part){
          if(allowRenameLegacy && identifyChangNaemModule(a).matched && identifyChangNaemModule(b).matched && b.name===CNUI_LEGACY_RENAME_LABEL){
            const legKeys=new Set([...Object.keys(a),...Object.keys(b)]);
            if([...legKeys].some(key=>key!=='name'&&!equal(a[key],b[key])))
              throw new Error('레거시 모듈 이름 변경 외 속성 수정은 차단했습니다.');
            continue;
          }
          throw new Error('창냄 분할 로어북 소유가 아닌 모듈 수정은 차단했습니다.');
        }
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
      for(let i=prev.length;i<future.length;i++){
        const added=future[i];
        if(!identifySplitLoreModule(added).matched)
          throw new Error('창냄 분할 로어북 소유가 아닌 모듈 생성은 차단했습니다.');
      }
      const postFound=findSplitLoreModules(future);
      for(const part of CNUI_LORE_PARTS){
        if(postFound[part].length>=2)
          throw new Error(`창냄 ${CNUI_SPLIT_LORE_DEFS[part].label} 로어북 모듈 중복 생성을 차단했습니다.`);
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

  async function nativeVisibility(modulesList) {
    if(typeof API.getCurrentLorebookEntries!=='function')return '';
    try{
      const mods=Array.isArray(modulesList)?modulesList:[modulesList];
      const ids=new Set();
      for(const m of mods){
        for(const entry of list(m?.lorebook)){
          if(entry.icuiEntryEnabled!==false && (entry.key||entry.alwaysActive))ids.add(entry.id);
        }
      }
      const visible=list(await API.getCurrentLorebookEntries()).filter(entry=>ids.has(entry?.id)).length;
      return '\n현재 채팅에서 확인된 원시 로어북 '+visible+'개 · 키워드·예산 적용 전';
    }catch{return '\n현재 채팅의 원시 로어북을 조회하지 못했습니다.';}
  }

  // v0.9.5 — Split 3-module auto management (syntax / atmosphere / illust).
  // The 4th module (cnui-image-vault-v1) is managed independently by nai-vault.js.
  function loreAutoManaged(){ return config.loreEnabled!==false; }
  function loreModuleRefs(module){ return [module?.id,module?.namespace].filter(Boolean); }
  const loreSleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));

  function computeDesiredSplitState({reason='apply',forceEnable=false}={}){
    const selections={};
    const activeCounts={};
    for(const part of CNUI_LORE_PARTS){
      const raw=CNUI_EMBEDDED_SPLIT_ENTRIES[part];
      const sel=selectActivation(raw);
      selections[part]=sel;
      activeCounts[part]=sel.selected.filter(Boolean).length;
    }
    const baseOn=reason==='unload'?false:(forceEnable?true:Boolean(config.enabled && loreAutoManaged()));
    const naiOn=typeof cnuiNaiRuntimeEnabled==='function'&&cnuiNaiRuntimeEnabled()&&(config?.nai?.promptMode||'aux_convert')!=='aux_auto';
    const want={
      syntax: baseOn,
      atmosphere: baseOn && activeCounts.atmosphere>0,
      illust: baseOn && naiOn
    };
    const customNamesKey=JSON.stringify(config.customNames||{});
    const commSupp=cnuiCommunityLoreSupplement(
      CNUI_EMBEDDED_SPLIT_ENTRIES.syntax.find((e,i)=>selections.syntax.selected[i]&&resolveEntryActivation(e)?.scopes?.some(g=>g.some(p=>p.startsWith('community/'))))
    );
    const customSupp=cnuiCustomLoreSupplement();
    const hashes={
      syntax: hash(`${CNUI_LORE_VERSION}|syntax|${want.syntax?1:0}|${selections.syntax.selected.map(b=>b?'1':'0').join('')}|${commSupp}|${customSupp}|${customNamesKey}`),
      atmosphere: hash(`${CNUI_LORE_VERSION}|atmosphere|${want.atmosphere?1:0}|${selections.atmosphere.selected.map(b=>b?'1':'0').join('')}|${customNamesKey}`),
      illust: hash(`${CNUI_LORE_VERSION}|illust|${want.illust?1:0}|${selections.illust.selected.map(b=>b?'1':'0').join('')}`)
    };
    return {selections,activeCounts,want,hashes};
  }

  async function loadLoreMarks(){
    try{
      const saved=await API.pluginStorage.getItem(CNUI_LORE_MARKS_KEY);
      if(saved && typeof saved==='object' && saved.version===CNUI_LORE_VERSION && saved.parts)return saved;
    }catch{}
    return null;
  }

  async function saveLoreMarks(desired, legacyRefs=[], legacyRenamed=true){
    try{
      const payload={
        version: CNUI_LORE_VERSION,
        parts: {
          syntax: {hash:desired.hashes.syntax,active:desired.want.syntax,id:CNUI_SPLIT_LORE_DEFS.syntax.id},
          atmosphere: {hash:desired.hashes.atmosphere,active:desired.want.atmosphere,id:CNUI_SPLIT_LORE_DEFS.atmosphere.id},
          illust: {hash:desired.hashes.illust,active:desired.want.illust,id:CNUI_SPLIT_LORE_DEFS.illust.id}
        },
        legacyRefs: [...new Set(legacyRefs.filter(Boolean))],
        legacyRenamed: Boolean(legacyRenamed)
      };
      await API.pluginStorage.setItem(CNUI_LORE_MARKS_KEY,payload);
    }catch{}
  }

  // RisuAI getModules() memoizes module objects by the joined enabled-id string, so content written
  // under an unchanged id list stays stale until the list changes. Single 40ms bounce for all
  // split module IDs that stayed enabled while their content changed.
  async function bounceLoreModules(refsList){
    const refSet=new Set(list(refsList).filter(Boolean));
    if(!refSet.size)return false;
    const first=await API.getDatabase(['enabledModules']);
    const current=list(first?.enabledModules);
    const matched=[];
    for(let i=0;i<current.length;i++){
      if(refSet.has(current[i]))matched.push({index:i,entry:current[i]});
    }
    if(!matched.length)return false;
    await API.setDatabaseLite({enabledModules:current.filter(id=>!refSet.has(id))});
    try{ await loreSleep(40); }
    finally{
      const again=await API.getDatabase(['enabledModules']);
      const restored=list(again?.enabledModules).filter(id=>!refSet.has(id));
      for(const item of matched){
        restored.splice(Math.min(item.index,restored.length),0,item.entry);
      }
      await API.setDatabaseLite({enabledModules:restored});
    }
    return true;
  }

  function upgradeSplitModuleInPlace(existingMod, partKey){
    const def=CNUI_SPLIT_LORE_DEFS[partKey];
    const existingEntries=list(existingMod.lorebook);
    const existingById=new Map();
    const existingByComment=new Map();
    for(const e of existingEntries){
      if(e?.id && !existingById.has(e.id))existingById.set(e.id,e);
      const cm=String(e?.comment||'');
      if(cm && !existingByComment.has(cm))existingByComment.set(cm,e);
    }
    const matchedOldSet=new Set();
    let editedCount=0;
    const mergedRaw=CNUI_EMBEDDED_SPLIT_ENTRIES[partKey].map(canonical=>{
      const old=existingById.get(canonical.id) || existingByComment.get(String(canonical.comment||''));
      if(!old)return {...canonical,icuiBaseContent:canonical.content};
      matchedOldSet.add(old);
      const ed=isEntryUserEdited(old,canonical);
      if(!ed.anyEdited){
        return {...canonical,icuiBaseContent:canonical.content};
      }
      editedCount+=1;
      return {
        ...canonical,
        key: ed.keyEdited?old.key:canonical.key,
        alwaysActive: ed.alwaysEdited?old.alwaysActive:canonical.alwaysActive,
        content: ed.contentEdited?ed.oldClean:canonical.content,
        icuiBaseContent: ed.contentEdited?ed.oldClean:canonical.content
      };
    });
    let customKept=0;
    const canonicalIds=new Set(CNUI_EMBEDDED_SPLIT_ENTRIES[partKey].map(e=>e.id));
    const canonicalComments=new Set(CNUI_EMBEDDED_SPLIT_ENTRIES[partKey].map(e=>String(e.comment||'')));
    for(const old of existingEntries){
      if(!old || matchedOldSet.has(old))continue;
      if((old.id && canonicalIds.has(old.id)) || (old.comment && canonicalComments.has(String(old.comment))))continue;
      mergedRaw.push({...old});
      customKept+=1;
    }
    const selection=selectActivation(mergedRaw);
    const upgradedBase={
      ...existingMod,
      namespace: existingMod.namespace || def.namespace,
      name: def.name,
      description: buildSplitLoreDescription(partKey, mergedRaw.length),
      icuiCatalog: def.catalog,
      icuiCatalogVersion: CNUI_LORE_VERSION,
      lorebook: mergedRaw
    };
    return {
      module: updateCatalog(upgradedBase,mergedRaw,selection),
      selection,
      editedCount,
      customKept,
      fullOverwrite: editedCount===0 && customKept===0
    };
  }

  function formatSplitStatusSummary(desired, {installedParts=[],upgradedParts=[],fullOverwrite=false,editedTotal=0,saved=false,bounced=false,fastPath=false,legacyDisabled=false,legacyRenamed=false,autoLabel='로어북 자동 관리'}={}){
    const sTxt=`문법(S) ${desired.want.syntax?`ON(${desired.activeCounts.syntax})`:'OFF'}`;
    const rTxt=`분위기(R) ${desired.want.atmosphere?`ON(${desired.activeCounts.atmosphere})`:'OFF'}`;
    const nTxt=`삽화(NAI) ${desired.want.illust?`ON(${desired.activeCounts.illust})`:'OFF'}`;
    let stateLabel='';
    if(installedParts.length)stateLabel=`v${CNUI_LORE_VERSION} 분할 설치(${installedParts.length}개)`;
    else if(upgradedParts.length){
      stateLabel=fullOverwrite
        ?`v${CNUI_LORE_VERSION} 자동 덮어씌우기(${upgradedParts.length}개 · 미수정 최신화)`
        :`v${CNUI_LORE_VERSION} 업그레이드(${upgradedParts.length}개 · 사용자 수정 ${editedTotal}건 보존)`;
    }else if(saved||bounced)stateLabel=`v${CNUI_LORE_VERSION} 동기화 완료`;
    else stateLabel=`v${CNUI_LORE_VERSION} 최신 상태${fastPath?'(고속 확인)':''}`;
    const legNote=legacyRenamed
      ?' · 구 통합 로어북 이름 변경·OFF'
      :(legacyDisabled?' · 구 통합 로어북 OFF(백업 보존)':'');
    return `${autoLabel} · ${stateLabel}${legNote} · ${sTxt} / ${rTxt} / ${nTxt}`;
  }

  async function installOrUpgradeLoreModule({userConfirmed=false,enableGlobally=true,db:givenDb=null}={}) {
    const db=givenDb||await readLoreDb();
    const found=findSplitLoreModules(db.modules);
    for(const part of CNUI_LORE_PARTS){
      if(found[part].length>=2){
        const def=CNUI_SPLIT_LORE_DEFS[part];
        return {ok:false,action:'duplicate',message:`창냄 ${def.label} 로어북 모듈이 ${found[part].length}개 중복되어 있습니다. RisuAI/PocketRisu 모듈 목록에서 1개만 남긴 뒤 다시 시도하세요.`};
      }
    }
    const desired=computeDesiredSplitState({reason:'install',forceEnable:enableGlobally});
    const legacyEdits=found.legacy.length?extractUserEditedEntries(found.legacy):null;
    const nextModules=[...list(db.modules)];
    const installedParts=[],upgradedParts=[],contentChangedParts=[];
    let modulesChanged=false,allowInstallNew=false,allowUpgradeMeta=false,allowRenameLegacy=false;
    let legacyRenamed=false,editedTotal=0,allFullOverwrite=true;

    for(const part of CNUI_LORE_PARTS){
      const existing=found[part][0]||null;
      if(!existing){
        const fresh=buildSplitLoreModule(part,null,legacyEdits);
        nextModules.push(fresh);
        modulesChanged=true;
        allowInstallNew=true;
        installedParts.push(part);
      }else{
        const {module:mod,info}=existing;
        const idx=nextModules.indexOf(mod);
        const needsUpgrade=compareVersions(info.version,CNUI_LORE_VERSION)<0 ||
          (info.digest && info.digest!==CNUI_SPLIT_CANONICAL_HASH[part]) ||
          (!info.digest && compareVersions(info.version,CNUI_LORE_VERSION)<=0);
        if(needsUpgrade){
          const upRes=upgradeSplitModuleInPlace(mod,part);
          nextModules[idx]=upRes.module;
          modulesChanged=true;
          allowUpgradeMeta=true;
          upgradedParts.push(part);
          contentChangedParts.push(part);
          editedTotal+=upRes.editedCount+upRes.customKept;
          if(!upRes.fullOverwrite)allFullOverwrite=false;
        }else{
          const entries=catalogActivation(mod);
          const sel=selectActivation(entries);
          const updated=updateCatalog(mod,entries,sel);
          if(updated!==mod){
            nextModules[idx]=updated;
            modulesChanged=true;
            contentChangedParts.push(part);
          }
        }
      }
    }

    const enabledNow=list(db.enabledModules);
    let nextEnabled=enabledNow.slice();
    const legacyRefSet=new Set();
    for(const {module:legMod} of found.legacy){
      for(const r of loreModuleRefs(legMod))legacyRefSet.add(r);
      if(legMod.name!==CNUI_LEGACY_RENAME_LABEL){
        const legIdx=nextModules.indexOf(legMod);
        if(legIdx>=0){
          nextModules[legIdx]={...legMod,name:CNUI_LEGACY_RENAME_LABEL};
          modulesChanged=true;
          allowRenameLegacy=true;
          legacyRenamed=true;
        }
      }
    }
    let legacyDisabled=false;
    if(legacyRefSet.size && nextEnabled.some(id=>legacyRefSet.has(id))){
      nextEnabled=nextEnabled.filter(id=>!legacyRefSet.has(id));
      legacyDisabled=true;
    }
    const allowEnableToggle=new Set(CNUI_SPLIT_ALL_REFS);
    const wasOn={};
    for(const part of CNUI_LORE_PARTS){
      const def=CNUI_SPLIT_LORE_DEFS[part];
      const modObj=found[part][0]?.module||nextModules.find(m=>m?.id===def.id);
      const refs=modObj?loreModuleRefs(modObj):[def.id,def.namespace];
      for(const r of refs)allowEnableToggle.add(r);
      wasOn[part]=enabledNow.some(id=>refs.includes(id));
      if(enableGlobally){
        const wantOn=Boolean(desired.want[part]&&modObj);
        if(wantOn && !wasOn[part])nextEnabled.push(modObj.id);
        else if(!wantOn && wasOn[part])nextEnabled=nextEnabled.filter(id=>!refs.includes(id));
      }
    }

    const next={};
    if(modulesChanged)next.modules=nextModules;
    if(!equal(enabledNow,nextEnabled))next.enabledModules=nextEnabled;
    const saved=Object.keys(next).length
      ?await writeLoreDb(db,next,{allowInstallNew,allowUpgradeMeta,allowRenameLegacy,userConfirmed,allowEnableToggle,allowDisableLegacy:legacyRefSet.size?legacyRefSet:null})
      :false;

    const bounceRefs=[];
    for(const part of contentChangedParts){
      if(wasOn[part] && (!enableGlobally || desired.want[part])){
        const modObj=found[part][0]?.module;
        if(modObj)bounceRefs.push(...loreModuleRefs(modObj));
      }
    }
    const bounced=bounceRefs.length?await bounceLoreModules(bounceRefs):false;
    await saveLoreMarks(desired,[...legacyRefSet],true);

    loreSyncState=formatSplitStatusSummary(desired,{
      installedParts,upgradedParts,fullOverwrite:upgradedParts.length>0&&allFullOverwrite,editedTotal,
      saved,bounced,legacyDisabled,legacyRenamed,
      autoLabel:enableGlobally?'로어북 분할 설치·동기화':'로어북 분할 설치'
    });
    const action=installedParts.length?'installed':upgradedParts.length?'upgraded':(saved||bounced)?'synced':'noop';
    return {ok:true,action,message:loreSyncState};
  }

  async function synchronizeLoreModule() {
    const db=await readLoreDb();
    const found=findSplitLoreModules(db.modules);
    for(const part of CNUI_LORE_PARTS){
      if(found[part].length>=2){
        const def=CNUI_SPLIT_LORE_DEFS[part];
        return `창냄 ${def.label} 로어북 모듈이 ${found[part].length}개 중복되어 있습니다. RisuAI/PocketRisu에서 한 개만 남긴 뒤 동기화하세요.`;
      }
    }
    const installedSplitParts=CNUI_LORE_PARTS.filter(p=>found[p].length===1);
    if(!installedSplitParts.length){
      return `창냄 v${CNUI_LORE_VERSION} 분할 로어북 모듈이 아직 설치되지 않았습니다. ‘로어북 자동 설치 · 동기화’ 버튼 또는 설정 마법사 완료로 즉시 설치할 수 있습니다.`;
    }
    const nextModules=[...list(db.modules)];
    let modulesChanged=false;
    const changedMods=[],activeMods=[];
    const counts={syntax:0,atmosphere:0,illust:0};
    for(const part of installedSplitParts){
      const {module:mod}=found[part][0];
      const entries=catalogActivation(mod);
      const sel=selectActivation(entries);
      counts[part]=sel.selected.filter(Boolean).length;
      const updated=updateCatalog(mod,entries,sel);
      activeMods.push(updated);
      if(updated!==mod){
        nextModules[nextModules.indexOf(mod)]=updated;
        modulesChanged=true;
        changedMods.push(updated);
      }
    }
    const saved=modulesChanged?await writeLoreDb(db,{modules:nextModules}):false;
    const enabledNow=list(db.enabledModules);
    const bounceRefs=[];
    for(const mod of changedMods){
      const refs=loreModuleRefs(mod);
      if(enabledNow.some(id=>refs.includes(id)))bounceRefs.push(...refs);
    }
    if(bounceRefs.length)await bounceLoreModules(bounceRefs);
    return `분할 로어북 내부 항목 ${saved?'저장 완료':'최신 상태'} (${installedSplitParts.length}/3 설치) · 문법(S) ${counts.syntax} / 분위기(R) ${counts.atmosphere} / 삽화(NAI) ${counts.illust} · 자동 관리 꺼짐(수동)${await nativeVisibility(activeMods)}`;
  }

  async function ensureLoreModuleStateOnce({reason,dbSnapshot}){
    const host=activeHost();
    if(host.kind==='unknown')return {ok:false,skipped:true,message:'로어북 자동 관리 보류 · 실행 환경(RisuAI / PocketRisu) 미확인'};
    if(host.kind==='pocketrisu'&&!pocketLoreSessionConsent)
      return {ok:false,skipped:true,message:'로어북 자동 관리 보류 · PocketRisu DB 수정 동의 필요 (마법사 또는 로어북 버튼에서 1회 승인)'};
    if(host.kind==='risuai'&&reason==='unload'&&!cnuiGrantedPerms.has('dbWrite'))
      return {ok:false,skipped:true,message:'언로드 중 권한 창을 띄우지 않아 로어북 끄기를 건너뜀'};

    // Unload fast path: switch off all 3 split lorebook module IDs in a single setDatabaseLite call
    // (never touches cnui-image-vault-v1 or any other module).
    if(reason==='unload'){
      const enabledOnly=await API.getDatabase(['enabledModules']);
      const current=list(enabledOnly?.enabledModules);
      const splitRefSet=new Set(CNUI_SPLIT_ALL_REFS);
      if(!current.some(id=>splitRefSet.has(id))){
        return {ok:true,action:'noop',message:'로어북 자동 관리 · 꺼짐 (플러그인 언로드)'};
      }
      await API.setDatabaseLite({enabledModules:current.filter(id=>!splitRefSet.has(id))});
      return {ok:true,action:'disabled',message:'로어북 자동 관리 · 꺼짐 (플러그인 언로드 · 문법/분위기/삽화 3개 모듈 OFF · 설치·편집 내용 보존)'};
    }

    const desired=computeDesiredSplitState({reason});

    // Fast path via cnui.loreModuleMarks.v1: if all 3 part hashes & ON/OFF states match saved marks
    // and enabledModules matches (with no legacy unified module still enabled), skip full modules read/write (0 DB writes).
    if(reason==='boot'||reason==='apply'){
      const savedMarks=await loadLoreMarks();
      const marksMatch=Boolean(savedMarks && savedMarks.legacyRenamed===true && CNUI_LORE_PARTS.every(p=>
        savedMarks.parts?.[p]?.hash===desired.hashes[p] &&
        savedMarks.parts?.[p]?.active===desired.want[p]
      ));
      if(marksMatch){
        const enObj=dbSnapshot&&Array.isArray(dbSnapshot.enabledModules)
          ?dbSnapshot
          :await API.getDatabase(['enabledModules']);
        const enabledNow=list(enObj?.enabledModules);
        const splitMatches=CNUI_LORE_PARTS.every(p=>{
          const def=CNUI_SPLIT_LORE_DEFS[p];
          const isOn=enabledNow.includes(def.id)||enabledNow.includes(def.namespace);
          return isOn===desired.want[p];
        });
        const knownLegacyRefs=new Set([
          ...CNUI_KNOWN_LORE_IDS,CNUI_LORE_NAMESPACE,CATALOG_NAMESPACE,...list(savedMarks.legacyRefs)
        ]);
        const legacyStillOn=enabledNow.some(id=>knownLegacyRefs.has(id));
        if(splitMatches && !legacyStillOn){
          return {
            ok:true,action:'noop',fastPath:true,
            message:formatSplitStatusSummary(desired,{fastPath:true})
          };
        }
      }
    }

    let db=dbSnapshot&&Array.isArray(dbSnapshot.modules)?dbSnapshot:await readLoreDb();
    const found=findSplitLoreModules(db.modules);
    for(const part of CNUI_LORE_PARTS){
      if(found[part].length>=2){
        const def=CNUI_SPLIT_LORE_DEFS[part];
        return {ok:false,action:'duplicate',message:`창냄 ${def.label} 로어북 모듈이 ${found[part].length}개 중복되어 있어 자동 관리를 멈추고 아무것도 바꾸지 않았습니다. 모듈 목록에서 1개만 남겨 주세요.`};
      }
    }

    const anySplitInstalled=CNUI_LORE_PARTS.some(p=>found[p].length>0);
    if(!config.enabled && !anySplitInstalled){
      return {ok:true,action:'noop',message:'로어북 자동 관리 · 꺼짐 (플러그인 비활성 · 미설치)'};
    }

    const legacyEdits=found.legacy.length?extractUserEditedEntries(found.legacy):null;
    const nextModules=[...list(db.modules)];
    const installedParts=[],upgradedParts=[],contentChangedParts=[];
    let modulesChanged=false,allowInstallNew=false,allowUpgradeMeta=false,allowRenameLegacy=false;
    let legacyRenamed=false,editedTotal=0,allFullOverwrite=true;

    if(config.enabled){
      for(const part of CNUI_LORE_PARTS){
        const existing=found[part][0]||null;
        if(!existing){
          const fresh=buildSplitLoreModule(part,null,legacyEdits);
          nextModules.push(fresh);
          modulesChanged=true;
          allowInstallNew=true;
          installedParts.push(part);
        }else{
          const {module:mod,info}=existing;
          const idx=nextModules.indexOf(mod);
          const needsUpgrade=compareVersions(info.version,CNUI_LORE_VERSION)<0 ||
            (info.digest && info.digest!==CNUI_SPLIT_CANONICAL_HASH[part]) ||
            (!info.digest && compareVersions(info.version,CNUI_LORE_VERSION)<=0);
          if(needsUpgrade){
            const upRes=upgradeSplitModuleInPlace(mod,part);
            nextModules[idx]=upRes.module;
            modulesChanged=true;
            allowUpgradeMeta=true;
            upgradedParts.push(part);
            contentChangedParts.push(part);
            editedTotal+=upRes.editedCount+upRes.customKept;
            if(!upRes.fullOverwrite)allFullOverwrite=false;
          }else{
            const entries=catalogActivation(mod);
            const sel=selectActivation(entries);
            const updated=updateCatalog(mod,entries,sel);
            if(updated!==mod){
              nextModules[idx]=updated;
              modulesChanged=true;
              contentChangedParts.push(part);
            }
          }
        }
      }
    }

    const enabledNow=list(db.enabledModules);
    let nextEnabled=enabledNow.slice();
    const legacyRefSet=new Set();
    for(const {module:legMod} of found.legacy){
      for(const r of loreModuleRefs(legMod))legacyRefSet.add(r);
      if(legMod.name!==CNUI_LEGACY_RENAME_LABEL){
        const legIdx=nextModules.indexOf(legMod);
        if(legIdx>=0){
          nextModules[legIdx]={...legMod,name:CNUI_LEGACY_RENAME_LABEL};
          modulesChanged=true;
          allowRenameLegacy=true;
          legacyRenamed=true;
        }
      }
    }
    let legacyDisabled=false;
    if(legacyRefSet.size && nextEnabled.some(id=>legacyRefSet.has(id))){
      nextEnabled=nextEnabled.filter(id=>!legacyRefSet.has(id));
      legacyDisabled=true;
    }

    const allowEnableToggle=new Set(CNUI_SPLIT_ALL_REFS);
    const wasOn={};
    for(const part of CNUI_LORE_PARTS){
      const def=CNUI_SPLIT_LORE_DEFS[part];
      const modObj=found[part][0]?.module||nextModules.find(m=>m?.id===def.id);
      const refs=modObj?loreModuleRefs(modObj):[def.id,def.namespace];
      for(const r of refs)allowEnableToggle.add(r);
      wasOn[part]=enabledNow.some(id=>refs.includes(id));
      const shouldBeOn=Boolean(desired.want[part]&&modObj);
      if(shouldBeOn && !wasOn[part])nextEnabled.push(modObj.id);
      else if(!shouldBeOn && wasOn[part])nextEnabled=nextEnabled.filter(id=>!refs.includes(id));
    }

    const next={};
    if(modulesChanged)next.modules=nextModules;
    if(!equal(enabledNow,nextEnabled))next.enabledModules=nextEnabled;

    const saved=Object.keys(next).length
      ?await writeLoreDb(db,next,{
        allowInstallNew,allowUpgradeMeta,allowRenameLegacy,userConfirmed:true,
        allowEnableToggle,allowDisableLegacy:legacyRefSet.size?legacyRefSet:null
      })
      :false;

    // Single 40ms bounce for all split module IDs that stayed enabled while their content changed.
    const bounceRefs=[];
    for(const part of contentChangedParts){
      if(wasOn[part] && desired.want[part]){
        const modObj=found[part][0]?.module;
        if(modObj)bounceRefs.push(...loreModuleRefs(modObj));
      }
    }
    const bounced=bounceRefs.length?await bounceLoreModules(bounceRefs):false;

    if(config.enabled){
      await saveLoreMarks(desired,[...legacyRefSet],true);
    }else{
      await saveLoreMarks(desired,[...legacyRefSet],true);
      const anyWasOn=CNUI_LORE_PARTS.some(p=>wasOn[p]);
      return {
        ok:true,action:anyWasOn?'disabled':'noop',
        message:'로어북 자동 관리 · 꺼짐 (플러그인 비활성 · 설치·편집 내용 보존)'
      };
    }

    return {
      ok:true,
      action:installedParts.length?'installed':upgradedParts.length?'upgraded':(saved||bounced)?'synced':'noop',
      message:formatSplitStatusSummary(desired,{
        installedParts,upgradedParts,fullOverwrite:upgradedParts.length>0&&allFullOverwrite,editedTotal,
        saved,bounced,legacyDisabled,legacyRenamed
      })
    };
  }

  async function ensureLoreModuleState({reason='apply',dbSnapshot=null}={}){
    try{
      return await ensureLoreModuleStateOnce({reason,dbSnapshot});
    }catch(error){
      // A boot snapshot can be older than an edit made meanwhile: retry once on a fresh read.
      if(dbSnapshot&&/외부 편집/.test(String(error?.message||'')))
        return await ensureLoreModuleStateOnce({reason,dbSnapshot:null});
      throw error;
    }
  }

  // reason: 'boot' | 'apply' | 'install' | 'manual' | 'unload'
  function queueLoreSync({reason='apply',dbSnapshot=null}={}) {
    loreSyncPromise=cnuiModuleWrite(async ()=>{
      try{
        if(loreAutoManaged()){
          const result=await ensureLoreModuleState({reason,dbSnapshot});
          loreSyncState=result.message;
          cnuiLoreAutoIssue=!result.ok&&!(result.skipped&&reason==='unload');
        }else if(reason==='install'){
          loreSyncState=(await installOrUpgradeLoreModule({userConfirmed:true})).message;
          cnuiLoreAutoIssue=false;
        }else if(reason==='boot'||reason==='unload'){
          cnuiLoreAutoIssue=false;
        }else{
          loreSyncState=await synchronizeLoreModule();
          cnuiLoreAutoIssue=false;
        }
      }catch(error){
        loreSyncState='로어북 항목 동기화 실패 · '+(error?.message||String(error));
        cnuiLoreAutoIssue=loreAutoManaged();
        console.warn('[CNUI] '+loreSyncState);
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
  function buildRisumBlobBytesForPart(partKey){
    return buildRisumBlobBytes(buildSplitLoreModule(partKey));
  }

  async function inspectSplitLoreModules(dbSnapshot=null){
    const host=hostStateLabel();
    const desired=computeDesiredSplitState({reason:'apply'});
    try{
      const db=dbSnapshot&&Array.isArray(dbSnapshot.modules)?dbSnapshot:await readLoreDb();
      const found=findSplitLoreModules(db.modules);
      const enabledNow=list(db.enabledModules);
      const parts={};
      for(const part of CNUI_LORE_PARTS){
        const def=CNUI_SPLIT_LORE_DEFS[part];
        const matches=found[part];
        const installed=matches.length>0;
        const duplicate=matches.length>1;
        const mod=matches[0]?.module||null;
        const info=matches[0]?.info||null;
        const refs=mod?loreModuleRefs(mod):[def.id,def.namespace];
        const enabled=installed&&enabledNow.some(id=>refs.includes(id));
        const entries=mod?list(mod.lorebook):CNUI_EMBEDDED_SPLIT_ENTRIES[part];
        const activeCount=mod
          ?entries.filter(e=>e.icuiEntryEnabled!==undefined?!!e.icuiEntryEnabled:!String(e.content||'').startsWith(LORE_DISABLED_DIRECTIVE)).length
          :desired.activeCounts[part];
        const outdated=installed&&!duplicate&&compareVersions(info.version,CNUI_LORE_VERSION)<0;
        const status=duplicate?'duplicate':!installed?'missing':outdated?'outdated':enabled?'active':'inactive';
        const statusText=duplicate?`중복(${matches.length}개)`
          :!installed?'미설치'
          :outdated?`구버전(v${info.version})`
          :enabled?`켜짐 (${activeCount}/${entries.length})`
          :`꺼짐 (${activeCount}/${entries.length})`;
        parts[part]={
          part,id:mod?.id||def.id,namespace:mod?.namespace||def.namespace,
          label:def.label,shortLabel:def.shortLabel,name:mod?.name||def.name,
          filename:def.filename,installed,duplicate,enabled,
          desiredEnabled:desired.want[part],
          version:info?.version||'',totalCount:entries.length,activeCount,
          via:info?.via||'',status,statusText
        };
      }
      const legacyMods=found.legacy.map(({module:m,info})=>({
        id:m.id,name:m.name||m.id,version:info.version,
        enabled:enabledNow.some(id=>loreModuleRefs(m).includes(id))
      }));
      const legacy={
        present:legacyMods.length>0,
        count:legacyMods.length,
        enabled:legacyMods.some(x=>x.enabled),
        modules:legacyMods
      };
      const allInstalled=CNUI_LORE_PARTS.every(p=>parts[p].installed&&!parts[p].duplicate);
      const anyDuplicate=CNUI_LORE_PARTS.some(p=>parts[p].duplicate);
      const summaryText=CNUI_LORE_PARTS.map(p=>`${parts[p].label}: ${parts[p].statusText}`).join(' · ')
        +(legacy.present?` · 구 통합 로어북 ${legacy.enabled?'켜짐(자동 OFF 예정)':'백업 보존(OFF)'}`:'');
      return {ok:true,host,version:CNUI_LORE_VERSION,parts,legacy,allInstalled,anyDuplicate,summaryText};
    }catch(error){
      const parts={};
      for(const part of CNUI_LORE_PARTS){
        const def=CNUI_SPLIT_LORE_DEFS[part];
        parts[part]={
          part,id:def.id,namespace:def.namespace,label:def.label,shortLabel:def.shortLabel,
          name:def.name,filename:def.filename,installed:false,duplicate:false,enabled:false,
          desiredEnabled:desired.want[part],version:'',totalCount:CNUI_EMBEDDED_SPLIT_ENTRIES[part].length,
          activeCount:desired.activeCounts[part],via:'error',status:'missing',statusText:'조회 불가'
        };
      }
      return {
        ok:false,error:error?.message||String(error),host,version:CNUI_LORE_VERSION,parts,
        legacy:{present:false,count:0,enabled:false,modules:[]},
        allInstalled:false,anyDuplicate:false,
        summaryText:'분할 로어북 상태 조회 실패: '+(error?.message||String(error))
      };
    }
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
      const found=findSplitLoreModules(db.modules);
      // v0.9.5: check dedicated `illust` split module first, fallback to legacy unified module.
      const illustMatches=found.illust;
      if(illustMatches.length>1){
        return {
          installed:true,isSplit:true,version:illustMatches.map(m=>m.info.version).join(', '),
          totalEntries:list(illustMatches[0].module?.lorebook).length,hasNaiEntries:false,
          activeNaiIds:[],expectedActiveIds,synced:false,
          summaryText:`창냄 삽화 로어북 중복(${illustMatches.length}개) 감지 · 모듈 목록에서 1개만 남긴 뒤 동기화해 주세요.`
        };
      }
      let targetMatch=illustMatches[0]||null;
      let isSplit=Boolean(targetMatch);
      if(!targetMatch){
        if(found.legacy.length>1){
          return {
            installed:true,isSplit:false,version:found.legacy.map(m=>m.info.version).join(', '),
            totalEntries:list(found.legacy[0].module?.lorebook).length,hasNaiEntries:false,
            activeNaiIds:[],expectedActiveIds,synced:false,
            summaryText:`구버전 통합 로어북 중복(${found.legacy.length}개) 감지 · [로어북 지금 동기화]로 v${CNUI_LORE_VERSION} 분할 로어북을 설치해 주세요.`
          };
        }
        targetMatch=found.legacy[0]||null;
      }
      if(!targetMatch){
        return {
          installed:false,isSplit:false,version:'',totalEntries:0,hasNaiEntries:false,
          activeNaiIds:[],expectedActiveIds,synced:false,
          summaryText:`창냄 삽화 로어북 미설치 · [로어북 지금 동기화]를 누르면 v${CNUI_LORE_VERSION} 분할 로어북(문법/분위기/삽화)을 자동 설치합니다.`
        };
      }
      const {module,info}=targetMatch;
      const entries=list(module.lorebook);
      const totalEntries=entries.length;
      const naiEntries=CNUI_NAI_LORE_IDS.map(id=>entries.find(e=>e?.id===id)).filter(Boolean);
      const hasNaiEntries=naiEntries.length===CNUI_NAI_LORE_IDS.length;
      const activeNaiIds=naiEntries.filter(e=>{
        const body=String(e.content||'');
        return e.icuiEntryEnabled!==undefined?!!e.icuiEntryEnabled:!body.startsWith(LORE_DISABLED_DIRECTIVE);
      }).map(e=>e.id);
      const idsMatch=hasNaiEntries && activeNaiIds.length===expectedActiveIds.length && expectedActiveIds.every(id=>activeNaiIds.includes(id));
      const isLatest=isSplit && compareVersions(info.version,CNUI_LORE_VERSION)>=0;
      const att=moduleAttachmentSummary(db,module);
      const wantModuleOn=expectedActiveIds.length>0;
      const modStateOk=!isSplit || (wantModuleOn?att.global:!att.global);
      const synced=idsMatch && isLatest && modStateOk;
      const linkNote=att.global?' · 전역 켜짐':att.personaCount>0?` · 페르소나 ${att.personaCount}개 연결`:' · 전역 꺼짐';
      let summaryText='';
      if(!isSplit){
        summaryText=`구버전 통합 로어북(v${info.version||'?'}) 감지 · [로어북 지금 동기화]로 v${CNUI_LORE_VERSION} 분할 삽화 로어북으로 안전 전환하세요.`;
      }else if(!hasNaiEntries){
        summaryText=`삽화 로어북(v${info.version||'?'}, ${totalEntries}개)에 NAI 항목(#328~#330)이 누락되었습니다 · [로어북 지금 동기화]가 필요합니다.`;
      }else if(!isLatest){
        summaryText=`구버전 삽화 로어북(v${info.version}) 감지 · v${CNUI_LORE_VERSION} 짤방 최상단/Danbooru 우선순위 반영을 위해 [로어북 지금 동기화]를 눌러 주세요.`;
      }else if(!modStateOk){
        summaryText=`삽화 로어북 모듈 상태 동기화 필요 · 현재 ${att.global?'켜짐':'꺼짐'} → 필요 ${wantModuleOn?'켜짐':'꺼짐'}`;
      }else if(!idsMatch){
        summaryText=`삽화 로어북 #328~#330 동기화 필요 · 현재 활성 [${fmtIds(activeNaiIds)}] → 필요 [${fmtIds(expectedActiveIds)}]`;
      }else{
        summaryText=`삽화 로어북 v${info.version} 동기화 완료 · 활성 [${fmtIds(activeNaiIds)}]${linkNote}`;
      }
      return {
        installed:true,isSplit,moduleId:module.id,version:info.version,totalEntries,hasNaiEntries,
        activeNaiIds,expectedActiveIds,synced,summaryText
      };
    }catch(error){
      return {
        installed:false,isSplit:false,version:'',totalEntries:0,hasNaiEntries:false,
        activeNaiIds:[],expectedActiveIds,synced:false,
        summaryText:'로어북 상태 조회 실패: '+(error?.message||String(error))
      };
    }
  }

  async function inspectLorebookForViewer(){
    const host=hostStateLabel();
    try{
      const db=await readLoreDb();
      const found=findSplitLoreModules(db.modules);
      const splitDiag=await inspectSplitLoreModules(db);
      const nativeCount=typeof API.getCurrentLorebookEntries==='function'
        ?list(await API.getCurrentLorebookEntries()).length:null;
      if(splitDiag.anyDuplicate){
        const dupParts=CNUI_LORE_PARTS.filter(p=>found[p].length>=2);
        return {
          installed:true,duplicate:true,isSplit:true,host,nativeCount,parts:splitDiag.parts,legacy:splitDiag.legacy,
          moduleName:`중복 분할 로어북 감지 (${dupParts.map(p=>CNUI_SPLIT_LORE_DEFS[p].label).join(', ')})`,
          moduleId:dupParts.flatMap(p=>found[p].map(m=>m.module.id)).join(', '),
          version:CNUI_LORE_VERSION,via:'duplicate',linkedText:'중복 해결 필요',syntaxCount:0,realismCount:0,entries:[]
        };
      }
      const anySplit=CNUI_LORE_PARTS.some(p=>found[p].length===1);
      if(anySplit){
        const mapped=[];
        let idx=0;
        for(const part of CNUI_LORE_PARTS){
          const mod=found[part][0]?.module||null;
          const entries=mod?catalogActivation(mod):buildSplitLoreModule(part).lorebook;
          for(const e of entries){
            idx+=1;
            const rule=resolveEntryActivation(e);
            const body=String(e.content||'');
            const active=e.icuiEntryEnabled!==undefined?!!e.icuiEntryEnabled:!body.startsWith(LORE_DISABLED_DIRECTIVE);
            mapped.push({
              index:idx,id:e.id,comment:e.comment||e.id,kind:rule?.kind||'S',part,
              active,key:e.key,alwaysActive:!!e.alwaysActive,
              scopes:(rule?.scopes||[]).flat(),content:body
            });
          }
        }
        return {
          installed:true,duplicate:false,isSplit:true,host,nativeCount,
          parts:splitDiag.parts,legacy:splitDiag.legacy,
          moduleName:`창냄 분할 로어북 3종 v${CNUI_LORE_VERSION}`,
          moduleId:CNUI_LORE_PARTS.map(p=>CNUI_SPLIT_LORE_DEFS[p].id).join(', '),
          version:CNUI_LORE_VERSION,via:'split-3-modules',
          linkedText:splitDiag.summaryText,
          syntaxCount:mapped.filter(x=>x.kind==='S'&&x.active).length,
          realismCount:mapped.filter(x=>x.kind==='R'&&x.active).length,
          entries:mapped
        };
      }
      if(found.legacy.length===1){
        const [{module,info}]=found.legacy;
        const entries=catalogActivation(module);
        const att=moduleAttachmentSummary(db,module);
        const linkedText=(att.global?'구 통합 모듈 전역 연결됨':att.personaCount>0?`구 통합 모듈 페르소나 ${att.personaCount}개 연결`:'구 통합 모듈 미연결')
          +` · v${CNUI_LORE_VERSION} 분할 설치 권장`;
        const mapped=entries.map((e,i)=>{
          const rule=resolveEntryActivation(e);
          const body=String(e.content||'');
          const active=e.icuiEntryEnabled!==undefined?!!e.icuiEntryEnabled:!body.startsWith(LORE_DISABLED_DIRECTIVE);
          return {
            index:i+1,id:e.id,comment:e.comment||e.id,kind:rule?.kind||'S',part:loreEntryPartKey(e),
            active,key:e.key,alwaysActive:!!e.alwaysActive,
            scopes:(rule?.scopes||[]).flat(),content:body
          };
        });
        return {
          installed:true,duplicate:false,isSplit:false,host,nativeCount,
          parts:splitDiag.parts,legacy:splitDiag.legacy,
          moduleName:module.name||CNUI_LORE_MODULE_ID,moduleId:module.id,version:info.version,via:info.via,
          linkedText,
          syntaxCount:mapped.filter(x=>x.kind==='S'&&x.active).length,
          realismCount:mapped.filter(x=>x.kind==='R'&&x.active).length,
          entries:mapped
        };
      }
      // Embedded preview when nothing is installed yet
      const mapped=[];
      let idx=0;
      for(const part of CNUI_LORE_PARTS){
        const previewMod=buildSplitLoreModule(part);
        const sel=selectActivation(previewMod.lorebook);
        previewMod.lorebook.forEach((e,i)=>{
          idx+=1;
          mapped.push({
            index:idx,id:e.id,comment:e.comment||e.id,kind:resolveEntryActivation(e)?.kind||'S',part,
            active:!!sel.selected[i],key:e.key,alwaysActive:!!e.alwaysActive,
            scopes:(resolveEntryActivation(e)?.scopes||[]).flat(),
            content:String(e.content||'')
          });
        });
      }
      return {
        installed:false,duplicate:false,isSplit:true,host,nativeCount,
        parts:splitDiag.parts,legacy:splitDiag.legacy,
        moduleName:`창냄 분할 로어북 3종 v${CNUI_LORE_VERSION}`,
        moduleId:CNUI_LORE_PARTS.map(p=>CNUI_SPLIT_LORE_DEFS[p].id).join(', '),
        version:CNUI_LORE_VERSION,via:'embedded-preview',
        linkedText:'미설치 (내장 분할 카탈로그 미리보기)',
        syntaxCount:mapped.filter(x=>x.kind==='S'&&x.active).length,
        realismCount:mapped.filter(x=>x.kind==='R'&&x.active).length,
        entries:mapped
      };
    }catch(error){
      return {
        installed:false,duplicate:false,isSplit:false,error:error?.message||String(error),
        host,nativeCount:null,parts:null,legacy:null,
        moduleName:'조회 불가',moduleId:'',version:'',via:'error',linkedText:'DB 읽기 실패',
        syntaxCount:0,realismCount:0,entries:[]
      };
    }
  }

  async function getBot(){
    try{
      const character=await API.getCharacter();
      if(!character)return null;
      return {id:botIdentity(character),name:String(character.name||'')};
    }catch{return null;}
  }
