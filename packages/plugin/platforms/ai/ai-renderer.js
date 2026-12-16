  // Phase 1.9-B + Phase 5 Stage 4 (v0.5.5): Dedicated AI Services Renderer
  // ChatGPT, Gemini, Claude, Grok + Character.AI, NovelAI Story, NovelAI Image, RisuAI
  const AI_SERVICE_SPECS = [
    ['chatgpt', /^(?:ChatGPT|챗GPT|챗지피티|GPT)$/i, 'ChatGPT', 'GPT-4o', 'ai-chatgpt'],
    ['gemini', /^(?:Gemini|제미나이)$/i, 'Gemini', 'Gemini 2.5 Pro', 'ai-gemini'],
    ['claude', /^(?:Claude|클로드)$/i, 'Claude', 'Claude 3.7 Sonnet', 'ai-claude'],
    ['grok', /^(?:Grok|그록)$/i, 'Grok', 'Grok 3', 'ai-grok'],
    ['characterai', /^(?:Character\.?AI|캐릭터\.?ai|캐릭터\s*AI|c\.ai)$/i, 'Character.AI', 'c.ai', 'ai-cai'],
    ['novelstory', /^(?:NovelAI\s*소설|NovelAI\s*Story|노벨\s*AI\s*소설|NAI\s*소설)$/i, 'NovelAI', 'Kayra', 'ai-nai'],
    ['novelimage', /^(?:NovelAI\s*이미지(?:\s*생성)?|NovelAI\s*Image|노벨\s*AI\s*이미지|NAI\s*이미지)$/i, 'NovelAI Image', 'NAI Diffusion V4', 'ai-nai'],
    ['risuai', /^(?:RisuAI|리스\s*AI|리수\s*AI|PocketRisu|포켓리스)$/i, 'RisuAI', 'RisuAI', 'ai-risu'],
  ];
  const AI_OL_RE = /^([ \t]*)(\d+)[.)]\s+(.+)$/;
  const AI_UL_RE = /^([ \t]*)(?:[-*+•◦▪])\s+(.+)$/;
  const aiEsc = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  function aiFmtInline(seg, isCai){
    let out = aiEsc(seg);
    out = out.replace(/`([^`\r\n]+)`/g, '<code class="cnui-ai-icode">$1</code>');
    out = out.replace(/\*\*([^*\r\n]+)\*\*/g, '<strong>$1</strong>');
    if (isCai) out = out.replace(/\*([^*\r\n]+)\*/g, '<em class="cnui-ai-act">$1</em>');
    return out;
  }
  const aiFmtBody = (s, isCai) => formatWithForeignEmbeds(s, seg => {
    if (!/^[ \t]*(?:[-*+•◦▪]|\d+[.)])\s+/m.test(seg)) {
      return aiFmtInline(seg, isCai).replace(/\r?\n/g, '<br>');
    }
    const rawLines = seg.split(/\r?\n/);
    const blocks = [];
    let textBuf = [];
    let listTag = null;
    let listSub = false;
    const flushText = (trimTail) => {
      while (trimTail && textBuf.length && !textBuf[textBuf.length - 1].trim()) textBuf.pop();
      while (blocks.length && textBuf.length && !textBuf[0].trim()) textBuf.shift();
      if (!textBuf.length) return;
      blocks.push(`<div class="cnui-ai-p">${textBuf.map(l => aiFmtInline(l, isCai)).join('<br>')}</div>`);
      textBuf = [];
    };
    const flushList = () => {
      if (!listTag) return;
      blocks.push(`</${listTag}>`);
      listTag = null;
      listSub = false;
    };
    const matchListLine = (line) => {
      const olM = AI_OL_RE.exec(line);
      if (olM && !(olM[2] === '1' && /\s2[.)]\s/.test(olM[3]))) {
        const ind = olM[1];
        return { tag: 'ol', num: Number(olM[2]), isSub: ind.length >= 2 || ind.includes('\t'), text: olM[3] };
      }
      const ulM = AI_UL_RE.exec(line);
      if (ulM) {
        const ind = ulM[1];
        return { tag: 'ul', num: null, isSub: ind.length >= 2 || ind.includes('\t'), text: ulM[2] };
      }
      return null;
    };
    for (let k = 0; k < rawLines.length; k++) {
      const ln = rawLines[k];
      const item = matchListLine(ln);
      if (item) {
        flushText(true);
        if (listTag && (listTag !== item.tag || listSub !== item.isSub)) {
          flushList();
        }
        if (!listTag) {
          const subCls = item.isSub ? ' cnui-ai-list-sub' : '';
          const startAttr = item.tag === 'ol' && item.num !== 1 ? ` start="${item.num}"` : '';
          blocks.push(`<${item.tag} class="cnui-ai-${item.tag}${subCls}"${startAttr}>`);
          listTag = item.tag;
          listSub = item.isSub;
        }
        const valAttr = item.tag === 'ol' ? ` value="${item.num}"` : '';
        blocks.push(`<li class="cnui-ai-li"${valAttr}>${aiFmtInline(item.text, isCai)}</li>`);
        continue;
      }
      if (listTag && /^[ \t]{2,}\S/.test(ln) && blocks.length && blocks[blocks.length - 1].endsWith('</li>')) {
        blocks[blocks.length - 1] = blocks[blocks.length - 1].slice(0, -5) + `<br>${aiFmtInline(ln.trim(), isCai)}</li>`;
        continue;
      }
      if (!ln.trim()) {
        if (listTag) {
          let nextItem = null;
          for (let p = k + 1; p < rawLines.length; p++) {
            if (rawLines[p].trim()) { nextItem = matchListLine(rawLines[p]); break; }
          }
          if (nextItem && nextItem.tag === listTag && nextItem.isSub === listSub) {
            continue;
          }
          flushList();
          continue;
        }
        if (textBuf.length) textBuf.push('');
        continue;
      }
      flushList();
      textBuf.push(ln);
    }
    flushList();
    flushText(false);
    return blocks.join('');
  });

  function parseAiHeader(line){
    const clean = typeof cnuiUnwrapLine === 'function' ? cnuiUnwrapLine(line) : String(line||'').trim();
    const m = /^\[([^\[\]\r\n]+)\]$/.exec(clean);
    if(!m)return null;
    const fields = m[1].split('|').map(x=>x.trim()).filter(Boolean);
    if(!fields.length)return null;
    let spec = null;
    for(const sp of AI_SERVICE_SPECS){
      if(sp[1].test(fields[0])){spec = sp; break;}
    }
    if(!spec)return null;
    let model = spec[3], theme = 'dark', title = '';
    const extra = {};
    for(const tok of fields.slice(1)){
      if(/^(?:다크|어두움|dark)$/i.test(tok)){theme='dark';continue;}
      if(/^(?:라이트|밝음|화이트|light)$/i.test(tok)){theme='light';continue;}
      const mm = /^(?:모델|model)\s*[:=]\s*(.+)$/i.exec(tok);
      if(mm){model = mm[1].trim();continue;}
      const tm = /^(?:제목|대화|캐릭터|작품|작품명|title)\s*[:=]\s*(.+)$/i.exec(tok);
      if(tm){title = tm[1].trim();continue;}
      const xm = /^(제작자|프리셋|해상도|시드|스텝|토큰|봇|creator|preset|size|seed|steps|tokens|bot)\s*[:=]\s*(.+)$/i.exec(tok);
      if(xm){extra[xm[1].toLowerCase()] = xm[2].trim();continue;}
      if((spec[0] === 'characterai' || spec[0] === 'novelstory' || spec[0] === 'risuai') && !title){
        title = tok;
      }else if(model === spec[3]) model = tok;
      else if(!title) title = tok;
    }
    return {id:spec[0], brand:spec[2], icon:spec[4], model, theme, title, extra};
  }
  function isAiHeader(line){return !!parseAiHeader(line);}
  function isAiUserSender(name){return /^(?:나|사용자|유저|본인|me|user|you)$/i.test(String(name||'').trim());}
  function isAiKnownBotSpeaker(sender, meta, firstBotSender){
    const s = String(sender || '').trim();
    if (!s || /[*`]/.test(s)) return false;
    const low = s.toLowerCase();
    if (firstBotSender && low === String(firstBotSender).trim().toLowerCase()) return true;
    if (/^(?:AI|Assistant|어시스턴트|봇|Bot|챗봇|모델)$/i.test(s)) return true;
    const ex = meta?.extra || {};
    const cands = [meta?.brand, meta?.model, meta?.title, ex.bot, ex['봇']];
    for (const c of cands) {
      if (c && low === String(c).trim().toLowerCase()) return true;
    }
    for (const sp of AI_SERVICE_SPECS) {
      if (sp[1].test(s) || low === String(sp[2]).toLowerCase()) return true;
    }
    return false;
  }

  function renderAiBlock(meta, turns){
    const ex = meta.extra || {};
    const isCai = meta.id === 'characterai';
    const isNaiStory = meta.id === 'novelstory';
    const isNaiImg = meta.id === 'novelimage';
    const isRisu = meta.id === 'risuai';

    const extraChips = [
      (ex['제작자'] || ex.creator) ? `<span class="cnui-ai-xchip">by ${aiEsc(ex['제작자'] || ex.creator)}</span>` : '',
      (ex['프리셋'] || ex.preset) ? `<span class="cnui-ai-xchip">Preset: ${aiEsc(ex['프리셋'] || ex.preset)}</span>` : '',
      (ex['해상도'] || ex.size) ? `<span class="cnui-ai-xchip">${aiEsc(ex['해상도'] || ex.size)}</span>` : '',
      (ex['시드'] || ex.seed) ? `<span class="cnui-ai-xchip">Seed ${aiEsc(ex['시드'] || ex.seed)}</span>` : '',
      (ex['스텝'] || ex.steps) ? `<span class="cnui-ai-xchip">Steps ${aiEsc(ex['스텝'] || ex.steps)}</span>` : '',
      (ex['봇'] || ex.bot) ? `<span class="cnui-ai-xchip">${aiEsc(ex['봇'] || ex.bot)}</span>` : '',
      (ex['토큰'] || ex.tokens) ? `<span class="cnui-ai-xchip">Tokens ${aiEsc(ex['토큰'] || ex.tokens)}</span>` : '',
    ].filter(Boolean).join('');

    let naiOrd = 0;
    const turnsHtml = turns.map(t=>{
      if(t.role === 'nai-gen'){
        return `<div class="cnui-ai-nai-gen">${aiFmtBody(t.body, false)}</div>`;
      }
      if(t.role === 'nai-prose'){
        return `<div class="cnui-ai-nai-prose">${aiFmtBody(t.body, false)}</div>`;
      }
      if(t.role === 'nai-prompt' || t.role === 'nai-neg'){
        const lbl = t.role === 'nai-neg' ? 'NEGATIVE PROMPT' : 'PROMPT';
        return `<div class="cnui-ai-nai-box${t.role === 'nai-neg' ? ' is-neg' : ''}"><span>${lbl}</span><code>${aiFmtBody(t.body, false)}</code></div>`;
      }
      if(t.role === 'nai-illust'){
        const slot = renderCnuiIllustSlot(t.body, {
          platformId: meta.id,
          layout: 'inline',
          defaultRatio: 'square',
          ordinal: naiOrd++,
          fallbackHtml: d => `<div class="cnui-ai-nai-canvas-body">${aiFmtBody(d, false)}</div>`,
        });
        return `<div class="cnui-ai-nai-canvas"><div class="cnui-ai-nai-canvas-tag">GENERATED IMAGE</div>${slot}</div>`;
      }
      if(t.role === 'nai-img'){
        return `<div class="cnui-ai-nai-canvas"><div class="cnui-ai-nai-canvas-tag">GENERATED IMAGE</div><div class="cnui-ai-nai-canvas-body">${aiFmtBody(t.body, false)}</div></div>`;
      }
      if(t.role === 'user'){
        const uHtml = aiFmtBody(t.body, isCai);
        return `<div class="cnui-ai-turn cnui-ai-turn-user"><div class="cnui-ai-user-bubble">${uHtml}</div></div>`;
      }
      const thinkHtml = t.thinks.length
        ? `<details class="cnui-ai-think"><summary class="cnui-ai-think-btn"><i class="cnui-sp cnui-sp-ai-think" aria-hidden="true"></i><span>사고 과정 보기</span></summary><div class="cnui-ai-think-body">${t.thinks.map(aiEsc).join('\n')}</div></details>`
        : '';
      const bHtml = aiFmtBody(t.body, isCai);
      return `<article class="cnui-ai-turn cnui-ai-turn-bot">`+
        `<div class="cnui-ai-bot-head"><i class="cnui-sp cnui-sp-${meta.icon}" aria-hidden="true"></i><strong class="cnui-ai-bot-name">${aiEsc(t.sender || meta.title || meta.brand)}</strong><span class="cnui-ai-model-chip">${aiEsc(meta.model)}</span></div>`+
        `${thinkHtml}<div class="cnui-ai-bot-body">${bHtml}</div>`+
        `<div class="cnui-ai-actions" aria-hidden="true"><span><i class="cnui-sp cnui-sp-ai-copy"></i>복사</span><span><i class="cnui-sp cnui-sp-yt-thumb-up"></i></span><span><i class="cnui-sp cnui-sp-yt-thumb-down"></i></span><span><i class="cnui-sp cnui-sp-ai-regen"></i>재생성</span></div></article>`;
    }).join('');
    const titleSpan = meta.title ? `<span class="cnui-ai-title">${aiEsc(meta.title)}</span>` : '';
    const subBar = extraChips ? `<div class="cnui-ai-xbar">${extraChips}</div>` : '';
    const footText = isCai
      ? 'AI가 생성한 모든 내용은 허구입니다.'
      : isNaiStory ? 'NovelAI Storyteller · Send / Retry'
      : isNaiImg ? 'NovelAI Diffusion · Generate'
      : isRisu ? 'RisuAI · 메시지 입력...'
      : `${meta.brand}에게 메시지 보내기...`;
    return `<section class="cnui-ai cnui-ai-${meta.id} cnui-ai-theme-${meta.theme}" aria-label="${aiEsc(meta.brand)} AI 대화">`+
      `<header class="cnui-ai-head"><span class="cnui-ai-brand"><i class="cnui-sp cnui-sp-${meta.icon}" aria-hidden="true"></i><strong>${aiEsc(meta.brand)}</strong><span class="cnui-ai-head-model">${aiEsc(meta.model)}</span></span>${titleSpan}</header>`+
      `${subBar}<div class="cnui-ai-body">${turnsHtml}</div>`+
      `<footer class="cnui-ai-foot" aria-hidden="true"><span>${aiEsc(footText)}</span><i class="cnui-sp cnui-sp-msg-send"></i></footer></section>`;
  }

  function renderAiUI(text){
    if(typeof text!=='string' || !text.includes('[') || !/\[(?:ChatGPT|챗GPT|챗지피티|GPT|Gemini|제미나이|Claude|클로드|Grok|그록|Character\.?AI|캐릭터\.?ai|캐릭터\s*AI|c\.ai|NovelAI\s*소설|NovelAI\s*Story|노벨\s*AI\s*소설|NAI\s*소설|NovelAI\s*이미지(?:\s*생성)?|NovelAI\s*Image|노벨\s*AI\s*이미지|NAI\s*이미지|RisuAI|리스\s*AI|리수\s*AI|PocketRisu|포켓리스)(?:\||])/i.test(text))return text;
    const lines = text.replace(/\r\n?/g,'\n').match(/[^\n]*\n|[^\n]+$/g)||[];
    const out = [];
    for(let i=0;i<lines.length;){
      const meta = parseAiHeader(lines[i]);
      const platOk = meta && enabled('messenger','ai') && (typeof PLATFORM_INDEX === 'undefined' || !PLATFORM_INDEX[meta.id] || selectedPlatform(meta.id));
      if(!platOk){
        out.push(lines[i++]);
        continue;
      }
      const isNai = meta.id === 'novelstory' || meta.id === 'novelimage';
      let j = i+1, turns = [], pendingThinks = [], empty = 0, doubleSpaced = false, firstBotSender = '', lastLineWasList = false;
      while(j < lines.length){
        const rawLine = lines[j].replace(/[\r\n]+$/, '');
        const leadIndent = (/^([ \t]*)/.exec(rawLine) || ['', ''])[1];
        const cur = (typeof cnuiUnwrapLine === 'function' ? cnuiUnwrapLine(rawLine) : rawLine.trim());
        if(!cur){if(j === i+1 && empty === 0)doubleSpaced = true;empty++;if(empty>=2)break;j++;continue;}
        if(parseAiHeader(cur) || (typeof isMessengerHeader === 'function' && isMessengerHeader(cur)) || (typeof isAnyCnuiBlockBoundary === 'function' && isAnyCnuiBlockBoundary(cur)) || /^#{1,6}\s+|^-{3,}$|^```/.test(cur) || /^\[(?:치지직|CHZZK|SOOP|숲|Twitch|트위치|YouTube|유튜브|Kick|킥|TikTok|틱톡|디시인사이드|아카라이브|에펨코리아|펨코|네이버카페|루리웹|Reddit|4chan|A챤네루|X\||Twitter\||비너스|윈도우\s*팝업|맥\s*팝업|터미널|슬랙|노션|GitHub)/i.test(cur))break;
        if(isNai){
          const naiTag = parseCnuiIllustTag(cur, { allowLegacy: true })
            ? cur
            : (/^[\[［]\s*🖼\uFE0F?\s*이미지(?:\||｜|\s*[:：])/.test(cur) ? cur.replace(/^([\[［]\s*🖼\uFE0F?\s*)이미지/, '$1삽화') : null);
          if(naiTag){empty=0;turns.push({role:'nai-illust',body:naiTag,thinks:[]});j++;continue;}
          const genM = /^\[(?:생성|이어쓰기|AI)\s*[:：]\s*([\s\S]+?)\]$/i.exec(cur);
          if(genM){empty=0;turns.push({role:'nai-gen',body:genM[1].trim(),thinks:[]});j++;continue;}
          const prM = /^\[(?:프롬프트|Prompt)\s*[:：]\s*([\s\S]+?)\]$/i.exec(cur);
          if(prM){empty=0;turns.push({role:'nai-prompt',body:prM[1].trim(),thinks:[]});j++;continue;}
          const ngM = /^\[(?:네거티브|Negative)\s*[:：]\s*([\s\S]+?)\]$/i.exec(cur);
          if(ngM){empty=0;turns.push({role:'nai-neg',body:ngM[1].trim(),thinks:[]});j++;continue;}
          const imM = /^\[(?:이미지|결과|Image)\s*[:：]\s*([\s\S]+?)\]$/i.exec(cur);
          if(imM){empty=0;turns.push({role:'nai-img',body:imM[1].trim(),thinks:[]});j++;continue;}
          const emb = consumeForeignEmbedLines(lines, j);
          if(emb){
            empty=0;
            if(meta.id === 'novelimage') turns.push({role:'nai-img',body:emb.raw,thinks:[]});
            else if(turns.length) turns[turns.length-1].body += '\n' + emb.raw;
            else turns.push({role:'nai-prose',body:emb.raw,thinks:[]});
            j = emb.endIdx + 1;
            continue;
          }
          if(!/^-\s+/.test(cur) && !/^\[(?:생각|추론|사고|사고과정|Thinking|Thought|Reasoning)\s*:/i.test(cur)){
            if(empty > 0 && !doubleSpaced && turns.length > 0) break;
            empty = 0;
            turns.push({role:'nai-prose',body:cur,thinks:[]});
            j++;
            continue;
          }
        }
        const th = /^\[(?:생각|추론|사고|사고과정|Thinking|Thought|Reasoning)\s*[:：]\s*(.*?)\]$/i.exec(cur);
        if(th){
          empty = 0;
          lastLineWasList = false;
          if(turns.length && turns[turns.length-1].role === 'bot' && !turns[turns.length-1].body){
            turns[turns.length-1].thinks.push(th[1].trim());
          }else{
            pendingThinks.push(th[1].trim());
          }
          j++;
          continue;
        }
        const row = !leadIndent ? /^-\s+([^:：()\[\]\r\n]+(?:\([^()]*\))?)\s*[:：]\s*(.*)$/.exec(cur) : null;
        let isNewTurn = false;
        let candSender = '';
        let candIsUser = false;
        if(row){
          candSender = row[1].replace(/\([^()]*\)$/, '').trim();
          candIsUser = isAiUserSender(candSender);
          const prevTurn = turns.length ? turns[turns.length - 1] : null;
          const isCustomService = meta.id === 'characterai' || meta.id === 'risuai';
          const candIsKnownBot = isAiKnownBotSpeaker(candSender, meta, firstBotSender);
          const isFirstCustomBot = isCustomService && !firstBotSender && prevTurn && prevTurn.role === 'user' && !/[*`]/.test(candSender) && !/^\d/.test(candSender) && candSender.length <= 24;
          isNewTurn = !prevTurn || candIsUser || pendingThinks.length > 0 || candIsKnownBot || isFirstCustomBot;
        }
        if(!row || !isNewTurn){
          if(turns.length && (AI_OL_RE.test(rawLine) || AI_UL_RE.test(rawLine))){
            const prevBody = turns[turns.length - 1].body;
            turns[turns.length - 1].body = prevBody ? (prevBody + (empty > 0 ? '\n\n' : '\n') + rawLine) : rawLine;
            empty = 0;
            lastLineWasList = true;
            j++;
            continue;
          }
          if(turns.length && empty === 0 && lastLineWasList && /^[ \t]{2,}\S/.test(rawLine)){
            turns[turns.length - 1].body += '\n' + rawLine;
            j++;
            continue;
          }
          if(!empty && turns.length){
            const emb = consumeForeignEmbedLines(lines, j);
            if(emb){
              const nextRaw = (lines[emb.endIdx + 1] || '').replace(/[\r\n]+$/, '');
              const nextCur = nextRaw.trim();
              if(nextCur && (/^-\s+[^:：()\[\]\r\n]+(?:\([^()]*\))?\s*[:：]/.test(nextCur) || /^\[(?:생각|추론|사고|사고과정|Thinking|Thought|Reasoning)\s*[:：]/i.test(nextCur) || AI_OL_RE.test(nextRaw) || AI_UL_RE.test(nextRaw))){
                turns[turns.length - 1].body += '\n' + emb.raw;
                j = emb.endIdx + 1;
                continue;
              }
            }
          }
          break;
        }
        empty = 0;
        lastLineWasList = false;
        const sender = candSender;
        let body = row[2].trim();
        const role = candIsUser ? 'user' : 'bot';
        if(role === 'bot' && !firstBotSender) firstBotSender = sender;
        const thinks = role === 'bot' ? pendingThinks.splice(0) : [];
        // Inline [생각: ...] prefix inside bot line
        const inlineTh = /^\[(?:생각|추론|사고|Thinking|Thought)\s*[:：]\s*([^\]]+)\]\s*(.*)$/i.exec(body);
        if(role === 'bot' && inlineTh){
          thinks.push(inlineTh[1].trim());
          body = inlineTh[2].trim();
        }
        turns.push({role, sender, body, thinks});
        j++;
      }
      if(!turns.length){out.push(lines[i++]);continue;}
      const trailing = lines[j-1].endsWith('\n') ? '\n' : '';
      out.push(renderAiBlock(meta, turns) + trailing);
      i = j;
    }
    return out.join('');
  }
