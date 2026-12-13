  // Phase 5 Stage 2 (v0.4.5): Mail Client Renderer
  // 3 Services: Naver Mail (navermail) · Gmail (gmail) · Corporate/Outlook Mail (corpmail)
  // Pure PNG sprites + Zero-Lag <details> (recipients & quoted threads) + formatWithForeignEmbeds() + consumeForeignEmbedLines() + Mobile/PC Dual View.
  const mailEsc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const mailText = s => formatWithForeignEmbeds(s, seg => mailEsc(seg).replace(/\r?\n/g, '<br>'));
  const mailInline = s => formatWithForeignEmbeds(s, seg => mailEsc(seg));

  const MAIL_PLATFORM_PATTERNS = [
    ['navermail', 'navermail', /^(?:네이버\s*메일|Naver\s*Mail)$/i],
    ['gmail', 'gmail', /^(?:Gmail|지메일|구글\s*메일)$/i],
    ['corpmail', 'corpmail', /^(?:사내\s*메일|아웃룩|Outlook|그룹웨어|이메일|메일|Corp\s*Mail|Email)$/i],
  ];
  const MAIL_QUICK_RE = /[\[［](?:네이버\s*메일|Naver\s*Mail|Gmail|지메일|구글\s*메일|사내\s*메일|아웃룩|Outlook|그룹웨어|이메일|메일|Corp\s*Mail|Email)(?:\||｜|]|］)/i;
  const MAIL_OTHER_HEADER_RE = /^[\[［](?:치지직|CHZZK|SOOP|숲|Twitch|트위치|YouTube|유튜브|Kick|킥|TikTok|틱톡|디시인사이드|아카라이브|에펨코리아|펨코|네이버카페|루리웹|Reddit|4chan|A챤네루|X[|｜]|Twitter[|｜]|인스타그램|Instagram|Patreon|알플레이|Pornhub|OnlyFans|ChatGPT|Gemini|Claude|Grok|비너스|블라인드|Blind|에브리타임|에타|더쿠|네이트판|판|인벤|보배드림|클리앙|뽐뿌|위버스|스레드|블루스카이|네이버\s*블로그|티스토리|브런치|포스타입|픽시브|다크웹|기밀문서|유출문서)/i;
  const MAIL_END_RE = /^\[\/(?:메일|이메일|mail)\](?:\s*(?:<!--[\s\S]*?-->\s*)*)$/i;

  function parseMailHeader(line) {
    const clean = cnuiUnwrapLine(line);
    const m = /^(?:\[([^\[\]［］\r\n]+)\]|［([^\[\]［］\r\n]+)］)$/.exec(clean);
    if (!m) return null;
    const raw = (m[1] ?? m[2] ?? '').trim();
    const fields = raw.split(/[|｜]/).map(x => x.trim()).filter(Boolean);
    if (!fields.length) return null;
    const head = fields[0];
    let kind = null, cfgKey = null;
    for (const [k, ck, re] of MAIL_PLATFORM_PATTERNS) {
      if (re.test(head)) { kind = k; cfgKey = ck; break; }
    }
    if (!kind) return null;
    return { kind, cfgKey, head, fields: fields.slice(1), raw };
  }

  function mailKV(fields) {
    const opts = {};
    const flags = new Set();
    const rest = [];
    let theme = '';
    for (const f of fields) {
      if (/^(?:다크|어두움|dark|night)$/i.test(f)) { theme = 'dark'; continue; }
      if (/^(?:라이트|밝음|화이트|light|day)$/i.test(f)) { theme = 'light'; continue; }
      if (/^(?:중요|별표|starred|important)$/i.test(f)) { flags.add('important'); continue; }
      if (/^(?:대외비|극비|비밀|confidential)$/i.test(f)) { opts['등급'] = f; continue; }
      if (/^(?:사내한|내부용|internal)$/i.test(f)) { opts['등급'] = f; continue; }
      if (/^(?:긴급|urgent)$/i.test(f)) { flags.add('urgent'); if (!opts['등급']) opts['등급'] = f; continue; }
      const kv = /^([^=:：]+?)\s*[=:：]\s*(.+)$/.exec(f);
      if (kv) {
        opts[kv[1].trim().replace(/\s+/g, '').toLowerCase()] = kv[2].trim();
      } else {
        rest.push(f);
      }
    }
    return { opts, flags, rest, theme };
  }

  function mailLabelCls(label) {
    if (/중요|긴급|경고|보안|대외비|urgent|important/i.test(label)) return 'is-red';
    if (/업무|프로젝트|개발|회의|work|dev/i.test(label)) return 'is-blue';
    if (/결제|영수증|승인|완료|finance/i.test(label)) return 'is-green';
    return '';
  }

  function mailGradeCls(grade) {
    if (/대외비|극비|비밀|기밀|confidential|secret/i.test(grade)) return 'is-secret';
    if (/긴급|urgent/i.test(grade)) return 'is-urgent';
    return 'is-internal';
  }

  function renderMailBlock(meta, bodyLines) {
    const { opts, flags, rest, theme } = mailKV(meta.fields);
    let subject = opts['제목'] || opts['subject'] || rest[0] || '';
    let from = opts['보낸사람'] || opts['발신'] || opts['발신자'] || opts['from'] || '';
    let to = opts['받는사람'] || opts['수신'] || opts['수신자'] || opts['to'] || '';
    let cc = opts['참조'] || opts['cc'] || '';
    let stamp = opts['시각'] || opts['일시'] || opts['시간'] || opts['날짜'] || opts['date'] || '';
    let folder = opts['메일함'] || opts['폴더'] || opts['folder'] || '받은메일함';
    let labelsRaw = opts['라벨'] || opts['태그'] || opts['label'] || opts['labels'] || '';
    let grade = opts['등급'] || opts['보안'] || opts['보안등급'] || '';
    let dept = opts['부서'] || opts['직급'] || opts['소속'] || '';

    const bodyParts = [];
    const attachments = [];
    const signatures = [];
    const threads = [];
    let curThread = null;
    let sawBody = false;

    for (const raw of bodyLines) {
      const s = raw.trimEnd();
      const t = s.trim();
      if (!t) {
        if (curThread) curThread.lines.push('');
        else if (sawBody) bodyParts.push('<div class="cnui-mail-gap"></div>');
        continue;
      }

      const prevM = /^\[이전\s*메일(?:\s*[|｜:：]\s*([^\]]+))?\]$/i.exec(t);
      if (prevM) {
        const info = (prevM[1] || '').split(/[|｜]/).map(x => x.trim()).filter(Boolean);
        curThread = { sender: info[0] || '이전 발신자', time: info[1] || '', lines: [] };
        threads.push(curThread);
        continue;
      }

      const attM = /^\[(?:첨부|첨부파일|Attach(?:ment)?)\s*[:：]\s*([\s\S]+?)\]$/i.exec(t);
      if (attM) {
        for (const item of attM[1].split(/[|｜]/).map(x => x.trim()).filter(Boolean)) {
          attachments.push(item);
        }
        continue;
      }

      const sigM = /^\[(?:서명|Signature)\s*[:：]\s*([\s\S]+?)\]$/i.exec(t);
      if (sigM) {
        curThread = null;
        signatures.push(sigM[1].trim());
        continue;
      }

      if (!sawBody && !curThread) {
        const kv = /^(보낸\s*사람|발신(?:자)?|From|받는\s*사람|수신(?:자)?|To|참조|CC|일시|시각|날짜|Date|제목|Subject|부서|등급|라벨)\s*[:：]\s*(.+)$/i.exec(t);
        if (kv) {
          const k = kv[1].replace(/\s+/g, '').toLowerCase();
          const v = kv[2].trim();
          if (/^(?:보낸사람|발신|발신자|from)$/.test(k) && !from) { from = v; continue; }
          if (/^(?:받는사람|수신|수신자|to)$/.test(k) && !to) { to = v; continue; }
          if (/^(?:참조|cc)$/.test(k) && !cc) { cc = v; continue; }
          if (/^(?:일시|시각|날짜|date)$/.test(k) && !stamp) { stamp = v; continue; }
          if (/^(?:제목|subject)$/.test(k) && !subject) { subject = v; continue; }
          if (k === '부서' && !dept) { dept = v; continue; }
          if (k === '등급' && !grade) { grade = v; continue; }
          if (k === '라벨' && !labelsRaw) { labelsRaw = v; continue; }
        }
      }

      if (curThread) {
        curThread.lines.push(t.replace(/^>\s?/, ''));
      } else {
        sawBody = true;
        bodyParts.push(`<p class="cnui-mail-p">${mailText(t)}</p>`);
      }
    }

    if (!subject) subject = '(제목 없음)';
    if (!from) from = '발신자';
    if (!to) to = '나';

    const brandMap = {
      navermail: { name: 'NAVER 메일', icon: 'mail-naver', cls: 'cnui-mail-navermail' },
      gmail: { name: 'Gmail', icon: 'mail-gmail', cls: 'cnui-mail-gmail' },
      corpmail: { name: '사내메일', icon: 'mail-corp', cls: 'cnui-mail-corpmail' },
    };
    const brand = brandMap[meta.kind] || brandMap.corpmail;

    const headBadges = [];
    if (meta.kind === 'navermail') {
      headBadges.push(`<span class="cnui-mail-pill">${mailEsc(folder)}</span>`);
      if (flags.has('important')) headBadges.push('<span class="cnui-mail-star" aria-label="중요 메일">★</span>');
    } else if (meta.kind === 'gmail') {
      const labels = labelsRaw ? labelsRaw.split(/[,/]/).map(x => x.trim()).filter(Boolean) : ['받은편지함'];
      for (const lb of labels) {
        const lc = mailLabelCls(lb);
        headBadges.push(`<span class="cnui-mail-label${lc ? ' ' + lc : ''}">${mailEsc(lb)}</span>`);
      }
      if (flags.has('important') && !labels.some(l => /중요/i.test(l))) {
        headBadges.push('<span class="cnui-mail-star" aria-label="중요">★</span>');
      }
    } else {
      if (grade) {
        headBadges.push(`<span class="cnui-mail-grade ${mailGradeCls(grade)}">${mailEsc(grade)}</span>`);
      }
      if (dept) {
        headBadges.push(`<span class="cnui-mail-pill">${mailEsc(dept)}</span>`);
      }
    }

    const metaRows = [
      `<div class="cnui-mail-mrow"><span>보낸사람</span><b>${mailEsc(from)}${dept && meta.kind !== 'corpmail' ? ' · ' + mailEsc(dept) : ''}</b></div>`,
      `<div class="cnui-mail-mrow"><span>받는사람</span><b>${mailEsc(to)}</b></div>`,
      cc ? `<div class="cnui-mail-mrow"><span>참조</span><b>${mailEsc(cc)}</b></div>` : '',
      stamp ? `<div class="cnui-mail-mrow"><span>일시</span><b>${mailEsc(stamp)}</b></div>` : '',
    ].filter(Boolean).join('');

    const attHtml = attachments.length
      ? `<div class="cnui-mail-atts"><div class="cnui-mail-att-head">첨부파일 ${attachments.length}</div><div class="cnui-mail-att-list">` +
        attachments.map(a => `<span class="cnui-mail-att"><i class="cnui-sp cnui-sp-mail-attach" aria-hidden="true"></i><span>${mailEsc(a)}</span></span>`).join('') +
        `</div></div>`
      : '';

    const sigHtml = signatures.length
      ? `<div class="cnui-mail-sig">${signatures.map(sg => `<div>${mailText(sg)}</div>`).join('')}</div>`
      : '';

    const threadHtml = threads.length
      ? `<details class="cnui-mail-thread"><summary class="cnui-mail-thread-btn">이전 메일 ${threads.length}건 보기</summary><div class="cnui-mail-thread-list">` +
        threads.map(th => {
          const thBody = th.lines.map(l => l.trim() ? `<p class="cnui-mail-p">${mailText(l)}</p>` : '<div class="cnui-mail-gap"></div>').join('');
          return `<article class="cnui-mail-titem"><div class="cnui-mail-thead"><strong>${mailEsc(th.sender)}</strong>${th.time ? `<small>${mailEsc(th.time)}</small>` : ''}</div><div class="cnui-mail-tbody">${thBody}</div></article>`;
        }).join('') +
        `</div></details>`
      : '';

    const themeCls = theme === 'light' ? ' cnui-mail-theme-light' : '';
    return `<section class="cnui-mail ${brand.cls}${themeCls}" aria-label="${mailEsc(brand.name)} ${mailEsc(subject)}">` +
      `<header class="cnui-mail-head"><span class="cnui-mail-brand"><i class="cnui-sp cnui-sp-${brand.icon}" aria-hidden="true"></i><strong>${mailEsc(brand.name)}</strong></span><div class="cnui-mail-tools"><span>답장</span><span>전달</span><span>보관</span></div></header>` +
      `<div class="cnui-mail-subj-wrap">${headBadges.length ? `<div class="cnui-mail-badges">${headBadges.join('')}</div>` : ''}<h3 class="cnui-mail-subj">${mailInline(subject)}</h3></div>` +
      `<details class="cnui-mail-rcpt" open><summary class="cnui-mail-rcpt-sum"><span class="cnui-mail-av" aria-hidden="true">${mailEsc(from.slice(0, 1).toUpperCase())}</span><div class="cnui-mail-from-line"><strong>${mailEsc(from)}</strong>${stamp ? `<small>${mailEsc(stamp)}</small>` : ''}</div><span class="cnui-mail-rcpt-caret">상세 ▾</span></summary><div class="cnui-mail-mgrid">${metaRows}</div></details>` +
      `<div class="cnui-mail-body">${bodyParts.length ? bodyParts.join('') : '<p class="cnui-mail-p">(본문 없음)</p>'}${sigHtml}</div>` +
      `${attHtml}${threadHtml}</section>`;
  }

  function renderMailUI(text) {
    if (typeof text !== 'string' || !/[\[［]/.test(text) || !MAIL_QUICK_RE.test(text)) return text;
    const lines = text.replace(/\r\n?/g, '\n').match(/[^\n]*\n|[^\n]+$/g) || [];
    const out = [];
    const isMailMarker = s => /^\[(?:첨부|첨부파일|Attach(?:ment)?|서명|Signature|이전\s*메일)\s*(?:[:：|｜]|])/i.test(s) || MAIL_END_RE.test(s);
    const isMailMetaLine = s => /^(?:보낸\s*사람|발신(?:자)?|From|받는\s*사람|수신(?:자)?|To|참조|CC|일시|시각|날짜|Date|제목|Subject|부서|등급|라벨)\s*[:：]/i.test(s);
    const isOtherBlock = s => (
      isAnyCnuiBlockBoundary(s) ||
      MAIL_OTHER_HEADER_RE.test(s)
    );

    const hasAheadMarker = (startIdx) => {
      let blanks = 0;
      for (let k = startIdx; k < Math.min(lines.length, startIdx + 10); k++) {
        const s = lines[k].trim();
        if (!s) { blanks++; if (blanks >= 2) return false; continue; }
        blanks = 0;
        const c = cnuiUnwrapLine(s);
        if (isOtherBlock(c)) return false;
        if (isMailMarker(c)) return true;
      }
      return false;
    };

    for (let i = 0; i < lines.length;) {
      const meta = parseMailHeader(lines[i]);
      if (!meta || !enabled('mail', meta.cfgKey)) {
        out.push(lines[i++]);
        continue;
      }
      let j = i + 1;
      const bodyLines = [];
      let empty = 0;
      let sawSig = false;
      let doubleSpaced = false;

      while (j < lines.length) {
        const rawTrim = lines[j].trim();
        if (MAIL_END_RE.test(rawTrim)) {
          j++;
          break;
        }
        if (!rawTrim) {
          empty++;
          if (j === i + 1 && empty === 1) doubleSpaced = true;
          if (empty === 1 && j + 1 < lines.length) {
            const peek = cnuiUnwrapLine(lines[j + 1].trim());
            if (peek && !/^#{1,6}\s+|^-{3,}$|^```/.test(peek) && !isOtherBlock(peek)) {
              if (isMailMarker(peek) || (!sawSig && (doubleSpaced || bodyLines.length === 0 || isMailMetaLine(peek) || /^>\s?/.test(peek) || consumeForeignEmbedLines(lines, j + 1) || hasAheadMarker(j + 1)))) {
                bodyLines.push('');
                j++;
                continue;
              }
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
        if (/^\[(?:서명|Signature)\s*[:：]/i.test(cur)) sawSig = true;
        empty = 0;
        bodyLines.push(isMailMarker(cur) || cur !== rawTrim ? cur : lines[j].replace(/[\r\n]+$/, ''));
        j++;
      }

      while (bodyLines.length && !bodyLines[bodyLines.length - 1].trim()) bodyLines.pop();
      if (!bodyLines.length && !meta.fields.length) {
        out.push(lines[i++]);
        continue;
      }
      const rendered = renderMailBlock(meta, bodyLines);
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
