  // Phase 5 Stage 4 (v0.5.5): Work & Dev Collaboration Renderer (Slack, Notion, GitHub)
  // Pure PNG sprites + Zero-Lag <details> & checkboxes + formatWithForeignEmbeds() + consumeForeignEmbedLines().
  const wkEsc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const wkInline = s => formatWithForeignEmbeds(s, seg => wkEsc(seg));
  const wkText = s => formatWithForeignEmbeds(s, seg => wkEsc(seg).replace(/\r?\n/g, '<br>'));

  const WK_PLATFORM_PATTERNS = [
    ['slack', 'slack', /^(?:슬랙|Slack|슬랙\s*채널|슬랙\s*DM)$/i],
    ['notion', 'notion', /^(?:노션|Notion|노션\s*페이지|노션\s*문서)$/i],
    ['github', 'github', /^(?:GitHub|깃허브|깃헙|GitHub\s*Issue|GitHub\s*PR)$/i],
  ];

  const WK_QUICK_RE = /[\[［](?:슬랙|Slack|슬랙\s*채널|슬랙\s*DM|노션|Notion|노션\s*페이지|노션\s*문서|GitHub|깃허브|깃헙|GitHub\s*Issue|GitHub\s*PR)(?:\||｜|]|］)/i;
  const WK_OTHER_HEADER_RE = /^[\[［](?:치지직|CHZZK|SOOP|숲|Twitch|트위치|YouTube|유튜브|Kick|킥|TikTok|틱톡|디시인사이드|아카라이브|에펨코리아|펨코|네이버카페|루리웹|Reddit|4chan|A챤네루|X[|｜]|Twitter[|｜]|인스타그램|Instagram|Patreon|알플레이|Pornhub|OnlyFans|ChatGPT|Gemini|Claude|Grok|Character\.AI|NovelAI|RisuAI|비너스|블라인드|Blind|에브리타임|에타|더쿠|네이트판|판|인벤|보배드림|클리앙|뽐뿌|당근|쿠팡|네이버\s*쇼핑|무신사|카카오톡|라인|텔레그램|버블|디어유|위버스|스레드|블루스카이|네이버\s*블로그|티스토리|브런치|포스타입|픽시브|네이버\s*메일|Gmail|지메일|사내메일|다크웹|기밀문서|나무위키|네이버\s*뉴스|다음\s*뉴스|네이버\s*검색|구글\s*검색|지식iN|스팀|웹툰|넷플릭스|잡플래닛|채용공고|윈도우\s*팝업|맥\s*팝업|터미널|PowerShell|CMD)/i;
  const WK_CLOSE_RE = /^\[\/(?:슬랙|노션|깃허브|GitHub|문서|게시글|작업)\]$/i;

  function parseWorkHeader(line) {
    const clean = cnuiUnwrapLine(line);
    const m = /^(?:\[([^\[\]［］\r\n]+)\]|［([^\[\]［］\r\n]+)］)$/.exec(clean);
    if (!m) return null;
    const raw = (m[1] ?? m[2] ?? '').trim();
    const fields = raw.split(/[|｜]/).map(x => x.trim()).filter(Boolean);
    if (!fields.length) return null;
    const head = fields[0];
    let subtype = null, cfgKey = null;
    for (const [sub, ck, re] of WK_PLATFORM_PATTERNS) {
      if (re.test(head)) { subtype = sub; cfgKey = ck; break; }
    }
    if (!subtype) return null;
    return { subtype, cfgKey, head, fields: fields.slice(1), raw };
  }

  function wkParseFields(fields) {
    const opts = {};
    const rest = [];
    let theme = '';
    for (const f of fields) {
      if (/^(?:다크|어두움|dark|night)$/i.test(f)) { theme = 'dark'; continue; }
      if (/^(?:라이트|밝음|화이트|light|day)$/i.test(f)) { theme = 'light'; continue; }
      const kv = /^([^=:：]+?)\s*[=:：]\s*(.+)$/.exec(f);
      if (kv && !/^(?:PR|Issue)\s*#/i.test(f)) {
        opts[kv[1].trim().replace(/\s+/g, '').toLowerCase()] = kv[2].trim();
      } else {
        rest.push(f);
      }
    }
    return { opts, rest, theme };
  }

  function wkRenderCodeOrText(raw) {
    const lines = String(raw || '').split('\n');
    const out = [];
    let buf = [];
    const flush = () => {
      const joined = buf.join('\n').trim();
      if (joined) out.push(`<div class="cnui-wk-text">${wkText(joined)}</div>`);
      buf = [];
    };
    for (const ln of lines) {
      const t = ln.trim();
      const cm = /^\[코드\s*[:：]\s*([^\]]+)\]$/.exec(t);
      if (cm) {
        flush();
        out.push(`<pre class="cnui-wk-code">${wkEsc(cm[1].trim())}</pre>`);
        continue;
      }
      buf.push(ln);
    }
    flush();
    return out.join('');
  }

  function renderSlackBlock(meta, lines) {
    const { opts, rest, theme } = wkParseFields(meta.fields);
    const workspace = rest[0] || opts['워크스페이스'] || 'Workspace';
    const channel = rest[1] || opts['채널'] || (rest[0]?.startsWith('#') ? rest[0] : '#general');
    const members = opts['인원'] || opts['멤버'] || '';

    const threads = [];
    for (let idx = 0; idx < lines.length; idx++) {
      const raw = String(lines[idx] ?? '').trimEnd();
      const t = raw.trim();
      if (!t) continue;
      const emb = consumeForeignEmbedLines(lines, idx);
      if (emb) {
        if (threads.length) {
          const cur = threads[threads.length - 1];
          const target = cur.replies.length ? cur.replies[cur.replies.length - 1] : cur.root;
          target.body += '\n' + emb.raw;
        }
        idx = emb.endIdx;
        continue;
      }
      const rxM = /^\[반응\s*[:：]\s*([^\]]+)\]$/.exec(t);
      if (rxM && threads.length) {
        const pills = rxM[1].split(/[,|｜]/).map(v => v.trim()).filter(Boolean);
        threads[threads.length - 1].reactions.push(...pills);
        continue;
      }
      const m = /^(--?)\s+([^:：\r\n]+?)\s*[:：]\s*(.*)$/.exec(t);
      if (m) {
        let sender = m[2].trim(), time = '';
        const tm = /^(.*?)\s*\(([^()]{1,14})\)\s*$/.exec(sender);
        if (tm) { sender = tm[1].trim() || sender; time = tm[2].trim(); }
        let body = m[3].trim();
        const inlineRx = [];
        body = body.replace(/\s*\[반응\s*[:：]\s*([^\]]+)\]/g, (_, inner) => {
          inlineRx.push(...inner.split(/[,|｜]/).map(v => v.trim()).filter(Boolean));
          return '';
        }).trim();
        const item = { sender, time, body };
        if (m[1] === '--' && threads.length) {
          threads[threads.length - 1].replies.push(item);
        } else {
          threads.push({ root: item, reactions: inlineRx, replies: [] });
        }
      } else if (threads.length) {
        const cur = threads[threads.length - 1];
        const target = cur.replies.length ? cur.replies[cur.replies.length - 1] : cur.root;
        target.body += '\n' + raw;
      }
    }
    if (!threads.length) return null;

    const rowsHtml = threads.map((th, i) => {
      const r = th.root;
      const seed = hash(`slk|${r.sender}|${r.body}|${i}`);
      const stamp = r.time || `오후 ${1 + (seed % 9)}:${String(10 + (seed % 49)).padStart(2, '0')}`;
      const rxHtml = th.reactions.length
        ? `<div class="cnui-wk-reacts">${th.reactions.map(p => `<span class="cnui-wk-react">${wkEsc(p)}</span>`).join('')}</div>`
        : '';
      const repHtml = th.replies.length
        ? `<details class="cnui-wk-thread" open><summary class="cnui-wk-thread-sum">💬 ${th.replies.length}개의 댓글</summary><div class="cnui-wk-thread-list">${th.replies.map((rep, ri) => {
            const rs = hash(`slkr|${rep.sender}|${ri}`);
            const rTime = rep.time || `오후 ${1 + (rs % 9)}:${String(12 + (rs % 45)).padStart(2, '0')}`;
            return `<div class="cnui-wk-tmsg"><span class="cnui-wk-av is-sm">${wkEsc(rep.sender.slice(0, 1).toUpperCase())}</span><div class="cnui-wk-mcol"><div class="cnui-wk-mhead"><b>${wkEsc(rep.sender)}</b><span>${wkEsc(rTime)}</span></div>${wkRenderCodeOrText(rep.body)}</div></div>`;
          }).join('')}</div></details>`
        : '';
      return `<article class="cnui-wk-msg"><span class="cnui-wk-av">${wkEsc(r.sender.slice(0, 1).toUpperCase())}</span><div class="cnui-wk-mcol"><div class="cnui-wk-mhead"><b>${wkEsc(r.sender)}</b><span>${wkEsc(stamp)}</span></div>${wkRenderCodeOrText(r.body)}${rxHtml}${repHtml}</div></article>`;
    }).join('');

    const themeCls = theme === 'light' ? ' cnui-wk-light' : '';
    return `<section class="cnui-wk cnui-wk-slack${themeCls}" aria-label="Slack ${wkEsc(channel)}">` +
      `<header class="cnui-wk-head"><span class="cnui-wk-brand"><i class="cnui-sp cnui-sp-wk-slack" aria-hidden="true"></i><strong>${wkEsc(workspace)}</strong></span><span class="cnui-wk-chan">${wkEsc(channel)}</span>${members ? `<span class="cnui-wk-pill">👥 ${wkEsc(members)}</span>` : ''}</header>` +
      `<div class="cnui-wk-body">${rowsHtml}</div></section>`;
  }

  function renderNotionBlock(meta, lines) {
    const { opts, rest, theme } = wkParseFields(meta.fields);
    const title = rest[0] || opts['제목'] || '제목 없음';
    const icon = opts['아이콘'] || '📄';
    const pathStr = opts['경로'] || '워크스페이스 / 문서';
    const propKeys = [['상태', opts['상태']], ['담당', opts['담당'] || opts['담당자']], ['마감', opts['마감'] || opts['날짜']], ['태그', opts['태그']]].filter(([, v]) => !!v);

    const blocks = [];
    let tableRows = [];
    const flushTable = () => {
      if (!tableRows.length) return;
      const head = tableRows[0];
      const body = tableRows.slice(1);
      blocks.push(`<div class="cnui-wk-tbl-wrap"><table class="cnui-wk-table"><thead><tr>${head.map(c => `<th>${wkInline(c)}</th>`).join('')}</tr></thead>${body.length ? `<tbody>${body.map(r => `<tr>${r.map(c => `<td>${wkInline(c)}</td>`).join('')}</tr>`).join('')}</tbody>` : ''}</table></div>`);
      tableRows = [];
    };

    for (let idx = 0; idx < lines.length; idx++) {
      const raw = String(lines[idx] ?? '').trimEnd();
      const t = raw.trim();
      if (!t) { flushTable(); continue; }
      const emb = consumeForeignEmbedLines(lines, idx);
      if (emb) { flushTable(); blocks.push(`<div class="cnui-wk-embed">${emb.raw}</div>`); idx = emb.endIdx; continue; }

      if (/^\|.+\|$/.test(t)) {
        const cells = t.slice(1, -1).split('|').map(c => c.trim());
        if (!cells.every(c => /^:?-{2,}:?$/.test(c))) tableRows.push(cells);
        continue;
      }
      flushTable();

      const callM = /^\[콜아웃\s*[:：]\s*([^\]]+)\]$/.exec(t);
      if (callM) {
        blocks.push(`<div class="cnui-wk-callout">${wkInline(callM[1].trim())}</div>`);
        continue;
      }
      const togM = /^\[토글\s*[:：]\s*([^\]]+)\]$/.exec(t);
      if (togM) {
        const parts = togM[1].split(/[|｜]/);
        const sum = (parts[0] || '토글').trim();
        const body = parts.slice(1).join(' | ').trim();
        blocks.push(`<details class="cnui-wk-toggle"><summary class="cnui-wk-toggle-sum">${wkInline(sum)}</summary><div class="cnui-wk-toggle-body">${wkText(body || '내용 없음')}</div></details>`);
        continue;
      }
      const codeM = /^\[코드\s*[:：]\s*([^\]]+)\]$/.exec(t);
      if (codeM) {
        blocks.push(`<pre class="cnui-wk-code">${wkEsc(codeM[1].trim())}</pre>`);
        continue;
      }
      const chkM = /^-\s+\[([ xX])\]\s+(.+)$/.exec(t);
      if (chkM) {
        const checked = chkM[1].toLowerCase() === 'x';
        blocks.push(`<label class="cnui-wk-chk${checked ? ' is-done' : ''}"><input type="checkbox"${checked ? ' checked' : ''}><span>${wkInline(chkM[2].trim())}</span></label>`);
        continue;
      }
      const hM = /^(#{1,3})\s+(.+)$/.exec(t);
      if (hM) {
        const cls = hM[1].length === 1 ? 'cnui-wk-h1' : 'cnui-wk-h2';
        blocks.push(`<h4 class="${cls}">${wkInline(hM[2].trim())}</h4>`);
        continue;
      }
      const liM = /^-\s+(.+)$/.exec(t);
      if (liM) {
        blocks.push(`<div class="cnui-wk-li">• ${wkInline(liM[1].trim())}</div>`);
        continue;
      }
      blocks.push(`<div class="cnui-wk-text">${wkInline(t)}</div>`);
    }
    flushTable();
    if (!blocks.length && !propKeys.length) return null;

    const propsHtml = propKeys.length
      ? `<div class="cnui-wk-props">${propKeys.map(([k, v]) => `<div class="cnui-wk-prop"><span class="cnui-wk-pk">${wkEsc(k)}</span><span class="cnui-wk-pv">${k === '상태' ? `<span class="cnui-wk-status">${wkEsc(v)}</span>` : wkEsc(v)}</span></div>`).join('')}</div>`
      : '';
    const themeCls = theme === 'dark' ? ' cnui-wk-dark' : '';

    return `<section class="cnui-wk cnui-wk-notion${themeCls}" aria-label="Notion ${wkEsc(title)}">` +
      `<header class="cnui-wk-head"><span class="cnui-wk-brand"><i class="cnui-sp cnui-sp-wk-notion" aria-hidden="true"></i><strong>Notion</strong></span><span class="cnui-wk-path">${wkEsc(pathStr)}</span></header>` +
      `<div class="cnui-wk-page"><h3 class="cnui-wk-nt-title"><span class="cnui-wk-nt-ico">${wkEsc(icon)}</span>${wkInline(title)}</h3>${propsHtml}<div class="cnui-wk-nt-body">${blocks.join('')}</div></div></section>`;
  }

  function renderGithubBlock(meta, lines) {
    const { opts, rest, theme } = wkParseFields(meta.fields);
    const repo = rest[0] || opts['저장소'] || opts['repo'] || 'owner/repo';
    const title = rest[1] || opts['제목'] || 'Pull Request';
    const stateRaw = opts['상태'] || opts['state'] || 'Open';
    const stateCls = /merged|병합/i.test(stateRaw) ? 'is-merged' : /closed|닫힘/i.test(stateRaw) ? 'is-closed' : 'is-open';
    const labels = (opts['라벨'] || opts['label'] || '').split(/[,/]/).map(v => v.trim()).filter(Boolean);
    const author = opts['작성자'] || opts['author'] || 'contributor';

    const descBlocks = [];
    let diffHtml = '';
    const comments = [];
    let inComments = false;

    for (let idx = 0; idx < lines.length; idx++) {
      const raw = String(lines[idx] ?? '').trimEnd();
      const t = raw.trim();
      if (!t) continue;
      const emb = consumeForeignEmbedLines(lines, idx);
      if (emb) {
        if (inComments && comments.length) comments[comments.length - 1].body += '\n' + emb.raw;
        else descBlocks.push(`<div class="cnui-wk-embed">${emb.raw}</div>`);
        idx = emb.endIdx;
        continue;
      }
      const diffM = /^\[변경\s*[:：]\s*([^\]]+)\]$/.exec(t);
      if (diffM) {
        const inner = diffM[1].trim();
        const addM = /(\+\d+)/.exec(inner);
        const delM = /(-\d+)/.exec(inner);
        const filesM = /\|\s*(.+)$/.exec(inner);
        diffHtml = `<div class="cnui-wk-diff">${addM ? `<span class="cnui-wk-add">${wkEsc(addM[1])}</span>` : ''}${delM ? `<span class="cnui-wk-del">${wkEsc(delM[1])}</span>` : ''}${filesM ? `<span class="cnui-wk-files">${wkEsc(filesM[1].trim())}</span>` : (!addM && !delM ? `<span>${wkEsc(inner)}</span>` : '')}</div>`;
        continue;
      }
      const codeM = /^\[코드\s*[:：]\s*([^\]]+)\]$/.exec(t);
      if (codeM) {
        if (inComments && comments.length) comments[comments.length - 1].body += '\n' + t;
        else descBlocks.push(`<pre class="cnui-wk-code">${wkEsc(codeM[1].trim())}</pre>`);
        continue;
      }
      const cm = /^(--?)\s+([^:：\r\n]+?)\s*[:：]\s*(.*)$/.exec(t);
      if (cm) {
        inComments = true;
        let who = cm[2].trim(), verdict = '';
        const vm = /^(.*?)\s*\(([^()]+)\)\s*$/.exec(who);
        if (vm) { who = vm[1].trim() || who; verdict = vm[2].trim(); }
        comments.push({ reply: cm[1] === '--', author: who, verdict, body: cm[3].trim() });
        continue;
      }
      if (inComments && comments.length) comments[comments.length - 1].body += '\n' + raw;
      else descBlocks.push(`<div class="cnui-wk-text">${wkInline(t)}</div>`);
    }
    if (!descBlocks.length && !comments.length && !diffHtml) return null;

    const labelHtml = labels.length
      ? `<div class="cnui-wk-labels">${labels.map(l => `<span class="cnui-wk-lbl">${wkEsc(l)}</span>`).join('')}</div>`
      : '';
    const cmtsHtml = comments.map(c => {
      const vCls = /approved|승인/i.test(c.verdict) ? 'is-ok' : /changes|수정|거절/i.test(c.verdict) ? 'is-req' : '';
      const vBadge = c.verdict ? `<span class="cnui-wk-verdict ${vCls}">${wkEsc(c.verdict)}</span>` : '';
      return `<div class="cnui-wk-gh-cmt${c.reply ? ' is-reply' : ''}"><div class="cnui-wk-mhead"><b>${wkEsc(c.author)}</b>${vBadge}</div>${wkRenderCodeOrText(c.body)}</div>`;
    }).join('');
    const themeCls = theme === 'light' ? ' cnui-wk-light' : '';

    return `<section class="cnui-wk cnui-wk-github${themeCls}" aria-label="GitHub ${wkEsc(repo)}">` +
      `<header class="cnui-wk-head"><span class="cnui-wk-brand"><i class="cnui-sp cnui-sp-wk-github" aria-hidden="true"></i><strong>${wkEsc(repo)}</strong></span><span class="cnui-wk-state ${stateCls}">${wkEsc(stateRaw)}</span></header>` +
      `<div class="cnui-wk-gh-top"><h3 class="cnui-wk-gh-title">${wkInline(title)}</h3><div class="cnui-wk-gh-meta"><b>${wkEsc(author)}</b> opened this · ${comments.length} comments</div>${labelHtml}${diffHtml}</div>` +
      `${descBlocks.length ? `<div class="cnui-wk-gh-desc">${descBlocks.join('')}</div>` : ''}` +
      `${cmtsHtml ? `<div class="cnui-wk-gh-cmts">${cmtsHtml}</div>` : ''}</section>`;
  }

  function renderWorkUI(text) {
    if (typeof text !== 'string' || !WK_QUICK_RE.test(text)) return text;
    const lines = text.replace(/\r\n?/g, '\n').match(/[^\n]*\n|[^\n]+$/g) || [];
    const out = [];
    for (let i = 0; i < lines.length;) {
      const rawLine = lines[i];
      const meta = parseWorkHeader(rawLine);
      if (!meta || !enabled('work', meta.cfgKey)) {
        out.push(rawLine);
        i++;
        continue;
      }

      const isSlack = meta.subtype === 'slack';
      let j = i + 1;
      const bodyLines = [];
      let empty = 0;

      while (j < lines.length) {
        const curRaw = lines[j];
        const cur = curRaw.trim();
        if (WK_CLOSE_RE.test(cur)) { j++; break; }
        if (!cur) {
          empty++;
          if (empty >= 2) break;
          if (!isSlack) bodyLines.push('');
          j++;
          continue;
        }
        const unwrapped = cnuiUnwrapLine(cur);
        if (isAnyCnuiBlockBoundary(cur) || WK_OTHER_HEADER_RE.test(unwrapped)) break;

        if (isSlack) {
          const ok = /^--?\s+[^:：\r\n]+?\s*[:：]/.test(cur) || /^\[(?:반응|코드)\s*[:：]/.test(cur);
          if (!ok) {
            const emb = consumeForeignEmbedLines(lines, j);
            if (emb && bodyLines.length) {
              bodyLines.push(emb.raw);
              j = emb.endIdx + 1;
              empty = 0;
              continue;
            }
            break;
          }
          empty = 0;
          bodyLines.push(curRaw.replace(/\r?\n$/, ''));
          j++;
        } else {
          const emb = consumeForeignEmbedLines(lines, j);
          if (emb) {
            bodyLines.push(emb.raw);
            j = emb.endIdx + 1;
            empty = 0;
            continue;
          }
          empty = 0;
          bodyLines.push(curRaw.replace(/\r?\n$/, ''));
          j++;
        }
      }

      if (!bodyLines.some(l => l.trim())) {
        out.push(rawLine);
        i++;
        continue;
      }

      let rendered = null;
      if (meta.subtype === 'slack') rendered = renderSlackBlock(meta, bodyLines);
      else if (meta.subtype === 'notion') rendered = renderNotionBlock(meta, bodyLines);
      else if (meta.subtype === 'github') rendered = renderGithubBlock(meta, bodyLines);

      if (!rendered) {
        out.push(rawLine);
        i++;
        continue;
      }
      const trailing = lines[j - 1].endsWith('\n') ? '\n' : '';
      out.push(rendered + trailing);
      i = j;
    }
    return out.join('');
  }
