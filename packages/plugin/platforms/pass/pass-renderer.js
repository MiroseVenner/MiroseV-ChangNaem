  // Phase 5 Extension Module 3: Pass · Transit · Ticket · Mobile ID · Emergency Alert Renderer
  // transit (Boarding pass, KTX/SRT, KakaoT, Parcel), ticket (Ticketing/Queue/Seatmap, Receipt), mobileid (ID/Student/Employee, Emergency Alert)
  // Pure PNG sprites + Zero-Lag HTML/CSS + formatWithForeignEmbeds() + consumeForeignEmbedLines().
  const psEsc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const psInline = s => formatWithForeignEmbeds(s, seg => psEsc(seg));
  const psText = s => formatWithForeignEmbeds(s, seg => psEsc(seg).replace(/\r?\n/g, '<br>'));

  const PS_PLATFORM_PATTERNS = [
    ['flight', 'transit', /^(?:보딩패스|항공권|탑승권)$/i],
    ['train', 'transit', /^(?:KTX|SRT|승차권|기차표)$/i],
    ['taxi', 'transit', /^(?:카카오\s*T|택시)$/i],
    ['parcel', 'transit', /^(?:택배|배송조회)$/i],
    ['receipt', 'ticket', /^(?:영수증|주문서)$/i],
    ['ticket', 'ticket', /^(?:티켓팅|티켓|예매|인터파크|멜론티켓|영화표|CGV)$/i],
    ['alert', 'mobileid', /^(?:재난문자|긴급재난문자|지진속보)$/i],
    ['mobileid', 'mobileid', /^(?:모바일\s*신분증|신분증|학생증|사원증|출입증)$/i],
  ];

  const PS_QUICK_RE = /[\[［](?:보딩패스|항공권|탑승권|KTX|SRT|승차권|기차표|카카오\s*T|택시|택배|배송조회|티켓팅|티켓|예매|인터파크|멜론티켓|영화표|CGV|영수증|주문서|모바일\s*신분증|신분증|학생증|사원증|출입증|재난문자|긴급재난문자|지진속보)(?:\||｜|]|］)/i;
  const PS_OTHER_HEADER_RE = /^[\[［](?:치지직|CHZZK|SOOP|숲|Twitch|트위치|YouTube|유튜브|Kick|킥|TikTok|틱톡|디시인사이드|아카라이브|에펨코리아|펨코|네이버카페|루리웹|Reddit|4chan|A챤네루|X[|｜]|Twitter[|｜]|인스타그램|Instagram|Patreon|알플레이|Pornhub|OnlyFans|ChatGPT|Gemini|Claude|Grok|Character\.AI|NovelAI|RisuAI|비너스|블라인드|Blind|에브리타임|에타|더쿠|네이트판|판|인벤|보배드림|클리앙|뽐뿌|당근|쿠팡|네이버\s*쇼핑|무신사|카카오톡|라인|텔레그램|버블|디어유|위버스|스레드|블루스카이|네이버\s*블로그|티스토리|브런치|포스타입|픽시브|BOOTH|AO3|note|네이버\s*메일|Gmail|지메일|사내메일|다크웹|기밀문서|나무위키|네이버\s*뉴스|다음\s*뉴스|네이버\s*검색|구글\s*검색|지식iN|스팀|웹툰|넷플릭스|잡플래닛|채용공고|슬랙|노션|GitHub|깃허브|윈도우\s*팝업|맥\s*팝업|터미널|화상통화|멜론|스포티파이|주식|코인|CCTV|TV뉴스|바이탈|처방전)/i;
  const PS_CLOSE_RE = /^\[\/(?:보딩패스|항공권|탑승권|승차권|택배|티켓|영수증|신분증|재난문자|패스)\]$/i;

  function parsePassHeader(line) {
    const clean = cnuiUnwrapLine(line);
    const m = /^(?:\[([^\[\]［］\r\n]+)\]|［([^\[\]［］\r\n]+)］)$/.exec(clean);
    if (!m) return null;
    const raw = (m[1] ?? m[2] ?? '').trim();
    const fields = raw.split(/[|｜]/).map(x => x.trim()).filter(Boolean);
    if (!fields.length) return null;
    const head = fields[0];
    let subtype = null, cfgKey = null;
    for (const [sub, ck, re] of PS_PLATFORM_PATTERNS) {
      if (re.test(head)) { subtype = sub; cfgKey = ck; break; }
    }
    if (!subtype) return null;
    return { subtype, cfgKey, head, fields: fields.slice(1), raw };
  }

  function psParseFields(fields) {
    const opts = {};
    const rest = [];
    let theme = '';
    for (const f of fields) {
      if (/^(?:다크|어두움|dark|night)$/i.test(f)) { theme = 'dark'; continue; }
      if (/^(?:라이트|밝음|화이트|light|day)$/i.test(f)) { theme = 'light'; continue; }
      const kv = /^([^=:：]+?)\s*[=:：]\s*(.+)$/.exec(f);
      if (kv) opts[kv[1].trim().replace(/\s+/g, '').toLowerCase()] = kv[2].trim();
      else rest.push(f);
    }
    return { opts, rest, theme };
  }

  function psSplitRoute(str) {
    const m = /^(.+?)\s*(?:->|→|=>|▶)\s*(.+)$/.exec(String(str || '').trim());
    return m ? [m[1].trim(), m[2].trim()] : null;
  }

  function renderTransitBlock(meta, lines) {
    const { opts, rest, theme } = psParseFields(meta.fields);
    const themeCls = theme === 'dark' ? ' cnui-ps-dark' : '';
    const extraHtml = lines.filter(l => l.trim()).length
      ? `<div class="cnui-ps-notes">${lines.filter(l => l.trim()).map(l => `<div>${psInline(l.replace(/^-\s*/, ''))}</div>`).join('')}</div>`
      : '';

    if (meta.subtype === 'parcel') {
      const carrier = rest[0] || opts['택배사'] || '택배사';
      const tracking = opts['운송장'] || opts['송장'] || rest[1] || '1234-5678-9012';
      const item = opts['상품'] || opts['품목'] || '';
      const stageRaw = opts['단계'] || opts['상태'] || '배송출발';
      const steps = ['집화', '간선상차', '배송출발', '배송완료'];
      let activeIdx = steps.findIndex(st => stageRaw.includes(st));
      if (activeIdx < 0) activeIdx = /완료/.test(stageRaw) ? 3 : /출발|배달/.test(stageRaw) ? 2 : /상차|이동|허브/.test(stageRaw) ? 1 : 0;
      const stepsHtml = steps.map((st, idx) =>
        `<div class="cnui-ps-step${idx < activeIdx ? ' is-done' : ''}${idx === activeIdx ? ' is-now' : ''}"><span class="cnui-ps-dot"></span><span>${st}</span></div>`
      ).join('');
      const tlRows = [];
      for (const ln of lines) {
        const t = ln.trim();
        if (!t) continue;
        const clean = t.replace(/^-\s*/, '');
        const p = clean.split(/\s*[|｜]\s*/);
        if (p.length >= 2) {
          tlRows.push(`<div class="cnui-ps-tl-row"><span class="cnui-ps-tl-t">${psEsc(p[0])}</span><b class="cnui-ps-tl-loc">${psInline(p[1])}</b><span class="cnui-ps-tl-st">${psInline(p.slice(2).join(' · '))}</span></div>`);
        } else {
          tlRows.push(`<div class="cnui-ps-tl-row"><span class="cnui-ps-tl-st">${psInline(clean)}</span></div>`);
        }
      }
      return `<section class="cnui-ps cnui-ps-parcel${themeCls}" aria-label="택배 조회 ${psEsc(carrier)}">` +
        `<header class="cnui-ps-head"><span class="cnui-ps-brand"><i class="cnui-sp cnui-sp-ps-transit" aria-hidden="true"></i><strong>${psEsc(carrier)}</strong></span><span class="cnui-ps-chip">${psEsc(stageRaw)}</span></header>` +
        `<div class="cnui-ps-body">` +
        `<div class="cnui-ps-subbar"><span>운송장 <b>${psEsc(tracking)}</b></span>${item ? `<span>${psInline(item)}</span>` : ''}${opts['기사'] ? `<span>담당 ${psEsc(opts['기사'])}</span>` : ''}</div>` +
        `<div class="cnui-ps-steps">${stepsHtml}</div>` +
        `${tlRows.length ? `<div class="cnui-ps-tl">${tlRows.join('')}</div>` : ''}` +
        `</div></section>`;
    }

    if (meta.subtype === 'taxi') {
      const status = rest[0] || opts['상태'] || '배차완료';
      const route = psSplitRoute(rest[1] || '') || [opts['출발'] || '출발지', opts['도착'] || '도착지'];
      const cells = [
        ['차량', opts['차량'] || opts['번호'] || '중형 택시'],
        ['기사', opts['기사'] || '배정 기사'],
        ['예상 도착', opts['도착시각'] || opts['소요'] || opts['예상'] || '3분 후'],
        ['예상 요금', opts['요금'] || opts['금액'] || '미터기 정산'],
      ];
      return `<section class="cnui-ps cnui-ps-taxi${themeCls}" aria-label="카카오T ${psEsc(status)}">` +
        `<header class="cnui-ps-head"><span class="cnui-ps-brand"><i class="cnui-sp cnui-sp-ps-transit" aria-hidden="true"></i><strong>${psEsc(meta.head)}</strong></span><span class="cnui-ps-chip">${psEsc(status)}</span></header>` +
        `<div class="cnui-ps-body">` +
        `<div class="cnui-ps-route"><strong>${psEsc(route[0])}</strong><span class="cnui-ps-arrow">→</span><strong>${psEsc(route[1])}</strong></div>` +
        `<div class="cnui-ps-grid">${cells.map(([k, v]) => `<div class="cnui-ps-cell"><span>${k}</span><b>${psEsc(v)}</b></div>`).join('')}</div>` +
        `${extraHtml}</div></section>`;
    }

    // Boarding pass or KTX/SRT train ticket
    const isFlight = meta.subtype === 'flight';
    const carrier = rest[0] || (isFlight ? 'AIRLINES' : meta.head.toUpperCase());
    const routePair = psSplitRoute(rest[1] || rest[0] || '') || [opts['출발'] || (isFlight ? 'ICN' : '서울'), opts['도착'] || (isFlight ? 'NRT' : '부산')];
    const code = opts['편명'] || opts['열차'] || (rest[1] && !psSplitRoute(rest[1]) ? rest[1] : (isFlight ? 'KE703' : `${meta.head.toUpperCase()} 105`));
    const status = opts['상태'] || (isFlight ? 'BOARDING' : '승차권');
    const cells = isFlight
      ? [['FLIGHT', code], ['GATE', opts['게이트'] || '24'], ['SEAT', opts['좌석'] || '12A'], ['BOARDING', opts['탑승'] || opts['시각'] || '14:20']]
      : [['열차', code], ['호차', opts['호차'] || '5호차'], ['좌석', opts['좌석'] || '8A'], ['출발', opts['출발시각'] || opts['시각'] || '09:00']];
    if (opts['승객']) cells.push(['승객', opts['승객']]);
    if (opts['도착시각']) cells.push(['도착', opts['도착시각']]);

    return `<section class="cnui-ps cnui-ps-${isFlight ? 'flight' : 'train'}${themeCls}" aria-label="${psEsc(carrier)} ${psEsc(routePair[0])} ${psEsc(routePair[1])}">` +
      `<header class="cnui-ps-head"><span class="cnui-ps-brand"><i class="cnui-sp cnui-sp-ps-transit" aria-hidden="true"></i><strong>${psEsc(carrier)}</strong></span><span class="cnui-ps-chip">${psEsc(status)}</span></header>` +
      `<div class="cnui-ps-body">` +
      `<div class="cnui-ps-route is-hero"><strong>${psEsc(routePair[0])}</strong><span class="cnui-ps-arrow">${isFlight ? '✈' : '→'}</span><strong>${psEsc(routePair[1])}</strong></div>` +
      `<div class="cnui-ps-grid">${cells.map(([k, v]) => `<div class="cnui-ps-cell"><span>${k}</span><b>${psEsc(v)}</b></div>`).join('')}</div>` +
      `${extraHtml}` +
      `<div class="cnui-ps-perf" aria-hidden="true"></div>` +
      `<div class="cnui-ps-barcode" aria-hidden="true"></div>` +
      `<div class="cnui-ps-bcode-txt">${psEsc(code)} · ${psEsc(routePair[0])}-${psEsc(routePair[1])}</div>` +
      `</div></section>`;
  }

  function renderTicketBlock(meta, lines) {
    const { opts, rest, theme } = psParseFields(meta.fields);
    const themeCls = theme === 'dark' ? ' cnui-ps-dark' : '';

    if (meta.subtype === 'receipt') {
      const store = rest[0] || opts['매장'] || opts['상호'] || 'STORE';
      const orderNo = opts['주문번호'] || opts['번호'] || 'A-042';
      const stamp = opts['일시'] || opts['시각'] || '2026-12-13 14:22';
      const pay = opts['결제'] || opts['결제수단'] || '신용카드';
      let total = opts['합계'] || opts['총액'] || '';
      const rows = [];
      for (const ln of lines) {
        const t = ln.trim();
        if (!t) continue;
        const clean = t.replace(/^-\s*/, '');
        const tm = /^(?:합계|총액|결제금액)\s*[:=：]\s*(.+)$/.exec(clean);
        if (tm) { total = tm[1].trim(); continue; }
        const p = clean.split(/\s*[|｜]\s*/);
        if (p.length >= 2) {
          rows.push(`<div class="cnui-ps-rc-row"><span>${psInline(p[0])}</span>${p[2] ? `<span class="cnui-ps-rc-qty">${psEsc(p[1])}</span><b>${psEsc(p[2])}</b>` : `<b>${psEsc(p[1])}</b>`}</div>`);
        } else {
          rows.push(`<div class="cnui-ps-rc-row"><span>${psInline(clean)}</span></div>`);
        }
      }
      return `<section class="cnui-ps cnui-ps-receipt${themeCls}" aria-label="영수증 ${psEsc(store)}">` +
        `<header class="cnui-ps-head"><span class="cnui-ps-brand"><i class="cnui-sp cnui-sp-ps-ticket" aria-hidden="true"></i><strong>${psEsc(store)}</strong></span><span class="cnui-ps-chip">NO. ${psEsc(orderNo)}</span></header>` +
        `<div class="cnui-ps-body">` +
        `<div class="cnui-ps-subbar"><span>${psEsc(stamp)}</span><span>${psEsc(pay)}</span></div>` +
        `<div class="cnui-ps-rc-list">${rows.join('')}</div>` +
        `${total ? `<div class="cnui-ps-rc-total"><span>합계</span><strong>${psEsc(total)}</strong></div>` : ''}` +
        `<div class="cnui-ps-perf" aria-hidden="true"></div>` +
        `<div class="cnui-ps-barcode" aria-hidden="true"></div>` +
        `</div></section>`;
    }

    // Event / Movie / Concert Ticket + optional Queue & Seatmap
    const title = rest[0] || opts['공연'] || opts['제목'] || '공연 예매';
    const cells = [];
    if (opts['일시'] || opts['날짜']) cells.push(['일시', opts['일시'] || opts['날짜']]);
    if (opts['장소'] || opts['극장']) cells.push(['장소', opts['장소'] || opts['극장']]);
    if (opts['좌석'] || opts['구역']) cells.push(['좌석', opts['좌석'] || opts['구역']]);
    if (opts['가격'] || opts['금액']) cells.push(['가격', opts['가격'] || opts['금액']]);
    if (opts['예매번호']) cells.push(['예매번호', opts['예매번호']]);

    const blocks = [];
    for (let idx = 0; idx < lines.length; idx++) {
      const t = String(lines[idx] ?? '').trim();
      if (!t) continue;
      const emb = consumeForeignEmbedLines(lines, idx);
      if (emb) { blocks.push(`<div class="cnui-ps-embed">${emb.raw}</div>`); idx = emb.endIdx; continue; }

      const qm = /^\[대기열\s*[:：]\s*([^\]]+)\]$/.exec(t);
      if (qm) {
        const inner = qm[1].trim();
        const pm = /진행률\s*[:=]\s*(\d{1,3})%?/.exec(inner);
        const pct = pm ? Math.max(0, Math.min(100, Number(pm[1]))) : 58;
        const cleanQ = inner.replace(/\|?\s*진행률\s*[:=]\s*\d{1,3}%?/g, '').trim();
        blocks.push(`<div class="cnui-ps-queue"><div class="cnui-ps-qtop"><b>예매 대기열</b><span>${psEsc(cleanQ)}</span></div><div class="cnui-ps-qtrack"><div class="cnui-ps-qfill" style="width:${pct}%"></div></div></div>`);
        continue;
      }
      const sm = /^\[좌석\s*[:：]\s*([^\]]+)\]$/.exec(t);
      if (sm) {
        const seats = sm[1].split(/[,|｜]/).map(v => v.trim()).filter(Boolean).map(tok => {
          const [id, st = '가능'] = tok.split(/[=:：]/).map(x => x.trim());
          const cls = /선택|내좌석|mine/i.test(st) ? 'is-sel' : /예매|매진|불가|sold/i.test(st) ? 'is-sold' : 'is-open';
          return `<span class="cnui-ps-seat ${cls}">${psEsc(id)}</span>`;
        });
        blocks.push(`<div class="cnui-ps-seatwrap"><div class="cnui-ps-stage">STAGE / SCREEN</div><div class="cnui-ps-seatgrid">${seats.join('')}</div></div>`);
        continue;
      }
      blocks.push(`<div class="cnui-ps-note">${psInline(t.replace(/^-\s*/, ''))}</div>`);
    }

    return `<section class="cnui-ps cnui-ps-ticket${themeCls}" aria-label="${psEsc(meta.head)} ${psEsc(title)}">` +
      `<header class="cnui-ps-head"><span class="cnui-ps-brand"><i class="cnui-sp cnui-sp-ps-ticket" aria-hidden="true"></i><strong>${psEsc(meta.head)}</strong></span><span class="cnui-ps-chip">${psEsc(opts['상태'] || '예매완료')}</span></header>` +
      `<div class="cnui-ps-body">` +
      `<h3 class="cnui-ps-title">${psInline(title)}</h3>` +
      `${cells.length ? `<div class="cnui-ps-grid">${cells.map(([k, v]) => `<div class="cnui-ps-cell"><span>${k}</span><b>${psEsc(v)}</b></div>`).join('')}</div>` : ''}` +
      `${blocks.join('')}` +
      `<div class="cnui-ps-perf" aria-hidden="true"></div>` +
      `<div class="cnui-ps-barcode" aria-hidden="true"></div>` +
      `</div></section>`;
  }

  function renderMobileIdBlock(meta, lines) {
    const { opts, rest, theme } = psParseFields(meta.fields);
    const themeCls = theme === 'dark' ? ' cnui-ps-dark' : '';

    if (meta.subtype === 'alert') {
      const agency = rest[0] || opts['기관'] || opts['발송'] || '행정안전부';
      const level = opts['등급'] || (meta.head.includes('지진') ? '지진속보' : '긴급재난문자');
      const stamp = opts['시각'] || '방금 전';
      const extraChips = [opts['규모'] ? `규모 ${opts['규모']}` : '', opts['진원'] ? `진원 ${opts['진원']}` : ''].filter(Boolean);
      const bodyText = lines.filter(l => l.trim()).join('\n');
      return `<section class="cnui-ps cnui-ps-alert${themeCls}" aria-label="긴급재난문자 ${psEsc(agency)}">` +
        `<header class="cnui-ps-head"><span class="cnui-ps-brand"><i class="cnui-sp cnui-sp-ps-id" aria-hidden="true"></i><strong>⚠ ${psEsc(level)}</strong></span><span class="cnui-ps-chip">${psEsc(stamp)}</span></header>` +
        `<div class="cnui-ps-body">` +
        `<div class="cnui-ps-alert-meta"><b>[${psEsc(agency)}]</b>${extraChips.map(c => `<span class="cnui-ps-achip">${psEsc(c)}</span>`).join('')}</div>` +
        `<div class="cnui-ps-alert-body">${psText(bodyText || '안전 안내 문자입니다.')}</div>` +
        `</div></section>`;
    }

    // PASS / 정부24 / Student ID / Employee ID
    const org = rest[0] || opts['발급'] || opts['소속'] || meta.head;
    const name = opts['이름'] || opts['성명'] || rest[1] || '사용자';
    const verified = opts['상태'] || '본인인증 완료';
    const skip = new Set(['이름', '성명', '상태']);
    const fields = Object.entries(opts).filter(([k]) => !skip.has(k));
    let avatarHtml = `<span class="cnui-ps-id-av">${psEsc(name.slice(0, 1))}</span>`;
    let naiOrd = 0;

    for (let idx = 0; idx < lines.length; idx++) {
      const t = String(lines[idx] ?? '').trim();
      if (!t) continue;
      if (parseCnuiIllustTag(t, { allowLegacy: true })) {
        const slot = renderCnuiIllustSlot(t, {
          platformId: 'mobileid',
          layout: 'inline',
          defaultRatio: 'portrait',
          ordinal: naiOrd++,
          fallbackHtml: () => '',
        });
        if (slot) avatarHtml = `<div class="cnui-ps-id-img">${slot}</div>`;
        continue;
      }
      const emb = consumeForeignEmbedLines(lines, idx);
      if (emb) {
        avatarHtml = `<div class="cnui-ps-id-img">${emb.raw}</div>`;
        idx = emb.endIdx;
        continue;
      }
      const clean = t.replace(/^-\s*/, '');
      const kv = /^([^:：]+?)\s*[:：]\s*(.+)$/.exec(clean);
      if (kv) fields.push([kv[1].trim(), kv[2].trim()]);
    }

    return `<section class="cnui-ps cnui-ps-id${themeCls}" aria-label="${psEsc(meta.head)} ${psEsc(name)}">` +
      `<header class="cnui-ps-head"><span class="cnui-ps-brand"><i class="cnui-sp cnui-sp-ps-id" aria-hidden="true"></i><strong>${psEsc(org)}</strong></span><span class="cnui-ps-verified">✓ ${psEsc(verified)}</span></header>` +
      `<div class="cnui-ps-body">` +
      `<div class="cnui-ps-id-top">${avatarHtml}<div class="cnui-ps-id-info"><h3 class="cnui-ps-title">${psEsc(name)}</h3><div class="cnui-ps-id-fields">${fields.map(([k, v]) => `<div><span>${psEsc(k)}</span><b>${psInline(v)}</b></div>`).join('')}</div></div></div>` +
      `<div class="cnui-ps-id-foot"><div class="cnui-ps-qr" aria-hidden="true"></div><div class="cnui-ps-barcode" aria-hidden="true"></div></div>` +
      `</div></section>`;
  }

  function renderPassUI(text) {
    if (typeof text !== 'string' || !PS_QUICK_RE.test(text)) return text;
    const lines = text.replace(/\r\n?/g, '\n').match(/[^\n]*\n|[^\n]+$/g) || [];
    const out = [];
    for (let i = 0; i < lines.length;) {
      const rawLine = lines[i];
      const meta = parsePassHeader(rawLine);
      if (!meta || !enabled('pass', meta.cfgKey)) {
        out.push(rawLine);
        i++;
        continue;
      }

      let j = i + 1;
      const bodyLines = [];
      let empty = 0;
      while (j < lines.length) {
        const curRaw = lines[j];
        const cur = curRaw.trim();
        if (PS_CLOSE_RE.test(cur)) { j++; break; }
        if (!cur) {
          empty++;
          if (empty >= 2) break;
          bodyLines.push('');
          j++;
          continue;
        }
        const unwrapped = cnuiUnwrapLine(cur);
        if (isAnyCnuiBlockBoundary(cur) || PS_OTHER_HEADER_RE.test(unwrapped)) break;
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

      let rendered = null;
      if (meta.cfgKey === 'transit') rendered = renderTransitBlock(meta, bodyLines);
      else if (meta.cfgKey === 'ticket') rendered = renderTicketBlock(meta, bodyLines);
      else if (meta.cfgKey === 'mobileid') rendered = renderMobileIdBlock(meta, bodyLines);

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
