  // Phase 5 Stage 3 (v0.5.0): Media, Gaming & Career Renderer
  // 4 Categories: Steam (steam) · Webtoon/Webnovel (webtoon) · OTT (ott) · Jobplanet/Job Posting (career)
  // Pure PNG sprites + Zero-Lag <details> + formatWithForeignEmbeds() + consumeForeignEmbedLines() + Mobile/PC Dual View.
  const mdEsc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const mdText = s => formatWithForeignEmbeds(s, seg => mdEsc(seg).replace(/\r?\n/g, '<br>'));
  const mdInline = s => formatWithForeignEmbeds(s, seg => mdEsc(seg));

  const MD_PLATFORM_PATTERNS = [
    ['steam', 'steam', /^(?:스팀|Steam|스팀\s*상점|스팀\s*리뷰)$/i],
    ['webtoon', 'webtoon', /^(?:웹툰|웹소설|네이버\s*웹툰|카카오\s*웹툰|카카오\s*페이지|문피아|노벨피아|네이버\s*시리즈|시리즈|리디|리디북스|Webtoon|Webnovel)$/i],
    ['ott', 'ott', /^(?:넷플릭스|Netflix|티빙|TVING|왓챠|Watcha|디즈니\s*\+|디즈니플러스|Disney\+|쿠팡플레이|웨이브|OTT)$/i],
    ['career-review', 'career', /^(?:잡플래닛|Jobplanet|기업\s*리뷰|회사\s*리뷰)$/i],
    ['career-job', 'career', /^(?:채용\s*공고|채용|사람인|잡코리아|원티드|Wanted|Job\s*Posting)$/i],
    ['career-linkedin', 'career', /^(?:링크드인|LinkedIn|링크드인\s*프로필|링크드인\s*채용)$/i],
  ];
  const MD_QUICK_RE = /[\[［](?:스팀|Steam|스팀\s*상점|스팀\s*리뷰|웹툰|웹소설|네이버\s*웹툰|카카오\s*웹툰|카카오\s*페이지|문피아|노벨피아|네이버\s*시리즈|시리즈|리디|리디북스|Webtoon|Webnovel|넷플릭스|Netflix|티빙|TVING|왓챠|Watcha|디즈니\s*\+|디즈니플러스|Disney\+|쿠팡플레이|웨이브|OTT|잡플래닛|Jobplanet|기업\s*리뷰|회사\s*리뷰|채용\s*공고|채용|사람인|잡코리아|원티드|Wanted|Job\s*Posting|링크드인|LinkedIn|링크드인\s*프로필|링크드인\s*채용)(?:\||｜|]|］)/i;
  const MD_OTHER_HEADER_RE = /^[\[［](?:치지직|CHZZK|SOOP|숲|Twitch|트위치|YouTube|유튜브|Kick|킥|TikTok|틱톡|디시인사이드|아카라이브|에펨코리아|펨코|네이버카페|루리웹|Reddit|4chan|A챤네루|X[|｜]|Twitter[|｜]|인스타그램|Instagram|Patreon|알플레이|Pornhub|OnlyFans|ChatGPT|Gemini|Claude|Grok|비너스|블라인드|Blind|에브리타임|에타|더쿠|네이트판|판|인벤|보배드림|클리앙|뽐뿌|위버스|스레드|블루스카이|네이버\s*블로그|티스토리|브런치|포스타입|픽시브|다크웹|기밀문서|유출문서|나무위키|네이버\s*뉴스|다음\s*뉴스|뉴스|속보|네이버\s*검색|구글\s*검색|지식iN|지식인)/i;

  function parseMediaHeader(line) {
    const clean = cnuiUnwrapLine(line);
    const m = /^(?:\[([^\[\]［］\r\n]+)\]|［([^\[\]［］\r\n]+)］)$/.exec(clean);
    if (!m) return null;
    const raw = (m[1] ?? m[2] ?? '').trim();
    const fields = raw.split(/[|｜]/).map(x => x.trim()).filter(Boolean);
    if (!fields.length) return null;
    const head = fields[0];
    let kind = null, cfgKey = null;
    for (const [k, ck, re] of MD_PLATFORM_PATTERNS) {
      if (re.test(head)) { kind = k; cfgKey = ck; break; }
    }
    if (!kind) return null;
    return { kind, cfgKey, head, fields: fields.slice(1), raw };
  }

  function mdKV(fields) {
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

  // --- 1. Steam Store & Reviews ---
  function renderSteamCard(meta, bodyLines, parsed) {
    const { opts, rest } = parsed;
    const title = opts['게임'] || opts['게임명'] || opts['제목'] || rest[0] || 'Steam Game';
    const price = opts['가격'] || opts['판매가'] || '';
    const orig = opts['원가'] || opts['정가'] || '';
    const disc = opts['할인'] || opts['할인율'] || '';
    const sentiment = opts['평가'] || opts['평점'] || '';
    const reviewCnt = opts['리뷰'] || opts['평가수'] || '';
    const dev = opts['개발사'] || opts['개발'] || opts['배급사'] || '';
    const tags = (opts['태그'] || opts['장르'] || '').split(/[,/]/).map(x => x.trim()).filter(Boolean);

    const sentCls = /부정|negative/i.test(sentiment) ? 'is-neg' : /복합|mixed/i.test(sentiment) ? 'is-mix' : 'is-pos';
    const descs = [];
    const media = [];
    const reviews = [];

    for (const raw of bodyLines) {
      const t = raw.trim();
      if (!t) continue;
      if (parseCnuiIllustTag(t, { allowLegacy: true })) {
        media.push(renderCnuiIllustSlot(t, {
          platformId: 'steam',
          layout: 'inline',
          defaultRatio: 'wide',
          ordinal: media.length,
        }));
        continue;
      }
      const descM = /^\[(?:설명|소개|정보)\s*[:：]\s*([\s\S]+?)\]$/.exec(t);
      if (descM) { descs.push(descM[1].trim()); continue; }
      const revM = /^-\s+([^:：\r\n]+?)\s*[:：]\s*([\s\S]+)$/.exec(t);
      if (revM) {
        let who = revM[1].trim(), rec = true, play = '';
        const pm = /^(.+?)\(([^()]+)\)$/.exec(who);
        if (pm) {
          who = pm[1].trim();
          for (const seg of pm[2].split(/[|｜]/).map(x => x.trim()).filter(Boolean)) {
            if (/비추천|not\s*rec/i.test(seg)) rec = false;
            else if (/추천|rec/i.test(seg)) rec = true;
            else play = play ? `${play} · ${seg}` : seg;
          }
        }
        reviews.push({ who, rec, play, body: revM[2].trim() });
        continue;
      }
      if (/^(?:<|<!--|\{\{|⟬|<삽화확인>)/.test(t)) {
        const emb = mdText(t);
        if (emb !== mdEsc(t)) { media.push(emb); continue; }
      }
      if (reviews.length) reviews[reviews.length - 1].body += '\n' + t;
      else descs.push(t);
    }

    const priceHtml = (price || disc)
      ? `<div class="cnui-md-steam-buy">${disc ? `<span class="cnui-md-steam-disc">${mdEsc(disc)}</span>` : ''}<div class="cnui-md-steam-prices">${orig ? `<small>${mdEsc(orig)}</small>` : ''}<strong>${mdEsc(price || '무료 플레이')}</strong></div><span class="cnui-md-steam-cart">장바구니 담기</span></div>`
      : '';
    const revHtml = reviews.length
      ? `<details class="cnui-md-sec" open><summary class="cnui-md-sec-btn">유저 평가 (${reviews.length})</summary><div class="cnui-md-list">` +
        reviews.map(r => `<article class="cnui-md-srev ${r.rec ? 'is-pos' : 'is-neg'}"><div class="cnui-md-srev-top"><span class="cnui-md-srev-thumb">${r.rec ? '👍 추천' : '👎 비추천'}</span><strong>${mdEsc(r.who)}</strong>${r.play ? `<small>${mdEsc(r.play)}</small>` : ''}</div><div class="cnui-md-srev-body">${mdText(r.body)}</div></article>`).join('') +
        `</div></details>`
      : '';

    return `<section class="cnui-md cnui-md-steam" aria-label="Steam ${mdEsc(title)}">` +
      `<header class="cnui-md-head"><span class="cnui-md-brand"><i class="cnui-sp cnui-sp-md-steam" aria-hidden="true"></i><strong>STEAM</strong></span>${dev ? `<span class="cnui-md-htag">${mdEsc(dev)}</span>` : ''}</header>` +
      `<div class="cnui-md-body">` +
        `${media.length ? `<div class="cnui-md-media">${media.join('')}</div>` : ''}` +
        `<h3 class="cnui-md-title">${mdInline(title)}</h3>` +
        `${(sentiment || reviewCnt) ? `<div class="cnui-md-steam-meta"><span>모든 평가:</span><b class="cnui-md-sent ${sentCls}">${mdEsc(sentiment || '긍정적')}</b>${reviewCnt ? `<small>(${mdEsc(reviewCnt)})</small>` : ''}</div>` : ''}` +
        `${tags.length ? `<div class="cnui-md-chips">${tags.map(tg => `<span class="cnui-md-chip">${mdEsc(tg)}</span>`).join('')}</div>` : ''}` +
        `${descs.length ? `<div class="cnui-md-desc">${descs.map(d => `<p class="cnui-md-p">${mdText(d)}</p>`).join('')}</div>` : ''}` +
        `${priceHtml}` +
      `</div>${revHtml}</section>`;
  }

  // --- 2. Webtoon & Webnovel ---
  function renderWebtoonCard(meta, bodyLines, parsed) {
    const { opts, rest, theme } = parsed;
    const isNovel = /웹소설|문피아|노벨피아|시리즈|리디|Webnovel/i.test(meta.head);
    const plat = opts['플랫폼'] || (/^(?:네이버\s*웹툰|카카오\s*웹툰|카카오\s*페이지|문피아|노벨피아|네이버\s*시리즈|시리즈|리디|리디북스)$/i.test(meta.head) ? meta.head : (isNovel ? '웹소설' : '네이버웹툰'));
    const title = opts['작품'] || opts['작품명'] || opts['제목'] || rest[0] || (isNovel ? '웹소설' : '웹툰');
    const author = opts['작가'] || opts['글'] || rest[1] || '';
    const ep = opts['회차'] || opts['화'] || '';
    const rating = opts['별점'] || opts['평점'] || '';
    const platCls = /카카오/i.test(plat) ? 'is-kakao' : /문피아|리디/i.test(plat) ? 'is-blue' : /노벨피아/i.test(plat) ? 'is-purple' : 'is-naver';

    const scenes = [];
    const episodes = [];
    const comments = [];
    let authorNote = '';
    let naiOrd = 0;

    for (const raw of bodyLines) {
      const t = raw.trim();
      if (!t) continue;
      if (parseCnuiIllustTag(t, { allowLegacy: true })) {
        scenes.push(renderCnuiIllustSlot(t, {
          platformId: 'webtoon',
          layout: 'inline',
          defaultRatio: 'portrait',
          ordinal: naiOrd++,
          fallbackHtml: d => `<div class="cnui-md-scene"><span>SCENE</span><p>${mdText(d)}</p></div>`,
        }));
        continue;
      }
      const scM = /^\[(?:장면|컷|삽화|Scene)\s*[:：]\s*([\s\S]+?)\]$/i.exec(t);
      if (scM) { scenes.push(`<div class="cnui-md-scene"><span>SCENE</span><p>${mdText(scM[1].trim())}</p></div>`); continue; }
      const anM = /^\[(?:작가의\s*말|작가후기|후기)\s*[:：]\s*([\s\S]+?)\]$/i.exec(t);
      if (anM) { authorNote = anM[1].trim(); continue; }
      if (/^\[댓글\]$/.test(t)) continue;

      const cmtM = /^(--?)\s+([^:：\r\n]+?)\s*[:：]\s*([\s\S]+)$/.exec(t);
      if (cmtM) {
        const isReply = cmtM[1] === '--';
        let who = cmtM[2].trim(), isBest = false, likes = '';
        const pm = /^(.+?)\(([^()]+)\)$/.exec(who);
        if (pm) {
          who = pm[1].trim();
          for (const seg of pm[2].split(/[|｜]/).map(x => x.trim()).filter(Boolean)) {
            if (/^BEST|베댓|베스트$/i.test(seg)) isBest = true;
            else likes = likes ? `${likes} · ${seg}` : seg;
          }
        }
        if (isReply && comments.length) comments[comments.length - 1].replies.push({ who, body: cmtM[3].trim() });
        else comments.push({ who, isBest, likes, body: cmtM[3].trim(), replies: [] });
        continue;
      }

      const epRowM = /^-\s+([^|\r\n]+?)\s*[|｜]\s*([\s\S]+)$/.exec(t);
      if (epRowM) {
        const ps = [epRowM[1].trim(), ...epRowM[2].split(/[|｜]/).map(x => x.trim()).filter(Boolean)];
        episodes.push({ name: ps[0], star: ps[1] || '', date: ps[2] || '' });
        continue;
      }

      if (comments.length && !scenes.length) {
        comments[comments.length - 1].body += '\n' + t;
      } else {
        scenes.push(`<p class="cnui-md-p">${mdText(t)}</p>`);
      }
    }

    const epListHtml = episodes.length
      ? `<div class="cnui-md-eplist">${episodes.map(e => `<div class="cnui-md-eprow"><strong>${mdInline(e.name)}</strong><div class="cnui-md-epmeta">${e.star ? `<span class="cnui-md-star">${mdEsc(e.star)}</span>` : ''}${e.date ? `<small>${mdEsc(e.date)}</small>` : ''}</div></div>`).join('')}</div>`
      : '';
    const noteHtml = authorNote ? `<div class="cnui-md-anote"><b>작가의 말</b><p>${mdText(authorNote)}</p></div>` : '';
    const cmtHtml = comments.length
      ? `<details class="cnui-md-sec" open><summary class="cnui-md-sec-btn">댓글 (${comments.length})</summary><div class="cnui-md-list">` +
        comments.map(c => {
          const reps = c.replies.map(r => `<div class="cnui-md-reply"><b>${mdEsc(r.who)}</b><span>${mdText(r.body)}</span></div>`).join('');
          return `<article class="cnui-md-cmt"><div class="cnui-md-cmt-top">${c.isBest ? '<span class="cnui-md-best">BEST</span>' : ''}<strong>${mdEsc(c.who)}</strong>${c.likes ? `<small>${mdEsc(c.likes)}</small>` : ''}</div><div class="cnui-md-cmt-body">${mdText(c.body)}</div>${reps}</article>`;
        }).join('') +
        `</div></details>`
      : '';

    const themeCls = theme === 'light' ? ' cnui-md-theme-light' : '';
    return `<section class="cnui-md cnui-md-webtoon ${platCls}${themeCls}" aria-label="${mdEsc(plat)} ${mdEsc(title)}">` +
      `<header class="cnui-md-head"><span class="cnui-md-brand"><i class="cnui-sp cnui-sp-md-webtoon" aria-hidden="true"></i><strong>${mdEsc(plat)}</strong></span>${rating ? `<span class="cnui-md-star-pill">★ ${mdEsc(rating)}</span>` : ''}</header>` +
      `<div class="cnui-md-body">` +
        `<h3 class="cnui-md-title">${mdInline(title)}</h3>` +
        `${(author || ep) ? `<div class="cnui-md-sub">${author ? `<span>${mdEsc(author)}</span>` : ''}${ep ? `<b>${mdEsc(ep)}</b>` : ''}</div>` : ''}` +
        `${scenes.length ? `<div class="cnui-md-desc">${scenes.join('')}</div>` : ''}` +
        `${epListHtml}${noteHtml}` +
      `</div>${cmtHtml}</section>`;
  }

  // --- 3. OTT (Netflix / TVING / Watcha / Disney+) ---
  function renderOttCard(meta, bodyLines, parsed) {
    const { opts, rest } = parsed;
    const brandName = /^(?:OTT)$/i.test(meta.head) ? (opts['플랫폼'] || 'NETFLIX') : meta.head.toUpperCase();
    const title = opts['작품'] || opts['작품명'] || opts['제목'] || rest[0] || '오리지널 시리즈';
    const match = opts['일치율'] || opts['매치'] || '';
    const year = opts['연도'] || opts['공개'] || '';
    const age = opts['등급'] || opts['연령'] || '';
    const season = opts['시즌'] || opts['분량'] || '';
    const rank = opts['순위'] || opts['랭킹'] || '';
    const quality = opts['화질'] || 'HD';
    const brandCls = /티빙|TVING/i.test(brandName) ? 'is-tving' : /왓챠|WATCHA/i.test(brandName) ? 'is-watcha' : /디즈니|DISNEY/i.test(brandName) ? 'is-disney' : 'is-netflix';

    const plots = [];
    const castLines = [];
    const media = [];
    const episodes = [];

    for (const raw of bodyLines) {
      const t = raw.trim();
      if (!t) continue;
      if (parseCnuiIllustTag(t, { allowLegacy: true })) {
        media.push(renderCnuiIllustSlot(t, {
          platformId: 'ott',
          layout: 'inline',
          defaultRatio: 'wide',
          ordinal: media.length,
        }));
        continue;
      }
      const plotM = /^\[(?:줄거리|시놉시스|설명)\s*[:：]\s*([\s\S]+?)\]$/i.exec(t);
      if (plotM) { plots.push(plotM[1].trim()); continue; }
      const castM = /^\[(출연|감독|크리에이터|장르)\s*[:：]\s*([\s\S]+?)\]$/i.exec(t);
      if (castM) { castLines.push([castM[1], castM[2].trim()]); continue; }
      const epM = /^-\s+([^|\r\n]+?)(?:\s*[|｜]\s*([\s\S]+))?$/.exec(t);
      if (epM) {
        const ps = epM[2] ? epM[2].split(/[|｜]/).map(x => x.trim()).filter(Boolean) : [];
        let dur = '', sum = '';
        if (ps.length >= 2) { dur = ps[0]; sum = ps.slice(1).join(' · '); }
        else if (ps.length === 1) { if (/분|시간|min/i.test(ps[0])) dur = ps[0]; else sum = ps[0]; }
        episodes.push({ name: epM[1].trim(), dur, sum });
        continue;
      }
      if (/^(?:<|<!--|\{\{|⟬|<삽화확인>)/.test(t)) {
        const emb = mdText(t);
        if (emb !== mdEsc(t)) { media.push(emb); continue; }
      }
      plots.push(t);
    }

    const metaPills = [
      match ? `<b class="cnui-md-ott-match">${mdEsc(match)} 일치</b>` : '',
      year ? `<span>${mdEsc(year)}</span>` : '',
      age ? `<span class="cnui-md-ott-pill">${mdEsc(age)}</span>` : '',
      season ? `<span>${mdEsc(season)}</span>` : '',
      `<span class="cnui-md-ott-pill">${mdEsc(quality)}</span>`,
    ].filter(Boolean).join('');

    const epHtml = episodes.length
      ? `<details class="cnui-md-sec" open><summary class="cnui-md-sec-btn">회차 정보 (${episodes.length})</summary><div class="cnui-md-list">` +
        episodes.map((e, idx) => `<div class="cnui-md-ottep"><span class="cnui-md-ott-num">${idx + 1}</span><div class="cnui-md-ottep-main"><div class="cnui-md-ottep-top"><strong>${mdInline(e.name)}</strong>${e.dur ? `<small>${mdEsc(e.dur)}</small>` : ''}</div>${e.sum ? `<p>${mdText(e.sum)}</p>` : ''}</div></div>`).join('') +
        `</div></details>`
      : '';

    return `<section class="cnui-md cnui-md-ott ${brandCls}" aria-label="${mdEsc(brandName)} ${mdEsc(title)}">` +
      `<header class="cnui-md-head"><span class="cnui-md-brand"><i class="cnui-sp cnui-sp-md-ott" aria-hidden="true"></i><strong>${mdEsc(brandName)}</strong></span>${rank ? `<span class="cnui-md-ott-rank">${mdEsc(rank)}</span>` : ''}</header>` +
      `<div class="cnui-md-body">` +
        `${media.length ? `<div class="cnui-md-media">${media.join('')}</div>` : ''}` +
        `<h3 class="cnui-md-title">${mdInline(title)}</h3>` +
        `<div class="cnui-md-ott-meta">${metaPills}</div>` +
        `<div class="cnui-md-ott-acts"><span class="cnui-md-ott-play">▶ 재생</span><span class="cnui-md-ott-sub">+ 내가 찜한 콘텐츠</span></div>` +
        `${plots.length ? `<div class="cnui-md-desc">${plots.map(p => `<p class="cnui-md-p">${mdText(p)}</p>`).join('')}</div>` : ''}` +
        `${castLines.length ? `<div class="cnui-md-ott-cast">${castLines.map(([k, v]) => `<div><span>${mdEsc(k)}:</span> ${mdEsc(v)}</div>`).join('')}</div>` : ''}` +
      `</div>${epHtml}</section>`;
  }

  // --- 4. Career (Jobplanet Review & Job Posting) ---
  function renderCareerReview(meta, bodyLines, parsed) {
    const { opts, rest, theme } = parsed;
    const company = opts['회사'] || opts['회사명'] || opts['기업'] || rest[0] || '기업 리뷰';
    const score = opts['별점'] || opts['평점'] || '3.5';
    const industry = opts['업종'] || opts['분야'] || '';
    const recRate = opts['추천율'] || '';
    const salary = opts['연봉'] || '';

    const reviews = [];
    const notes = [];
    for (const raw of bodyLines) {
      const t = raw.trim();
      if (!t) continue;
      const rm = /^-\s+([^:：\r\n]+?)\s*[:：]\s*([\s\S]+)$/.exec(t);
      if (rm) {
        let role = rm[1].trim(), empMeta = '';
        const pm = /^(.+?)\(([^()]+)\)$/.exec(role);
        if (pm) { role = pm[1].trim(); empMeta = pm[2].trim(); }
        const body = rm[2].trim();
        let pros = '', cons = '', plain = '';
        const pcM = /장점\s*[:：]\s*([\s\S]+?)\s*[|｜]\s*단점\s*[:：]\s*([\s\S]+)$/.exec(body);
        if (pcM) { pros = pcM[1].trim(); cons = pcM[2].trim(); }
        else if (/^장점\s*[:：]/.test(body)) pros = body.replace(/^장점\s*[:：]\s*/, '');
        else if (/^단점\s*[:：]/.test(body)) cons = body.replace(/^단점\s*[:：]\s*/, '');
        else plain = body;
        reviews.push({ role, empMeta, pros, cons, plain });
        continue;
      }
      notes.push(t);
    }

    const metrics = [
      industry ? `<span class="cnui-md-chip">${mdEsc(industry)}</span>` : '',
      recRate ? `<span class="cnui-md-chip">기업 추천율 ${mdEsc(recRate)}</span>` : '',
      salary ? `<span class="cnui-md-chip">연봉 ${mdEsc(salary)}</span>` : '',
    ].filter(Boolean).join('');

    const revHtml = reviews.length
      ? `<div class="cnui-md-list">${reviews.map(r => `<article class="cnui-md-crev"><div class="cnui-md-crev-top"><strong>${mdEsc(r.role)}</strong>${r.empMeta ? `<small>${mdEsc(r.empMeta)}</small>` : ''}</div>${r.pros ? `<div class="cnui-md-pros"><b>장점</b><span>${mdText(r.pros)}</span></div>` : ''}${r.cons ? `<div class="cnui-md-cons"><b>단점</b><span>${mdText(r.cons)}</span></div>` : ''}${r.plain ? `<p class="cnui-md-p">${mdText(r.plain)}</p>` : ''}</article>`).join('')}</div>`
      : '';

    const themeCls = theme === 'light' ? ' cnui-md-theme-light' : '';
    return `<section class="cnui-md cnui-md-career${themeCls}" aria-label="잡플래닛 ${mdEsc(company)}">` +
      `<header class="cnui-md-head"><span class="cnui-md-brand"><i class="cnui-sp cnui-sp-md-career" aria-hidden="true"></i><strong>Jobplanet</strong></span><span class="cnui-md-htag">기업 리뷰</span></header>` +
      `<div class="cnui-md-body">` +
        `<div class="cnui-md-c-hero"><div><h3 class="cnui-md-title">${mdInline(company)}</h3>${metrics ? `<div class="cnui-md-chips">${metrics}</div>` : ''}</div><div class="cnui-md-c-score"><strong>★ ${mdEsc(score)}</strong><small>총만족도</small></div></div>` +
        `${notes.length ? `<div class="cnui-md-desc">${notes.map(n => `<p class="cnui-md-p">${mdText(n)}</p>`).join('')}</div>` : ''}` +
        `${revHtml}` +
      `</div></section>`;
  }

  function renderJobPosting(meta, bodyLines, parsed) {
    const { opts, rest, theme } = parsed;
    const plat = opts['플랫폼'] || (/^(?:사람인|잡코리아|원티드|Wanted)$/i.test(meta.head) ? meta.head : '채용공고');
    const company = opts['회사'] || opts['회사명'] || rest[0] || '채용 기업';
    const pos = opts['포지션'] || opts['직무'] || opts['제목'] || rest[1] || rest[0] || '채용 포지션';
    const exp = opts['경력'] || '';
    const salary = opts['연봉'] || opts['급여'] || '';
    const loc = opts['근무지'] || opts['지역'] || opts['위치'] || '';
    const due = opts['마감'] || opts['마감일'] || '';

    const chips = [
      exp ? `<span class="cnui-md-chip">경력 ${mdEsc(exp)}</span>` : '',
      salary ? `<span class="cnui-md-chip">연봉 ${mdEsc(salary)}</span>` : '',
      loc ? `<span class="cnui-md-chip">${mdEsc(loc)}</span>` : '',
      due ? `<span class="cnui-md-chip is-due">${mdEsc(due)}</span>` : '',
    ].filter(Boolean).join('');

    const blocks = [];
    for (const raw of bodyLines) {
      const t = raw.trim();
      if (!t) continue;
      const secM = /^\[([^\]\r\n:：]+)\]$/.exec(t);
      if (secM) { blocks.push(`<div class="cnui-md-jsec">${mdEsc(secM[1].trim())}</div>`); continue; }
      const kvM = /^\[([^\]\r\n:：]+)\s*[:：]\s*([\s\S]+?)\]$/.exec(t);
      if (kvM) { blocks.push(`<div class="cnui-md-jsec">${mdEsc(kvM[1].trim())}</div><p class="cnui-md-p">${mdText(kvM[2].trim())}</p>`); continue; }
      if (/^-\s+/.test(t)) { blocks.push(`<div class="cnui-md-jbullet">• ${mdText(t.replace(/^-\s+/, ''))}</div>`); continue; }
      blocks.push(`<p class="cnui-md-p">${mdText(t)}</p>`);
    }

    const themeCls = theme === 'light' ? ' cnui-md-theme-light' : '';
    return `<section class="cnui-md cnui-md-career cnui-md-job${themeCls}" aria-label="${mdEsc(plat)} ${mdEsc(pos)}">` +
      `<header class="cnui-md-head"><span class="cnui-md-brand"><i class="cnui-sp cnui-sp-md-career" aria-hidden="true"></i><strong>${mdEsc(plat)}</strong></span><span class="cnui-md-htag">${mdEsc(company)}</span></header>` +
      `<div class="cnui-md-body">` +
        `<h3 class="cnui-md-title">${mdInline(pos)}</h3>` +
        `${chips ? `<div class="cnui-md-chips">${chips}</div>` : ''}` +
        `${blocks.length ? `<div class="cnui-md-desc">${blocks.join('')}</div>` : ''}` +
      `</div>` +
      `<footer class="cnui-md-jbar"><span class="cnui-md-jbm">☆ 북마크</span><span class="cnui-md-japply">지원하기</span></footer>` +
      `</section>`;
  }

  function renderLinkedIn(meta, bodyLines, parsed) {
    const { opts, rest, theme } = parsed;
    const isJob = /채용/.test(meta.head) || Boolean(opts['포지션'] || opts['마감'] || opts['마감일']);
    const title = opts['이름'] || opts['포지션'] || opts['제목'] || rest[0] || 'LinkedIn';
    const sub = opts['직함'] || opts['직무'] || opts['회사'] || opts['회사명'] || rest[1] || '';
    const loc = opts['지역'] || opts['근무지'] || opts['위치'] || '';
    const conn = opts['1촌'] || opts['일촌'] || opts['팔로워'] || opts['지원자'] || '';
    const exp = opts['경력'] || '';
    const due = opts['마감'] || opts['마감일'] || '';

    const chips = [
      loc ? `<span class="cnui-md-chip">${mdEsc(loc)}</span>` : '',
      conn ? `<span class="cnui-md-chip">${mdEsc(conn)}</span>` : '',
      exp ? `<span class="cnui-md-chip">경력 ${mdEsc(exp)}</span>` : '',
      due ? `<span class="cnui-md-chip is-due">${mdEsc(due)}</span>` : '',
    ].filter(Boolean).join('');

    const blocks = [];
    for (const raw of bodyLines) {
      const t = raw.trim();
      if (!t) continue;
      const secM = /^\[([^\]\r\n:：]+)\]$/.exec(t);
      if (secM) { blocks.push(`<div class="cnui-md-jsec">${mdEsc(secM[1].trim())}</div>`); continue; }
      const kvM = /^\[([^\]\r\n:：]+)\s*[:：]\s*([\s\S]+?)\]$/.exec(t);
      if (kvM) { blocks.push(`<div class="cnui-md-jsec">${mdEsc(kvM[1].trim())}</div><p class="cnui-md-p">${mdText(kvM[2].trim())}</p>`); continue; }
      if (/^-\s+/.test(t)) { blocks.push(`<div class="cnui-md-jbullet">• ${mdText(t.replace(/^-\s+/, ''))}</div>`); continue; }
      blocks.push(`<p class="cnui-md-p">${mdText(t)}</p>`);
    }

    const themeCls = theme === 'dark' ? '' : ' cnui-md-theme-light';
    return `<section class="cnui-md cnui-md-career cnui-md-job cnui-md-linkedin${themeCls}" aria-label="LinkedIn ${mdEsc(title)}">` +
      `<header class="cnui-md-head"><span class="cnui-md-brand"><span class="cnui-md-li-mark" aria-hidden="true">in</span><strong>LinkedIn</strong></span>${sub ? `<span class="cnui-md-htag">${mdEsc(sub)}</span>` : ''}</header>` +
      `<div class="cnui-md-body">` +
        `<h3 class="cnui-md-title">${mdInline(title)}</h3>` +
        `${chips ? `<div class="cnui-md-chips">${chips}</div>` : ''}` +
        `${blocks.length ? `<div class="cnui-md-desc">${blocks.join('')}</div>` : ''}` +
      `</div>` +
      `<footer class="cnui-md-jbar"><span class="cnui-md-jbm">${isJob ? '저장' : '메시지'}</span><span class="cnui-md-japply">${isJob ? '간편 지원' : '+ 1촌 맺기'}</span></footer>` +
      `</section>`;
  }

  function renderMediaBlock(meta, bodyLines) {
    const parsed = mdKV(meta.fields);
    if (meta.kind === 'steam') return renderSteamCard(meta, bodyLines, parsed);
    if (meta.kind === 'webtoon') return renderWebtoonCard(meta, bodyLines, parsed);
    if (meta.kind === 'ott') return renderOttCard(meta, bodyLines, parsed);
    if (meta.kind === 'career-review') return renderCareerReview(meta, bodyLines, parsed);
    if (meta.kind === 'career-job') return renderJobPosting(meta, bodyLines, parsed);
    if (meta.kind === 'career-linkedin') return renderLinkedIn(meta, bodyLines, parsed);
    return null;
  }

  function renderMediaUI(text) {
    if (typeof text !== 'string' || !/[\[［]/.test(text) || !MD_QUICK_RE.test(text)) return text;
    const lines = text.replace(/\r\n?/g, '\n').match(/[^\n]*\n|[^\n]+$/g) || [];
    const out = [];
    const isMdSpecial = s => /^--?\s+/.test(s) || /^\[(?:설명|소개|정보|장면|컷|삽화|Scene|작가의\s*말|작가후기|후기|줄거리|시놉시스|출연|감독|크리에이터|장르|주요업무|자격요건|우대사항|혜택|복지|경력|학력|스킬|댓글)\b/i.test(s) || !!parseCnuiIllustTag(s, { allowLegacy: true });
    const isOtherBlock = s => (
      isAnyCnuiBlockBoundary(s) ||
      MD_OTHER_HEADER_RE.test(s)
    );

    for (let i = 0; i < lines.length;) {
      const meta = parseMediaHeader(lines[i]);
      if (!meta || !enabled('media', meta.cfgKey)) {
        out.push(lines[i++]);
        continue;
      }
      let j = i + 1;
      const bodyLines = [];
      let empty = 0;
      let doubleSpaced = false;
      while (j < lines.length) {
        const rawTrim = lines[j].trim();
        if (!rawTrim) {
          empty++;
          if (j === i + 1 && empty === 1) doubleSpaced = true;
          if (empty === 1 && j + 1 < lines.length) {
            const peek = cnuiUnwrapLine(lines[j + 1].trim());
            if (peek && !/^#{1,6}\s+|^-{3,}$|^```/.test(peek) && !isOtherBlock(peek) && (doubleSpaced || bodyLines.length === 0 || isMdSpecial(peek) || consumeForeignEmbedLines(lines, j + 1))) {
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
        bodyLines.push(isMdSpecial(cur) || cur !== rawTrim ? cur : lines[j].replace(/[\r\n]+$/, ''));
        j++;
      }

      while (bodyLines.length && !bodyLines[bodyLines.length - 1].trim()) bodyLines.pop();
      if (!bodyLines.length && !meta.fields.length) {
        out.push(lines[i++]);
        continue;
      }
      const rendered = renderMediaBlock(meta, bodyLines);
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
