  // Phase 4 (v0.3.0): Mobile Daily Display Renderer
  // 4 Categories: Lockscreen/Push · Phone/Call Log · Finance(Bank/Transfer/Payment) · Utility(Memo/Calendar/Map/Delivery)
  // Pure PNG sprites + Zero-Lag <details>/<input checkbox> + formatWithForeignEmbeds() + full x-risu- CSS.
  const mobEsc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const mobText = s => formatWithForeignEmbeds(s, seg => mobEsc(seg).replace(/\r?\n/g, '<br>'));
  const mobHash = s => { let h = 2166136261; for (const c of String(s || '')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

  const MOB_HEADER_MAP = [
    ['lockscreen', 'lockscreen', /^(?:잠금\s*화면|Lock\s*Screen|Lockscreen)$/i],
    ['push', 'lockscreen', /^(?:푸시\s*알림|푸시|알림\s*배너|Push|Notification)$/i],
    ['call', 'phone', /^(?:전화|통화|전화\s*수신|전화\s*발신|통화\s*중|Phone|Call)$/i],
    ['calllog', 'phone', /^(?:통화\s*기록|통화\s*목록|최근\s*통화|Call\s*Log)$/i],
    ['bank', 'finance', /^(?:은행|송금|이체|입출금|카드\s*결제|결제\s*알림|결제|토스|카카오뱅크|Bank|Transfer|Payment)$/i],
    ['banklist', 'finance', /^(?:계좌\s*내역|거래\s*내역|은행\s*내역|통장\s*내역|Transactions?)$/i],
    ['memo', 'utility', /^(?:메모|메모장|노트|Memo|Notes?)$/i],
    ['calendar', 'utility', /^(?:캘린더|일정|달력|스케줄|Calendar|Schedule)$/i],
    ['map', 'utility', /^(?:지도|길찾기|내비게이션|내비|경로|Map|Navigation)$/i],
    ['delivery', 'utility', /^(?:배달|배달앱|배민|배달의민족|쿠팡이츠|요기요|Delivery)$/i],
  ];
  const MOB_QUICK_RE = /[\[［](?:잠금\s*화면|Lock\s*Screen|Lockscreen|푸시\s*알림|푸시|알림\s*배너|Push|Notification|전화|통화|전화\s*수신|전화\s*발신|통화\s*중|Phone|Call|통화\s*기록|통화\s*목록|최근\s*통화|Call\s*Log|은행|송금|이체|입출금|카드\s*결제|결제\s*알림|결제|토스|카카오뱅크|Bank|Transfer|Payment|계좌\s*내역|거래\s*내역|은행\s*내역|통장\s*내역|Transactions?|메모|메모장|노트|Memo|Notes?|캘린더|일정|달력|스케줄|Calendar|Schedule|지도|길찾기|내비게이션|내비|경로|Map|Navigation|배달|배달앱|배민|배달의민족|쿠팡이츠|요기요|Delivery)(?:\||｜|]|］)/i;
  const MOB_OTHER_HEADER_RE = /^[\[［](?:치지직|CHZZK|SOOP|숲|Twitch|트위치|YouTube|유튜브|Kick|킥|TikTok|틱톡|디시인사이드|아카라이브|에펨코리아|펨코|네이버카페|루리웹|Reddit|4chan|A챤네루|X[|｜]|Twitter[|｜]|인스타그램|Instagram|Patreon|알플레이|Pornhub|OnlyFans|ChatGPT|Gemini|Claude|Grok|비너스)/i;

  function parseMobileHeader(line) {
    const clean = cnuiUnwrapLine(line);
    const m = /^(?:\[([^\[\]［］\r\n]+)\]|［([^\[\]［］\r\n]+)］)$/.exec(clean);
    if (!m) return null;
    const raw = (m[1] ?? m[2] ?? '').trim();
    const fields = raw.split(/[|｜]/).map(x => x.trim()).filter(Boolean);
    if (!fields.length) return null;
    const head = fields[0];
    let kind = null, cfgKey = null;
    for (const [k, ck, re] of MOB_HEADER_MAP) {
      if (re.test(head)) { kind = k; cfgKey = ck; break; }
    }
    if (!kind) return null;
    return { kind, cfgKey, head, fields: fields.slice(1), raw };
  }

  function mobKV(fields) {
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

  // --- 1. Lockscreen & Push Notifications ---
  function renderLockscreenCard(meta, bodyLines) {
    const { opts, rest, theme } = mobKV(meta.fields);
    let timeStr = opts['시각'] || opts['시간'] || opts['time'] || '';
    let dateStr = opts['날짜'] || opts['date'] || '';
    const battery = opts['배터리'] || opts['battery'] || '84%';
    const carrier = opts['통신사'] || opts['carrier'] || '5G';
    for (const r of rest) {
      if (!timeStr && /^\d{1,2}:\d{2}$/.test(r)) timeStr = r;
      else if (!dateStr) dateStr = r;
    }
    if (!timeStr) timeStr = '09:41';
    if (!dateStr) dateStr = '12월 2일 수요일';

    const items = [];
    let naiBgHtml = '';
    let naiOrd = 0;
    for (const raw of bodyLines) {
      const s = raw.trim();
      if (!s) continue;
      if (parseCnuiIllustTag(s, { allowLegacy: true })) {
        const slotHtml = renderCnuiIllustSlot(s, {
          platformId: 'lockscreen',
          layout: 'bg',
          defaultRatio: 'tall',
          ordinal: naiOrd++,
          fallbackHtml: () => '',
        });
        if (cnuiNaiRuntimeEnabled() && !naiBgHtml) naiBgHtml = slotHtml;
        continue;
      }
      const isStack = s.startsWith('--');
      const cleaned = s.replace(/^--?\s*/, '');
      let app = '알림', stamp = '방금 전', title = '', body = cleaned;
      const appM = /^\[([^\]|]+?)(?:\|([^\]]+))?\]\s*([\s\S]*)$/.exec(cleaned);
      const pipeM = !appM ? /^([^|:\r\n]{1,24})\|([^:\r\n]{1,48})\s*[:：]\s*([\s\S]+)$/.exec(cleaned) : null;
      if (appM) {
        app = appM[1].trim();
        stamp = (appM[2] || '방금 전').trim();
        body = appM[3].trim();
        const colonM = /^([^:：\r\n]{1,36})\s*[:：]\s*([\s\S]+)$/.exec(body);
        if (colonM && !/^https?$/i.test(colonM[1])) {
          title = colonM[1].trim();
          body = colonM[2].trim();
        }
      } else if (pipeM) {
        app = pipeM[1].trim();
        let who = pipeM[2].trim();
        const tm = /^(.+?)\s*\(([^()]{1,20})\)\s*$/.exec(who);
        if (tm) { who = tm[1].trim(); stamp = tm[2].trim(); }
        title = who;
        body = pipeM[3].trim();
      } else {
        const colonM = /^([^:：\r\n]{1,36})\s*[:：]\s*([\s\S]+)$/.exec(body);
        if (colonM && !/^https?$/i.test(colonM[1])) {
          let headPart = colonM[1].trim();
          const tm = /^(.+?)\s*\(([^()]{1,20})\)\s*$/.exec(headPart);
          if (tm) { app = tm[1].trim(); stamp = tm[2].trim(); }
          else title = headPart;
          body = colonM[2].trim();
        }
      }
      if (isStack && items.length) {
        items[items.length - 1].stacked.push({ app, stamp, title, body });
      } else {
        items.push({ app, stamp, title, body, stacked: [] });
      }
    }

    const renderNotif = (it) => {
      const appColors = ['#3b82f6', '#22c55e', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'];
      const bg = appColors[mobHash(it.app) % appColors.length];
      const badge = `<span class="cnui-mob-app-ic" style="background:${bg}" aria-hidden="true">${mobEsc(it.app.slice(0, 1).toUpperCase())}</span>`;
      const core = `<div class="cnui-mob-notif-row">${badge}<div class="cnui-mob-notif-main"><div class="cnui-mob-notif-top"><strong>${mobEsc(it.app)}</strong><small>${mobEsc(it.stamp)}</small></div>${it.title ? `<div class="cnui-mob-notif-title">${mobEsc(it.title)}</div>` : ''}<div class="cnui-mob-notif-body">${mobText(it.body)}</div></div></div>`;
      if (!it.stacked.length) return `<article class="cnui-mob-notif">${core}</article>`;
      const subHtml = it.stacked.map(st => `<div class="cnui-mob-notif-sub"><div class="cnui-mob-notif-top"><strong>${mobEsc(st.title || st.app)}</strong><small>${mobEsc(st.stamp)}</small></div><div class="cnui-mob-notif-body">${mobText(st.body)}</div></div>`).join('');
      return `<article class="cnui-mob-notif cnui-mob-notif-grouped">${core}<details class="cnui-mob-stack" open><summary class="cnui-mob-stack-btn">알림 ${it.stacked.length}개 더 보기</summary><div class="cnui-mob-stack-list">${subHtml}</div></details></article>`;
    };

    const notifsHtml = items.length ? items.map(renderNotif).join('') : '<div class="cnui-mob-empty">새 알림이 없습니다.</div>';
    const themeCls = theme === 'light' ? ' cnui-mob-theme-light' : '';
    const bgCls = naiBgHtml ? ' has-nai-bg' : '';
    return `<section class="cnui-mob cnui-mob-lock${themeCls}${bgCls}" aria-label="잠금화면 알림">${naiBgHtml}` +
      `<div class="cnui-mob-lock-bar"><span>${mobEsc(carrier)}</span><span class="cnui-mob-lock-bat"><i class="cnui-sp cnui-sp-mob-battery" aria-hidden="true"></i>${mobEsc(battery)}</span></div>` +
      `<header class="cnui-mob-lock-hero"><i class="cnui-sp cnui-sp-mob-lock" aria-hidden="true"></i><div class="cnui-mob-lock-date">${mobEsc(dateStr)}</div><div class="cnui-mob-lock-clock">${mobEsc(timeStr)}</div></header>` +
      `<div class="cnui-mob-notif-list">${notifsHtml}</div></section>`;
  }

  function renderPushBanner(meta, bodyLines) {
    const { opts, rest, theme } = mobKV(meta.fields);
    const app = opts['앱'] || opts['app'] || rest[0] || '알림';
    let stamp = opts['시각'] || opts['시간'] || opts['time'] || '';
    let title = opts['제목'] || opts['title'] || '';
    let body = opts['내용'] || opts['body'] || '';
    for (const r of rest.slice(1)) {
      if (!stamp && /(?:방금|분\s*전|시간\s*전|\d{1,2}:\d{2}|now|ago)/i.test(r)) stamp = r;
      else if (bodyLines.length && !title) title = r;
      else if (!body) body = r;
    }
    if (!body && bodyLines.length) {
      const joined = bodyLines.map(l => l.replace(/^-\s*/, '').trim()).filter(Boolean).join('\n');
      const cm = /^([^:：\r\n]{1,36})\s*[:：]\s*([\s\S]+)$/.exec(joined);
      if (cm && !title && !/^https?$/i.test(cm[1])) { title = cm[1].trim(); body = cm[2].trim(); }
      else body = joined;
    } else if (body && !title) {
      const cm = /^([^:：\r\n]{1,36})\s*[:：]\s*([\s\S]+)$/.exec(body);
      if (cm && !/^https?$/i.test(cm[1])) { title = cm[1].trim(); body = cm[2].trim(); }
    }
    if (!body && !title) return null;
    const themeCls = theme === 'light' ? ' cnui-mob-theme-light' : '';
    return `<section class="cnui-mob cnui-mob-push${themeCls}" aria-label="${mobEsc(app)} 푸시 알림">` +
      `<span class="cnui-mob-push-ic"><i class="cnui-sp cnui-sp-mob-bell" aria-hidden="true"></i></span>` +
      `<div class="cnui-mob-push-main"><div class="cnui-mob-notif-top"><strong>${mobEsc(app)}</strong><small>${mobEsc(stamp || '방금 전')}</small></div>${title ? `<div class="cnui-mob-notif-title">${mobEsc(title)}</div>` : ''}<div class="cnui-mob-notif-body">${mobText(body)}</div></div></section>`;
  }

  // --- 2. Phone Call & Call Log ---
  function renderPhoneCallCard(meta, bodyLines) {
    const { opts, rest, theme } = mobKV(meta.fields);
    let state = opts['상태'] || opts['state'] || '';
    if (!state && /수신/.test(meta.head)) state = '수신';
    else if (!state && /발신/.test(meta.head)) state = '발신';
    else if (!state && /통화\s*중/.test(meta.head)) state = '통화중';
    let name = opts['이름'] || opts['상대'] || opts['발신자'] || opts['name'] || '';
    let number = opts['번호'] || opts['전화번호'] || opts['number'] || '';
    let duration = opts['시간'] || opts['통화시간'] || opts['duration'] || '';
    let speaker = false, muted = false;
    for (const r of rest) {
      if (/^(?:수신|착신|incoming|발신|거는\s*중|outgoing|통화중|통화\s*중|active|부재중|missed|종료|통화\s*종료|ended)$/i.test(r)) { state = r; continue; }
      if (/^(?:스피커|speaker)$/i.test(r)) { speaker = true; continue; }
      if (/^(?:음소거|무음|mute|muted)$/i.test(r)) { muted = true; continue; }
      if (!number && /^[\d+\-()\s]{7,20}$/.test(r)) { number = r; continue; }
      if (!duration && /^\d{1,2}:\d{2}(?::\d{2})?$/.test(r)) { duration = r; continue; }
      if (!name) name = r;
    }
    if (!name) name = number || '알 수 없음';
    if (!state) state = duration ? '통화중' : '수신';
    const isIncoming = /수신|착신|incoming/i.test(state);
    const isMissed = /부재중|missed/i.test(state);
    const isEnded = /종료|ended/i.test(state);
    const stateLabel = isMissed ? '부재중 전화' : isEnded ? '통화 종료' : isIncoming ? '수신 전화' : /발신|outgoing/i.test(state) ? '발신 중…' : '통화 중';
    const stateCls = isMissed ? 'is-missed' : isEnded ? 'is-ended' : isIncoming ? 'is-incoming' : 'is-active';

    const logLines = bodyLines.map(l => l.trim()).filter(Boolean).map(l => {
      const mNote = /^\[(?:메모|녹음|요약|Note)\s*[:：]\s*([^\]]+)\]$/i.exec(l);
      if (mNote) return `<div class="cnui-mob-call-note">${mobText(mNote[1])}</div>`;
      const mRow = /^-\s+([^:：\r\n]+)\s*[:：]\s*([\s\S]+)$/.exec(l);
      if (mRow) return `<div class="cnui-mob-call-line"><b>${mobEsc(mRow[1].trim())}</b><span>${mobText(mRow[2].trim())}</span></div>`;
      return `<div class="cnui-mob-call-note">${mobText(l)}</div>`;
    });
    const logHtml = logLines.length
      ? `<details class="cnui-mob-call-log" open><summary class="cnui-mob-call-log-btn">통화 내용 / 메모 (${logLines.length})</summary><div class="cnui-mob-call-log-body">${logLines.join('')}</div></details>`
      : '';

    const actionsHtml = isIncoming
      ? `<div class="cnui-mob-call-btns"><span class="cnui-mob-call-btn is-decline"><span class="cnui-mob-call-ic"><i class="cnui-sp cnui-sp-mob-phone-end" aria-hidden="true"></i></span><b>거절</b></span><span class="cnui-mob-call-btn is-accept"><span class="cnui-mob-call-ic"><i class="cnui-sp cnui-sp-mob-phone-in" aria-hidden="true"></i></span><b>응답</b></span></div>`
      : `<div class="cnui-mob-call-btns"><span class="cnui-mob-call-btn${muted ? ' is-on' : ''}"><span class="cnui-mob-call-ic"><i class="cnui-sp cnui-sp-mob-mute" aria-hidden="true"></i></span><b>음소거</b></span><span class="cnui-mob-call-btn${speaker ? ' is-on' : ''}"><span class="cnui-mob-call-ic"><i class="cnui-sp cnui-sp-mob-speaker" aria-hidden="true"></i></span><b>스피커</b></span><span class="cnui-mob-call-btn is-decline"><span class="cnui-mob-call-ic"><i class="cnui-sp cnui-sp-mob-phone-end" aria-hidden="true"></i></span><b>종료</b></span></div>`;

    const themeCls = theme === 'light' ? ' cnui-mob-theme-light' : '';
    return `<section class="cnui-mob cnui-mob-call ${stateCls}${themeCls}" aria-label="${mobEsc(name)} ${mobEsc(stateLabel)}">` +
      `<div class="cnui-mob-call-top"><span class="cnui-mob-call-pill">${mobEsc(stateLabel)}</span>${duration ? `<span class="cnui-mob-call-timer">${mobEsc(duration)}</span>` : ''}</div>` +
      `<div class="cnui-mob-call-who"><span class="cnui-mob-call-av" aria-hidden="true">${mobEsc(name.slice(0, 1).toUpperCase())}</span><strong>${mobEsc(name)}</strong>${number ? `<small>${mobEsc(number)}</small>` : ''}</div>` +
      `${logHtml}${actionsHtml}</section>`;
  }

  function renderCallLogCard(meta, bodyLines) {
    const { rest, theme } = mobKV(meta.fields);
    const title = rest[0] || '최근 통화';
    const rows = [];
    for (const raw of bodyLines) {
      const s = raw.trim().replace(/^-\s*/, '');
      if (!s) continue;
      const parts = s.split('|').map(x => x.trim()).filter(Boolean);
      let dir = '수신', who = '', when = '', dur = '';
      if (parts.length >= 2) {
        if (/^(?:부재중|수신|발신|착신|거절|missed|in|out|incoming|outgoing)$/i.test(parts[0])) {
          dir = parts[0]; who = parts[1] || ''; when = parts[2] || ''; dur = parts[3] || '';
        } else {
          who = parts[0]; dir = parts[1]; when = parts[2] || ''; dur = parts[3] || '';
        }
      } else {
        const cm = /^([^:：\r\n]+?)\s*[:：]\s*(.+)$/.exec(s);
        if (!cm) continue;
        who = cm[1].trim();
        const rhs = cm[2].trim();
        if (/부재중|missed/i.test(who + rhs)) dir = '부재중';
        else if (/발신|outgoing/i.test(who + rhs)) dir = '발신';
        when = rhs;
      }
      if (!who) continue;
      const isMissed = /부재중|거절|missed/i.test(dir);
      const isOut = /발신|out/i.test(dir);
      const icon = isMissed ? 'mob-phone-missed' : isOut ? 'mob-phone-out' : 'mob-phone-in';
      rows.push(`<div class="cnui-mob-clog-row${isMissed ? ' is-missed' : ''}"><i class="cnui-sp cnui-sp-${icon}" aria-hidden="true"></i><div class="cnui-mob-clog-info"><strong>${mobEsc(who)}</strong><small>${mobEsc(dir)}${dur ? ' · ' + mobEsc(dur) : ''}</small></div><span class="cnui-mob-clog-time">${mobEsc(when)}</span></div>`);
    }
    if (!rows.length) return null;
    const themeCls = theme === 'light' ? ' cnui-mob-theme-light' : '';
    return `<section class="cnui-mob cnui-mob-clog${themeCls}" aria-label="통화 기록"><header class="cnui-mob-card-head"><i class="cnui-sp cnui-sp-mob-phone-in" aria-hidden="true"></i><strong>${mobEsc(title)}</strong><small>${rows.length}건</small></header><div class="cnui-mob-clog-list">${rows.join('')}</div></section>`;
  }

  // --- 3. Finance (Bank / Transfer / Card Payment / Statement) ---
  function renderBankCard(meta, bodyLines) {
    const { opts, rest, theme } = mobKV(meta.fields);
    let bank = opts['은행'] || opts['카드'] || opts['기관'] || opts['bank'] || '';
    if (!bank && /^(?:토스|카카오뱅크)$/i.test(meta.head)) bank = meta.head;
    let action = opts['유형'] || opts['구분'] || opts['종류'] || opts['type'] || '';
    if (!action && /^(?:송금|이체|결제|카드\s*결제)$/i.test(meta.head)) action = meta.head;
    let amount = opts['금액'] || opts['amount'] || '';
    let peer = opts['상대'] || opts['가맹점'] || opts['받는분'] || opts['보낸분'] || opts['내역'] || opts['peer'] || '';
    let balance = opts['잔액'] || opts['balance'] || '';
    let stamp = opts['시각'] || opts['시간'] || opts['일시'] || opts['time'] || '';
    let account = opts['계좌'] || opts['카드번호'] || opts['account'] || '';
    let memo = opts['메모'] || opts['적요'] || opts['memo'] || '';

    for (const r of rest) {
      if (!action && /^(?:입금(?:완료)?|출금(?:완료)?|이체(?:완료)?|송금(?:완료)?|결제(?:완료)?|승인(?:완료)?|취소|환불|deposit|withdraw|transfer|payment)$/i.test(r)) { action = r; continue; }
      if (!amount && /[+\-₩$€¥]?\s*[\d,]+(?:\.\d+)?\s*(?:원|KRW|USD|달러|엔|유로)?$/.test(r) && /\d/.test(r)) { amount = r; continue; }
      if (!bank) { bank = r; continue; }
      if (!peer) { peer = r; continue; }
      if (!stamp) { stamp = r; }
    }
    const extraNotes = [];
    for (const raw of bodyLines) {
      const s = raw.trim().replace(/^-\s*/, '');
      if (!s) continue;
      const kv = /^([^:：=]+?)\s*[:：=]\s*([\s\S]+)$/.exec(s);
      if (kv) {
        const k = kv[1].trim().replace(/\s+/g, '');
        const v = kv[2].trim();
        if (/^(?:금액|결제금액|이체금액)$/.test(k) && !amount) amount = v;
        else if (/^(?:잔액|남은잔액)$/.test(k) && !balance) balance = v;
        else if (/^(?:상대|대상|거래대상|가맹점|받는분|보낸분|내역)$/.test(k) && !peer) peer = v;
        else if (/^(?:계좌|카드)$/.test(k) && !account) account = v;
        else if (/^(?:시각|일시|시간)$/.test(k) && !stamp) stamp = v;
        else if (/^(?:메모|적요)$/.test(k) && !memo) memo = v;
        else extraNotes.push([kv[1].trim(), v]);
      } else {
        extraNotes.push(['안내', s]);
      }
    }
    if (!bank) bank = '모바일 뱅킹';
    if (!action) action = '알림';
    const isIn = /입금|환불|취소|deposit/i.test(action);
    const isPay = /결제|승인|카드|payment/i.test(action);
    const toneCls = isIn ? 'is-in' : isPay ? 'is-pay' : 'is-out';
    const sign = amount && !/^[+\-]/.test(amount) ? (isIn ? '+' : '-') : '';
    const icon = isPay ? 'mob-card' : 'mob-bank';
    const details = [
      peer ? `<div class="cnui-mob-kv"><span>${isPay ? '가맹점' : '거래 상대'}</span><b>${mobEsc(peer)}</b></div>` : '',
      account ? `<div class="cnui-mob-kv"><span>${isPay ? '결제 수단' : '계좌'}</span><b>${mobEsc(account)}</b></div>` : '',
      balance ? `<div class="cnui-mob-kv"><span>거래 후 잔액</span><b>${mobEsc(balance)}</b></div>` : '',
      memo ? `<div class="cnui-mob-kv"><span>메모</span><b>${mobText(memo)}</b></div>` : '',
      ...extraNotes.map(([k, v]) => `<div class="cnui-mob-kv"><span>${mobEsc(k)}</span><b>${mobText(v)}</b></div>`),
    ].filter(Boolean).join('');
    const themeCls = theme === 'light' ? ' cnui-mob-theme-light' : '';
    return `<section class="cnui-mob cnui-mob-bank ${toneCls}${themeCls}" aria-label="${mobEsc(bank)} ${mobEsc(action)}">` +
      `<header class="cnui-mob-card-head"><i class="cnui-sp cnui-sp-${icon}" aria-hidden="true"></i><strong>${mobEsc(bank)}</strong><span class="cnui-mob-bank-tag">${mobEsc(action)}</span>${stamp ? `<small>${mobEsc(stamp)}</small>` : ''}</header>` +
      `<div class="cnui-mob-bank-hero">${amount ? `<div class="cnui-mob-bank-amt">${mobEsc(sign + amount)}</div>` : ''}${peer && !details ? `<div class="cnui-mob-bank-sub">${mobEsc(peer)}</div>` : ''}</div>` +
      `${details ? `<div class="cnui-mob-kv-list">${details}</div>` : ''}</section>`;
  }

  function renderBankListCard(meta, bodyLines) {
    const { opts, rest, theme } = mobKV(meta.fields);
    const bank = opts['은행'] || rest[0] || '계좌 거래내역';
    const account = opts['계좌'] || rest[1] || '';
    const balance = opts['잔액'] || '';
    const rows = [];
    for (const raw of bodyLines) {
      const s = raw.trim().replace(/^-\s*/, '');
      if (!s) continue;
      const parts = s.split('|').map(x => x.trim()).filter(Boolean);
      if (parts.length < 2) continue;
      let kind = '출금', desc = '', amt = '', when = '', bal = '';
      if (/^(?:입금|출금|이체|송금|결제|취소|환불)$/i.test(parts[0])) {
        kind = parts[0]; desc = parts[1] || ''; amt = parts[2] || ''; when = parts[3] || ''; bal = parts[4] || '';
      } else if (parts.length >= 3 && /^(?:\d{1,4}[./-]\d{1,2}|\d{1,2}:\d{2}|오늘|어제)/.test(parts[0]) && /^[+-]|원$/.test(parts[2])) {
        when = parts[0]; desc = parts[1] || ''; amt = parts[2] || ''; bal = parts[3] || '';
        const note = parts[4] || '';
        kind = /^\+/.test(amt) ? '입금' : (note || '출금');
        if (note && /^\+/.test(amt)) when = `${when} · ${note}`;
      } else {
        desc = parts[0]; amt = parts[1] || ''; when = parts[2] || ''; bal = parts[3] || '';
        if (/^\+/.test(amt)) kind = '입금';
      }
      const isIn = /입금|환불|취소|\+/.test(kind + amt);
      rows.push(`<div class="cnui-mob-tx-row"><div class="cnui-mob-tx-left"><strong>${mobEsc(desc)}</strong><small>${mobEsc(kind)}${when ? ' · ' + mobEsc(when) : ''}</small></div><div class="cnui-mob-tx-right"><b class="${isIn ? 'is-in' : 'is-out'}">${mobEsc(amt)}</b>${bal ? `<small>잔액 ${mobEsc(bal)}</small>` : ''}</div></div>`);
    }
    if (!rows.length) return null;
    const themeCls = theme === 'light' ? ' cnui-mob-theme-light' : '';
    return `<section class="cnui-mob cnui-mob-banklist${themeCls}" aria-label="${mobEsc(bank)} 거래내역">` +
      `<header class="cnui-mob-card-head"><i class="cnui-sp cnui-sp-mob-bank" aria-hidden="true"></i><strong>${mobEsc(bank)}</strong>${account ? `<small>${mobEsc(account)}</small>` : ''}</header>` +
      `${balance ? `<div class="cnui-mob-bal-bar"><span>현재 잔액</span><strong>${mobEsc(balance)}</strong></div>` : ''}` +
      `<div class="cnui-mob-tx-list">${rows.join('')}</div></section>`;
  }

  // --- 4. Utility (Memo / Calendar / Map / Delivery) ---
  function renderMemoCard(meta, bodyLines) {
    const { opts, rest, theme } = mobKV(meta.fields);
    const title = opts['제목'] || opts['title'] || rest[0] || '메모';
    const stamp = opts['시각'] || opts['날짜'] || opts['시간'] || rest[1] || '';
    const folder = opts['폴더'] || opts['카테고리'] || '메모';
    const htmlRows = [];
    for (const raw of bodyLines) {
      const s = raw.trimEnd();
      if (!s.trim()) { htmlRows.push('<div class="cnui-mob-memo-gap"></div>'); continue; }
      const chk = /^-\s*\[([xX✓v\s]?)\]\s*([\s\S]+)$/.exec(s.trim());
      if (chk) {
        const done = /[xX✓v]/.test(chk[1]);
        htmlRows.push(`<label class="cnui-mob-check"><input type="checkbox"${done ? ' checked' : ''}><span>${mobText(chk[2].trim())}</span></label>`);
      } else {
        htmlRows.push(`<div class="cnui-mob-memo-p">${mobText(s)}</div>`);
      }
    }
    if (!htmlRows.length) return null;
    const themeCls = theme === 'dark' ? ' cnui-mob-theme-dark' : '';
    return `<section class="cnui-mob cnui-mob-memo${themeCls}" aria-label="메모: ${mobEsc(title)}">` +
      `<header class="cnui-mob-memo-head"><span class="cnui-mob-memo-folder"><i class="cnui-sp cnui-sp-mob-memo" aria-hidden="true"></i>${mobEsc(folder)}</span>${stamp ? `<small>${mobEsc(stamp)}</small>` : ''}</header>` +
      `<h3 class="cnui-mob-memo-title">${mobEsc(title)}</h3><div class="cnui-mob-memo-body">${htmlRows.join('')}</div></section>`;
  }

  function renderCalendarCard(meta, bodyLines) {
    const { opts, rest, theme } = mobKV(meta.fields);
    const dateLabel = opts['날짜'] || opts['date'] || rest[0] || '오늘 일정';
    const subTitle = opts['제목'] || rest[1] || '캘린더';
    const events = [];
    for (const raw of bodyLines) {
      const s = raw.trim().replace(/^-\s*/, '');
      if (!s) continue;
      const parts = s.split('|').map(x => x.trim()).filter(Boolean);
      let time = '', title = '', loc = '', alert = '';
      if (parts.length >= 2) {
        time = parts[0];
        title = parts[1];
        for (const extra of parts.slice(2)) {
          const kv = /^([^=:：]+)[=:：](.+)$/.exec(extra);
          if (kv) {
            if (/장소|위치|loc/i.test(kv[1])) loc = kv[2].trim();
            else if (/알림|alert/i.test(kv[1])) alert = kv[2].trim();
          } else if (!loc) loc = extra;
        }
      } else {
        const cm = /^(\d{1,2}:\d{2}(?:\s*[~\-]\s*\d{1,2}:\d{2})?|종일)\s*[:：]?\s*(.+)$/.exec(s);
        if (cm) { time = cm[1]; title = cm[2].trim(); }
        else { title = s; }
      }
      if (!title) continue;
      events.push(`<div class="cnui-mob-cal-item"><span class="cnui-mob-cal-time">${mobEsc(time || '일정')}</span><div class="cnui-mob-cal-main"><strong>${mobText(title)}</strong>${(loc || alert) ? `<div class="cnui-mob-cal-meta">${loc ? `<span>📍 ${mobEsc(loc)}</span>` : ''}${alert ? `<span>🔔 ${mobEsc(alert)}</span>` : ''}</div>` : ''}</div></div>`);
    }
    if (!events.length) return null;
    const themeCls = theme === 'light' ? ' cnui-mob-theme-light' : '';
    return `<section class="cnui-mob cnui-mob-cal${themeCls}" aria-label="캘린더 ${mobEsc(dateLabel)}">` +
      `<header class="cnui-mob-card-head"><i class="cnui-sp cnui-sp-mob-calendar" aria-hidden="true"></i><strong>${mobEsc(dateLabel)}</strong><small>${mobEsc(subTitle)}</small></header>` +
      `<div class="cnui-mob-cal-list">${events.join('')}</div></section>`;
  }

  function renderMapCard(meta, bodyLines) {
    const { opts, rest, theme } = mobKV(meta.fields);
    let route = opts['경로'] || opts['route'] || '';
    let mode = opts['수단'] || opts['이동'] || opts['mode'] || '';
    const eta = opts['소요'] || opts['시간'] || opts['eta'] || '';
    const dist = opts['거리'] || opts['distance'] || '';
    const fare = opts['요금'] || opts['비용'] || opts['fare'] || '';
    for (const r of rest) {
      if (!mode && /^(?:도보|걷기|지하철|버스|대중교통|차량|자동차|택시|자전거|walk|transit|drive)$/i.test(r)) { mode = r; continue; }
      if (!route) route = r;
    }
    if (!route) route = '경로 안내';
    const steps = bodyLines.map(l => l.trim().replace(/^-\s*/, '')).filter(Boolean).map((s, idx) => {
      if (s.includes('|')) {
        const ps = s.split('|').map(x => x.trim()).filter(Boolean);
        if (ps.length >= 2) {
          return `<div class="cnui-mob-map-step"><span class="cnui-mob-map-num">${idx + 1}</span><div><b>${mobEsc(ps[0])}</b><p>${mobText(ps[1])}</p>${ps[2] ? `<small class="cnui-mob-map-meta">${mobEsc(ps.slice(2).join(' · '))}</small>` : ''}</div></div>`;
        }
      }
      const cm = /^([^:：\r\n]{1,32})\s*[:：]\s*([\s\S]+)$/.exec(s);
      if (cm) return `<div class="cnui-mob-map-step"><span class="cnui-mob-map-num">${idx + 1}</span><div><b>${mobEsc(cm[1].trim())}</b><p>${mobText(cm[2].trim())}</p></div></div>`;
      return `<div class="cnui-mob-map-step"><span class="cnui-mob-map-num">${idx + 1}</span><div><p>${mobText(s)}</p></div></div>`;
    });
    const chips = [
      mode ? `<span class="cnui-mob-chip">${mobEsc(mode)}</span>` : '',
      eta ? `<span class="cnui-mob-chip is-accent">${mobEsc(eta)}</span>` : '',
      dist ? `<span class="cnui-mob-chip">${mobEsc(dist)}</span>` : '',
      fare ? `<span class="cnui-mob-chip">${mobEsc(fare)}</span>` : '',
    ].filter(Boolean).join('');
    const themeCls = theme === 'light' ? ' cnui-mob-theme-light' : '';
    return `<section class="cnui-mob cnui-mob-map${themeCls}" aria-label="지도 경로 ${mobEsc(route)}">` +
      `<header class="cnui-mob-card-head"><i class="cnui-sp cnui-sp-mob-map-pin" aria-hidden="true"></i><strong>${mobEsc(route)}</strong></header>` +
      `${chips ? `<div class="cnui-mob-chip-row">${chips}</div>` : ''}` +
      `${steps.length ? `<div class="cnui-mob-map-steps">${steps.join('')}</div>` : ''}</section>`;
  }

  function renderDeliveryCard(meta, bodyLines) {
    const { opts, rest, theme } = mobKV(meta.fields);
    let app = opts['앱'] || (/^(?:배민|배달의민족|쿠팡이츠|요기요)$/i.test(meta.head) ? meta.head : '');
    let store = opts['가게'] || opts['매장'] || opts['store'] || '';
    let status = opts['상태'] || opts['status'] || '';
    const eta = opts['도착'] || opts['예상'] || opts['시간'] || opts['eta'] || '';
    const total = opts['금액'] || opts['결제금액'] || opts['총액'] || opts['price'] || '';
    for (const r of rest) {
      if (!app && /^(?:배민|배달의민족|쿠팡이츠|요기요|땡겨요)$/i.test(r)) { app = r; continue; }
      if (!status && /^(?:주문\s*접수|조리\s*중|배달\s*중|픽업\s*완료|배달\s*완료)$/i.test(r)) { status = r; continue; }
      if (!store) store = r;
    }
    if (!app) app = '배달앱';
    if (!store) store = '주문 매장';
    if (!status) status = '배달중';
    const stageIdx = /완료/.test(status) ? 3 : /배달\s*중|픽업/.test(status) ? 2 : /조리/.test(status) ? 1 : 0;
    const stages = ['주문접수', '조리중', '배달중', '배달완료'];
    const trackHtml = `<div class="cnui-mob-deliv-track">${stages.map((st, i) => `<span class="cnui-mob-deliv-st${i <= stageIdx ? ' is-done' : ''}${i === stageIdx ? ' is-now' : ''}">${st}</span>`).join('')}</div>`;

    const menuRows = [];
    const notes = [];
    for (const raw of bodyLines) {
      const s = raw.trim();
      if (!s) continue;
      const bNote = /^\[(요청사항|배달주소|주소|라이더|안내)\s*[:：]\s*([^\]]+)\]$/i.exec(s);
      if (bNote) { notes.push([bNote[1], bNote[2].trim()]); continue; }
      const pipeItem = /^-\s+([^|\r\n]+?)\s*\|\s*([^\r\n]+)$/.exec(s);
      if (pipeItem) { menuRows.push(`<div class="cnui-mob-kv"><span>${mobEsc(pipeItem[1].trim())}</span><b>${mobText(pipeItem[2].trim())}</b></div>`); continue; }
      const itemM = /^-\s+([^:：\r\n]+)\s*[:：]\s*([\s\S]+)$/.exec(s);
      if (itemM) menuRows.push(`<div class="cnui-mob-kv"><span>${mobEsc(itemM[1].trim())}</span><b>${mobText(itemM[2].trim())}</b></div>`);
      else if (s.startsWith('-')) menuRows.push(`<div class="cnui-mob-kv"><span>${mobText(s.replace(/^-\s*/, ''))}</span></div>`);
      else notes.push(['안내', s]);
    }
    const notesHtml = notes.map(([k, v]) => `<div class="cnui-mob-deliv-note"><b>${mobEsc(k)}</b><span>${mobText(v)}</span></div>`).join('');
    const themeCls = theme === 'light' ? ' cnui-mob-theme-light' : '';
    return `<section class="cnui-mob cnui-mob-deliv${themeCls}" aria-label="${mobEsc(app)} ${mobEsc(store)}">` +
      `<header class="cnui-mob-card-head"><i class="cnui-sp cnui-sp-mob-delivery" aria-hidden="true"></i><strong>${mobEsc(store)}</strong><small>${mobEsc(app)}</small></header>` +
      `<div class="cnui-mob-deliv-status"><strong>${mobEsc(status)}</strong>${eta ? `<span>도착 예정 ${mobEsc(eta)}</span>` : ''}${total ? `<b>${mobEsc(total)}</b>` : ''}</div>` +
      `${trackHtml}${menuRows.length ? `<div class="cnui-mob-kv-list">${menuRows.join('')}</div>` : ''}${notesHtml}</section>`;
  }

  function renderMobileBlock(meta, bodyLines) {
    if (meta.kind === 'lockscreen') return renderLockscreenCard(meta, bodyLines);
    if (meta.kind === 'push') return renderPushBanner(meta, bodyLines);
    if (meta.kind === 'call') return renderPhoneCallCard(meta, bodyLines);
    if (meta.kind === 'calllog') return renderCallLogCard(meta, bodyLines);
    if (meta.kind === 'bank') return renderBankCard(meta, bodyLines);
    if (meta.kind === 'banklist') return renderBankListCard(meta, bodyLines);
    if (meta.kind === 'memo') return renderMemoCard(meta, bodyLines);
    if (meta.kind === 'calendar') return renderCalendarCard(meta, bodyLines);
    if (meta.kind === 'map') return renderMapCard(meta, bodyLines);
    if (meta.kind === 'delivery') return renderDeliveryCard(meta, bodyLines);
    return null;
  }

  function renderMobileUI(text) {
    if (typeof text !== 'string' || !/[\[［]/.test(text) || !MOB_QUICK_RE.test(text)) return text;
    const lines = text.replace(/\r\n?/g, '\n').match(/[^\n]*\n|[^\n]+$/g) || [];
    const out = [];
    const isMobRow = s => /^--?\s+/.test(s) || /^\[(?:메모|녹음|요약|Note|요청사항|배달주소|주소|라이더|안내)\s*[:：]/i.test(s) || !!parseCnuiIllustTag(s, { allowLegacy: true });
    for (let i = 0; i < lines.length;) {
      const meta = parseMobileHeader(lines[i]);
      if (!meta || !enabled('mobile', meta.cfgKey)) {
        out.push(lines[i++]);
        continue;
      }
      let j = i + 1;
      const bodyLines = [];
      let empty = 0;
      let doubleSpaced = false;
      const isMemo = meta.kind === 'memo';
      const isPush = meta.kind === 'push';
      const allowSolo = isPush || meta.kind === 'call' || meta.kind === 'bank' || meta.kind === 'map' || meta.kind === 'delivery' || meta.kind === 'lockscreen';
      while (j < lines.length) {
        const rawTrim = lines[j].trim();
        if (!rawTrim) {
          empty++;
          if (j === i + 1 && empty === 1) doubleSpaced = true;
          if (empty === 1 && j + 1 < lines.length) {
            const peekRaw = lines[j + 1].trim();
            const peek = cnuiUnwrapLine(peekRaw);
            if (peek && !/^#{1,6}\s+|^-{3,}$|^```/.test(peek) && !isAnyCnuiBlockBoundary(peekRaw) && !MOB_OTHER_HEADER_RE.test(peek)) {
              if (isMobRow(peek) || ((isMemo || isPush) && (doubleSpaced || bodyLines.length === 0 || consumeForeignEmbedLines(lines, j + 1)))) {
                if (isMemo) bodyLines.push('');
                j++;
                continue;
              }
            }
          }
          break;
        }
        const cur = cnuiUnwrapLine(rawTrim);
        if (isAnyCnuiBlockBoundary(rawTrim) || MOB_OTHER_HEADER_RE.test(cur)) break;
        const isItem = isMobRow(cur);
        if (isItem || isMemo || isPush) {
          if (isMemo) {
            const emb = consumeForeignEmbedLines(lines, j);
            if (emb) {
              empty = 0;
              bodyLines.push(emb.raw);
              j = emb.endIdx + 1;
              continue;
            }
          }
          empty = 0;
          bodyLines.push(isItem || cur !== rawTrim ? cur : lines[j].replace(/[\r\n]+$/, ''));
          j++;
          continue;
        }
        if (bodyLines.length) {
          const emb = consumeForeignEmbedLines(lines, j);
          if (emb) {
            const nextCur = cnuiUnwrapLine(lines[emb.endIdx + 1] || '');
            if (nextCur && /^--?\s+/.test(nextCur)) {
              bodyLines[bodyLines.length - 1] += '\n' + emb.raw;
              j = emb.endIdx + 1;
              continue;
            }
          }
        }
        break;
      }
      while (bodyLines.length && !bodyLines[bodyLines.length - 1].trim()) bodyLines.pop();
      if (!bodyLines.length && !allowSolo) {
        out.push(lines[i++]);
        continue;
      }
      const rendered = renderMobileBlock(meta, bodyLines);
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
