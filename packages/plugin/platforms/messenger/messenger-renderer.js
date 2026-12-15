  // Shared Messenger Engine (Phase 2 v0.1.5.0 + Phase 1.9-B v0.1.7.0):
  // LINE, Telegram, iOS Messages, Android One UI, KakaoTalk, Discord, WhatsApp, Instagram DM, X DM, General Messenger.
  // Distinguishes 1:1 (DM) vs Group/Channel rooms and branches message timestamps using header YYMMDD HH:mm:ss vs 24h window.
  const MSG_PLATFORM_PATTERNS = [
    ['line', /^(?:라인|네이버\s*라인|LINE)$/i, 'messenger', 'line'],
    ['telegram', /^(?:텔레그램|Telegram|TG)$/i, 'messenger', 'telegram'],
    ['iosmsg', /^(?:iOS\s*문자|아이폰\s*문자|아이메시지|iMessage|애플\s*문자|iOS\s*Messages|SMS\(iOS\))$/i, 'messenger', 'iosmsg'],
    ['androidmsg', /^(?:안드로이드\s*문자|갤럭시\s*문자|삼성\s*문자|원유아이\s*문자|Android\s*문자|Android\s*Messages|Samsung\s*Messages|문자메시지|문자)$/i, 'messenger', 'androidmsg'],
    ['kakao', /^(?:카카오톡|카톡|KakaoTalk|Kakao|메신저)$/i, 'messenger', 'kakao'],
    ['discord', /^(?:Discord|디스코드|디코|Discord\s*DM)$/i, 'messenger', 'discord'],
    ['whatsapp', /^(?:WhatsApp|왓츠앱|와츠앱)$/i, 'messenger', 'whatsapp'],
    ['instagramdm', /^(?:인스타그램\s*DM|인스타\s*DM|Instagram\s*DM|IG\s*DM)$/i, 'messenger', 'instagramdm'],
    ['xdm', /^(?:X\s*DM|트위터\s*DM|Twitter\s*DM)$/i, 'messenger', 'xdm'],
    ['karrotchat', /^(?:당근\s*채팅|당근\s*톡|Karrot\s*Chat)$/i, 'messenger', 'karrotchat'],
    ['bubble', /^(?:버블|디어유\s*버블|DearU\s*bubble|bubble)$/i, 'messenger', 'bubble'],
    ['general', /^(?:일반\s*메신저|가상\s*메신저|Messenger)$/i, 'messenger', 'general'],
  ];

  function parseMsgDateStr(raw) {
    const s = String(raw || '').trim();
    if (!s) return null;
    // YYMMDD HH:mm(:ss)?
    let m = /^(\d{2})(\d{2})(\d{2})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(s);
    if (m) {
      const y = 2000 + Number(m[1]), mo = Number(m[2]) - 1, d = Number(m[3]);
      const h = Number(m[4]), mi = Number(m[5]), sec = Number(m[6] || 0);
      const ts = new Date(y, mo, d, h, mi, sec).getTime();
      if (!Number.isNaN(ts) && mo >= 0 && mo <= 11 && d >= 1 && d <= 31 && h <= 23 && mi <= 59 && sec <= 59) {
        return { ts, year2: m[1], month: m[2], day: m[3], hhmm: `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}`, raw: s };
      }
    }
    // YYYY-MM-DD HH:mm(:ss)? or YY.MM.DD HH:mm(:ss)?
    m = /^(\d{2,4})[-./](\d{1,2})[-./](\d{1,2})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(s);
    if (m) {
      const yFull = m[1].length === 2 ? 2000 + Number(m[1]) : Number(m[1]);
      const mo = Number(m[2]) - 1, d = Number(m[3]);
      const h = Number(m[4]), mi = Number(m[5]), sec = Number(m[6] || 0);
      const ts = new Date(yFull, mo, d, h, mi, sec).getTime();
      if (!Number.isNaN(ts) && mo >= 0 && mo <= 11 && d >= 1 && d <= 31 && h <= 23 && mi <= 59 && sec <= 59) {
        return {
          ts,
          year2: String(yFull).slice(-2).padStart(2, '0'),
          month: String(mo + 1).padStart(2, '0'),
          day: String(d).padStart(2, '0'),
          hhmm: `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}`,
          raw: s,
        };
      }
    }
    return null;
  }

  function parseMessengerHeader(line) {
    const trimmed = String(line || '').trim();
    const box = /^\[([^\[\]\r\n]+)\]$/.exec(trimmed);
    if (!box) return null;
    const fields = box[1].split('|').map((v) => v.trim()).filter(Boolean);
    if (!fields.length) return null;
    const headRaw = fields[0];
    let platform = null, cfgKey = null;
    for (const [id, re, _grp, key] of MSG_PLATFORM_PATTERNS) {
      if (re.test(headRaw)) { platform = id; cfgKey = key; break; }
    }
    if (!platform) return null;

    let roomMode = 'auto'; // 'auto' | 'dm' | 'group' | 'channel'
    let title = '';
    let memberCount = null;
    let theme = (platform === 'line' || platform === 'kakao' || platform === 'karrotchat' || platform === 'bubble') ? 'light' : 'dark';
    let protocol = platform === 'iosmsg' ? 'imessage' : 'default';
    let liveOverride = false;
    let headerClock = null;
    let refClock = null;
    let deal = null;
    let bubbleMeta = null;
    if (platform === 'discord' && /dm$/i.test(headRaw)) roomMode = 'dm';

    for (const token of fields.slice(1)) {
      if (/^(?:개인|1:1|1대1|dm)$/i.test(token)) { roomMode = 'dm'; continue; }
      if (/^(?:그룹|단체|단톡|group)$/i.test(token)) { roomMode = 'group'; continue; }
      if (/^(?:채널|공지|방송채널|channel)$/i.test(token) && (platform === 'telegram' || platform === 'discord')) { roomMode = 'channel'; continue; }
      if (/^(?:다크|어두움|dark|night)$/i.test(token)) { theme = 'dark'; continue; }
      if (/^(?:라이트|밝음|화이트|light|day)$/i.test(token)) { theme = 'light'; continue; }
      if (/^(?:실시간|live|오늘|today)$/i.test(token)) { liveOverride = true; continue; }
      if (/^(?:sms|문자|일반문자)$/i.test(token) && platform === 'iosmsg') { protocol = 'sms'; continue; }
      if (/^(?:imessage|아이메시지)$/i.test(token) && platform === 'iosmsg') { protocol = 'imessage'; continue; }

      const cntM = /^(?:인원|멤버|참여|구독자|members?)\s*[=:]\s*(\d{1,7})\s*명?$/i.exec(token) || /^(\d{1,7})\s*명$/.exec(token);
      if (cntM) { memberCount = Number(cntM[1]); continue; }

      const refM = /^(?:기준|기준시각|현재|현재시각|ref|now)\s*[:=]\s*(.+)$/i.exec(token);
      if (refM) {
        const parsedRef = parseMsgDateStr(refM[1]);
        if (parsedRef) { refClock = parsedRef; continue; }
      }

      const clockM = /^(?:시각|일시|시간|기록|날짜|clock|time|date)\s*[:=]\s*(.+)$/i.exec(token);
      if (clockM) {
        const parsedClock = parseMsgDateStr(clockM[1]);
        if (parsedClock) { headerClock = parsedClock; continue; }
      }

      const bareDate = parseMsgDateStr(token);
      if (bareDate) { headerClock = bareDate; continue; }

      if (platform === 'karrotchat') {
        const dealM = /^(상품|가격|금액|상태|온도|매너온도)\s*[:=]\s*(.+)$/i.exec(token);
        if (dealM) {
          if (!deal) deal = { item: '', price: '', status: '', temp: '' };
          const dk = dealM[1];
          const dv = dealM[2].trim();
          if (dk === '상품') deal.item = dv;
          else if (dk === '가격' || dk === '금액') deal.price = dv;
          else if (dk === '상태') deal.status = dv;
          else deal.temp = dv;
          continue;
        }
      }

      if (platform === 'bubble') {
        const bm = /^(그룹|팀|소속|구독|구독일|기념일|group|sub|day)\s*[:=]\s*(.+)$/i.exec(token);
        if (bm) {
          if (!bubbleMeta) bubbleMeta = { group: '', sub: '' };
          const bk = bm[1].toLowerCase();
          const bv = bm[2].trim();
          if (/^(?:그룹|팀|소속|group)$/.test(bk)) bubbleMeta.group = bv;
          else bubbleMeta.sub = bv;
          continue;
        }
      }

      const titleKV = /^(?:방제|제목|이름|상대|title|room)\s*[:=]\s*(.+)$/i.exec(token);
      if (titleKV) { title = titleKV[1].trim(); continue; }

      if (!title) title = token;
    }

    return { platform, cfgKey, roomMode, title, memberCount, theme, protocol, liveOverride, headerClock, refClock, deal, bubbleMeta, raw: box[1] };
  }

  function isMessengerHeader(line) {
    return !!parseMessengerHeader(line);
  }

  function resolveMessageTimestampMode(meta) {
    const modePref = config.messengerTimeMode || 'auto24';
    if (meta.liveOverride || modePref === 'alwaysTime') return 'time';
    if (modePref === 'alwaysDate') return 'date';
    if (!meta.headerClock) return 'time';
    const refTs = meta.refClock ? meta.refClock.ts : Date.now();
    const diffMs = Math.abs(refTs - meta.headerClock.ts);
    return diffMs <= 86400000 ? 'time' : 'date';
  }

  function formatMsgStamp(meta, rowTime) {
    const mode = resolveMessageTimestampMode(meta);
    const clk = meta.headerClock;
    if (mode === 'date' && clk) {
      return `${clk.year2}.${clk.month}.${clk.day}`;
    }
    if (rowTime) return rowTime;
    return clk ? clk.hhmm : '';
  }

  function parseMsgLineMeta(rawMeta) {
    const out = { time: '', read: '', views: '', heart: false };
    if (!rawMeta) return out;
    for (const part of String(rawMeta).split('|').map((s) => s.trim()).filter(Boolean)) {
      if (/^\d{1,2}:\d{2}(?::\d{2})?$/.test(part)) { out.time = part.slice(0, 5); continue; }
      if (/^(?:하트|좋아요|heart|❤️|♥)$/i.test(part)) { out.heart = true; continue; }
      if (/^(?:조회|views?)\s*[:=]?\s*[\d,.]+[KkMm만천]?$/i.test(part)) { out.views = part.replace(/^조회\s*[:=]?\s*/i, '조회 '); continue; }
      if (/^(?:읽음(?:\s*\d+)?|안읽음(?:\s*\d+)?|안\s*읽음(?:\s*\d+)?|\d+|전송됨|전달됨|확인|✓✓|✓|read(?:\s*\d+)?|unread|sent|delivered)$/i.test(part)) {
        out.read = part;
        continue;
      }
      if (!out.read) out.read = part;
    }
    return out;
  }

  function isSelfSender(name) {
    return /^(?:나|본인|me|my|self)$/i.test(String(name || '').trim());
  }

  function msgColorIdx(name) {
    const palette = ['#64b5f6', '#81c784', '#ffb74d', '#ba68c8', '#f06292', '#4dd0e1', '#ffd54f'];
    return palette[hash(String(name || 'u')) % palette.length];
  }

  function msgMediaOrText(body, platformId = 'messenger', ordRef = null) {
    const parts = splitForeignEmbedParts(String(body || '').trim());
    let out = '';
    const renderPlainWithLegacyMedia = (seg) => {
      const tokenRe = /\[(사진|이미지|Photo|Image|스티커|이모티콘|Sticker)\s*:\s*([^\]]+?)\]/gi;
      let cursor = 0, m, acc = '';
      while ((m = tokenRe.exec(seg))) {
        const pre = seg.slice(cursor, m.index).trim();
        if (pre) acc += `<div class="cnui-msg-text">${esc(pre).replace(/\r?\n/g, '<br>')}</div>`;
        const isSticker = /^(?:스티커|이모티콘|Sticker)$/i.test(m[1]);
        const cls = isSticker ? 'sticker' : 'photo';
        const label = isSticker ? '스티커' : '사진';
        acc += `<div class="cnui-msg-media cnui-msg-media-${cls}"><i class="cnui-sp cnui-sp-msg-${cls}" aria-hidden="true"></i><div><span class="cnui-msg-media-tag">${label}</span><span class="cnui-msg-media-cap">${esc(m[2].trim())}</span></div></div>`;
        cursor = m.index + m[0].length;
      }
      const post = seg.slice(cursor).trim();
      if (post) acc += `<div class="cnui-msg-text">${esc(post).replace(/\r?\n/g, '<br>')}</div>`;
      return acc;
    };
    for (const part of parts) {
      if (part.embed) {
        out += part.text;
        continue;
      }
      const s = part.text;
      if (cnuiHasIllustCandidate(s) && typeof CNUI_ILLUST_TAG_RE !== 'undefined') {
        const re = cnuiIllustScanRe();
        let cur = 0, m;
        while ((m = re.exec(s))) {
          if (!m[0].includes('🖼') && !parseCnuiIllustTag(m[0], { allowLegacy: true })) continue;
          if (m.index > cur) out += renderPlainWithLegacyMedia(s.slice(cur, m.index));
          out += renderCnuiIllustSlot(m[0], {
            platformId,
            layout: 'inline',
            defaultRatio: 'square',
            ordinal: ordRef ? ordRef.n++ : 0,
            fallbackHtml: d => `<div class="cnui-msg-media cnui-msg-media-photo"><i class="cnui-sp cnui-sp-msg-photo" aria-hidden="true"></i><div><span class="cnui-msg-media-tag">사진</span><span class="cnui-msg-media-cap">${esc(d)}</span></div></div>`,
          });
          cur = m.index + m[0].length;
        }
        if (cur < s.length) out += renderPlainWithLegacyMedia(s.slice(cur));
      } else {
        out += renderPlainWithLegacyMedia(s);
      }
    }
    return out || `<div class="cnui-msg-text"></div>`;
  }

  function parseMessengerBody(lines) {
    const items = [];
    let pendingReply = null;
    const fallbackSender = () => {
      for (let i = items.length - 1; i >= 0; i--) {
        if (items[i].kind === 'msg' && items[i].sender) {
          return { sender: items[i].sender, self: Boolean(items[i].self) };
        }
      }
      return { sender: '상대', self: false };
    };
    for (const rawLine of lines) {
      const s = rawLine.trim();
      if (!s) continue;

      let m = /^\[(?:날짜|구분|Date)\s*:\s*(.+?)\]$/i.exec(s);
      if (m) { items.push({ kind: 'date', text: m[1].trim() }); continue; }

      m = /^\[(?:시스템|안내|알림|System)\s*:\s*(.+?)\]$/i.exec(s);
      if (m) { items.push({ kind: 'system', text: m[1].trim() }); continue; }

      m = /^\[(?:답장|Reply)\s*:\s*(.+?)\s*(?:>|›|→|->)\s*(.*?)\]$/i.exec(s);
      if (m) {
        pendingReply = { author: m[1].trim(), text: m[2].trim() };
        continue;
      }

      if (parseCnuiIllustTag(s, { allowLegacy: true })) {
        items.push({ kind: 'msg', ...fallbackSender(), meta: { time: '', read: '', views: '' }, body: s, reply: pendingReply });
        pendingReply = null;
        continue;
      }

      m = /^\[(?:사진|이미지|Photo|Image)\s*:\s*(.+?)\]$/i.exec(s);
      if (m) {
        items.push({ kind: 'msg', ...fallbackSender(), meta: { time: '', read: '', views: '' }, body: s, reply: pendingReply });
        pendingReply = null;
        continue;
      }
      m = /^\[(?:스티커|이모티콘|Sticker)\s*:\s*(.+?)\]$/i.exec(s);
      if (m) {
        items.push({ kind: 'msg', ...fallbackSender(), meta: { time: '', read: '', views: '' }, body: s, reply: pendingReply });
        pendingReply = null;
        continue;
      }

      const row = /^-\s+([^:：()\[\]\r\n]+(?:\([^()]*\))?)\s*[:：]\s*([\s\S]*)$/.exec(s);
      if (!row) return { ok: false, items };
      let senderRaw = row[1].trim();
      let meta = { time: '', read: '', views: '' };
      const paren = /^(.+?)\(([^()]+)\)$/.exec(senderRaw);
      if (paren) {
        senderRaw = paren[1].trim();
        meta = parseMsgLineMeta(paren[2]);
      }
      if (!senderRaw) return { ok: false, items };
      items.push({
        kind: 'msg',
        sender: senderRaw,
        self: isSelfSender(senderRaw),
        meta,
        body: row[2].trim(),
        reply: pendingReply,
      });
      pendingReply = null;
    }
    if (pendingReply) {
      items.push({ kind: 'system', text: `답장(${pendingReply.author}): ${pendingReply.text}` });
    }
    return { ok: true, items };
  }

  function renderMessengerBlock(meta, items) {
    const p = meta.platform;
    const peers = [...new Set(items.filter((x) => x.kind === 'msg' && !x.self).map((x) => x.sender))];
    let roomType = meta.roomMode;
    if (roomType === 'auto') {
      roomType = peers.length >= 2 ? 'group' : 'dm';
    }
    const defaultTitle = roomType === 'dm'
      ? (peers[0] || ({ line: 'LINE 친구', telegram: 'Telegram', iosmsg: '연락처', androidmsg: '문자 메시지', kakao: '카카오톡 친구', discord: 'DM', whatsapp: 'WhatsApp', instagramdm: 'Instagram', xdm: 'X DM', karrotchat: '당근 이웃', bubble: '아티스트', general: '메신저' }[p] || '메신저'))
      : roomType === 'channel'
        ? (p === 'discord' ? '일반' : '공지 채널')
        : ({ line: 'LINE 그룹', telegram: '그룹 채팅', kakao: '그룹 채팅', discord: '일반', whatsapp: '그룹', instagramdm: '그룹 DM', xdm: '그룹 DM', karrotchat: '당근 그룹채팅', bubble: '버블 채팅', general: '그룹 채팅' }[p] || '그룹 메시지');
    const title = meta.title || defaultTitle;
    const countBadge = (roomType === 'group' || roomType === 'channel') && (meta.memberCount || peers.length >= 2)
      ? `<span class="cnui-msg-count">${meta.memberCount ? (roomType === 'channel' && p === 'telegram' ? `${fmt(meta.memberCount)}명 구독` : fmt(meta.memberCount)) : fmt(peers.length + 1)}</span>`
      : '';

    const timeMode = resolveMessageTimestampMode(meta);
    const clockSummary = meta.headerClock
      ? (timeMode === 'date' ? `기록 ${meta.headerClock.year2}.${meta.headerClock.month}.${meta.headerClock.day} ${meta.headerClock.hhmm}` : `${meta.headerClock.year2}.${meta.headerClock.month}.${meta.headerClock.day} ${meta.headerClock.hhmm}`)
      : '';

    // Header per platform
    let headerHtml = '';
    let dealBarHtml = '';
    let footerHtml = '';
    if (p === 'line') {
      headerHtml = `<header class="cnui-msg-head cnui-msg-head-line"><i class="cnui-sp cnui-sp-msg-back" aria-hidden="true"></i><div class="cnui-msg-head-title"><strong>${esc(title)}</strong>${countBadge}${clockSummary ? `<small class="cnui-msg-subtime">${esc(clockSummary)}</small>` : ''}</div><span class="cnui-msg-head-actions"><i class="cnui-sp cnui-sp-msg-search" aria-hidden="true"></i><i class="cnui-sp cnui-sp-msg-call" aria-hidden="true"></i><i class="cnui-sp cnui-sp-msg-menu" aria-hidden="true"></i></span></header>`;
      footerHtml = `<footer class="cnui-msg-inputbar cnui-msg-input-line" aria-hidden="true"><i class="cnui-sp cnui-sp-msg-plus"></i><i class="cnui-sp cnui-sp-msg-photo"></i><i class="cnui-sp cnui-sp-msg-sticker"></i><span class="cnui-msg-input-pill">메시지 입력</span><i class="cnui-sp cnui-sp-msg-send"></i></footer>`;
    } else if (p === 'telegram') {
      const chIcon = roomType === 'channel' ? '<i class="cnui-sp cnui-sp-msg-channel" aria-hidden="true"></i>' : '';
      const subText = roomType === 'channel'
        ? (meta.memberCount ? `구독자 ${fmt(meta.memberCount)}명` : '공개 채널')
        : roomType === 'group'
          ? `멤버 ${fmt(meta.memberCount || Math.max(2, peers.length + 1))}명`
          : (clockSummary || '최근 접속');
      headerHtml = `<header class="cnui-msg-head cnui-msg-head-tg"><i class="cnui-sp cnui-sp-msg-back" aria-hidden="true"></i><span class="cnui-msg-avatar">${esc(title.slice(0, 1).toUpperCase())}</span><div class="cnui-msg-head-title"><strong>${chIcon}${esc(title)}</strong><small class="cnui-msg-subtime">${esc(subText)}${clockSummary && roomType !== 'dm' ? ' · ' + esc(clockSummary) : ''}</small></div><span class="cnui-msg-head-actions"><i class="cnui-sp cnui-sp-msg-search" aria-hidden="true"></i><i class="cnui-sp cnui-sp-msg-menu" aria-hidden="true"></i></span></header>`;
      footerHtml = roomType === 'channel'
        ? `<footer class="cnui-msg-inputbar cnui-msg-input-tg cnui-msg-input-channel" aria-hidden="true"><i class="cnui-sp cnui-sp-msg-channel"></i><span>채널 소식 알림 켜짐</span></footer>`
        : `<footer class="cnui-msg-inputbar cnui-msg-input-tg" aria-hidden="true"><i class="cnui-sp cnui-sp-msg-sticker"></i><span class="cnui-msg-input-pill">메시지</span><i class="cnui-sp cnui-sp-msg-photo"></i><i class="cnui-sp cnui-sp-msg-send"></i></footer>`;
    } else if (p === 'iosmsg') {
      const protoLabel = meta.protocol === 'sms' ? '문자 메시지' : 'iMessage';
      headerHtml = `<header class="cnui-msg-head cnui-msg-head-ios"><i class="cnui-sp cnui-sp-msg-back" aria-hidden="true"></i><div class="cnui-msg-ios-center"><span class="cnui-msg-avatar cnui-msg-avatar-ios">${esc(title.slice(0, 1).toUpperCase())}</span><strong>${esc(title)}${countBadge ? ' ' + countBadge : ''} ›</strong><small class="cnui-msg-subtime">${protoLabel}${clockSummary ? ' · ' + esc(clockSummary) : ''}</small></div><span class="cnui-msg-head-actions"><i class="cnui-sp cnui-sp-msg-call" aria-hidden="true"></i></span></header>`;
      footerHtml = `<footer class="cnui-msg-inputbar cnui-msg-input-ios" aria-hidden="true"><i class="cnui-sp cnui-sp-msg-plus"></i><span class="cnui-msg-input-pill">${protoLabel}</span><i class="cnui-sp cnui-sp-msg-send"></i></footer>`;
    } else if (p === 'kakao') {
      headerHtml = `<header class="cnui-msg-head cnui-msg-head-kakao"><i class="cnui-sp cnui-sp-msg-back" aria-hidden="true"></i><div class="cnui-msg-head-title"><strong>${esc(title)}${countBadge}</strong>${clockSummary ? `<small class="cnui-msg-subtime">${esc(clockSummary)}</small>` : ''}</div><span class="cnui-msg-head-actions"><i class="cnui-sp cnui-sp-msg-search" aria-hidden="true"></i><i class="cnui-sp cnui-sp-msg-menu" aria-hidden="true"></i></span></header>`;
      footerHtml = `<footer class="cnui-msg-inputbar cnui-msg-input-kakao" aria-hidden="true"><i class="cnui-sp cnui-sp-msg-plus"></i><span class="cnui-msg-input-pill">메시지 입력</span><i class="cnui-sp cnui-sp-msg-sticker"></i><i class="cnui-sp cnui-sp-msg-send"></i></footer>`;
    } else if (p === 'discord') {
      const isDm = roomType === 'dm' && !title.startsWith('#');
      const dcPrefix = isDm ? '@' : '#';
      const cleanTitle = title.replace(/^[#@]+/, '');
      headerHtml = `<header class="cnui-msg-head cnui-msg-head-discord"><div class="cnui-msg-head-title"><strong><span>${dcPrefix}</span>${esc(cleanTitle)}${countBadge}</strong>${clockSummary ? `<small class="cnui-msg-subtime">${esc(clockSummary)}</small>` : ''}</div><span class="cnui-msg-head-actions"><i class="cnui-sp cnui-sp-msg-search" aria-hidden="true"></i><i class="cnui-sp cnui-sp-msg-menu" aria-hidden="true"></i></span></header>`;
      footerHtml = `<footer class="cnui-msg-inputbar cnui-msg-input-discord" aria-hidden="true"><i class="cnui-sp cnui-sp-msg-plus"></i><span class="cnui-msg-input-pill">${dcPrefix}${esc(cleanTitle)}에 메시지 보내기</span><i class="cnui-sp cnui-sp-msg-sticker"></i></footer>`;
    } else if (p === 'whatsapp') {
      headerHtml = `<header class="cnui-msg-head cnui-msg-head-wa"><i class="cnui-sp cnui-sp-msg-back" aria-hidden="true"></i><span class="cnui-msg-avatar">${esc(title.slice(0, 1).toUpperCase())}</span><div class="cnui-msg-head-title"><strong>${esc(title)}${countBadge}</strong><small class="cnui-msg-subtime">${esc(clockSummary || '온라인')}</small></div><span class="cnui-msg-head-actions"><i class="cnui-sp cnui-sp-msg-call" aria-hidden="true"></i><i class="cnui-sp cnui-sp-msg-menu" aria-hidden="true"></i></span></header>`;
      footerHtml = `<footer class="cnui-msg-inputbar cnui-msg-input-wa" aria-hidden="true"><i class="cnui-sp cnui-sp-msg-sticker"></i><span class="cnui-msg-input-pill">메시지</span><i class="cnui-sp cnui-sp-msg-photo"></i><i class="cnui-sp cnui-sp-msg-send"></i></footer>`;
    } else if (p === 'instagramdm') {
      headerHtml = `<header class="cnui-msg-head cnui-msg-head-ig"><i class="cnui-sp cnui-sp-msg-back" aria-hidden="true"></i><span class="cnui-msg-avatar">${esc(title.slice(0, 1).toUpperCase())}</span><div class="cnui-msg-head-title"><strong>${esc(title)}${countBadge}</strong><small class="cnui-msg-subtime">${esc(clockSummary || 'Instagram DM')}</small></div><span class="cnui-msg-head-actions"><i class="cnui-sp cnui-sp-msg-call" aria-hidden="true"></i></span></header>`;
      footerHtml = `<footer class="cnui-msg-inputbar cnui-msg-input-ig" aria-hidden="true"><i class="cnui-sp cnui-sp-msg-photo"></i><span class="cnui-msg-input-pill">메시지 보내기...</span><i class="cnui-sp cnui-sp-msg-heart"></i></footer>`;
    } else if (p === 'xdm') {
      headerHtml = `<header class="cnui-msg-head cnui-msg-head-xdm"><i class="cnui-sp cnui-sp-msg-back" aria-hidden="true"></i><span class="cnui-msg-avatar">${esc(title.slice(0, 1).toUpperCase())}</span><div class="cnui-msg-head-title"><strong>${esc(title)}${countBadge}</strong><small class="cnui-msg-subtime">${esc(clockSummary || 'X Direct Message')}</small></div><span class="cnui-msg-head-actions"><i class="cnui-sp cnui-sp-msg-menu" aria-hidden="true"></i></span></header>`;
      footerHtml = `<footer class="cnui-msg-inputbar cnui-msg-input-xdm" aria-hidden="true"><i class="cnui-sp cnui-sp-msg-photo"></i><span class="cnui-msg-input-pill">새 메시지 작성</span><i class="cnui-sp cnui-sp-msg-send"></i></footer>`;
    } else if (p === 'karrotchat') {
      const d = meta.deal || {};
      const tempTxt = d.temp ? (/°C|℃/i.test(d.temp) ? d.temp : `${d.temp}°C`) : '';
      const tempBadge = tempTxt ? `<span class="cnui-msg-karrot-temp"><i class="cnui-sp cnui-sp-com-temp" aria-hidden="true"></i>${esc(tempTxt)}</span>` : '';
      headerHtml = `<header class="cnui-msg-head cnui-msg-head-karrot"><i class="cnui-sp cnui-sp-msg-back" aria-hidden="true"></i><div class="cnui-msg-head-title"><strong>${esc(title)}${tempBadge}</strong>${clockSummary ? `<small class="cnui-msg-subtime">${esc(clockSummary)}</small>` : ''}</div><span class="cnui-msg-head-actions"><i class="cnui-sp cnui-sp-com-karrot" aria-hidden="true"></i></span></header>`;
      if (d.item || d.price || d.status) {
        const stCls = /나눔|무료/i.test(d.status || d.price || '') ? 'is-free' : /예약/i.test(d.status || '') ? 'is-reserved' : /완료/i.test(d.status || '') ? 'is-sold' : 'is-sale';
        const stChip = d.status ? `<span class="cnui-msg-karrot-status ${stCls}">${esc(d.status)}</span>` : '';
        dealBarHtml = `<div class="cnui-msg-karrot-deal"><span class="cnui-msg-karrot-thumb" aria-hidden="true"><i class="cnui-sp cnui-sp-com-karrot"></i></span><div class="cnui-msg-karrot-deal-info"><div class="cnui-msg-karrot-deal-top">${stChip}<strong>${esc(d.item || '중고거래 상품')}</strong></div>${d.price ? `<div class="cnui-msg-karrot-deal-price">${esc(d.price)}</div>` : ''}</div></div>`;
      }
      footerHtml = `<footer class="cnui-msg-inputbar cnui-msg-input-karrot" aria-hidden="true"><i class="cnui-sp cnui-sp-msg-plus"></i><span class="cnui-msg-input-pill">메시지 보내기</span><i class="cnui-sp cnui-sp-msg-send"></i></footer>`;
    } else if (p === 'bubble') {
      const bm = meta.bubbleMeta || {};
      headerHtml = `<header class="cnui-msg-head cnui-msg-head-dearububble"><i class="cnui-sp cnui-sp-msg-back" aria-hidden="true"></i><span class="cnui-msg-avatar">${esc(title.slice(0, 1).toUpperCase())}</span><div class="cnui-msg-head-title"><strong>${esc(title)}<span class="cnui-msg-dearububble-badge">ARTIST</span></strong>${clockSummary ? `<small class="cnui-msg-subtime">${esc(clockSummary)}</small>` : ''}</div><span class="cnui-msg-head-actions"><i class="cnui-sp cnui-sp-fb-bubble" aria-hidden="true"></i></span></header>`;
      const grpTxt = bm.group ? `<strong class="cnui-msg-dearububble-grp">${esc(bm.group)}</strong>` : '<strong class="cnui-msg-dearububble-grp">DearU bubble</strong>';
      const subTxt = bm.sub ? `♥ ${esc(bm.sub)}` : '♥ 구독중';
      dealBarHtml = `<div class="cnui-msg-dearububble-bar"><i class="cnui-sp cnui-sp-fb-bubble" aria-hidden="true"></i>${grpTxt}<span class="cnui-msg-dearububble-sub">${subTxt}</span></div>`;
      footerHtml = `<footer class="cnui-msg-inputbar cnui-msg-input-dearububble" aria-hidden="true"><i class="cnui-sp cnui-sp-msg-plus"></i><span class="cnui-msg-input-pill">아티스트에게 답장 보내기</span><i class="cnui-sp cnui-sp-msg-send"></i></footer>`;
    } else if (p === 'general') {
      headerHtml = `<header class="cnui-msg-head cnui-msg-head-gen"><i class="cnui-sp cnui-sp-msg-back" aria-hidden="true"></i><span class="cnui-msg-avatar">${esc(title.slice(0, 1).toUpperCase())}</span><div class="cnui-msg-head-title"><strong>${esc(title)}${countBadge}</strong>${clockSummary ? `<small class="cnui-msg-subtime">${esc(clockSummary)}</small>` : ''}</div><span class="cnui-msg-head-actions"><i class="cnui-sp cnui-sp-msg-menu" aria-hidden="true"></i></span></header>`;
      footerHtml = `<footer class="cnui-msg-inputbar cnui-msg-input-gen" aria-hidden="true"><i class="cnui-sp cnui-sp-msg-plus"></i><span class="cnui-msg-input-pill">메시지 입력</span><i class="cnui-sp cnui-sp-msg-send"></i></footer>`;
    } else {
      headerHtml = `<header class="cnui-msg-head cnui-msg-head-android"><i class="cnui-sp cnui-sp-msg-back" aria-hidden="true"></i><span class="cnui-msg-avatar cnui-msg-avatar-and">${esc(title.slice(0, 1).toUpperCase())}</span><div class="cnui-msg-head-title"><strong>${esc(title)}</strong>${countBadge}<small class="cnui-msg-subtime">${clockSummary ? esc(clockSummary) : '삼성 메시지 · RCS/SMS'}</small></div><span class="cnui-msg-head-actions"><i class="cnui-sp cnui-sp-msg-call" aria-hidden="true"></i><i class="cnui-sp cnui-sp-msg-search" aria-hidden="true"></i><i class="cnui-sp cnui-sp-msg-menu" aria-hidden="true"></i></span></header>`;
      footerHtml = `<footer class="cnui-msg-inputbar cnui-msg-input-android" aria-hidden="true"><i class="cnui-sp cnui-sp-msg-plus"></i><i class="cnui-sp cnui-sp-msg-photo"></i><span class="cnui-msg-input-pill">메시지 입력</span><i class="cnui-sp cnui-sp-msg-send"></i></footer>`;
    }

    // Build rows
    const msgIndices = items.map((x, idx) => (x.kind === 'msg' ? idx : -1)).filter((x) => x >= 0);
    const lastMsgIdx = msgIndices.length ? msgIndices[msgIndices.length - 1] : -1;
    let lastSpeaker = null;
    const rowsHtml = [];
    const naiOrd = { n: 0 };

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind === 'date') {
        lastSpeaker = null;
        rowsHtml.push(`<div class="cnui-msg-divider"><span>${esc(item.text)}</span></div>`);
        continue;
      }
      if (item.kind === 'system') {
        lastSpeaker = null;
        rowsHtml.push(`<div class="cnui-msg-sys"><span>${esc(item.text)}</span></div>`);
        continue;
      }

      if (roomType === 'channel' && p === 'telegram') {
        const stamp = formatMsgStamp(meta, item.meta.time);
        const replyHtml = item.reply
          ? `<div class="cnui-msg-reply"><i class="cnui-sp cnui-sp-msg-reply" aria-hidden="true"></i><div><b>${esc(item.reply.author)}</b><span>${esc(item.reply.text)}</span></div></div>`
          : '';
        rowsHtml.push(`<article class="cnui-msg-channel-post"><div class="cnui-msg-channel-author">${esc(item.sender === '상대' ? title : item.sender)}</div>${replyHtml}${msgMediaOrText(item.body, p, naiOrd)}<div class="cnui-msg-channel-meta">${item.meta.views ? `<span>${esc(item.meta.views)}</span>` : ''}${stamp ? `<span>${esc(stamp)}</span>` : ''}</div></article>`);
        continue;
      }

      if (p === 'discord') {
        const prevSame = lastSpeaker !== null && lastSpeaker.self === item.self && lastSpeaker.sender === item.sender && !item.reply;
        lastSpeaker = { self: item.self, sender: item.sender };
        const stamp = formatMsgStamp(meta, item.meta.time);
        const roleCol = item.self ? '#5865F2' : msgColorIdx(item.sender);
        const dcReply = item.reply ? `<div class="cnui-dc-reply"><b>@${esc(item.reply.author)}</b><span>${esc(item.reply.text)}</span></div>` : '';
        let cleanBody = item.body;
        let reactHtml = '';
        const rm = /\s*\[(?:반응|리액션|react(?:ion)?s?)\s*:\s*([^\]]+)\]\s*$/i.exec(cleanBody);
        if (rm) {
          cleanBody = cleanBody.slice(0, rm.index).trim();
          const chips = rm[1].split(/[,|]/).map((s) => s.trim()).filter(Boolean).map((c) => `<span class="cnui-dc-react">${esc(c)}</span>`).join('');
          if (chips) reactHtml = `<div class="cnui-dc-reacts">${chips}</div>`;
        }
        const av = `<span class="cnui-dc-av${prevSame ? ' cnui-msg-avatar-ghost' : ''}" style="--cnui-peer-col:${roleCol}" aria-hidden="true">${prevSame ? '' : esc(item.sender.slice(0, 1).toUpperCase())}</span>`;
        const metaHead = prevSame ? '' : `<div class="cnui-dc-meta"><strong class="cnui-dc-nick" style="color:${roleCol}">${esc(item.sender)}</strong>${stamp ? `<time class="cnui-dc-time">${esc(stamp)}</time>` : ''}</div>`;
        rowsHtml.push(`${dcReply}<div class="cnui-dc-row${prevSame ? ' is-cont' : ''}">${av}<div class="cnui-dc-main">${metaHead}${msgMediaOrText(cleanBody, p, naiOrd)}${reactHtml}</div></div>`);
        continue;
      }

      const prevSameSpeaker = lastSpeaker !== null && lastSpeaker.self === item.self && lastSpeaker.sender === item.sender;
      const nextItem = items[i + 1];
      const nextSameSpeaker = nextItem && nextItem.kind === 'msg' && nextItem.self === item.self && nextItem.sender === item.sender;
      lastSpeaker = { self: item.self, sender: item.sender };

      const stamp = formatMsgStamp(meta, item.meta.time);
      const showGroupPeerNick = roomType === 'group' && !item.self && !prevSameSpeaker;
      const peerColor = msgColorIdx(item.sender);
      const replyHtml = item.reply
        ? `<div class="cnui-msg-reply"><i class="cnui-sp cnui-sp-msg-reply" aria-hidden="true"></i><div><b>${esc(item.reply.author)}</b><span>${esc(item.reply.text)}</span></div></div>`
        : '';

      // Read receipt rendering per platform
      let sideMeta = '';
      let inlineMeta = '';
      let iosStatus = '';
      let bodyText = item.body;
      let igHeart = item.meta.heart;
      if (p === 'instagramdm' && /\s*\[(?:하트|좋아요|heart)\]\s*$/i.test(bodyText)) {
        igHeart = true;
        bodyText = bodyText.replace(/\s*\[(?:하트|좋아요|heart)\]\s*$/i, '').trim();
      }
      if (p === 'line') {
        let readTxt = '';
        if (item.self && !/^(?:안읽음|안\s*읽음|unread)$/i.test(item.meta.read)) {
          if (/^읽음\s*\d+$/.test(item.meta.read)) readTxt = item.meta.read;
          else if (roomType === 'group') readTxt = item.meta.read || (peers.length > 1 ? `읽음 ${peers.length}` : '읽음');
          else readTxt = item.meta.read === '전송됨' ? '' : (item.meta.read || '읽음');
        }
        if (readTxt || stamp) {
          sideMeta = `<span class="cnui-msg-meta-col">${readTxt ? `<em class="cnui-msg-read">${esc(readTxt)}</em>` : ''}${stamp ? `<time class="cnui-msg-time">${esc(stamp)}</time>` : ''}</span>`;
        }
      } else if (p === 'kakao') {
        let unreadNum = '';
        const um = /^(?:안\s*읽음\s*)?(\d+)$/.exec(item.meta.read || '');
        if (um) unreadNum = um[1];
        else if (/^(?:안읽음|안\s*읽음|unread)$/i.test(item.meta.read || '')) unreadNum = '1';
        if (unreadNum || stamp) {
          sideMeta = `<span class="cnui-msg-meta-col">${unreadNum ? `<em class="cnui-msg-kakao-unread">${esc(unreadNum)}</em>` : ''}${stamp ? `<time class="cnui-msg-time">${esc(stamp)}</time>` : ''}</span>`;
        }
      } else if (p === 'telegram' || p === 'whatsapp' || p === 'xdm') {
        let checkHtml = '';
        if (item.self) {
          const isSingle = /^(?:✓|전송됨|안읽음|안\s*읽음|sent|unread)$/i.test(item.meta.read);
          const dblCls = p === 'whatsapp' ? 'cnui-sp-msg-check-blue' : 'cnui-sp-msg-check2';
          checkHtml = `<i class="cnui-sp ${isSingle ? 'cnui-sp-msg-check1' : dblCls}" aria-label="${isSingle ? '전송됨' : '읽음'}"></i>`;
        }
        if (stamp || checkHtml) {
          inlineMeta = `<span class="cnui-msg-tg-inline">${stamp ? `<time class="cnui-msg-time">${esc(stamp)}</time>` : ''}${checkHtml}</span>`;
        }
      } else if (p === 'iosmsg') {
        if (item.self && (!nextSameSpeaker || i === lastMsgIdx)) {
          const statusTxt = item.meta.read || (i === lastMsgIdx ? (meta.protocol === 'sms' ? 'SMS 전송됨' : '읽음') : '');
          if (statusTxt || stamp) {
            iosStatus = `<div class="cnui-msg-ios-status">${statusTxt ? `<span>${esc(statusTxt)}</span>` : ''}${stamp ? `<time class="cnui-msg-time">${esc(stamp)}</time>` : ''}</div>`;
          }
        } else if (!item.self && stamp && !nextSameSpeaker) {
          sideMeta = `<span class="cnui-msg-meta-col"><time class="cnui-msg-time">${esc(stamp)}</time></span>`;
        }
      } else {
        // Android One UI / Instagram DM / General
        const readTxt = item.self && item.meta.read && !/^(?:읽음|✓✓)$/.test(item.meta.read)
          ? item.meta.read
          : (item.self && /^(?:안읽음|1)$/.test(item.meta.read) ? '1' : '');
        if (stamp || readTxt) {
          sideMeta = `<span class="cnui-msg-meta-col">${readTxt ? `<em class="cnui-msg-read">${esc(readTxt)}</em>` : ''}${stamp ? `<time class="cnui-msg-time">${esc(stamp)}</time>` : ''}</span>`;
        }
      }

      const heartHtml = p === 'instagramdm' && igHeart
        ? `<span class="cnui-msg-heart-badge" aria-label="하트 리액션"><i class="cnui-sp cnui-sp-msg-heart" aria-hidden="true"></i></span>`
        : '';
      const avatarHtml = roomType === 'group' && !item.self
        ? `<span class="cnui-msg-row-avatar${showGroupPeerNick ? '' : ' cnui-msg-avatar-ghost'}" style="--cnui-peer-col:${peerColor}" aria-hidden="true">${showGroupPeerNick ? esc(item.sender.slice(0, 1).toUpperCase()) : ''}</span>`
        : '';
      const nickHtml = showGroupPeerNick ? `<div class="cnui-msg-peer-nick" style="color:${peerColor}">${esc(item.sender)}</div>` : '';
      const bubbleCls = `cnui-msg-bubble${item.self ? ' cnui-msg-bubble-self' : ' cnui-msg-bubble-peer'}${!nextSameSpeaker ? ' cnui-msg-tail' : ''}`;

      rowsHtml.push(
        `<div class="cnui-msg-row${item.self ? ' is-self' : ' is-peer'}${prevSameSpeaker ? ' is-cont' : ''}">${avatarHtml}<div class="cnui-msg-col">${nickHtml}<div class="cnui-msg-pack">${item.self ? sideMeta : ''}<div class="${bubbleCls}">${replyHtml}${msgMediaOrText(bodyText, p, naiOrd)}${inlineMeta}</div>${!item.self ? sideMeta : ''}</div>${heartHtml}${iosStatus}</div></div>`
      );
    }

    const themeCls = `cnui-msg-theme-${meta.theme}`;
    const protoCls = p === 'iosmsg' ? ` cnui-msg-ios-${meta.protocol}` : '';
    const roomCls = ` cnui-msg-room-${roomType}`;
    const rootMod = p === 'bubble' ? 'dearububble' : p;
    const labelMap = { line: 'LINE 채팅', telegram: '텔레그램 채팅', iosmsg: 'iOS 메시지', androidmsg: '안드로이드 문자', kakao: '카카오톡 채팅', discord: 'Discord 채팅', whatsapp: 'WhatsApp 채팅', instagramdm: '인스타그램 DM', xdm: 'X DM', karrotchat: '당근 채팅', bubble: 'DearU bubble', general: '메신저 채팅' };
    return `<section class="cnui12-msg cnui-msg cnui-msg-${rootMod} ${themeCls}${protoCls}${roomCls}" aria-label="${labelMap[p] || '메신저'} · ${esc(title)}">${headerHtml}${dealBarHtml}<div class="cnui-msg-body">${rowsHtml.join('')}</div>${footerHtml}</section>`;
  }

  function renderMessengerUI(text) {
    if (typeof text !== 'string' || !text.includes('[')) return text;
    if (!/\[(?:라인|네이버\s*라인|LINE|텔레그램|Telegram|TG|iOS\s*문자|아이폰\s*문자|아이메시지|iMessage|애플\s*문자|iOS\s*Messages|SMS\(iOS\)|안드로이드\s*문자|갤럭시\s*문자|삼성\s*문자|원유아이\s*문자|Android\s*문자|Android\s*Messages|Samsung\s*Messages|문자메시지|문자|카카오톡|카톡|KakaoTalk|Kakao|Discord|디스코드|디코|Discord\s*DM|WhatsApp|왓츠앱|와츠앱|인스타그램\s*DM|인스타\s*DM|Instagram\s*DM|IG\s*DM|X\s*DM|트위터\s*DM|Twitter\s*DM|당근\s*채팅|당근\s*톡|Karrot\s*Chat|버블|디어유\s*버블|DearU\s*bubble|bubble|메신저|일반\s*메신저|가상\s*메신저|Messenger)(?:\||])/i.test(text)) {
      return text;
    }
    const lines = text.replace(/\r\n?/g, '\n').match(/[^\n]*\n|[^\n]+$/g) || [];
    const out = [];
    for (let i = 0; i < lines.length;) {
      const line = lines[i];
      const meta = parseMessengerHeader(line);
      if (!meta || !enabled('messenger', meta.cfgKey)) {
        out.push(line);
        i++;
        continue;
      }
      let j = i + 1;
      const bodyLines = [];
      let empty = 0;
      while (j < lines.length) {
        const cur = lines[j].trim();
        if (!cur) {
          empty++;
          if (empty >= 2) break;
          j++;
          continue;
        }
        if (parseMessengerHeader(cur) || /^\[(?:치지직|CHZZK|SOOP|숲|Twitch|트위치|YouTube|유튜브|Kick|킥|TikTok|틱톡|디시인사이드|아카라이브|에펨코리아|펨코|네이버카페|루리웹|Reddit|4chan|A챤네루|X\||Twitter\||ChatGPT|Gemini|Claude|Grok|비너스)/i.test(cur)) break;
        const msgRowRe = /^(?:-\s+[^:()\[\]\r\n]+(?:\([^()]*\))?\s*:|\[(?:날짜|구분|Date|시스템|안내|알림|System|답장|Reply|사진|이미지|Photo|Image|스티커|이모티콘|Sticker)\s*:)/i;
        if (!msgRowRe.test(cur) && !parseCnuiIllustTag(cur, { allowLegacy: true })) {
          if (!empty && bodyLines.length && /^-\s+/.test(bodyLines[bodyLines.length - 1])) {
            const emb = consumeForeignEmbedLines(lines, j);
            if (emb) {
              const nextCur = (lines[emb.endIdx + 1] || '').trim();
              if (nextCur && !parseMessengerHeader(nextCur) && msgRowRe.test(nextCur)) {
                bodyLines[bodyLines.length - 1] += '\n' + emb.raw;
                j = emb.endIdx + 1;
                continue;
              }
            }
          }
          break;
        }
        empty = 0;
        bodyLines.push(cur);
        j++;
      }
      if (!bodyLines.length) {
        out.push(line);
        i++;
        continue;
      }
      const parsed = parseMessengerBody(bodyLines);
      if (!parsed.ok || !parsed.items.length) {
        out.push(line);
        i++;
        continue;
      }
      const trailing = lines[j - 1].endsWith('\n') ? '\n' : '';
      out.push(renderMessengerBlock(meta, parsed.items) + trailing);
      i = j;
    }
    return out.join('');
  }
