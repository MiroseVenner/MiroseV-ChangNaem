  // Phase 6 (v0.6.0): Broadcast · Security · Clinical Telemetry Renderer (.cnui-bc)
  // 3 Platforms: cctv (CCTV/Dashcam/Bodycam) · tvnews (TV Live/Breaking Chyron) · medical (ICU Monitor & Clinical EMR/Rx)
  // Pure PNG sprites + Zero-Lag static CSS + formatWithForeignEmbeds() + consumeForeignEmbedLines() + full x-risu-.
  const bcEsc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const bcInline = s => formatWithForeignEmbeds(s, seg => bcEsc(seg));
  const bcText = s => formatWithForeignEmbeds(s, seg => bcEsc(seg).replace(/\r?\n/g, '<br>'));

  const BC_PLATFORM_PATTERNS = [
    ['cctv', 'cctv', /^(?:CCTV|감시\s*카메라|보안\s*카메라)$/i],
    ['dashcam', 'cctv', /^(?:블랙박스|Dashcam)$/i],
    ['bodycam', 'cctv', /^(?:바디캠|Bodycam)$/i],
    ['tvnews', 'tvnews', /^(?:TV\s*뉴스|방송\s*뉴스|뉴스\s*속보|속보\s*방송|생방송\s*뉴스|TV\s*속보|Breaking\s*TV)$/i],
    ['icu', 'medical', /^(?:바이탈|환자\s*모니터|ICU)$/i],
    ['meddoc', 'medical', /^(?:처방전|진단서|진료\s*차트|EMR|약봉투)$/i],
  ];

  const BC_QUICK_RE = /[\[［](?:CCTV|감시\s*카메라|보안\s*카메라|블랙박스|Dashcam|바디캠|Bodycam|TV\s*뉴스|방송\s*뉴스|뉴스\s*속보|속보\s*방송|생방송\s*뉴스|TV\s*속보|Breaking\s*TV|바이탈|환자\s*모니터|ICU|처방전|진단서|진료\s*차트|EMR|약봉투)(?:\||｜|]|］)/i;
  const BC_CLOSE_RE = /^[\[［]\s*\/(?:CCTV|블랙박스|바디캠|TV뉴스|방송뉴스|바이탈|ICU|처방전|진단서|EMR|방송)\s*[\]］]$/i;
  const BC_OTHER_HEADER_RE = /^[\[［](?:치지직|CHZZK|SOOP|숲|Twitch|트위치|YouTube|유튜브|Kick|킥|TikTok|틱톡|디시인사이드|아카라이브|에펨코리아|펨코|네이버\s*카페|루리웹|더쿠|인벤|블라인드|에브리타임|에타|클리앙|뽐뿌|보배드림|네이트\s*판|Reddit|4chan|A챤네루|X[|｜]|Twitter[|｜]|인스타그램|Instagram|Patreon|알플레이|Pornhub|OnlyFans|카카오톡|라인|텔레그램|디스코드|당근|쿠팡|네이버\s*쇼핑|무신사|위버스|버블|스레드|블루스카이|네이버\s*블로그|티스토리|브런치|포스타입|픽시브|네이버\s*메일|Gmail|사내메일|다크웹|기밀문서|나무위키|위키백과|Wikipedia|야후치에부쿠로|네이버\s*뉴스|다음\s*뉴스|스팀|웹툰|넷플릭스|잡플래닛|슬랙|노션|GitHub|ChatGPT|Gemini|Claude|Grok|비너스)/i;

  function parseBroadcastHeader(line) {
    const clean = cnuiUnwrapLine(line);
    const m = /^(?:\[([^\[\]［］\r\n]+)\]|［([^\[\]［］\r\n]+)］)$/.exec(clean);
    if (!m) return null;
    const raw = (m[1] ?? m[2] ?? '').trim();
    const fields = raw.split(/[|｜]/).map(x => x.trim()).filter(Boolean);
    if (!fields.length) return null;
    const head = fields[0];
    let subtype = null, cfgKey = null;
    for (const [sub, ck, re] of BC_PLATFORM_PATTERNS) {
      if (re.test(head)) { subtype = sub; cfgKey = ck; break; }
    }
    if (!subtype) return null;
    return { subtype, cfgKey, head, fields: fields.slice(1), raw };
  }

  function bcParseFields(fields) {
    const opts = {};
    const rest = [];
    for (const f of fields) {
      const kv = /^([^=:：]+?)\s*[=:：]\s*(.+)$/.exec(f);
      if (kv) {
        opts[kv[1].trim().replace(/\s+/g, '').toLowerCase()] = kv[2].trim();
      } else {
        rest.push(f);
      }
    }
    return { opts, rest };
  }

  // --- 1. CCTV / Dashcam / Bodycam ---
  function renderCctvBlock(meta, lines) {
    const { opts, rest } = bcParseFields(meta.fields);
    const isDash = meta.subtype === 'dashcam';
    const isBody = meta.subtype === 'bodycam';
    const camId = rest[0] || opts['카메라'] || opts['채널'] || opts['cam'] || (isDash ? 'FRONT-FHD' : isBody ? 'AXON-01' : 'CAM-04');
    const loc = opts['위치'] || opts['장소'] || opts['소속'] || rest[1] || (isDash ? '주행 녹화' : isBody ? '현장 대응' : '보안 구역');
    const stamp = opts['시각'] || opts['시간'] || opts['날짜'] || '2026-12-13 23:41:08';
    const alertTxt = opts['경보'] || opts['알림'] || opts['감지'] || opts['alert'] || '';
    const speed = opts['속도'] || opts['speed'] || '';
    const gps = opts['gps'] || opts['좌표'] || '';

    const cams = [];
    const scenes = [];
    const logs = [];
    let naiOrd = 0;

    for (let i = 0; i < lines.length; i++) {
      const raw = String(lines[i] ?? '').trimEnd();
      const t = raw.trim();
      if (!t) continue;
      if (parseCnuiIllustTag(t, { allowLegacy: true })) {
        scenes.push(renderCnuiIllustSlot(t, {
          platformId: 'cctv',
          layout: 'inline',
          defaultRatio: 'wide',
          ordinal: naiOrd++,
          fallbackHtml: d => `<div class="cnui-bc-caption">${bcText(d)}</div>`,
        }));
        continue;
      }
      const emb = consumeForeignEmbedLines(lines, i);
      if (emb) {
        scenes.push(`<div class="cnui-bc-embed">${emb.raw}</div>`);
        i = emb.endIdx;
        continue;
      }
      const cm = /^\[(CAM\s*\d*|카메라\s*\d*|전방|후방|실내|측면)\s*[:：]\s*(.+)\]$/i.exec(t);
      if (cm) {
        cams.push({ label: cm[1].trim().toUpperCase(), body: cm[2].trim() });
        continue;
      }
      const sm = /^\[(?:장면|화면|영상|캡처)\s*[:：]\s*(.+)\]$/i.exec(t);
      if (sm) {
        scenes.push(`<div class="cnui-bc-caption">${bcText(sm[1].trim())}</div>`);
        continue;
      }
      const lm = /^-\s+(.+)$/.exec(t);
      if (lm) {
        logs.push(lm[1].trim());
        continue;
      }
      scenes.push(`<div class="cnui-bc-caption">${bcText(t)}</div>`);
    }

    if (!cams.length && !scenes.length && !logs.length) return null;

    const topHud = `<div class="cnui-bc-hud-top"><span class="cnui-bc-rec"><i class="cnui-sp cnui-sp-bc-cctv" aria-hidden="true"></i>REC ●</span><span class="cnui-bc-camid">${bcEsc(camId)}</span><span class="cnui-bc-loc">${bcEsc(loc)}</span>${alertTxt ? `<span class="cnui-bc-alert">${bcEsc(alertTxt)}</span>` : ''}<span class="cnui-bc-stamp">${bcEsc(stamp)}</span></div>`;

    let stageHtml = '';
    if (cams.length >= 2) {
      stageHtml = `<div class="cnui-bc-multicam">${cams.slice(0, 4).map(c =>
        `<div class="cnui-bc-camcell"><div class="cnui-bc-scanlines" aria-hidden="true"></div><span class="cnui-bc-cell-tag">${bcEsc(c.label)}</span><div class="cnui-bc-cell-body">${bcText(c.body)}</div></div>`
      ).join('')}</div>`;
    } else {
      const bodyParts = cams.length === 1
        ? [`<div class="cnui-bc-caption"><b>${bcEsc(cams[0].label)}</b> ${bcText(cams[0].body)}</div>`, ...scenes]
        : scenes;
      stageHtml = `<div class="cnui-bc-frame"><div class="cnui-bc-scanlines" aria-hidden="true"></div><div class="cnui-bc-frame-inner">${bodyParts.join('') || '<div class="cnui-bc-caption">SIGNAL ACTIVE · NO MOTION</div>'}</div></div>`;
    }

    const teleParts = [];
    if (speed) teleParts.push(`SPD ${bcEsc(speed)}`);
    if (gps) teleParts.push(`GPS ${bcEsc(gps)}`);
    if (isBody && opts['배터리']) teleParts.push(`BAT ${bcEsc(opts['배터리'])}`);
    const teleHtml = teleParts.length
      ? `<div class="cnui-bc-tele">${teleParts.map(p => `<span>${p}</span>`).join('')}</div>`
      : '';

    const logHtml = logs.length
      ? `<div class="cnui-bc-log">${logs.map(l => `<div class="cnui-bc-log-row">${bcText(l)}</div>`).join('')}</div>`
      : '';

    const mod = isDash ? ' cnui-bc-dash' : isBody ? ' cnui-bc-bodycam' : '';
    return `<section class="cnui-bc cnui-bc-cctv${mod}" role="region" aria-label="${bcEsc(meta.head)} ${bcEsc(camId)}">${topHud}${stageHtml}${teleHtml}${logHtml}</section>`;
  }

  // --- 2. TV Live Broadcast / Breaking News Chyron ---
  function renderTvNewsBlock(meta, lines) {
    const { opts, rest } = bcParseFields(meta.fields);
    const station = rest[0] || opts['방송사'] || opts['채널'] || 'LIVE NEWS';
    let headline = opts['헤드라인'] || opts['속보'] || opts['제목'] || rest[1] || '';
    let subhead = opts['서브'] || opts['부제'] || rest[2] || '';
    let badgeType = opts['유형'] || opts['태그'] || (/속보|Breaking/i.test(meta.head) ? '속보' : 'LIVE');
    const stamp = opts['시각'] || opts['시간'] || '21:15';
    let tickerItems = opts['티커'] ? opts['티커'].split(/[|｜]/).map(x => x.trim()).filter(Boolean) : [];

    const stageBlocks = [];
    let naiOrd = 0;
    for (let i = 0; i < lines.length; i++) {
      const raw = String(lines[i] ?? '').trimEnd();
      const t = raw.trim();
      if (!t) continue;
      if (parseCnuiIllustTag(t, { allowLegacy: true })) {
        stageBlocks.push(renderCnuiIllustSlot(t, {
          platformId: 'tvnews',
          layout: 'inline',
          defaultRatio: 'wide',
          ordinal: naiOrd++,
          fallbackHtml: d => `<div class="cnui-bc-tv-line"><span class="cnui-bc-tv-role">장면</span><div class="cnui-bc-tv-say">${bcText(d)}</div></div>`,
        }));
        continue;
      }
      const emb = consumeForeignEmbedLines(lines, i);
      if (emb) {
        stageBlocks.push(`<div class="cnui-bc-embed">${emb.raw}</div>`);
        i = emb.endIdx;
        continue;
      }
      const chM = /^\[(속보|단독|자막|헤드라인)\s*[:：]\s*(.+)\]$/i.exec(t);
      if (chM) {
        if (/^(?:속보|단독)$/.test(chM[1])) badgeType = chM[1];
        const parts = chM[2].split(/[|｜]/).map(x => x.trim()).filter(Boolean);
        if (parts[0]) headline = parts[0];
        if (parts[1]) subhead = parts[1];
        continue;
      }
      const tkM = /^\[(?:티커|하단|속보줄)\s*[:：]\s*(.+)\]$/i.exec(t);
      if (tkM) {
        tickerItems = tickerItems.concat(tkM[1].split(/[|｜]/).map(x => x.trim()).filter(Boolean));
        continue;
      }
      const spM = /^\[(장면|앵커|기자|인터뷰)\s*[:：]\s*(.+)\]$/i.exec(t);
      if (spM) {
        const role = spM[1].trim();
        const inner = spM[2].trim();
        const split = inner.split(/[|｜]/).map(x => x.trim());
        if (split.length >= 2 && role !== '장면') {
          stageBlocks.push(`<div class="cnui-bc-tv-line"><span class="cnui-bc-tv-role">${bcEsc(role)} · ${bcEsc(split[0])}</span><div class="cnui-bc-tv-say">${bcText(split.slice(1).join(' | '))}</div></div>`);
        } else {
          stageBlocks.push(`<div class="cnui-bc-tv-line"><span class="cnui-bc-tv-role">${bcEsc(role)}</span><div class="cnui-bc-tv-say">${bcText(inner)}</div></div>`);
        }
        continue;
      }
      const dlg = /^-\s+([^:：]+?)\s*[:：]\s*(.+)$/.exec(t);
      if (dlg) {
        stageBlocks.push(`<div class="cnui-bc-tv-line"><span class="cnui-bc-tv-role">${bcEsc(dlg[1].trim())}</span><div class="cnui-bc-tv-say">${bcText(dlg[2].trim())}</div></div>`);
        continue;
      }
      if (!headline) headline = t;
      else stageBlocks.push(`<div class="cnui-bc-tv-line"><div class="cnui-bc-tv-say">${bcText(t)}</div></div>`);
    }

    if (!headline && !stageBlocks.length) return null;

    const topBar = `<div class="cnui-bc-hud-top"><span class="cnui-bc-station"><i class="cnui-sp cnui-sp-bc-tv" aria-hidden="true"></i>${bcEsc(station)}</span><span class="cnui-bc-live-pill">LIVE</span><span class="cnui-bc-stamp">${bcEsc(stamp)}</span></div>`;
    const stageHtml = `<div class="cnui-bc-tv-stage">${stageBlocks.join('') || '<div class="cnui-bc-tv-line"><div class="cnui-bc-tv-say">생방송 현장 연결 중</div></div>'}</div>`;
    const chyronHtml = headline
      ? `<div class="cnui-bc-chyron"><span class="cnui-bc-chyron-tag">${bcEsc(badgeType)}</span><div class="cnui-bc-chyron-text"><div class="cnui-bc-chyron-main">${bcInline(headline)}</div>${subhead ? `<div class="cnui-bc-chyron-sub">${bcInline(subhead)}</div>` : ''}</div></div>`
      : '';
    const tickerHtml = tickerItems.length
      ? `<div class="cnui-bc-ticker"><span class="cnui-bc-ticker-lbl">주요 뉴스</span><span class="cnui-bc-ticker-txt">${tickerItems.map(x => bcEsc(x)).join(' · ')}</span></div>`
      : '';

    return `<section class="cnui-bc cnui-bc-tv" role="region" aria-label="TV 뉴스 ${bcEsc(station)}">${topBar}${stageHtml}${chyronHtml}${tickerHtml}</section>`;
  }

  // --- 3. ICU Vital Monitor & Clinical Document (EMR / Rx / Diagnosis) ---
  function renderMedicalBlock(meta, lines) {
    const { opts, rest } = bcParseFields(meta.fields);
    if (meta.subtype === 'icu') {
      const patient = rest[0] || opts['환자'] || opts['이름'] || 'PATIENT-01';
      const room = opts['병실'] || opts['베드'] || opts['bed'] || rest[1] || 'ICU-04';
      let hr = opts['hr'] || opts['심박'] || opts['맥박'] || '76';
      let spo2 = opts['spo2'] || opts['산소'] || opts['산소포화도'] || '98%';
      let bp = opts['bp'] || opts['혈압'] || '120/80';
      let temp = opts['temp'] || opts['체온'] || '36.7°C';
      let rr = opts['rr'] || opts['호흡'] || '';
      const status = opts['상태'] || 'MONITORING';
      const alarms = [];
      const notes = [];

      for (let i = 0; i < lines.length; i++) {
        const t = String(lines[i] ?? '').trim();
        if (!t) continue;
        const emb = consumeForeignEmbedLines(lines, i);
        if (emb) { notes.push(emb.raw); i = emb.endIdx; continue; }
        const am = /^\[(?:알람|경고|경보|ALARM)\s*[:：]\s*(.+)\]$/i.exec(t);
        if (am) { alarms.push(am[1].trim()); continue; }
        const kv = /^(HR|심박|맥박|SpO2|산소포화도|BP|혈압|TEMP|체온|RR|호흡)\s*[:：=]\s*(.+)$/i.exec(t);
        if (kv) {
          const k = kv[1].toLowerCase(), v = kv[2].trim();
          if (k === 'hr' || k === '심박' || k === '맥박') hr = v;
          else if (k === 'spo2' || k === '산소포화도') spo2 = v;
          else if (k === 'bp' || k === '혈압') bp = v;
          else if (k === 'temp' || k === '체온') temp = v;
          else if (k === 'rr' || k === '호흡') rr = v;
          continue;
        }
        notes.push(t.replace(/^-\s+/, ''));
      }

      const alarmHtml = alarms.map(a => `<div class="cnui-bc-alarm">▲ ALARM · ${bcInline(a)}</div>`).join('');
      const vitalsHtml = `<div class="cnui-bc-vitals">` +
        `<div class="cnui-bc-vcell cnui-bc-v-hr"><span class="cnui-bc-vlbl">HR (bpm)</span><b class="cnui-bc-vval">${bcEsc(hr)}</b></div>` +
        `<div class="cnui-bc-vcell cnui-bc-v-spo2"><span class="cnui-bc-vlbl">SpO2</span><b class="cnui-bc-vval">${bcEsc(spo2)}</b></div>` +
        `<div class="cnui-bc-vcell cnui-bc-v-bp"><span class="cnui-bc-vlbl">NIBP (mmHg)</span><b class="cnui-bc-vval">${bcEsc(bp)}</b></div>` +
        `<div class="cnui-bc-vcell cnui-bc-v-temp"><span class="cnui-bc-vlbl">TEMP</span><b class="cnui-bc-vval">${bcEsc(temp)}</b></div>` +
        `${rr ? `<div class="cnui-bc-vcell cnui-bc-v-rr"><span class="cnui-bc-vlbl">RESP</span><b class="cnui-bc-vval">${bcEsc(rr)}</b></div>` : ''}` +
        `</div>`;
      const ecgHtml = `<div class="cnui-bc-ecg" aria-hidden="true"><span class="cnui-bc-ecg-lbl">LEAD II · 25mm/s</span><div class="cnui-bc-ecg-line"></div></div>`;
      const logHtml = notes.length
        ? `<div class="cnui-bc-log">${notes.map(n => `<div class="cnui-bc-log-row">${bcText(n)}</div>`).join('')}</div>`
        : '';

      return `<section class="cnui-bc cnui-bc-icu" role="region" aria-label="ICU 환자 모니터 ${bcEsc(patient)}">` +
        `<div class="cnui-bc-hud-top"><span class="cnui-bc-icu-brand"><i class="cnui-sp cnui-sp-bc-med" aria-hidden="true"></i>${bcEsc(room)}</span><span class="cnui-bc-camid">${bcEsc(patient)}</span><span class="cnui-bc-stamp">${bcEsc(status)}</span></div>` +
        `${alarmHtml}${ecgHtml}${vitalsHtml}${logHtml}</section>`;
    }

    // Light clinical document mode (처방전 / 진단서 / 진료차트 / EMR / 약봉투)
    const docKind = meta.head;
    const hospital = rest[0] || opts['병원'] || opts['기관'] || '종합병원';
    let patient = opts['환자'] || opts['성명'] || rest[1] || '';
    let doctor = opts['의사'] || opts['담당의'] || opts['처방의'] || '';
    let diagnosis = opts['진단'] || opts['진단명'] || opts['병명'] || '';
    let dateStr = opts['일자'] || opts['날짜'] || opts['진료일'] || '2026-12-13';
    const rows = [];
    const paras = [];

    for (let i = 0; i < lines.length; i++) {
      const raw = String(lines[i] ?? '').trimEnd();
      const t = raw.trim();
      if (!t) continue;
      const emb = consumeForeignEmbedLines(lines, i);
      if (emb) { paras.push(`<div class="cnui-bc-embed">${emb.raw}</div>`); i = emb.endIdx; continue; }
      const kv = /^(환자|성명|의사|담당의|진단|진단명|일자|날짜)\s*[:：]\s*(.+)$/.exec(t);
      if (kv) {
        const k = kv[1], v = kv[2].trim();
        if (k === '환자' || k === '성명') patient = v;
        else if (k === '의사' || k === '담당의') doctor = v;
        else if (k === '진단' || k === '진단명') diagnosis = v;
        else if (k === '일자' || k === '날짜') dateStr = v;
        continue;
      }
      if (/^-\s+[^|｜]+[|｜]/.test(t)) {
        rows.push(t.replace(/^-\s+/, '').split(/[|｜]/).map(x => x.trim()));
        continue;
      }
      paras.push(`<p class="cnui-bc-para">${bcText(t.replace(/^-\s+/, ''))}</p>`);
    }

    if (!rows.length && !paras.length && !diagnosis) return null;

    const metaRows = [
      patient ? `<div class="cnui-bc-mcell"><span>환자명</span><b>${bcEsc(patient)}</b></div>` : '',
      doctor ? `<div class="cnui-bc-mcell"><span>담당의</span><b>${bcEsc(doctor)}</b></div>` : '',
      diagnosis ? `<div class="cnui-bc-mcell cnui-bc-mcell-wide"><span>진단 / 상병</span><b>${bcInline(diagnosis)}</b></div>` : '',
    ].filter(Boolean).join('');

    let tableHtml = '';
    if (rows.length) {
      const colCount = Math.max(...rows.map(r => r.length));
      const headers = colCount >= 4 ? ['처방 의약품 / 항목', '1회 투약', '횟수', '일수'] : colCount === 3 ? ['항목 / 의약품', '용법', '비고'] : ['항목', '내용'];
      const ths = headers.slice(0, colCount).map(h => `<th>${h}</th>`).join('');
      const trs = rows.map(r => `<tr>${Array.from({ length: colCount }, (_, idx) => `<td>${bcInline(r[idx] || '-')}</td>`).join('')}</tr>`).join('');
      tableHtml = `<div class="cnui-bc-tbl-wrap"><table class="cnui-bc-med-table"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`;
    }

    return `<section class="cnui-bc cnui-bc-meddoc" role="region" aria-label="${bcEsc(docKind)} ${bcEsc(hospital)}">` +
      `<header class="cnui-bc-med-head"><span class="cnui-bc-med-title"><i class="cnui-sp cnui-sp-bc-med" aria-hidden="true"></i><b>${bcEsc(docKind)}</b></span><span class="cnui-bc-med-hosp">${bcEsc(hospital)}</span><span class="cnui-bc-med-date">${bcEsc(dateStr)}</span></header>` +
      `${metaRows ? `<div class="cnui-bc-med-meta">${metaRows}</div>` : ''}` +
      `${tableHtml}${paras.length ? `<div class="cnui-bc-med-body">${paras.join('')}</div>` : ''}</section>`;
  }

  function renderBroadcastUI(text) {
    if (typeof text !== 'string' || !BC_QUICK_RE.test(text)) return text;
    const lines = text.replace(/\r\n?/g, '\n').match(/[^\n]*\n|[^\n]+$/g) || [];
    const out = [];
    let inFence = false;

    for (let i = 0; i < lines.length;) {
      const rawLine = lines[i];
      const trimmed = rawLine.trim();
      if (/^```/.test(trimmed)) { inFence = !inFence; out.push(rawLine); i++; continue; }
      if (inFence) { out.push(rawLine); i++; continue; }

      const meta = parseBroadcastHeader(rawLine);
      if (!meta || !enabled('broadcast', meta.cfgKey)) {
        out.push(rawLine);
        i++;
        continue;
      }

      let j = i + 1;
      const bodyLines = [];
      let empty = 0;
      let closedByTag = false;

      while (j < lines.length) {
        const curRaw = lines[j];
        const cur = curRaw.trim();
        if (BC_CLOSE_RE.test(cur)) { j++; closedByTag = true; break; }
        if (/^```/.test(cur)) break;
        if (!cur) {
          empty++;
          if (empty >= 2) break;
          bodyLines.push('');
          j++;
          continue;
        }
        const unwrapped = cnuiUnwrapLine(cur);
        if (isAnyCnuiBlockBoundary(cur) || BC_OTHER_HEADER_RE.test(unwrapped)) break;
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

      if (!bodyLines.some(l => l.trim()) && !closedByTag && meta.subtype !== 'icu') {
        out.push(rawLine);
        i++;
        continue;
      }

      let rendered = null;
      if (meta.cfgKey === 'cctv') rendered = renderCctvBlock(meta, bodyLines);
      else if (meta.cfgKey === 'tvnews') rendered = renderTvNewsBlock(meta, bodyLines);
      else if (meta.cfgKey === 'medical') rendered = renderMedicalBlock(meta, bodyLines);

      if (!rendered) {
        out.push(rawLine);
        i++;
        continue;
      }
      const trailing = lines[j - 1]?.endsWith('\n') ? '\n' : '';
      out.push(rendered + trailing);
      i = j;
    }
    return out.join('');
  }
