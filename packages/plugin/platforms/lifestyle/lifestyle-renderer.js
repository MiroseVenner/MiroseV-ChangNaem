  // Phase 6 Module 4 (v0.6.0): Lifestyle, Files, Esports, Dating & Campus Renderer
  // 4 Categories: Files/Excel/PDF (files) · Esports/Achievement/HUD (esports) · Dating App (dating) · Campus Portal (campus)
  // Pure PNG sprites + Zero-Lag <details> + formatWithForeignEmbeds() + consumeForeignEmbedLines() + Mobile/PC Dual View.
  const lfEsc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const lfInline = s => formatWithForeignEmbeds(s, seg => lfEsc(seg));
  const lfText = s => formatWithForeignEmbeds(s, seg => lfEsc(seg).replace(/\r?\n/g, '<br>'));

  const LF_PLATFORM_PATTERNS = [
    ['files-explorer', 'files', /^(?:파일\s*탐색기|탐색기|Finder|파인더)$/i],
    ['files-sheet', 'files', /^(?:엑셀|Excel|스프레드시트|구글\s*시트)$/i],
    ['files-pdf', 'files', /^(?:PDF|문서\s*뷰어|계약서)$/i],
    ['esports-match', 'esports', /^(?:OP\.GG|전적|롤\s*전적|발로란트)$/i],
    ['esports-achieve', 'esports', /^(?:업적|도전\s*과제)$/i],
    ['esports-chat', 'esports', /^(?:인게임\s*채팅)$/i],
    ['dating', 'dating', /^(?:틴더|Tinder|위피|Pairs|데이팅|소개팅\s*앱)$/i],
    ['campus', 'campus', /^(?:성적표|학점|시간표|수강\s*신청|학사\s*포털)$/i],
  ];

  const LF_QUICK_RE = /[\[［](?:파일\s*탐색기|탐색기|Finder|파인더|엑셀|Excel|스프레드시트|구글\s*시트|PDF|문서\s*뷰어|계약서|OP\.GG|전적|롤\s*전적|발로란트|업적|도전\s*과제|인게임\s*채팅|틴더|Tinder|위피|Pairs|데이팅|소개팅\s*앱|성적표|학점|시간표|수강\s*신청|학사\s*포털)(?:\||｜|]|］)/i;
  const LF_CLOSE_RE = /^\[\/(?:파일\s*탐색기|탐색기|Finder|파인더|엑셀|Excel|스프레드시트|구글\s*시트|PDF|문서\s*뷰어|계약서|OP\.GG|전적|롤\s*전적|발로란트|업적|도전\s*과제|인게임\s*채팅|틴더|Tinder|위피|Pairs|데이팅|소개팅\s*앱|성적표|학점|시간표|수강\s*신청|학사\s*포털)\]$/i;
  const LF_OTHER_HEADER_RE = /^[\[［](?:치지직|CHZZK|SOOP|숲|Twitch|트위치|YouTube|유튜브|Kick|킥|TikTok|틱톡|디시인사이드|아카라이브|에펨코리아|펨코|네이버카페|루리웹|Reddit|4chan|A챤네루|X[|｜]|Twitter[|｜]|인스타그램|Instagram|Patreon|알플레이|Pornhub|OnlyFans|ChatGPT|Gemini|Claude|Grok|비너스|블라인드|Blind|에브리타임|에타|더쿠|네이트판|인벤|보배드림|클리앙|뽐뿌|위버스|스레드|블루스카이|네이버\s*블로그|티스토리|브런치|포스타입|픽시브|다크웹|기밀문서|유출문서|나무위키|네이버\s*뉴스|다음\s*뉴스|네이버\s*검색|구글\s*검색|지식iN|스팀|웹툰|넷플릭스|잡플래닛|채용공고|링크드인|LinkedIn|슬랙|노션|GitHub|깃허브|화상통화|멜론|주식|코인|CCTV|TV뉴스|바이탈|처방전|보딩패스|티켓팅|모바일신분증)/i;

  function parseLifestyleHeader(line) {
    const clean = cnuiUnwrapLine(line);
    const m = /^(?:\[([^\[\]［］\r\n]+)\]|［([^\[\]［］\r\n]+)］)$/.exec(clean);
    if (!m) return null;
    const raw = (m[1] ?? m[2] ?? '').trim();
    const fields = raw.split(/[|｜]/).map(x => x.trim()).filter(Boolean);
    if (!fields.length) return null;
    const head = fields[0];
    let kind = null, cfgKey = null;
    for (const [k, ck, re] of LF_PLATFORM_PATTERNS) {
      if (re.test(head)) { kind = k; cfgKey = ck; break; }
    }
    if (!kind) return null;
    return { kind, cfgKey, head, fields: fields.slice(1), raw };
  }

  function lfParseFields(fields) {
    const opts = {};
    const rest = [];
    const flags = new Set();
    let theme = '';
    for (const f of fields) {
      if (/^(?:다크|어두움|dark|night)$/i.test(f)) { theme = 'dark'; continue; }
      if (/^(?:라이트|밝음|화이트|light|day)$/i.test(f)) { theme = 'light'; continue; }
      if (/^(?:전자서명됨?|서명완료|signed|인증됨?|verified|매치|매칭|match|승리|패배|다시하기|win|loss|remake|mvp|ace)$/i.test(f)) {
        flags.add(f.toLowerCase());
        continue;
      }
      const kv = /^([^=:：]+?)\s*[=:：]\s*(.+)$/.exec(f);
      if (kv && !/^[A-Za-z]:\\/.test(f)) {
        opts[kv[1].trim().replace(/\s+/g, '').toLowerCase()] = kv[2].trim();
      } else {
        rest.push(f);
      }
    }
    return { opts, rest, flags, theme };
  }

  function lfIsEmbedLine(t) {
    if (!/^(?:<|<!--|\{\{|⟬|<삽화확인>)/.test(t)) return false;
    return lfText(t) !== lfEsc(t);
  }

  function lfColName(idx) {
    let n = idx, s = '';
    while (n >= 0) {
      s = String.fromCharCode(65 + (n % 26)) + s;
      n = Math.floor(n / 26) - 1;
    }
    return s;
  }

  const lfBadge = (label, bg, extra = '') => `<span class="cnui-lf-bg" style="background:${bg}${extra}">${lfEsc(label)}</span>`;

  // --- 1A. PC File Explorer / macOS Finder ---
  function renderFilesExplorer(meta, bodyLines, parsed) {
    const { opts, rest, theme } = parsed;
    const isMac = /finder|파인더/i.test(meta.head);
    const pathStr = opts['경로'] || opts['폴더'] || opts['위치'] || rest[0] || (isMac ? 'Macintosh HD > Users > Documents' : '내 PC > 문서');
    const viewInfo = opts['보기'] || opts['정렬'] || '';
    const diskInfo = opts['용량'] || opts['여유공간'] || '';
    const crumbs = pathStr.split(/\s*[>\\\/]\s*/).filter(Boolean);

    const items = [];
    const previews = [];
    for (const raw of bodyLines) {
      const t = raw.trim();
      if (!t) continue;
      if (lfIsEmbedLine(t)) { previews.push({ title: '첨부 미리보기', body: t }); continue; }
      const pvM = /^\[(?:미리보기|선택|내용)\s*[:：]\s*([\s\S]+?)\]$/.exec(t);
      if (pvM) {
        const segs = pvM[1].split(/[|｜]/).map(x => x.trim());
        previews.push(segs.length >= 2 ? { title: segs[0], body: segs.slice(1).join(' | ') } : { title: '선택 파일 미리보기', body: segs[0] });
        continue;
      }
      if (/^--\s+/.test(t) && items.length) {
        const last = items[items.length - 1];
        last.preview = last.preview ? `${last.preview}\n${t.replace(/^--\s+/, '')}` : t.replace(/^--\s+/, '');
        continue;
      }
      const rowM = /^-\s+(.+)$/.exec(t);
      const src = rowM ? rowM[1].trim() : t;
      if (/[|｜]/.test(src)) {
        const ps = src.split(/[|｜]/).map(x => x.trim());
        const name = ps[0] || '';
        const isDir = /\/$|^\[폴더\]|^📁/.test(name) || /폴더|folder|dir/i.test(ps[2] || '');
        items.push({ name: name.replace(/^\[폴더\]\s*/, ''), date: ps[1] || '', type: ps[2] || (isDir ? '파일 폴더' : '파일'), size: ps[3] || (isDir ? '' : '-'), isDir, preview: '' });
      } else if (rowM) {
        const cm = /^([^:：]+?)\s*[:：]\s*(.+)$/.exec(src);
        if (cm) {
          const isDir = /\/$|^\[폴더\]/.test(cm[1]);
          items.push({ name: cm[1].replace(/^\[폴더\]\s*/, '').trim(), date: '', type: isDir ? '파일 폴더' : '파일', size: '', isDir, preview: cm[2].trim() });
        } else {
          const isDir = /\/$|^\[폴더\]/.test(src);
          items.push({ name: src.replace(/^\[폴더\]\s*/, ''), date: '', type: isDir ? '파일 폴더' : '파일', size: '', isDir, preview: '' });
        }
      } else {
        previews.push({ title: '문서 메모', body: t });
      }
    }

    const themeCls = theme === 'dark' ? ' cnui-lf-dk' : '';
    const crumbHtml = crumbs.map((c, idx) => `${idx ? '<small>›</small>' : ''}<span class="cnui-lf-cr">${lfEsc(c)}</span>`).join('');
    const rowsHtml = items.map(it => {
      const icon = it.isDir ? '📁' : /\.(?:png|jpe?g|webp|gif)$/i.test(it.name) ? '🖼️' : /\.(?:pdf|docx?|hwp|txt)$/i.test(it.name) ? '📄' : /\.(?:xlsx?|csv)$/i.test(it.name) ? '📊' : /\.(?:zip|7z|rar)$/i.test(it.name) ? '🗜️' : '📃';
      return `<tr><td>${icon} <b>${lfInline(it.name)}</b></td><td>${lfEsc(it.date)}</td><td>${lfEsc(it.type)}</td><td class="cnui-lf-nm">${lfEsc(it.size)}</td></tr>`;
    }).join('');

    const allPrevs = [...items.filter(it => it.preview).map(it => ({ title: it.name, body: it.preview })), ...previews];
    const prevHtml = allPrevs.map((p, idx) => `<details${idx === 0 ? ' open' : ''}><summary>미리보기 · ${lfEsc(p.title)}</summary><div>${lfText(p.body)}</div></details>`).join('');
    const dot = bg => `<i style="width:10px;height:10px;border-radius:50%;display:inline-block;background:${bg}"></i>`;
    const winCtrl = isMac
      ? `<span class="cnui-lf-r" style="gap:5px">${dot('#ff5f56')}${dot('#ffbd2e')}${dot('#27c93f')}</span>`
      : `<small style="margin-left:auto;letter-spacing:4px">─ □ ×</small>`;

    return `<section class="cnui-lf${themeCls}" aria-label="${lfEsc(meta.head)}">` +
      `<header>${isMac ? winCtrl : ''}<span class="cnui-lf-r"><i class="cnui-sp cnui-sp-lf-files" aria-hidden="true"></i><strong>${lfEsc(isMac ? 'Finder' : '파일 탐색기')}</strong></span>${viewInfo ? `<small style="margin-left:auto">${lfEsc(viewInfo)}</small>` : ''}${isMac ? '' : winCtrl}</header>` +
      `<nav class="cnui-lf-bar">${crumbHtml}</nav>` +
      `${items.length ? `<div class="cnui-lf-tw"><table><thead><tr><th>이름</th><th>수정한 날짜</th><th>유형</th><th class="cnui-lf-nm">크기</th></tr></thead><tbody>${rowsHtml}</tbody></table></div>` : ''}` +
      `${prevHtml}` +
      `<footer><span>${items.length}개 항목</span>${diskInfo ? `<span>${lfEsc(diskInfo)}</span>` : ''}</footer>` +
      `</section>`;
  }

  // --- 1B. Excel / Spreadsheet ---
  function renderFilesSheet(meta, bodyLines, parsed) {
    const { opts, rest, theme } = parsed;
    const title = opts['파일'] || opts['파일명'] || opts['제목'] || rest[0] || '통합 문서1.xlsx';
    const sheets = (opts['시트'] || opts['탭'] || 'Sheet1').split(/[,/]/).map(x => x.trim()).filter(Boolean);
    let activeCell = opts['셀'] || 'A1';
    let formula = opts['수식'] || opts['fx'] || '';

    const rows = [];
    for (const raw of bodyLines) {
      const t = raw.trim();
      if (!t) continue;
      const fxM = /^\[(?:수식|fx)\s*[:：]\s*([\s\S]+?)\]$/i.exec(t);
      if (fxM) {
        const segs = fxM[1].split(/[|｜]/).map(x => x.trim());
        if (segs.length >= 2) { activeCell = segs[0]; formula = segs.slice(1).join(' | '); }
        else formula = segs[0];
        continue;
      }
      if (/^\|?[\s:|-]+\|?$/.test(t) && /-/.test(t)) continue;
      const cells = t.replace(/^-\s+/, '').replace(/^\|/, '').replace(/\|$/, '').split(/[|｜]/).map(x => x.trim());
      if (cells.length) rows.push(cells);
    }

    const colCount = Math.max(1, rows.reduce((mx, r) => Math.max(mx, r.length), 0));
    if (!formula && rows.length > 1) {
      const lastR = rows[rows.length - 1];
      formula = lastR[lastR.length - 1] || '';
      activeCell = `${lfColName(lastR.length - 1)}${rows.length}`;
    }

    const colHeads = Array.from({ length: colCount }, (_, idx) => `<th>${lfColName(idx)}</th>`).join('');
    const bodyHtml = rows.map((r, rIdx) => {
      const isTotal = rIdx > 0 && /^(?:합계|총계|소계|평균|total|sum)/i.test(r[0] || '');
      const tds = Array.from({ length: colCount }, (_, cIdx) => {
        const val = r[cIdx] ?? '';
        const isNum = /^[-+₩$€¥]?\d[\d,.]*(?:%|원|개|건)?$/.test(val);
        return `<td class="${rIdx === 0 ? 'is-h' : ''}${isNum ? ' cnui-lf-nm' : ''}">${lfInline(val)}</td>`;
      }).join('');
      return `<tr class="${isTotal ? 'is-t' : ''}"><th style="width:28px;font-variant-numeric:tabular-nums">${rIdx + 1}</th>${tds}</tr>`;
    }).join('');

    const themeCls = theme === 'dark' ? ' cnui-lf-dk' : '';
    const tabsHtml = sheets.map((sh, idx) => `<span class="cnui-lf-st${idx === 0 ? ' is-on' : ''}">${lfEsc(sh)}</span>`).join('');

    return `<section class="cnui-lf cnui-lf-sh${themeCls}" aria-label="스프레드시트 ${lfEsc(title)}">` +
      `<header><span class="cnui-lf-r"><i class="cnui-sp cnui-sp-lf-files" aria-hidden="true"></i><strong>${lfEsc(title)}</strong></span><small style="margin-left:auto">Spreadsheet</small></header>` +
      `<nav class="cnui-lf-bar"><span class="cnui-lf-cr">${lfEsc(activeCell)}</span><em>fx</em><code style="flex:1;min-width:0;font-family:ui-monospace,Consolas,monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${lfEsc(formula || ' ')}</code></nav>` +
      `<div class="cnui-lf-tw"><table><thead><tr><th style="width:28px"></th>${colHeads}</tr></thead><tbody>${bodyHtml}</tbody></table></div>` +
      `<footer style="justify-content:flex-start;gap:4px;padding:5px 10px 0">${tabsHtml}</footer>` +
      `</section>`;
  }

  // --- 1C. PDF / Contract Viewer ---
  function renderFilesPdf(meta, bodyLines, parsed) {
    const { opts, rest, flags, theme } = parsed;
    const title = opts['문서'] || opts['제목'] || opts['파일'] || rest[0] || (meta.head === '계약서' ? '표준 계약서.pdf' : '문서.pdf');
    const page = opts['페이지'] || opts['쪽'] || '1 / 1';
    const zoom = opts['배율'] || opts['확대'] || '100%';
    const issued = opts['작성일'] || opts['발행일'] || opts['날짜'] || '';
    let signed = flags.has('전자서명') || flags.has('전자서명됨') || flags.has('서명완료') || flags.has('signed') || Boolean(opts['서명'] || opts['전자서명']);
    let signInfo = opts['서명'] || opts['전자서명'] || '';

    const blocks = [];
    let tblBuf = [];
    const flushTbl = () => {
      if (!tblBuf.length) return;
      blocks.push(
        `<div class="cnui-lf-tw"><table><thead><tr>${tblBuf[0].map(c => `<th>${lfInline(c)}</th>`).join('')}</tr></thead>` +
        `<tbody>${tblBuf.slice(1).map(r => `<tr>${r.map(c => `<td>${lfInline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
      );
      tblBuf = [];
    };

    for (const raw of bodyLines) {
      const t = raw.trim();
      if (!t) { flushTbl(); continue; }
      if (lfIsEmbedLine(t)) { flushTbl(); blocks.push(`<div>${lfText(t)}</div>`); continue; }
      const sigM = /^\[(?:전자서명|서명|날인)\s*[:：]\s*([\s\S]+?)\]$/.exec(t);
      if (sigM) {
        flushTbl();
        signed = true;
        signInfo = sigM[1].trim();
        const parts = signInfo.split(/[|｜]/).map(x => x.trim()).filter(Boolean);
        blocks.push(`<div class="cnui-lf-gd" style="margin-top:6px;padding-top:8px;border-top:1px dashed #cbd5e1">${parts.map(p => `<div class="cnui-lf-r" style="justify-content:space-between;padding:7px 9px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc"><b>${lfEsc(p)}</b><span style="padding:1px 6px;border:1.5px solid #dc2626;border-radius:4px;color:#dc2626;font-size:10px;font-weight:900">전자서명</span></div>`).join('')}</div>`);
        continue;
      }
      if (/^\|.+\|$/.test(t)) {
        if (/^\|[\s:|-]+\|$/.test(t) && /-/.test(t)) continue;
        tblBuf.push(t.slice(1, -1).split('|').map(x => x.trim()));
        continue;
      }
      flushTbl();
      const hM = /^(#{1,3})\s+(.+)$/.exec(t);
      if (hM) {
        const lvl = hM[1].length === 1 ? 'h3' : 'h4';
        blocks.push(`<${lvl}>${lfInline(hM[2].trim())}</${lvl}>`);
        continue;
      }
      const artM = /^\[(제?\d+조[^\]\r\n]*|조항|특약|별첨)\s*[:：]\s*([\s\S]+?)\]$/.exec(t);
      if (artM) {
        blocks.push(`<h4>${lfEsc(artM[1].trim())}</h4><p>${lfText(artM[2].trim())}</p>`);
        continue;
      }
      if (/^-\s+/.test(t)) {
        blocks.push(`<p>• ${lfText(t.replace(/^-\s+/, ''))}</p>`);
        continue;
      }
      blocks.push(`<p>${lfText(t)}</p>`);
    }
    flushTbl();

    const themeCls = theme === 'dark' ? ' cnui-lf-dk' : '';
    return `<section class="cnui-lf cnui-lf-pdf${themeCls}" aria-label="PDF ${lfEsc(title)}">` +
      `<header><span class="cnui-lf-r"><i class="cnui-sp cnui-sp-lf-files" aria-hidden="true"></i><strong>${lfEsc(title)}</strong></span>` +
        `<div class="cnui-lf-r"><span class="cnui-lf-pc">${lfEsc(page)}</span><span class="cnui-lf-pc">${lfEsc(zoom)}</span>${signed ? `<span class="cnui-lf-bg" style="background:#16a34a" title="${lfEsc(signInfo || '전자서명 확인됨')}">✓ 전자서명됨</span>` : ''}</div></header>` +
      `<div class="cnui-lf-ps"><article class="cnui-lf-pp cnui-lf-c">` +
        `${issued ? `<small style="text-align:right">${lfEsc(issued)}</small>` : ''}` +
        `${blocks.join('')}` +
      `</article></div>` +
      `</section>`;
  }

  // --- 2A. OP.GG / LoL / Valorant Match History ---
  function renderEsportsMatch(meta, bodyLines, parsed) {
    const { opts, rest, flags, theme } = parsed;
    const isVal = /발로란트|valorant/i.test(meta.head) || Boolean(opts['요원'] || opts['acs']);
    const gameLabel = isVal ? 'VALORANT' : 'OP.GG';
    const player = opts['닉네임'] || opts['소환사'] || opts['플레이어'] || rest[0] || 'Summoner#KR1';
    const tier = opts['티어'] || opts['랭크'] || rest[1] || '';
    const resRaw = opts['결과'] || (flags.has('승리') || flags.has('win') ? '승리' : flags.has('패배') || flags.has('loss') ? '패배' : flags.has('다시하기') || flags.has('remake') ? '다시하기' : '승리');
    const isLoss = /패배|loss|defeat/i.test(resRaw);
    const isDraw = /다시|remake|무승부/i.test(resRaw);
    const resColor = isLoss ? '#e84057' : isDraw ? '#94a3b8' : '#5383e8';
    const resBg = isLoss ? 'rgba(232,64,87,.12)' : isDraw ? 'rgba(148,163,184,.12)' : 'rgba(83,131,232,.11)';
    const mode = opts['모드'] || opts['큐'] || (isVal ? '경쟁전' : '솔로랭크');
    const champ = opts['챔피언'] || opts['요원'] || opts['캐릭터'] || '';
    const mapName = opts['맵'] || '';
    const score = opts['점수'] || opts['스코어'] || '';
    const dur = opts['시간'] || opts['플레이시간'] || '';
    const kda = opts['kda'] || '';
    const cs = opts['cs'] || '';
    const acs = opts['acs'] || '';
    const badge = opts['배지'] || (flags.has('mvp') ? 'MVP' : flags.has('ace') ? 'ACE' : '');

    const extraMatches = [];
    const teams = [];
    let curTeam = null;
    const notes = [];

    for (const raw of bodyLines) {
      const t = raw.trim();
      if (!t) continue;
      const mRow = /^\[경기\s*[:：]\s*([\s\S]+?)\]$/.exec(t);
      if (mRow) {
        const ps = mRow[1].split(/[|｜]/).map(x => x.trim());
        extraMatches.push({ res: ps[0] || '승리', mode: ps[1] || '', champ: ps[2] || '', kda: ps[3] || '', sub: ps[4] || '', badge: ps[5] || '', dur: ps[6] || '' });
        continue;
      }
      const tmM = /^\[(블루팀|레드팀|아군|적군|공격|수비|승리팀|패배팀|TEAM\s*[AB12])(?:\s*[:：]\s*([^\]]+))?\]$/i.exec(t);
      if (tmM) {
        curTeam = { name: tmM[1].trim(), info: (tmM[2] || '').trim(), rows: [] };
        teams.push(curTeam);
        continue;
      }
      const pM = /^-\s+(.+)$/.exec(t);
      if (pM) {
        if (!curTeam) { curTeam = { name: '참가자 스코어보드', info: '', rows: [] }; teams.push(curTeam); }
        const lineBody = pM[1].trim();
        let name = '', role = '', bdg = '', stats = [];
        const colonM = /^([^:：|｜]+?)\s*[:：]\s*(.+)$/.exec(lineBody);
        if (colonM) {
          name = colonM[1].trim();
          const pm = /^(.+?)\(([^()]+)\)$/.exec(name);
          if (pm) {
            name = pm[1].trim();
            for (const seg of pm[2].split(/[|｜,]/).map(x => x.trim()).filter(Boolean)) {
              if (/^(?:MVP|ACE)$/i.test(seg)) bdg = seg.toUpperCase();
              else role = role ? `${role} · ${seg}` : seg;
            }
          }
          stats = colonM[2].split(/[|｜]/).map(x => x.trim()).filter(Boolean);
        } else {
          const ps = lineBody.split(/[|｜]/).map(x => x.trim()).filter(Boolean);
          name = ps[0] || '';
          role = ps[1] || '';
          stats = ps.slice(2);
          if (stats.some(s => /^(?:MVP|ACE)$/i.test(s))) {
            bdg = stats.find(s => /^(?:MVP|ACE)$/i.test(s)).toUpperCase();
            stats = stats.filter(s => !/^(?:MVP|ACE)$/i.test(s));
          }
        }
        curTeam.rows.push({ name, role, bdg, kda: stats[0] || '', stat2: stats[1] || '', stat3: stats[2] || '' });
        continue;
      }
      notes.push(t);
    }

    const mkBdg = b => b ? lfBadge(b, /ace/i.test(b) ? '#7c3aed' : '#d97706') : '';
    const statItems = [
      kda ? `<div class="cnui-lf-c" style="align-items:flex-end"><small>KDA</small><b>${lfEsc(kda)}</b></div>` : '',
      cs ? `<div class="cnui-lf-c" style="align-items:flex-end"><small>CS</small><b>${lfEsc(cs)}</b></div>` : '',
      acs ? `<div class="cnui-lf-c" style="align-items:flex-end"><small>ACS</small><b>${lfEsc(acs)}</b></div>` : '',
      score ? `<div class="cnui-lf-c" style="align-items:flex-end"><small>SCORE</small><b>${lfEsc(score)}</b></div>` : '',
    ].filter(Boolean).join('');

    const extraHtml = extraMatches.length
      ? `<div class="cnui-lf-bd">${extraMatches.map(em => {
          const l = /패배|loss/i.test(em.res), d = /다시|remake/i.test(em.res);
          const bc = l ? '#e84057' : d ? '#94a3b8' : '#5383e8';
          const bg = l ? 'rgba(232,64,87,.11)' : d ? 'rgba(148,163,184,.11)' : 'rgba(83,131,232,.1)';
          return `<div class="cnui-lf-eh" style="border-left-color:${bc};background:${bg};border-radius:7px;padding:7px 10px"><div class="cnui-lf-c"><b>${lfEsc(em.res)}</b><small>${lfEsc(em.mode)}${em.dur ? ` · ${lfEsc(em.dur)}` : ''}</small></div><div class="cnui-lf-r" style="flex:1"><strong>${lfEsc(em.champ)}</strong>${mkBdg(em.badge)}</div><div class="cnui-lf-c cnui-lf-nm"><b>${lfEsc(em.kda)}</b>${em.sub ? `<small>${lfEsc(em.sub)}</small>` : ''}</div></div>`;
        }).join('')}</div>`
      : '';

    const boardHtml = teams.length
      ? `<details open><summary>상세 스코어보드 (5v5)</summary><div class="cnui-lf-c" style="gap:8px">` +
        teams.map(tm => {
          const isRed = /레드|적군|패배|수비|B|2/i.test(tm.name);
          return `<div class="cnui-lf-et"><div class="cnui-lf-r" style="justify-content:space-between;padding:5px 9px;font-size:11.5px;background:${isRed ? 'rgba(232,64,87,.18)' : 'rgba(83,131,232,.18)'}"><b>${lfEsc(tm.name)}</b>${tm.info ? `<small>${lfEsc(tm.info)}</small>` : ''}</div>` +
            `<table><tbody>${tm.rows.map(r => `<tr><td><b>${lfEsc(r.name)}</b>${r.role ? ` <small>${lfEsc(r.role)}</small>` : ''}${r.bdg ? ` ${mkBdg(r.bdg)}` : ''}</td><td class="cnui-lf-nm"><b>${lfEsc(r.kda)}</b></td><td class="cnui-lf-nm">${lfEsc(r.stat2)}</td><td class="cnui-lf-nm">${lfEsc(r.stat3)}</td></tr>`).join('')}</tbody></table></div>`;
        }).join('') +
        `</div></details>`
      : '';

    const themeCls = theme === 'light' ? '' : ' cnui-lf-dk';
    return `<section class="cnui-lf${themeCls}" aria-label="${lfEsc(gameLabel)} ${lfEsc(player)}">` +
      `<header style="border-top-color:${resColor}"><span class="cnui-lf-r"><i class="cnui-sp cnui-sp-lf-esports" aria-hidden="true"></i><strong>${lfEsc(gameLabel)}</strong></span><b>${lfEsc(player)}</b>${tier ? lfBadge(tier, '#2563eb', ';margin-left:auto') : ''}</header>` +
      `<div class="cnui-lf-eh" style="border-left-color:${resColor};background:${resBg}">` +
        `<div class="cnui-lf-r">${lfBadge(resRaw, resColor)}<strong>${lfEsc(champ || mode)}</strong>${mkBdg(badge)}<small style="width:100%">${lfEsc(mode)}${mapName ? ` · ${lfEsc(mapName)}` : ''}${dur ? ` · ${lfEsc(dur)}` : ''}</small></div>` +
        `${statItems ? `<div class="cnui-lf-r cnui-lf-nm" style="gap:12px">${statItems}</div>` : ''}` +
      `</div>` +
      `${extraHtml}` +
      `${notes.length ? `<div class="cnui-lf-bd">${notes.map(n => `<p>${lfText(n)}</p>`).join('')}</div>` : ''}` +
      `${boardHtml}</section>`;
  }

  // --- 2B. Steam Achievement Toast ---
  function renderEsportsAchieve(meta, bodyLines, parsed) {
    const { opts, rest, theme } = parsed;
    const title = opts['제목'] || opts['업적'] || rest[0] || '도전 과제 달성';
    const game = opts['게임'] || opts['작품'] || rest[1] || 'STEAM';
    const rarity = opts['희귀도'] || opts['달성률'] || '';
    const rarityNum = parseFloat(String(rarity).replace(/[^0-9.]/g, ''));
    const isRare = !Number.isNaN(rarityNum) && rarityNum <= 10;
    const pctWidth = !Number.isNaN(rarityNum) ? Math.max(2, Math.min(100, rarityNum)) : 0;
    const accent = isRare ? '#eab308' : '#66c0f4';

    const descs = [];
    const media = [];
    for (const raw of bodyLines) {
      const t = raw.trim();
      if (!t) continue;
      if (lfIsEmbedLine(t)) { media.push(lfText(t)); continue; }
      descs.push(t);
    }

    const themeCls = theme === 'light' ? '' : ' cnui-lf-dk';
    return `<section class="cnui-lf${themeCls}" style="max-width:460px;border-left:4px solid ${accent}${isRare ? ';border-color:#ca8a04;border-left-color:#eab308' : ''}" aria-label="도전과제 ${lfEsc(title)}">` +
      `<div class="cnui-lf-r" style="padding:12px 14px;gap:12px;flex-wrap:nowrap">` +
        `<div class="cnui-lf-aci">${media.length ? media[0] : '<i class="cnui-sp cnui-sp-lf-esports" aria-hidden="true"></i>'}</div>` +
        `<div style="flex:1;min-width:0">` +
          `<div class="cnui-lf-r" style="justify-content:space-between"><small>${lfEsc(game)}</small><span style="font-size:10.5px;font-weight:800;color:${isRare ? '#facc15' : '#66c0f4'}">${isRare ? '★ 희귀 도전과제 달성' : '도전과제 달성'}</span></div>` +
          `<h3 style="margin:2px 0;font-size:15px">${lfInline(title)}</h3>` +
          `${descs.length ? `<small>${descs.map(d => lfText(d)).join('<br>')}</small>` : ''}` +
          `${rarity ? `<div style="margin-top:5px"><small>전체 플레이어 중 <b>${lfEsc(rarity)}</b> 달성</small>${pctWidth ? `<div class="cnui-lf-prg"><i style="width:${pctWidth}%;background:${accent}"></i></div>` : ''}</div>` : ''}` +
        `</div>` +
      `</div></section>`;
  }

  // --- 2C. In-game Chat HUD ---
  function renderEsportsChat(meta, bodyLines, parsed) {
    const { opts, rest, theme } = parsed;
    const title = opts['게임'] || opts['제목'] || rest[0] || 'IN-GAME CHAT';
    const sub = opts['채널'] || opts['시간'] || rest[1] || '';

    const chColor = { al: '#fde047', tm: '#38bdf8', pa: '#4ade80', gu: '#a3e635', wh: '#f472b6', sy: '#fbbf24' };
    const msgs = [];
    for (const raw of bodyLines) {
      const t = raw.trim();
      if (!t) continue;
      const sysM = /^\[시스템\s*[:：]\s*([\s\S]+?)\]$/.exec(t);
      if (sysM) { msgs.push({ ch: '시스템', k: 'sy', who: '', time: '', body: sysM[1].trim() }); continue; }
      const m = /^(?:-\s+)?(?:\[(전체|팀|파티|길드|귓속말|귓|시스템|ALL|TEAM|PARTY|GUILD|WHISPER)\]\s*)?([^:：\r\n]+?)\s*[:：]\s*([\s\S]+)$/i.exec(t);
      if (m) {
        const chRaw = (m[1] || '팀').trim();
        const k = /전체|all/i.test(chRaw) ? 'al' : /파티|party/i.test(chRaw) ? 'pa' : /길드|guild/i.test(chRaw) ? 'gu' : /귓|whisper/i.test(chRaw) ? 'wh' : /시스템/i.test(chRaw) ? 'sy' : 'tm';
        let who = m[2].trim(), time = '';
        const tm = /^(.+?)\(([^()]{1,12})\)$/.exec(who);
        if (tm) { who = tm[1].trim(); time = tm[2].trim(); }
        msgs.push({ ch: chRaw === '귓' ? '귓속말' : chRaw, k, who, time, body: m[3].trim() });
      } else {
        msgs.push({ ch: '시스템', k: 'sy', who: '', time: '', body: t });
      }
    }

    const themeCls = theme === 'light' ? '' : ' cnui-lf-dk';
    const rowsHtml = msgs.map(m =>
      `<div class="cnui-lf-r" style="align-items:baseline;gap:5px;font-size:12.5px">${m.time ? `<small>[${lfEsc(m.time)}]</small>` : ''}<span style="font-weight:800;font-size:11.5px;color:${chColor[m.k]}">[${lfEsc(m.ch)}]</span>${m.who ? `<b>${lfEsc(m.who)}:</b>` : ''}<span${m.k === 'sy' ? ` style="color:${chColor.sy}"` : ''}>${lfText(m.body)}</span></div>`
    ).join('');

    return `<section class="cnui-lf${themeCls}" style="max-width:560px" aria-label="인게임 채팅 ${lfEsc(title)}">` +
      `<header style="border-top-color:#38bdf8"><span class="cnui-lf-r"><i class="cnui-sp cnui-sp-lf-esports" aria-hidden="true"></i><strong>${lfEsc(title)}</strong></span>${sub ? `<small style="margin-left:auto">${lfEsc(sub)}</small>` : ''}</header>` +
      `<div class="cnui-lf-bd" style="gap:4px">${rowsHtml}</div>` +
      `</section>`;
  }

  // --- 3. Dating App (Tinder / Wippy / Pairs) ---
  function renderDatingCard(meta, bodyLines, parsed) {
    const { opts, rest, flags, theme } = parsed;
    const isWippy = /위피|wippy/i.test(meta.head);
    const isPairs = /pairs/i.test(meta.head);
    const brandName = isWippy ? 'WIPPY' : isPairs ? 'Pairs' : /tinder|틴더/i.test(meta.head) ? 'Tinder' : (opts['플랫폼'] || 'Dating');
    const accent = isWippy ? '#7c3aed' : isPairs ? '#00b4d8' : '#fe3c72';

    const name = opts['이름'] || opts['닉네임'] || rest[0] || '프로필';
    const age = opts['나이'] || (rest[1] && /^\d{2}$/.test(rest[1]) ? rest[1] : '');
    const dist = opts['거리'] || opts['위치'] || opts['지역'] || '';
    const job = opts['직업'] || opts['학교'] || opts['소속'] || '';
    const verified = flags.has('인증') || flags.has('인증됨') || flags.has('verified') || Boolean(opts['인증']);
    let isMatch = flags.has('매치') || flags.has('매칭') || flags.has('match') || Boolean(opts['매치']);
    let matchText = opts['매치'] || '';
    const chips = (opts['관심사'] || opts['태그'] || '').split(/[,/]/).map(x => x.trim()).filter(Boolean);

    const photos = [];
    let photoCaption = '';
    const bios = [];
    const details = [];

    for (const raw of bodyLines) {
      const t = raw.trim();
      if (!t) continue;
      if (lfIsEmbedLine(t)) { photos.push(lfText(t)); continue; }
      if (parseCnuiIllustTag(t, { allowLegacy: true })) {
        photos.push(renderCnuiIllustSlot(t, {
          platformId: 'dating',
          layout: 'inline',
          defaultRatio: 'portrait',
          ordinal: photos.length,
          fallbackHtml: d => `<div style="padding:15px 14px;text-align:center"><span style="font-size:10px;font-weight:900;color:${accent}">PHOTO</span><br><small>${lfText(d)}</small></div>`,
        }));
        continue;
      }
      const phM = /^\[(?:사진|프로필사진|이미지)\s*[:：]\s*([\s\S]+?)\]$/.exec(t);
      if (phM) { photoCaption = phM[1].trim(); continue; }
      const chM = /^\[(?:관심사|취미|태그)\s*[:：]\s*([\s\S]+?)\]$/.exec(t);
      if (chM) { chips.push(...chM[1].split(/[,/|｜]/).map(x => x.trim()).filter(Boolean)); continue; }
      const mtM = /^\[(?:매치|매칭|MATCH)\s*(?:[:：]\s*([\s\S]+?))?\]$/i.exec(t);
      if (mtM) { isMatch = true; if (mtM[1]) matchText = mtM[1].trim(); continue; }
      const bioM = /^\[(?:소개|자기소개|프로필)\s*[:：]\s*([\s\S]+?)\]$/.exec(t);
      if (bioM) { bios.push(bioM[1].trim()); continue; }
      const kvM = /^-\s+([^:：\r\n]+?)\s*[:：]\s*(.+)$/.exec(t);
      if (kvM) { details.push([kvM[1].trim(), kvM[2].trim()]); continue; }
      bios.push(t);
    }

    const themeCls = theme === 'dark' ? ' cnui-lf-dk' : '';
    const photoHtml = photos.length
      ? `<div class="cnui-lf-dp">${photos.join('')}</div>`
      : (photoCaption ? `<div class="cnui-lf-dp" style="padding:15px 14px;text-align:center"><span style="font-size:10px;font-weight:900;color:${accent}">PHOTO</span><br><small>${lfText(photoCaption)}</small></div>` : '');

    return `<section class="cnui-lf${themeCls}" style="max-width:440px" aria-label="${lfEsc(brandName)} ${lfEsc(name)}">` +
      `<header style="border-top-color:${accent}"><span class="cnui-lf-r"><i class="cnui-sp cnui-sp-lf-dating" aria-hidden="true"></i><strong>${lfEsc(brandName)}</strong></span>${dist ? `<small style="margin-left:auto">📍 ${lfEsc(dist)}</small>` : ''}</header>` +
      `${isMatch ? `<div class="cnui-lf-dm cnui-lf-c" style="background:${accent}"><strong>IT'S A MATCH!</strong><span>${lfEsc(matchText || '서로 좋아요를 눌렀습니다')}</span></div>` : ''}` +
      `${photoHtml}` +
      `<div class="cnui-lf-bd">` +
        `<div class="cnui-lf-r"><h3 style="margin:0;font-size:18px">${lfInline(name)}${age ? ` <small style="font-size:15px;font-weight:500">${lfEsc(age)}</small>` : ''}</h3>${verified ? `<span class="cnui-lf-dv" title="본인 인증됨">✓</span>` : ''}</div>` +
        `${job ? `<small style="margin-top:-4px">${lfEsc(job)}</small>` : ''}` +
        `${bios.length ? `<div class="cnui-lf-c">${bios.map(b => `<p>${lfText(b)}</p>`).join('')}</div>` : ''}` +
        `${details.length ? `<div class="cnui-lf-gd cnui-lf-sf">${details.map(([k, v]) => `<div class="cnui-lf-r" style="justify-content:space-between"><small>${lfEsc(k)}</small><b>${lfInline(v)}</b></div>`).join('')}</div>` : ''}` +
        `${chips.length ? `<div class="cnui-lf-r">${chips.map(c => `<span class="cnui-lf-ch">${lfEsc(c)}</span>`).join('')}</div>` : ''}` +
      `</div>` +
      `<footer style="justify-content:center;gap:18px;padding:9px 14px"><span class="cnui-lf-bt" style="color:#ef4444;border-color:#fca5a5" aria-label="패스">✕</span><span class="cnui-lf-bt" style="width:32px;height:32px;font-size:13px;color:#3b82f6;border-color:#93c5fd" aria-label="슈퍼라이크">★</span><span class="cnui-lf-bt" style="color:#10b981;border-color:#6ee7b7" aria-label="좋아요">♥</span></footer>` +
      `</section>`;
  }

  // --- 4. University Portal (Grades / Timetable / Course Registration) ---
  function renderCampusCard(meta, bodyLines, parsed) {
    const { opts, rest, theme } = parsed;
    const mode = /시간표/.test(meta.head) ? 'timetable' : /수강/.test(meta.head) ? 'enroll' : 'grade';
    const modeLabel = mode === 'timetable' ? '강의 시간표' : mode === 'enroll' ? '수강신청' : '성적 조회';
    const school = opts['학교'] || opts['대학'] || rest[0] || '대학교 학사포털';
    const term = opts['학기'] || rest[1] || '';
    const student = opts['학생'] || opts['이름'] || opts['학번'] || '';
    const dept = opts['학과'] || opts['전공'] || '';
    const gpa = opts['평점'] || opts['gpa'] || '';
    const credits = opts['학점'] || opts['취득학점'] || opts['신청학점'] || '';
    const rank = opts['석차'] || '';

    const rows = [];
    const notices = [];
    for (const raw of bodyLines) {
      const t = raw.trim();
      if (!t) continue;
      const nM = /^\[(?:공지|안내|메모)\s*[:：]\s*([\s\S]+?)\]$/.exec(t);
      if (nM) { notices.push(nM[1].trim()); continue; }
      if (/^\|?[\s:|-]+\|?$/.test(t) && /-/.test(t)) continue;
      const clean = t.replace(/^-\s+/, '').replace(/^\|/, '').replace(/\|$/, '');
      if (/[|｜]/.test(clean)) rows.push(clean.split(/[|｜]/).map(x => x.trim()));
      else notices.push(t);
    }

    const gradeBadge = g => lfBadge(g, /^A/i.test(g) ? '#2563eb' : /^B/i.test(g) ? '#16a34a' : /^C/i.test(g) ? '#d97706' : /^[DF]/i.test(g) ? '#dc2626' : '#64748b');
    const seatBadge = s => lfBadge(s, /마감|초과|불가/i.test(s) ? '#dc2626' : /여석|가능/i.test(s) ? '#16a34a' : '#2563eb');

    let contentHtml = '';
    if (rows.length) {
      if (mode === 'grade') {
        const dataRows = /^(?:과목|교과목)/i.test(rows[0][0] || '') ? rows.slice(1) : rows;
        contentHtml = `<div class="cnui-lf-tw"><table><thead><tr><th>교과목명</th><th>이수구분</th><th class="cnui-lf-nm">학점</th><th class="cnui-lf-nm">등급</th></tr></thead><tbody>` +
          dataRows.map(r => {
            const name = r[0] || '', cat = r.length >= 4 ? r[1] : '', cr = r.length >= 4 ? r[2] : (r[1] || ''), gr = r.length >= 4 ? r[3] : (r[2] || '');
            return `<tr><td><b>${lfInline(name)}</b></td><td>${lfEsc(cat)}</td><td class="cnui-lf-nm">${lfEsc(cr)}</td><td class="cnui-lf-nm">${gr ? gradeBadge(gr) : ''}</td></tr>`;
          }).join('') + `</tbody></table></div>`;
      } else if (mode === 'timetable') {
        contentHtml = `<div class="cnui-lf-c">${rows.map(r =>
          `<div class="cnui-lf-tt"><span style="flex:0 0 104px;font-size:11.5px;font-weight:800;color:#1e3a8a;font-variant-numeric:tabular-nums">${lfEsc(r[0] || '')}</span><div style="flex:1;min-width:0"><b>${lfInline(r[1] || r[0] || '')}</b><br><small>${[r[2], r[3]].filter(Boolean).map(lfEsc).join(' · ')}</small></div></div>`
        ).join('')}</div>`;
      } else {
        const dataRows = /^(?:과목|교과목)/i.test(rows[0][0] || '') ? rows.slice(1) : rows;
        contentHtml = `<div class="cnui-lf-tw"><table><thead><tr><th>교과목명</th><th>강의정보</th><th class="cnui-lf-nm">정원</th><th class="cnui-lf-nm">상태</th></tr></thead><tbody>` +
          dataRows.map(r => {
            const name = r[0] || '', status = r[r.length - 1] || '', seats = r.length >= 4 ? r[r.length - 2] : '';
            const info = r.slice(1, Math.max(1, r.length - (r.length >= 4 ? 2 : 1))).filter(Boolean).join(' · ');
            return `<tr><td><b>${lfInline(name)}</b></td><td><small>${lfEsc(info)}</small></td><td class="cnui-lf-nm">${lfEsc(seats)}</td><td class="cnui-lf-nm">${status ? seatBadge(status) : ''}</td></tr>`;
          }).join('') + `</tbody></table></div>`;
      }
    }

    const summaryItems = [
      term ? `<div class="cnui-lf-c"><small>학기</small><b>${lfEsc(term)}</b></div>` : '',
      gpa ? `<div class="cnui-lf-c"><small>평점평균</small><b class="cnui-lf-ax">${lfEsc(gpa)}</b></div>` : '',
      credits ? `<div class="cnui-lf-c"><small>${mode === 'enroll' ? '신청학점' : '취득학점'}</small><b>${lfEsc(credits)}</b></div>` : '',
      rank ? `<div class="cnui-lf-c"><small>석차</small><b>${lfEsc(rank)}</b></div>` : '',
    ].filter(Boolean).join('');

    const themeCls = theme === 'dark' ? ' cnui-lf-dk' : '';
    return `<section class="cnui-lf cnui-lf-cp${themeCls}" aria-label="${lfEsc(school)} ${lfEsc(modeLabel)}">` +
      `<header><span class="cnui-lf-r"><i class="cnui-sp cnui-sp-lf-campus" aria-hidden="true"></i><strong>${lfEsc(school)}</strong></span><small style="margin-left:auto">${lfEsc(modeLabel)}</small></header>` +
      `${(student || dept) ? `<nav class="cnui-lf-bar" style="justify-content:space-between">${dept ? `<small>${lfEsc(dept)}</small>` : ''}${student ? `<b>${lfEsc(student)}</b>` : ''}</nav>` : ''}` +
      `${summaryItems ? `<div class="cnui-lf-gd cnui-lf-bar cnui-lf-sf" style="padding:9px 14px">${summaryItems}</div>` : ''}` +
      `<div class="cnui-lf-bd">${contentHtml}${notices.length ? `<div class="cnui-lf-tt cnui-lf-c" style="align-items:stretch">${notices.map(n => `<p>${lfText(n)}</p>`).join('')}</div>` : ''}</div>` +
      `</section>`;
  }

  function renderLifestyleBlock(meta, bodyLines) {
    const parsed = lfParseFields(meta.fields);
    if (meta.kind === 'files-explorer') return renderFilesExplorer(meta, bodyLines, parsed);
    if (meta.kind === 'files-sheet') return renderFilesSheet(meta, bodyLines, parsed);
    if (meta.kind === 'files-pdf') return renderFilesPdf(meta, bodyLines, parsed);
    if (meta.kind === 'esports-match') return renderEsportsMatch(meta, bodyLines, parsed);
    if (meta.kind === 'esports-achieve') return renderEsportsAchieve(meta, bodyLines, parsed);
    if (meta.kind === 'esports-chat') return renderEsportsChat(meta, bodyLines, parsed);
    if (meta.kind === 'dating') return renderDatingCard(meta, bodyLines, parsed);
    if (meta.kind === 'campus') return renderCampusCard(meta, bodyLines, parsed);
    return null;
  }

  function renderLifestyleUI(text) {
    if (typeof text !== 'string' || !/[\[［]/.test(text) || !LF_QUICK_RE.test(text)) return text;
    const lines = text.replace(/\r\n?/g, '\n').match(/[^\n]*\n|[^\n]+$/g) || [];
    const out = [];
    const isLfSpecial = s => /^--?\s+/.test(s) || /^\|.+\|$/.test(s) || /^\[(?:미리보기|선택|내용|수식|fx|전자서명|서명|날인|제?\d+조|조항|특약|별첨|경기|블루팀|레드팀|아군|적군|공격|수비|승리팀|패배팀|TEAM|전체|팀|파티|길드|귓속말|귓|시스템|사진|프로필사진|이미지|관심사|취미|태그|매치|매칭|MATCH|소개|자기소개|프로필|공지|안내|메모)\b/i.test(s) || !!parseCnuiIllustTag(s, { allowLegacy: true });
    const isOtherBlock = s => (
      isAnyCnuiBlockBoundary(s) ||
      LF_OTHER_HEADER_RE.test(s)
    );

    for (let i = 0; i < lines.length;) {
      const meta = parseLifestyleHeader(lines[i]);
      if (!meta || !enabled('lifestyle', meta.cfgKey)) {
        out.push(lines[i++]);
        continue;
      }
      let j = i + 1;
      const bodyLines = [];
      let empty = 0;
      let doubleSpaced = false;
      while (j < lines.length) {
        const rawTrim = lines[j].trim();
        if (LF_CLOSE_RE.test(rawTrim)) { j++; break; }
        if (!rawTrim) {
          empty++;
          if (j === i + 1 && empty === 1) doubleSpaced = true;
          if (empty === 1 && j + 1 < lines.length) {
            const peek = cnuiUnwrapLine(lines[j + 1].trim());
            const headingBlocked = meta.kind === 'files-pdf' ? /^-{3,}$|^```/.test(peek) : /^#{1,6}\s+|^-{3,}$|^```/.test(peek);
            if (peek && !headingBlocked && !isOtherBlock(peek) && (doubleSpaced || bodyLines.length === 0 || isLfSpecial(peek) || consumeForeignEmbedLines(lines, j + 1))) {
              if (meta.kind === 'files-pdf' && bodyLines.length) bodyLines.push('');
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
        empty = 0;
        bodyLines.push(isLfSpecial(cur) || cur !== rawTrim ? cur : lines[j].replace(/[\r\n]+$/, ''));
        j++;
      }

      while (bodyLines.length && !bodyLines[bodyLines.length - 1].trim()) bodyLines.pop();
      if (!bodyLines.length && !meta.fields.length) {
        out.push(lines[i++]);
        continue;
      }
      const rendered = renderLifestyleBlock(meta, bodyLines);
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
