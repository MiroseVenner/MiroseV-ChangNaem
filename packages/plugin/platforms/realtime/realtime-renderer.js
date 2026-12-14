  // Phase 6 (v0.6.0) Module 1: Realtime Media, Video Call & Market Renderer
  // 3 Categories: Video Call (videocall) · Music/Charts (music) · Stocks/Crypto Market (market)
  // Pure PNG sprites + Zero-Lag <details> + formatWithForeignEmbeds() + consumeForeignEmbedLines() + Mobile/PC Dual View.
  const rtEsc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const rtText = s => formatWithForeignEmbeds(s, seg => rtEsc(seg).replace(/\r?\n/g, '<br>'));
  const rtInline = s => formatWithForeignEmbeds(s, seg => rtEsc(seg));

  const RT_PLATFORM_PATTERNS = [
    ['videocall', 'videocall', /^(?:화상\s*통화|화상\s*회의|Zoom|줌|Google\s*Meet|구글\s*밋|FaceTime|페이스\s*타임|영통|영통\s*팬싸)$/i],
    ['music', 'music', /^(?:멜론|Melon|스포티파이|Spotify|애플\s*뮤직|Apple\s*Music|지니|Genie|LINE\s*MUSIC|음원|음원\s*차트|플레이리스트)$/i],
    ['market', 'market', /^(?:주식|코인|업비트|Upbit|토스\s*증권|키움|영웅문|시세|포트폴리오)$/i],
  ];
  const RT_QUICK_RE = /[\[［](?:화상\s*통화|화상\s*회의|Zoom|줌|Google\s*Meet|구글\s*밋|FaceTime|페이스\s*타임|영통|영통\s*팬싸|멜론|Melon|스포티파이|Spotify|애플\s*뮤직|Apple\s*Music|지니|Genie|LINE\s*MUSIC|음원|음원\s*차트|플레이리스트|주식|코인|업비트|Upbit|토스\s*증권|키움|영웅문|시세|포트폴리오)(?:\||｜|]|］)/i;
  const RT_OTHER_HEADER_RE = /^[\[［](?:치지직|CHZZK|SOOP|숲|Twitch|트위치|YouTube|유튜브|Kick|킥|TikTok|틱톡|디시인사이드|아카라이브|에펨코리아|펨코|네이버카페|루리웹|Reddit|4chan|A챤네루|X[|｜]|Twitter[|｜]|인스타그램|Instagram|Patreon|알플레이|Pornhub|OnlyFans|ChatGPT|Gemini|Claude|Grok|비너스|블라인드|에브리타임|더쿠|네이트판|인벤|보배드림|클리앙|뽐뿌|위버스|스레드|블루스카이|네이버\s*블로그|티스토리|브런치|포스타입|픽시브|다크웹|기밀문서|나무위키|네이버\s*뉴스|다음\s*뉴스|네이버\s*검색|구글\s*검색|지식iN|스팀|웹툰|웹소설|넷플릭스|잡플래닛|채용공고|슬랙|노션|GitHub|깃허브|윈도우\s*팝업|맥\s*팝업|터미널|CCTV|블랙박스|바디캠|TV뉴스|바이탈|처방전|보딩패스|티켓팅|모바일신분증)/i;

  function parseRealtimeHeader(line) {
    const clean = cnuiUnwrapLine(line);
    const m = /^(?:\[([^\[\]［］\r\n]+)\]|［([^\[\]［］\r\n]+)］)$/.exec(clean);
    if (!m) return null;
    const raw = (m[1] ?? m[2] ?? '').trim();
    const fields = raw.split(/[|｜]/).map(x => x.trim()).filter(Boolean);
    if (!fields.length) return null;
    const head = fields[0];
    let kind = null, cfgKey = null;
    for (const [k, ck, re] of RT_PLATFORM_PATTERNS) {
      if (re.test(head)) { kind = k; cfgKey = ck; break; }
    }
    if (!kind) return null;
    return { kind, cfgKey, head, fields: fields.slice(1), raw };
  }

  function rtKV(fields) {
    const opts = {};
    const flags = new Set();
    const rest = [];
    let theme = '';
    for (const f of fields) {
      if (/^(?:다크|어두움|dark|night)$/i.test(f)) { theme = 'dark'; continue; }
      if (/^(?:라이트|밝음|화이트|light|day)$/i.test(f)) { theme = 'light'; continue; }
      if (/^(?:글로벌|global|미국|미장|US|나스닥|NASDAQ)$/i.test(f)) { flags.add('global'); continue; }
      if (/^(?:녹화중|REC|LIVE|생방송)$/i.test(f)) { flags.add('rec'); continue; }
      if (/^(?:차트|TOP\d*|순위|플레이리스트|목록)$/i.test(f)) { flags.add('chart'); rest.push(f); continue; }
      const kv = /^([^=:：]+?)\s*[=:：]\s*(.+)$/.exec(f);
      if (kv) {
        opts[kv[1].trim().replace(/\s+/g, '').toLowerCase()] = kv[2].trim();
      } else {
        rest.push(f);
      }
    }
    return { opts, flags, rest, theme };
  }

  function rtTimePct(str) {
    const m = /(\d{1,2}):(\d{2})\s*\/\s*(\d{1,2}):(\d{2})/.exec(String(str || ''));
    if (!m) return 38;
    const cur = Number(m[1]) * 60 + Number(m[2]);
    const tot = Number(m[3]) * 60 + Number(m[4]);
    if (!tot || tot <= 0) return 38;
    return Math.max(4, Math.min(100, Math.round((cur / tot) * 100)));
  }

  // --- 1. Video Call (Zoom / Google Meet / FaceTime / 영통팬싸) ---
  function renderVideoCallCard(meta, bodyLines, parsed) {
    const { opts, flags, rest, theme } = parsed;
    const isFan = /영통/i.test(meta.head);
    const app = /^(?:Zoom|줌)$/i.test(meta.head) ? 'Zoom'
      : /^(?:Google\s*Meet|구글\s*밋)$/i.test(meta.head) ? 'Google Meet'
      : /^(?:FaceTime|페이스\s*타임)$/i.test(meta.head) ? 'FaceTime'
      : isFan ? '영통 팬싸' : '화상통화';
    const title = opts['제목'] || opts['회의'] || opts['방제'] || rest[0] || app;
    const timer = opts['시간'] || opts['타이머'] || opts['남은시간'] || rest.find(r => /^\d{1,2}:\d{2}(?::\d{2})?$/.test(r)) || '00:14:22';
    const members = opts['인원'] || opts['참가자'] || '';

    const tiles = [];
    const chats = [];
    const mediaSlots = [];
    let shareText = '';
    let captionText = '';
    let inChat = false;

    for (const raw of bodyLines) {
      const t = raw.trim();
      if (!t) continue;
      if (parseCnuiIllustTag(t, { allowLegacy: true })) {
        mediaSlots.push(renderCnuiIllustSlot(t, {
          platformId: 'videocall',
          layout: 'inline',
          defaultRatio: 'mild_wide',
          ordinal: mediaSlots.length,
        }));
        continue;
      }
      if (/^\[(?:채팅|회의\s*채팅|Chat)\]$/i.test(t)) { inChat = true; continue; }
      const shM = /^\[(?:화면\s*공유|공유화면|Screen)\s*[:：]\s*([\s\S]+?)\]$/i.exec(t);
      if (shM) { shareText = shM[1].trim(); continue; }
      const capM = /^\[(?:자막|CC|Caption)\s*[:：]\s*([\s\S]+?)\]$/i.exec(t);
      if (capM) { captionText = capM[1].trim(); continue; }

      const rowM = /^-\s+([^:：\r\n]+?)(?:\s*[:：]\s*([\s\S]*))?$/.exec(t);
      if (rowM) {
        if (inChat) {
          chats.push({ who: rowM[1].trim(), text: (rowM[2] || '').trim() });
        } else {
          let name = rowM[1].trim();
          const tags = [];
          const pm = /^(.+?)\(([^()]+)\)$/.exec(name);
          if (pm) {
            name = pm[1].trim();
            tags.push(...pm[2].split(/[|｜,/]/).map(x => x.trim()).filter(Boolean));
          }
          const isSpeaking = tags.some(x => /발언|말하|speaking/i.test(x));
          const isMuted = tags.some(x => /음소거|무음|mute/i.test(x));
          const isCamOff = tags.some(x => /캠끔|비디오끔|카메라끔|off/i.test(x));
          const isHost = tags.some(x => /호스트|host|주최/i.test(x));
          const isShare = tags.some(x => /화면공유|공유|share/i.test(x));
          tiles.push({ name, status: (rowM[2] || '').trim(), isSpeaking, isMuted, isCamOff, isHost, isShare });
        }
        continue;
      }
      if (inChat && chats.length) chats[chats.length - 1].text += '\n' + t;
      else if (tiles.length) tiles[tiles.length - 1].status += (tiles[tiles.length - 1].status ? '\n' : '') + t;
      else captionText = captionText ? `${captionText}\n${t}` : t;
    }

    const gridCls = tiles.length >= 5 ? 'is-grid6' : tiles.length === 1 ? 'is-grid1' : 'is-grid4';
    const tilesHtml = tiles.length
      ? `<div class="cnui-rt-vgrid ${gridCls}">` + tiles.map(tl => {
          const flagsHtml = [
            tl.isHost ? '<span class="cnui-rt-vtag is-host">HOST</span>' : '',
            tl.isShare ? '<span class="cnui-rt-vtag is-share">공유</span>' : '',
            tl.isMuted ? '<span class="cnui-rt-vtag is-mute">음소거</span>' : '',
            tl.isCamOff ? '<span class="cnui-rt-vtag">캠끔</span>' : '',
          ].filter(Boolean).join('');
          return `<div class="cnui-rt-vtile${tl.isSpeaking ? ' is-speak' : ''}${tl.isCamOff ? ' is-camoff' : ''}">` +
            `<div class="cnui-rt-vav" aria-hidden="true">${rtEsc(tl.name.slice(0, 1).toUpperCase())}</div>` +
            `${tl.status ? `<div class="cnui-rt-vstat">${rtText(tl.status)}</div>` : ''}` +
            `<div class="cnui-rt-vfoot"><strong>${rtEsc(tl.name)}</strong>${flagsHtml}</div></div>`;
        }).join('') + `</div>`
      : '';

    const shareHtml = shareText ? `<div class="cnui-rt-vshare"><b>화면 공유 중</b><div>${rtText(shareText)}</div></div>` : '';
    const capHtml = captionText ? `<div class="cnui-rt-vcap"><span>CC</span><div>${rtText(captionText)}</div></div>` : '';
    const chatHtml = chats.length
      ? `<details class="cnui-rt-sec"><summary class="cnui-rt-sec-btn">회의 채팅 (${chats.length})</summary><div class="cnui-rt-clist">` +
        chats.map(c => `<div class="cnui-rt-crow"><b>${rtEsc(c.who)}</b><span>${rtText(c.text)}</span></div>`).join('') +
        `</div></details>`
      : '';

    const themeCls = theme === 'light' ? ' cnui-rt-theme-light' : '';
    const appAcc = isFan ? '#ec4899' : /Meet/i.test(app) ? '#00ac47' : /FaceTime/i.test(app) ? '#34c759' : '#2d8cff';
    return `<section class="cnui-rt cnui-rt-call${themeCls}" style="--rt-ac:${appAcc}" aria-label="${rtEsc(app)} ${rtEsc(title)}">` +
      `<header class="cnui-rt-head"><span class="cnui-rt-brand"><i class="cnui-sp cnui-sp-rt-call" aria-hidden="true"></i><strong>${rtEsc(title)}</strong></span><span class="cnui-rt-hmeta">${flags.has('rec') ? '<em class="cnui-rt-rec">● REC</em>' : ''}${members ? `<span>${rtEsc(members)}</span>` : ''}<span class="cnui-rt-timer">${rtEsc(timer)}</span></span></header>` +
      `${mediaSlots.join('')}${shareHtml}${tilesHtml}${capHtml}${chatHtml}` +
      `<footer class="cnui-rt-cbar" aria-hidden="true"><span>음소거</span><span>비디오</span><span>화면공유</span><span class="is-end">나가기</span></footer></section>`;
  }

  // --- 2. Music Player & Chart (Melon / Spotify / Apple Music / Genie / LINE MUSIC) ---
  function renderMusicCard(meta, bodyLines, parsed) {
    const { opts, flags, rest, theme } = parsed;
    const plat = /^(?:음원|음원\s*차트|플레이리스트)$/i.test(meta.head) ? (opts['플랫폼'] || 'Melon') : meta.head;
    const platAcc = /스포티파이|Spotify/i.test(plat) ? '#1db954'
      : /애플|Apple/i.test(plat) ? '#fa243c'
      : /지니|Genie/i.test(plat) ? '#00a8ff'
      : /LINE/i.test(plat) ? '#06c755' : '#00cd3c';

    const rows = [];
    const lyrics = [];
    const media = [];
    let highlightLyric = '';

    for (const raw of bodyLines) {
      const t = raw.trim();
      if (!t) continue;
      if (parseCnuiIllustTag(t, { allowLegacy: true })) {
        media.push(renderCnuiIllustSlot(t, {
          platformId: 'music',
          layout: 'inline',
          defaultRatio: 'square',
          ordinal: media.length,
        }));
        continue;
      }
      const lyM = /^\[(?:가사|Lyric(?:s)?)\s*[:：]\s*([\s\S]+?)\]$/i.exec(t);
      if (lyM) { highlightLyric = lyM[1].trim(); continue; }
      const rM = /^-\s+([\s\S]+)$/.exec(t);
      if (rM) {
        const ps = rM[1].split(/[|｜]/).map(x => x.trim()).filter(Boolean);
        if (ps.length >= 2) {
          let rank = '', song = '', artist = '', delta = '';
          if (/^\d{1,3}$/.test(ps[0])) { rank = ps[0]; song = ps[1] || ''; artist = ps[2] || ''; delta = ps[3] || ''; }
          else { song = ps[0]; artist = ps[1] || ''; delta = ps[2] || ''; }
          rows.push({ rank, song, artist, delta });
          continue;
        }
      }
      if (/^(?:<|<!--|\{\{|⟬|<삽화확인>)/.test(t)) {
        const emb = rtText(t);
        if (emb !== rtEsc(t)) { media.push(emb); continue; }
      }
      lyrics.push(t);
    }

    const isChart = flags.has('chart') || /차트|플레이리스트/i.test(meta.head) || (rows.length >= 2 && !opts['아티스트'] && !opts['시간']);
    const themeCls = theme === 'light' ? ' cnui-rt-theme-light' : '';

    if (isChart && rows.length) {
      const chartTitle = opts['제목'] || opts['차트'] || rest[0] || `${plat} TOP 100`;
      const stamp = opts['시각'] || opts['기준'] || '실시간';
      const listHtml = rows.map((r, i) => {
        const dCls = /▲|\+|상승/.test(r.delta) ? 'is-up' : /▼|-|하락/.test(r.delta) ? 'is-dn' : /NEW/i.test(r.delta) ? 'is-new' : '';
        return `<div class="cnui-rt-mrow"><span class="cnui-rt-mrank">${rtEsc(r.rank || String(i + 1))}</span><div class="cnui-rt-minfo"><strong>${rtInline(r.song)}</strong>${r.artist ? `<small>${rtEsc(r.artist)}</small>` : ''}</div>${r.delta ? `<span class="cnui-rt-mdelta ${dCls}">${rtEsc(r.delta)}</span>` : ''}</div>`;
      }).join('');
      return `<section class="cnui-rt cnui-rt-music${themeCls}" style="--rt-ac:${platAcc}" aria-label="${rtEsc(plat)} ${rtEsc(chartTitle)}">` +
        `<header class="cnui-rt-head"><span class="cnui-rt-brand"><i class="cnui-sp cnui-sp-rt-music" aria-hidden="true"></i><strong>${rtEsc(plat)}</strong></span><span class="cnui-rt-hmeta">${rtEsc(chartTitle)} · ${rtEsc(stamp)}</span></header>` +
        `<div class="cnui-rt-mlist">${listHtml}</div></section>`;
    }

    // Now Playing Mode
    const song = opts['곡'] || opts['곡명'] || opts['제목'] || rest[0] || '재생 중인 곡';
    const artist = opts['아티스트'] || opts['가수'] || rest[1] || '아티스트';
    const album = opts['앨범'] || '';
    const timeStr = opts['시간'] || opts['재생'] || '01:28 / 03:32';
    const likes = opts['좋아요'] || '';
    const pct = rtTimePct(timeStr);
    const [tCur, tTot] = timeStr.includes('/') ? timeStr.split('/').map(x => x.trim()) : [timeStr, ''];

    const artHtml = media.length
      ? `<div class="cnui-rt-mart-img">${media.join('')}</div>`
      : `<div class="cnui-rt-mart-ph" aria-hidden="true"><i class="cnui-sp cnui-sp-rt-music"></i></div>`;
    const lyBox = highlightLyric ? `<div class="cnui-rt-mlyric">${rtText(highlightLyric)}</div>` : '';
    const extraHtml = (lyrics.length || rows.length)
      ? `<details class="cnui-rt-sec"><summary class="cnui-rt-sec-btn">${rows.length ? `재생목록 (${rows.length})` : '전체 가사 보기'}</summary><div class="cnui-rt-mlist">` +
        (rows.length
          ? rows.map((r, i) => `<div class="cnui-rt-mrow"><span class="cnui-rt-mrank">${rtEsc(r.rank || String(i + 1))}</span><div class="cnui-rt-minfo"><strong>${rtInline(r.song)}</strong>${r.artist ? `<small>${rtEsc(r.artist)}</small>` : ''}</div></div>`).join('')
          : `<div class="cnui-rt-mfull">${lyrics.map(l => `<div>${rtText(l)}</div>`).join('')}</div>`) +
        `</div></details>`
      : '';

    return `<section class="cnui-rt cnui-rt-music${themeCls}" style="--rt-ac:${platAcc}" aria-label="${rtEsc(plat)} ${rtEsc(song)}">` +
      `<header class="cnui-rt-head"><span class="cnui-rt-brand"><i class="cnui-sp cnui-sp-rt-music" aria-hidden="true"></i><strong>${rtEsc(plat)}</strong></span><span class="cnui-rt-hmeta">NOW PLAYING${likes ? ' · ♥ ' + rtEsc(likes) : ''}</span></header>` +
      `<div class="cnui-rt-mnow">${artHtml}<div class="cnui-rt-mmeta"><h3 class="cnui-rt-title">${rtInline(song)}</h3><div class="cnui-rt-martist">${rtEsc(artist)}${album ? ' · ' + rtEsc(album) : ''}</div>` +
      `<div class="cnui-rt-mprog"><div class="cnui-rt-mbar"><i style="width:${pct}%"></i></div><div class="cnui-rt-mtime"><span>${rtEsc(tCur)}</span><span>${rtEsc(tTot)}</span></div></div>` +
      `<div class="cnui-rt-mctrls" aria-hidden="true"><span>⏮</span><span class="is-play">⏸</span><span>⏭</span></div></div></div>` +
      `${lyBox}${extraHtml}</section>`;
  }

  // --- 3. Stocks & Crypto Market (Upbit / Toss Securities / Kiwoom) ---
  function rtParseNum(str) {
    const m = /-?[\d,]+(?:\.\d+)?/.exec(String(str || ''));
    if (!m) return null;
    const n = Number(m[0].replace(/,/g, ''));
    return Number.isFinite(n) ? n : null;
  }
  function rtFmtLike(val, sample) {
    const s = String(sample || '');
    const dec = /\.(\d+)/.exec(s)?.[1]?.length || 0;
    const pre = /^[^\d-+]+/.exec(s)?.[0] || '';
    const suf = /[^\d.,\s]+$/.exec(s)?.[0] || '';
    const numStr = val.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    return `${pre}${numStr}${suf}`;
  }
  function rtHash32(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function buildMarketChartHtml(symbol, price, change, opts, chartLine, asks, bids, holdings) {
    const rawOpt = String(opts['차트'] || opts['chart'] || '').trim();
    if (/^(?:끔|off|none|없음|false|0)$/i.test(rawOpt)) return '';
    const explicitRaw = chartLine || rawOpt;
    if (!price && !change && !explicitRaw && holdings.length) return '';

    const dir = /\+|▲|상승/.test(change) ? 1 : /-|▼|하락/.test(change) ? -1 : 0;
    const trendCls = dir > 0 ? 'is-up' : dir < 0 ? 'is-dn' : 'is-flat';

    // 1. Parse explicit series if provided (>= 2 numbers)
    let pts = [];
    if (explicitRaw) {
      const nums = explicitRaw.split(/[\s,/→|]+/).map(rtParseNum).filter(v => v !== null);
      if (nums.length >= 2) {
        const last = nums.length - 1;
        for (let i = 0; i < 12; i++) {
          const pos = (i / 11) * last;
          const lo = Math.floor(pos), hi = Math.min(last, lo + 1);
          const frac = pos - lo;
          pts.push(nums[lo] + (nums[hi] - nums[lo]) * frac);
        }
      }
    }

    // 2. Otherwise synthesize deterministic realistic 12-point intraday curve
    let minVal = null, maxVal = null;
    if (pts.length === 12) {
      minVal = Math.min(...pts);
      maxVal = Math.max(...pts);
    } else {
      const baseNum = rtParseNum(price);
      const chgNum = rtParseNum(change);
      let seed = rtHash32(`${symbol}|${price}|${change}`);
      const nextRand = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return (seed & 0xffff) / 0xffff;
      };
      const startP = dir > 0 ? 0.24 : dir < 0 ? 0.78 : 0.48;
      const endP = dir > 0 ? 0.84 : dir < 0 ? 0.18 : 0.52;
      pts = [];
      for (let i = 0; i < 12; i++) {
        const t = i / 11;
        const linear = startP + (endP - startP) * t;
        const wave = Math.sin(t * Math.PI * 2.5 + (seed % 7)) * 0.11 + (nextRand() - 0.5) * 0.14;
        const v = i === 11 ? endP : Math.max(0.06, Math.min(0.94, linear + wave * (1 - t * 0.45)));
        pts.push(v);
      }
      if (baseNum !== null && baseNum > 0) {
        const amp = (chgNum !== null && Math.abs(chgNum) > 0 && Math.abs(chgNum) < baseNum * 0.5)
          ? Math.abs(chgNum) * 1.45
          : baseNum * 0.025;
        const loN = Math.max(0, dir > 0 ? baseNum - amp * 0.85 : dir < 0 ? baseNum - amp * 0.2 : baseNum - amp * 0.5);
        const hiN = dir > 0 ? baseNum + amp * 0.2 : dir < 0 ? baseNum + amp * 0.85 : baseNum + amp * 0.5;
        minVal = loN;
        maxVal = hiN;
      } else {
        const obNums = [...asks, ...bids].map(x => rtParseNum(x.price)).filter(v => v !== null);
        if (obNums.length >= 2) {
          minVal = Math.min(...obNums);
          maxVal = Math.max(...obNums);
        }
      }
    }

    const loP = Math.min(...pts), hiP = Math.max(...pts);
    const span = hiP - loP || 1;
    const ys = pts.map(v => {
      const norm = (v - loP) / span; // 0 (bottom) .. 1 (top)
      const topPct = 86 - norm * 74; // 86% .. 12%
      return `${topPct.toFixed(1)}%`;
    });
    const styleVars = ys.map((y, idx) => `--y${idx}:${y}`).join(';');
    const samplePrice = price || asks[0]?.price || bids[0]?.price || '';
    const highLbl = maxVal !== null ? rtFmtLike(maxVal, samplePrice) : '';
    const lowLbl = minVal !== null ? rtFmtLike(minVal, samplePrice) : '';
    const axisHtml = (highLbl && lowLbl)
      ? `<div class="cnui-rt-caxis"><span>최고 ${rtEsc(highLbl)}</span><span>최저 ${rtEsc(lowLbl)}</span></div>`
      : '';
    return `<div class="cnui-rt-chart ${trendCls}" style="${styleVars}" aria-label="${rtEsc(symbol)} 시세 꺾은선 차트">` +
      `<div class="cnui-rt-cplot"><div class="cnui-rt-carea" aria-hidden="true"></div><div class="cnui-rt-cline" aria-hidden="true"></div><span class="cnui-rt-cdot" style="top:${ys[11]}" aria-hidden="true"></span></div>` +
      `${axisHtml}<div class="cnui-rt-ctabs" aria-hidden="true"><span class="is-on">1일</span><span>1주</span><span>1달</span><span>1년</span></div></div>`;
  }

  function renderMarketCard(meta, bodyLines, parsed) {
    const { opts, flags, rest, theme } = parsed;
    const isGlobal = flags.has('global');
    const app = /^(?:업비트|Upbit)$/i.test(meta.head) ? 'Upbit'
      : /^(?:토스\s*증권)$/i.test(meta.head) ? '토스증권'
      : /^(?:키움|영웅문)$/i.test(meta.head) ? '키움 영웅문'
      : /^(?:코인)$/i.test(meta.head) ? '가상자산 시세'
      : /^(?:포트폴리오)$/i.test(meta.head) ? '내 포트폴리오' : '주식 시세';
    const symbol = opts['종목'] || opts['티커'] || opts['이름'] || rest[0] || app;
    const price = opts['현재가'] || opts['가격'] || opts['총자산'] || '';
    const change = opts['등락'] || opts['등락률'] || opts['수익률'] || '';
    const vol = opts['거래량'] || opts['거래대금'] || '';

    const asks = [];
    const bids = [];
    const holdings = [];
    const notes = [];
    let chartLine = '';

    for (const raw of bodyLines) {
      const t = raw.trim();
      if (!t) continue;
      const chM = /^\[(?:차트|Chart)\s*[:：]\s*([\s\S]+?)\]$/i.exec(t);
      if (chM) { chartLine = chM[1].trim(); continue; }
      const obM = /^\[(매도|매수|ASK|BID)\s*[:：]\s*([\s\S]+?)\]$/i.exec(t);
      if (obM) {
        const isAsk = /매도|ask/i.test(obM[1]);
        const ps = obM[2].split(/[|｜]/).map(x => x.trim()).filter(Boolean);
        const pctM = /(\d{1,3})%/.exec(ps[2] || '');
        const item = { price: ps[0] || '', qty: ps[1] || '', pct: pctM ? Math.min(100, Number(pctM[1])) : 50 };
        if (isAsk) asks.push(item); else bids.push(item);
        continue;
      }
      const rowM = /^-\s+([\s\S]+)$/.exec(t);
      if (rowM) {
        const ps = rowM[1].split(/[|｜]/).map(x => x.trim()).filter(Boolean);
        if (ps.length >= 2) {
          holdings.push({ name: ps[0], col1: ps[1] || '', col2: ps[2] || '', col3: ps[3] || '' });
          continue;
        }
      }
      notes.push(t);
    }

    const dirCls = (val) => /\+|▲|상승/.test(val) ? 'is-up' : /-|▼|하락/.test(val) ? 'is-dn' : '';
    const heroHtml = (price || change)
      ? `<div class="cnui-rt-khero"><div><h3 class="cnui-rt-title">${rtInline(symbol)}</h3>${vol ? `<small class="cnui-rt-kvol">거래 ${rtEsc(vol)}</small>` : ''}</div>` +
        `<div class="cnui-rt-kprice ${dirCls(change)}"><strong>${rtEsc(price)}</strong>${change ? `<span>${rtEsc(change)}</span>` : ''}</div></div>`
      : `<div class="cnui-rt-khero"><h3 class="cnui-rt-title">${rtInline(symbol)}</h3></div>`;

    const obHtml = (asks.length || bids.length)
      ? `<div class="cnui-rt-ob">` +
        asks.map(a => `<div class="cnui-rt-obrow is-ask"><span class="cnui-rt-obbar" style="width:${a.pct}%"></span><b>${rtEsc(a.price)}</b><small>${rtEsc(a.qty)}</small></div>`).join('') +
        bids.map(b => `<div class="cnui-rt-obrow is-bid"><span class="cnui-rt-obbar" style="width:${b.pct}%"></span><b>${rtEsc(b.price)}</b><small>${rtEsc(b.qty)}</small></div>`).join('') +
        `</div>`
      : '';

    const listHtml = holdings.length
      ? `<div class="cnui-rt-klist">` + holdings.map(h => {
          const chg = h.col3 || h.col2;
          return `<div class="cnui-rt-krow"><div class="cnui-rt-kleft"><strong>${rtInline(h.name)}</strong>${h.col3 ? `<small>${rtEsc(h.col1)}</small>` : ''}</div>` +
            `<div class="cnui-rt-kright ${dirCls(chg)}"><b>${rtEsc(h.col3 ? h.col2 : h.col1)}</b><span>${rtEsc(chg)}</span></div></div>`;
        }).join('') + `</div>`
      : '';

    const chartHtml = buildMarketChartHtml(symbol, price, change, opts, chartLine, asks, bids, holdings);
    const themeCls = theme === 'light' ? ' cnui-rt-theme-light' : '';
    return `<section class="cnui-rt cnui-rt-market${isGlobal ? ' is-global' : ''}${themeCls}" aria-label="${rtEsc(app)} ${rtEsc(symbol)}">` +
      `<header class="cnui-rt-head"><span class="cnui-rt-brand"><i class="cnui-sp cnui-sp-rt-market" aria-hidden="true"></i><strong>${rtEsc(app)}</strong></span><span class="cnui-rt-hmeta">${isGlobal ? 'GLOBAL' : 'KRX/KRW'}</span></header>` +
      `${heroHtml}${chartHtml}${obHtml}${listHtml}` +
      `${notes.length ? `<div class="cnui-rt-knote">${notes.map(n => `<div>${rtText(n)}</div>`).join('')}</div>` : ''}` +
      `</section>`;
  }

  function renderRealtimeBlock(meta, bodyLines) {
    const parsed = rtKV(meta.fields);
    if (meta.kind === 'videocall') return renderVideoCallCard(meta, bodyLines, parsed);
    if (meta.kind === 'music') return renderMusicCard(meta, bodyLines, parsed);
    if (meta.kind === 'market') return renderMarketCard(meta, bodyLines, parsed);
    return null;
  }

  function renderRealtimeUI(text) {
    if (typeof text !== 'string' || !/[\[［]/.test(text) || !RT_QUICK_RE.test(text)) return text;
    const lines = text.replace(/\r\n?/g, '\n').match(/[^\n]*\n|[^\n]+$/g) || [];
    const out = [];
    const isRtSpecial = s => /^-\s+/.test(s) || /^\[(?:채팅|회의\s*채팅|Chat|화면\s*공유|공유화면|Screen|자막|CC|Caption|가사|Lyric(?:s)?|차트|Chart|매도|매수|ASK|BID)\b/i.test(s) || !!parseCnuiIllustTag(s, { allowLegacy: true });
    const isOtherBlock = s => (
      isAnyCnuiBlockBoundary(s) ||
      RT_OTHER_HEADER_RE.test(s)
    );

    for (let i = 0; i < lines.length;) {
      const meta = parseRealtimeHeader(lines[i]);
      if (!meta || !enabled('realtime', meta.cfgKey)) {
        out.push(lines[i++]);
        continue;
      }
      let j = i + 1;
      const bodyLines = [];
      let empty = 0;
      while (j < lines.length) {
        const rawTrim = lines[j].trim();
        if (!rawTrim) {
          empty++;
          if (empty === 1 && j + 1 < lines.length) {
            const peek = cnuiUnwrapLine(lines[j + 1].trim());
            if (peek && !isOtherBlock(peek) && (isRtSpecial(peek) || consumeForeignEmbedLines(lines, j + 1))) {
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
        bodyLines.push(isRtSpecial(cur) || cur !== rawTrim ? cur : lines[j].replace(/[\r\n]+$/, ''));
        j++;
      }

      while (bodyLines.length && !bodyLines[bodyLines.length - 1].trim()) bodyLines.pop();
      if (!bodyLines.length && !meta.fields.length) {
        out.push(lines[i++]);
        continue;
      }
      const rendered = renderRealtimeBlock(meta, bodyLines);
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
