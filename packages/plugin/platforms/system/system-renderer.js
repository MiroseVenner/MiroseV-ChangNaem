  // Phase 5 Stage 4 (v0.5.5): PC OS System Window Renderer
  // 2 Categories: Windows/macOS Popup Dialog (ospopup) · Terminal / Console / PowerShell / CMD (terminal)
  // Pure PNG sprites + Zero-Lag <details> + formatWithForeignEmbeds() + consumeForeignEmbedLines().
  const sysEsc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const sysText = s => formatWithForeignEmbeds(s, seg => sysEsc(seg).replace(/\r?\n/g, '<br>'));
  const sysInline = s => formatWithForeignEmbeds(s, seg => sysEsc(seg));

  const SYS_PLATFORM_PATTERNS = [
    ['ospopup', 'ospopup', /^(?:윈도우\s*팝업|Windows\s*팝업|맥\s*팝업|macOS\s*팝업|시스템\s*팝업|오류창|경고창|시스템\s*알림|OS\s*팝업)$/i],
    ['terminal', 'terminal', /^(?:터미널|Terminal|Bash|PowerShell|CMD|콘솔|셸|Shell|SSH|명령\s*프롬프트)$/i],
  ];
  const SYS_QUICK_RE = /[\[［](?:윈도우\s*팝업|Windows\s*팝업|맥\s*팝업|macOS\s*팝업|시스템\s*팝업|오류창|경고창|시스템\s*알림|OS\s*팝업|터미널|Terminal|Bash|PowerShell|CMD|콘솔|셸|Shell|SSH|명령\s*프롬프트)(?:\||｜|]|］)/i;
  const SYS_OTHER_HEADER_RE = /^[\[［](?:치지직|CHZZK|SOOP|숲|Twitch|트위치|YouTube|유튜브|Kick|킥|TikTok|틱톡|디시인사이드|아카라이브|에펨코리아|펨코|네이버카페|루리웹|Reddit|4chan|A챤네루|X[|｜]|Twitter[|｜]|인스타그램|Instagram|Patreon|알플레이|Pornhub|OnlyFans|ChatGPT|Gemini|Claude|Grok|비너스|블라인드|에브리타임|더쿠|네이트판|인벤|보배드림|클리앙|뽐뿌|위버스|스레드|블루스카이|네이버\s*블로그|티스토리|브런치|포스타입|픽시브|다크웹|기밀문서|나무위키|네이버\s*뉴스|다음\s*뉴스|네이버\s*검색|구글\s*검색|지식iN|스팀|웹툰|웹소설|넷플릭스|잡플래닛|채용공고|슬랙|노션|GitHub|깃허브)/i;

  function parseSystemHeader(line) {
    const clean = cnuiUnwrapLine(line);
    const m = /^(?:\[([^\[\]［］\r\n]+)\]|［([^\[\]［］\r\n]+)］)$/.exec(clean);
    if (!m) return null;
    const raw = (m[1] ?? m[2] ?? '').trim();
    const fields = raw.split(/[|｜]/).map(x => x.trim()).filter(Boolean);
    if (!fields.length) return null;
    const head = fields[0];
    let kind = null, cfgKey = null;
    for (const [k, ck, re] of SYS_PLATFORM_PATTERNS) {
      if (re.test(head)) { kind = k; cfgKey = ck; break; }
    }
    if (!kind) return null;
    return { kind, cfgKey, head, fields: fields.slice(1), raw };
  }

  function sysKV(fields) {
    const opts = {};
    const rest = [];
    let theme = '';
    for (const f of fields) {
      if (/^(?:다크|어두움|dark|night)$/i.test(f)) { theme = 'dark'; continue; }
      if (/^(?:라이트|밝음|화이트|light|day)$/i.test(f)) { theme = 'light'; continue; }
      const kv = /^([^=:：]+?)\s*[=:：]\s*(.+)$/.exec(f);
      if (kv) {
        opts[kv[1].trim().replace(/\s+/g, '').toLowerCase()] = kv[2].trim();
      } else {
        rest.push(f);
      }
    }
    return { opts, rest, theme };
  }

  // --- 1. OS Popup Dialog (Windows 11 / macOS) ---
  function renderOsPopup(meta, bodyLines, parsed) {
    const { opts, rest, theme } = parsed;
    const isMac = /맥|macOS|mac/i.test(meta.head) || /mac/i.test(opts['os'] || '');
    const title = opts['제목'] || opts['title'] || rest[0] || (isMac ? '시스템 알림' : 'Windows 시스템');
    let severity = opts['유형'] || opts['종류'] || opts['등급'] || opts['type'] || '';
    if (!severity) {
      if (/오류/.test(meta.head)) severity = '오류';
      else if (/경고/.test(meta.head)) severity = '경고';
      else severity = '정보';
    }
    const buttons = (opts['버튼'] || opts['buttons'] || '확인').split(/[,/|]/).map(x => x.trim()).filter(Boolean);
    if (!buttons.length) buttons.push('확인');

    let sevCls = 'is-info', sevIconHtml = '<span class="cnui-sys-ic-info" aria-hidden="true">i</span>';
    if (/오류|에러|실패|error|critical/i.test(severity)) {
      sevCls = 'is-err';
      sevIconHtml = '<i class="cnui-sp cnui-sp-sys-err" aria-hidden="true"></i>';
    } else if (/경고|주의|warn/i.test(severity)) {
      sevCls = 'is-warn';
      sevIconHtml = '<i class="cnui-sp cnui-sp-sys-warn" aria-hidden="true"></i>';
    } else if (/보안|방화벽|권한|security|shield/i.test(severity)) {
      sevCls = 'is-sec';
      sevIconHtml = '<i class="cnui-sp cnui-sp-pc-shield" aria-hidden="true"></i>';
    }

    const paras = [];
    const codes = [];
    for (const raw of bodyLines) {
      const t = raw.trim();
      if (!t) continue;
      const cm = /^\[(?:코드|오류코드|에러코드|Code)\s*[:：]\s*([\s\S]+?)\]$/i.exec(t);
      if (cm) { codes.push(cm[1].trim()); continue; }
      paras.push(`<p class="cnui-sys-p">${sysText(t)}</p>`);
    }

    const headBar = isMac
      ? `<header class="cnui-sys-bar cnui-sys-bar-mac"><span class="cnui-sys-macdots" aria-hidden="true"><i class="is-r"></i><i class="is-y"></i><i class="is-g"></i></span><strong>${sysEsc(title)}</strong><span class="cnui-sys-macsp"></span></header>`
      : `<header class="cnui-sys-bar cnui-sys-bar-win"><strong>${sysEsc(title)}</strong><span class="cnui-sys-winctrls" aria-hidden="true"><i>—</i><i>□</i><i class="is-x">×</i></span></header>`;

    const btnsHtml = buttons.map((b, idx) => `<span class="cnui-sys-btn${idx === 0 ? ' is-primary' : ''}">${sysEsc(b)}</span>`).join('');
    const codeHtml = codes.length ? `<div class="cnui-sys-codes">${codes.map(c => `<code class="cnui-sys-code">${sysEsc(c)}</code>`).join('')}</div>` : '';
    const themeCls = theme === 'light' ? ' cnui-sys-theme-light' : '';

    return `<section class="cnui-sys cnui-sys-popup ${isMac ? 'is-mac' : 'is-win'} ${sevCls}${themeCls}" aria-label="${sysEsc(title)}">` +
      `${headBar}` +
      `<div class="cnui-sys-pop-body"><span class="cnui-sys-sev-ic">${sevIconHtml}</span><div class="cnui-sys-pop-main">${paras.length ? paras.join('') : '<p class="cnui-sys-p">시스템 메시지가 도착했습니다.</p>'}${codeHtml}</div></div>` +
      `<footer class="cnui-sys-pop-foot">${btnsHtml}</footer></section>`;
  }

  // --- 2. Terminal / Console / PowerShell / CMD ---
  function renderTermLine(raw) {
    const t = raw.trimEnd();
    if (!t.trim()) return '<div class="cnui-sys-tgap"></div>';
    // Prompt detection: $ ..., PS> ..., PS C:\...> ..., C:\...> ..., user@host:...$ ...
    const pm = /^((?:PS(?:\s+[^>\r\n]+)?>|[A-Z]:\\[^>\r\n]*>|[\w.-]+@[\w.-]+:[^$\r\n]*\$|\$|#))\s+(.*)$/.exec(t.trim());
    if (pm) {
      return `<div class="cnui-sys-tline is-cmd"><span class="cnui-sys-prompt">${sysEsc(pm[1])}</span> <span class="cnui-sys-cmd">${sysInline(pm[2])}</span></div>`;
    }
    let cls = '';
    if (/\b(?:ERROR|ERR|FAIL|FAILED|FATAL|EXCEPTION|PANIC)\b|오류|실패/i.test(t)) cls = ' is-err';
    else if (/\b(?:WARN|WARNING)\b|경고|주의/i.test(t)) cls = ' is-warn';
    else if (/\b(?:OK|PASS|PASSED|SUCCESS|DONE|READY)\b|성공|완료/i.test(t)) cls = ' is-ok';
    else if (/\b(?:INFO|DEBUG|NOTICE)\b/i.test(t)) cls = ' is-info';
    return `<div class="cnui-sys-tline${cls}">${sysInline(t)}</div>`;
  }

  function renderTerminalCard(meta, bodyLines, parsed) {
    const { opts, rest } = parsed;
    const isPS = /powershell/i.test(meta.head) || /powershell/i.test(rest[0] || '');
    const isCmd = /^cmd$|명령\s*프롬프트/i.test(meta.head) || /^cmd$/i.test(rest[0] || '');
    const shell = opts['셸'] || opts['shell'] || (/^(?:Bash|PowerShell|CMD|SSH)$/i.test(meta.head) ? meta.head : (rest[0] && /^(?:Bash|Zsh|Sh|PowerShell|CMD|SSH|Python|Node)$/i.test(rest[0]) ? rest[0] : 'Bash'));
    const path = opts['경로'] || opts['위치'] || opts['path'] || (rest[0] === shell ? (rest[1] || '') : (rest[0] || ''));
    const title = path || (isPS ? 'Windows PowerShell' : isCmd ? 'Command Prompt' : `${shell} Terminal`);

    const blocks = [];
    let curFold = null;
    for (const raw of bodyLines) {
      const t = raw.trim();
      if (/^\[\/접기\]$/i.test(t)) {
        curFold = null;
        continue;
      }
      const foldM = /^\[접기\s*[:：]\s*([^\]]+)\]$/.exec(t);
      if (foldM) {
        const parts = foldM[1].split(/[|｜]/).map(x => x.trim());
        const fTitle = parts[0] || '상세 로그 보기';
        if (parts.length > 1) {
          blocks.push({ fold: true, title: fTitle, lines: parts.slice(1) });
          curFold = null;
        } else {
          curFold = { fold: true, title: fTitle, lines: [] };
          blocks.push(curFold);
        }
        continue;
      }
      if (curFold) {
        if (/^(?:\$|PS>|PS\s+[^>]+>|[A-Z]:\\[^>]*>)\s+/.test(t)) {
          curFold = null;
          blocks.push({ fold: false, line: raw });
        } else {
          curFold.lines.push(raw);
        }
        continue;
      }
      blocks.push({ fold: false, line: raw });
    }

    const bodyHtml = blocks.map(b => {
      if (b.fold) {
        return `<details class="cnui-sys-fold"><summary class="cnui-sys-fold-btn">▸ ${sysEsc(b.title)} (${b.lines.length}줄)</summary><div class="cnui-sys-fold-body">${b.lines.map(renderTermLine).join('')}</div></details>`;
      }
      return renderTermLine(b.line);
    }).join('');

    const shellCls = isPS ? 'is-ps' : isCmd ? 'is-cmd' : 'is-bash';
    return `<section class="cnui-sys cnui-sys-term ${shellCls}" aria-label="${sysEsc(shell)} ${sysEsc(title)}">` +
      `<header class="cnui-sys-bar cnui-sys-tbar"><span class="cnui-sys-tbrand"><i class="cnui-sp cnui-sp-sys-term" aria-hidden="true"></i><strong>${sysEsc(shell)}</strong></span><span class="cnui-sys-tpath">${sysEsc(title)}</span><span class="cnui-sys-winctrls" aria-hidden="true"><i>—</i><i>□</i><i class="is-x">×</i></span></header>` +
      `<div class="cnui-sys-tbody">${bodyHtml || '<div class="cnui-sys-tline is-cmd"><span class="cnui-sys-prompt">$</span> _</div>'}</div></section>`;
  }

  function renderSystemBlock(meta, bodyLines) {
    const parsed = sysKV(meta.fields);
    if (meta.kind === 'ospopup') return renderOsPopup(meta, bodyLines, parsed);
    if (meta.kind === 'terminal') return renderTerminalCard(meta, bodyLines, parsed);
    return null;
  }

  function renderSystemUI(text) {
    if (typeof text !== 'string' || !/[\[［]/.test(text) || !SYS_QUICK_RE.test(text)) return text;
    const lines = text.replace(/\r\n?/g, '\n').match(/[^\n]*\n|[^\n]+$/g) || [];
    const out = [];
    const isSysSpecial = s => /^\[(?:코드|오류코드|에러코드|Code|접기|\/접기|INFO|WARN|WARNING|OK|PASS|PASSED|ERR|ERROR|FAIL|DEBUG|DONE)\b/i.test(s) || /^(?:\$|PS>|PS\s+[^>]+>|[A-Z]:\\[^>]*>|-\s+)/.test(s);
    const isOtherBlock = s => (
      /^#{1,6}\s+|^-{3,}$|^```/.test(s) ||
      isAnyCnuiBlockBoundary(s) ||
      SYS_OTHER_HEADER_RE.test(s)
    );

    for (let i = 0; i < lines.length;) {
      const meta = parseSystemHeader(lines[i]);
      if (!meta || !enabled('system', meta.cfgKey)) {
        out.push(lines[i++]);
        continue;
      }
      let j = i + 1;
      const bodyLines = [];
      let empty = 0;
      let inFold = false;
      let doubleSpaced = false;
      while (j < lines.length) {
        const rawTrim = lines[j].trim();
        if (/^\[\/(?:팝업|터미널)\]$/i.test(rawTrim)) {
          j++;
          break;
        }
        if (!rawTrim) {
          empty++;
          if (j === i + 1 && empty === 1) doubleSpaced = true;
          if (inFold || (empty === 1 && j + 1 < lines.length)) {
            const peek = cnuiUnwrapLine((lines[j + 1] || '').trim());
            if (peek && !isOtherBlock(peek) && (inFold || doubleSpaced || bodyLines.length === 0 || isSysSpecial(peek) || consumeForeignEmbedLines(lines, j + 1))) {
              bodyLines.push('');
              j++;
              continue;
            }
          }
          break;
        }
        const cur = cnuiUnwrapLine(rawTrim);
        if (isOtherBlock(cur)) break;

        const emb = consumeForeignEmbedLines(lines, j);
        if (emb) {
          empty = 0;
          bodyLines.push(emb.raw);
          j = emb.endIdx + 1;
          continue;
        }
        if (/^\[접기\s*[:：][^|\]]+\]$/.test(cur)) inFold = true;
        else if (/^\[\/접기\]$/i.test(cur)) inFold = false;
        empty = 0;
        bodyLines.push(isSysSpecial(cur) || cur !== rawTrim ? cur : lines[j].replace(/[\r\n]+$/, ''));
        j++;
      }

      while (bodyLines.length && !bodyLines[bodyLines.length - 1].trim()) bodyLines.pop();
      if (!bodyLines.length && !meta.fields.length) {
        out.push(lines[i++]);
        continue;
      }
      const rendered = renderSystemBlock(meta, bodyLines);
      if (!rendered) {
        out.push(lines[i++]);
        continue;
      }
      const trailing = lines[j - 1].endsWith('\n') ? '\n' : '';
      out.push(rendered + trailing);
      i = j;
    }
    return out.join('');
  }
