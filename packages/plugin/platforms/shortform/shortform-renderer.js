  // Phase 4 Stage 2 (v0.3.0): Shortform 4-Platform Renderer
  // Supports: YouTube Shorts, TikTok Shortform Video, CHZZK Clip, SOOP Clip/Catch.
  // Pure PNG icons, Zero-Lag <details> comments, formatWithForeignEmbeds(), 4-model phone frame compatible.
  const sfEsc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const sfText = s => formatWithForeignEmbeds(s, seg => sfEsc(seg).replace(/(^|\s)(#[^\s#<>&"']{1,30})/g, '$1<span class="cnui-sf-tag">$2</span>').replace(/\r?\n/g, '<br>'));

  const SF_HEADER_MAP = [
    ['ytshorts', 'ytshorts', /^(?:유튜브\s*쇼츠|YouTube\s*Shorts?|YT\s*Shorts?|쇼츠)$/i],
    ['tiktokshort', 'tiktok', /^(?:틱톡\s*(?:숏폼|영상|클립|피드)|TikTok\s*(?:Short(?:form)?|Video|Clip|Feed))$/i],
    ['chzzkclip', 'chzzkclip', /^(?:치지직\s*(?:클립|숏폼)|CHZZK\s*(?:Clips?|Short))$/i],
    ['soopclip', 'soopclip', /^(?:(?:SOOP|숲)\s*(?:클립|캐치|숏폼)|SOOP\s*(?:Clips?|Catch|Short))$/i],
  ];
  const SF_QUICK_RE = /[\[［](?:유튜브\s*쇼츠|YouTube\s*Shorts?|YT\s*Shorts?|쇼츠|틱톡\s*(?:숏폼|영상|클립|피드)|TikTok\s*(?:Short(?:form)?|Video|Clip|Feed)|치지직\s*(?:클립|숏폼)|CHZZK\s*(?:Clips?|Short)|(?:SOOP|숲)\s*(?:클립|캐치|숏폼)|SOOP\s*(?:Clips?|Catch|Short))(?:\||｜|]|］)/i;
  const SF_OTHER_HEADER_RE = /^[\[［](?:치지직\s*방송|CHZZK\s*Live|SOOP\s*방송|숲\s*방송|Twitch|트위치|YouTube\s*Live|유튜브\s*라이브|Kick|킥|TikTok\s*Live|틱톡\s*라이브|디시인사이드|아카라이브|에펨코리아|펨코|네이버카페|루리웹|Reddit|4chan|A챤네루|X[|｜]|Twitter[|｜]|인스타그램|Instagram|Patreon|알플레이|Pornhub|OnlyFans|ChatGPT|Gemini|Claude|Grok|비너스)/i;

  const SF_BRAND_META = {
    ytshorts: { label: 'Shorts', icon: 'sf-shorts', cta: '구독', defaultCreator: '@creator', defaultAudio: '원본 사운드' },
    tiktokshort: { label: 'TikTok', icon: 'sf-tiktok', cta: '팔로우', defaultCreator: '@tiktoker', defaultAudio: '오리지널 사운드' },
    chzzkclip: { label: 'CHZZK CLIP', icon: 'sf-chzzk', cta: '팔로우', defaultCreator: '스트리머', defaultAudio: '' },
    soopclip: { label: 'SOOP CATCH', icon: 'sf-soop', cta: '즐겨찾기', defaultCreator: '스트리머', defaultAudio: '' },
  };

  function parseShortformHeader(line) {
    const clean = cnuiUnwrapLine(line);
    const m = /^(?:\[([^\[\]［］\r\n]+)\]|［([^\[\]［］\r\n]+)］)$/.exec(clean);
    if (!m) return null;
    const raw = (m[1] ?? m[2] ?? '').trim();
    const fields = raw.split(/[|｜]/).map(x => x.trim()).filter(Boolean);
    if (!fields.length) return null;
    const head = fields[0];
    for (const [kind, cfgKey, re] of SF_HEADER_MAP) {
      if (re.test(head)) return { kind, cfgKey, head, fields: fields.slice(1), raw };
    }
    return null;
  }

  function sfKV(fields) {
    const opts = {};
    const rest = [];
    let theme = '';
    for (const f of fields) {
      if (/^(?:다크|어두움|dark)$/i.test(f)) { theme = 'dark'; continue; }
      if (/^(?:라이트|밝음|light)$/i.test(f)) { theme = 'light'; continue; }
      const kv = /^([^=:：]+?)\s*[=:：]\s*(.+)$/.exec(f);
      if (kv) opts[kv[1].trim().replace(/\s+/g, '').toLowerCase()] = kv[2].trim();
      else rest.push(f);
    }
    return { opts, rest, theme };
  }

  function renderShortformCard(meta, bodyLines) {
    const brand = SF_BRAND_META[meta.kind];
    const { opts, rest, theme } = sfKV(meta.fields);
    const title = opts['제목'] || opts['title'] || rest[0] || `${brand.label} 영상`;
    const creator = opts['채널'] || opts['작성자'] || opts['스트리머'] || opts['크리에이터'] || opts['bj'] || opts['creator'] || rest[1] || brand.defaultCreator;
    const clipper = opts['클립제작'] || opts['클리퍼'] || opts['제작자'] || opts['clipper'] || '';
    const category = opts['카테고리'] || opts['게임'] || opts['category'] || '';
    const duration = opts['길이'] || opts['재생시간'] || opts['시간'] || opts['duration'] || (meta.kind === 'chzzkclip' || meta.kind === 'soopclip' ? '00:42' : '00:38');
    const views = opts['조회'] || opts['조회수'] || opts['views'] || '';
    const likes = opts['좋아요'] || opts['추천'] || opts['likes'] || '1.2만';
    const saves = opts['저장'] || opts['북마크'] || opts['saves'] || '';
    const shares = opts['공유'] || opts['shares'] || '공유';
    const audio = opts['음악'] || opts['사운드'] || opts['bgm'] || opts['audio'] || brand.defaultAudio;
    let commentCountLabel = opts['댓글'] || opts['comments'] || '';

    const sceneBlocks = [];
    const captions = [];
    const comments = [];
    let naiOrdinal = 0;
    let naiBgHtml = '';
    for (const raw of bodyLines) {
      const s = raw.trim();
      if (!s) continue;
      if (parseCnuiIllustTag(s, { allowLegacy: true })) {
        const slotHtml = renderCnuiIllustSlot(s, {
          platformId: meta.cfgKey,
          layout: 'bg',
          defaultRatio: 'tall',
          ordinal: naiOrdinal++,
          fallbackHtml: d => `<div class="cnui-sf-scene">${sfText(d)}</div>`,
        });
        if (cnuiNaiRuntimeEnabled() && !naiBgHtml) {
          naiBgHtml = slotHtml;
        } else {
          sceneBlocks.push({ rawHtml: slotHtml });
        }
        continue;
      }
      const sceneM = /^\[(?:영상|장면|설명|화면|클립|Scene|Video)\s*[:：]\s*([\s\S]+?)\]$/i.exec(s);
      if (sceneM) { sceneBlocks.push(sceneM[1].trim()); continue; }
      const capM = /^\[(?:자막|캡션|대사|Subtitle|Caption)\s*[:：]\s*([\s\S]+?)\]$/i.exec(s);
      if (capM) { captions.push(capM[1].trim()); continue; }
      if (/^--?\s+/.test(s)) {
        const isReply = s.startsWith('--');
        const cleaned = s.replace(/^--?\s+/, '');
        const cm = /^([^:：\r\n]{1,60})\s*[:：]\s*([\s\S]+)$/.exec(cleaned);
        if (cm) {
          let whoRaw = cm[1].trim();
          const body = cm[2].trim();
          let pinned = false, hearted = false, isCreator = false, cLikes = '', cTime = '';
          const metaM = /^(.+?)\s*\(([^()]{1,48})\)\s*$/.exec(whoRaw);
          if (metaM) {
            whoRaw = metaM[1].trim();
            for (const tk of metaM[2].split(/[|,·]/).map(x => x.trim()).filter(Boolean)) {
              if (/^(?:고정|상단고정|pin|pinned)$/i.test(tk)) pinned = true;
              else if (/^(?:하트|좋아요표시|heart)$/i.test(tk)) hearted = true;
              else if (/^(?:작성자|크리에이터|스트리머|채널|creator|author)$/i.test(tk)) isCreator = true;
              else if (/^(?:좋아요|추천|👍|❤)\s*[\d.,만천kKmM]+$/i.test(tk)) cLikes = tk.replace(/^(?:좋아요|추천|👍|❤)\s*/i, '');
              else if (/(?:방금|초\s*전|분\s*전|시간\s*전|일\s*전|주\s*전|개월\s*전|ago)/i.test(tk)) cTime = tk;
              else if (/^\d[\d.,만천kKmM]*$/.test(tk) && !cLikes) cLikes = tk;
            }
          }
          const item = { who: whoRaw, body, pinned, hearted, isCreator, cLikes, cTime, replies: [] };
          if (isReply && comments.length) comments[comments.length - 1].replies.push(item);
          else comments.push(item);
          continue;
        }
      }
      // Plain line or external illustration embed inside vertical stage
      sceneBlocks.push(s);
    }

    const totalComments = comments.reduce((acc, c) => acc + 1 + c.replies.length, 0);
    if (!commentCountLabel) commentCountLabel = totalComments ? String(totalComments) : '0';

    const topMetaBits = [
      category ? `<span class="cnui-sf-cat">${sfEsc(category)}</span>` : '',
      views ? `<span class="cnui-sf-views">조회 ${sfEsc(views)}</span>` : '',
      duration ? `<span class="cnui-sf-dur">${sfEsc(duration)}</span>` : '',
    ].filter(Boolean).join('');

    const stageVisual = sceneBlocks.length
      ? `<div class="cnui-sf-visual">${sceneBlocks.map(b => (b && typeof b === 'object' && 'rawHtml' in b) ? b.rawHtml : `<div class="cnui-sf-scene">${sfText(b)}</div>`).join('')}</div>`
      : naiBgHtml
        ? `<div class="cnui-sf-visual cnui-sf-visual-min" aria-hidden="true"></div>`
        : `<div class="cnui-sf-visual cnui-sf-visual-min"><span class="cnui-sf-play-badge" aria-hidden="true">▶</span><span class="cnui-sf-visual-hint">${sfEsc(duration)}</span></div>`;

    const captionHtml = captions.length
      ? `<div class="cnui-sf-caption">${captions.map(c => `<span>${sfText(c)}</span>`).join('')}</div>`
      : '';

    const railHtml =
      `<aside class="cnui-sf-rail" aria-label="영상 반응">` +
      `<span class="cnui-sf-act"><span class="cnui-sf-act-ic"><i class="cnui-sp cnui-sp-sf-heart" aria-hidden="true"></i></span><b>${sfEsc(likes)}</b></span>` +
      `<span class="cnui-sf-act"><span class="cnui-sf-act-ic"><i class="cnui-sp cnui-sp-sf-comment" aria-hidden="true"></i></span><b>${sfEsc(commentCountLabel)}</b></span>` +
      (saves ? `<span class="cnui-sf-act"><span class="cnui-sf-act-ic"><i class="cnui-sp cnui-sp-mob-memo" aria-hidden="true"></i></span><b>${sfEsc(saves)}</b></span>` : '') +
      `<span class="cnui-sf-act"><span class="cnui-sf-act-ic"><i class="cnui-sp cnui-sp-sf-share" aria-hidden="true"></i></span><b>${sfEsc(shares)}</b></span>` +
      `</aside>`;

    const creatorInitial = creator.replace(/^@/, '').slice(0, 1).toUpperCase() || 'C';
    const overlayHtml =
      `<div class="cnui-sf-overlay">` +
      `<div class="cnui-sf-creator-row">` +
      `<span class="cnui-sf-av" aria-hidden="true">${sfEsc(creatorInitial)}</span>` +
      `<strong class="cnui-sf-creator">${sfEsc(creator)}</strong>` +
      `<span class="cnui-sf-cta">${sfEsc(brand.cta)}</span>` +
      `</div>` +
      `<div class="cnui-sf-title">${sfText(title)}</div>` +
      (clipper ? `<div class="cnui-sf-clipper">클립 제작 · ${sfEsc(clipper)}</div>` : '') +
      (audio ? `<div class="cnui-sf-audio"><i class="cnui-sp cnui-sp-sf-music" aria-hidden="true"></i><span>${sfEsc(audio)}</span></div>` : '') +
      `</div>`;

    const renderCmt = (c, isReply) => {
      const badges = [
        c.pinned ? '<span class="cnui-sf-c-badge is-pin">고정됨</span>' : '',
        c.isCreator ? '<span class="cnui-sf-c-badge is-creator">크리에이터</span>' : '',
        c.hearted ? '<span class="cnui-sf-c-badge is-heart">♥</span>' : '',
      ].filter(Boolean).join('');
      return `<div class="cnui-sf-cmt${isReply ? ' is-reply' : ''}">` +
        `<div class="cnui-sf-cmt-head"><strong>${sfEsc(c.who)}</strong>${badges}${c.cTime ? `<small>${sfEsc(c.cTime)}</small>` : ''}${c.cLikes ? `<span class="cnui-sf-c-like">♥ ${sfEsc(c.cLikes)}</span>` : ''}</div>` +
        `<div class="cnui-sf-cmt-body">${sfText(c.body)}</div>` +
        `</div>`;
    };

    const commentsHtml = comments.length
      ? `<details class="cnui-sf-comments" open><summary class="cnui-sf-comments-btn"><i class="cnui-sp cnui-sp-sf-comment" aria-hidden="true"></i>댓글 ${sfEsc(commentCountLabel)}개 (접기/펼치기)</summary><div class="cnui-sf-cmt-list">${comments.map(c => renderCmt(c, false) + c.replies.map(r => renderCmt(r, true)).join('')).join('')}</div></details>`
      : '';

    const themeCls = theme === 'light' ? ' cnui-sf-theme-light' : '';
    const stageCls = naiBgHtml ? 'cnui-sf-stage has-nai-bg' : 'cnui-sf-stage';
    return `<section class="cnui-sf cnui-sf-${meta.kind}${themeCls}" aria-label="${sfEsc(brand.label)} ${sfEsc(title)}">` +
      `<div class="${stageCls}">${naiBgHtml}` +
      `<header class="cnui-sf-top"><span class="cnui-sf-brand"><i class="cnui-sp cnui-sp-${brand.icon}" aria-hidden="true"></i><strong>${sfEsc(brand.label)}</strong></span><div class="cnui-sf-meta">${topMetaBits}</div></header>` +
      `${stageVisual}${captionHtml}` +
      `<div class="cnui-sf-bottom">${overlayHtml}${railHtml}</div>` +
      `<div class="cnui-sf-progress" aria-hidden="true"><span></span></div>` +
      `</div>${commentsHtml}</section>`;
  }

  function renderShortformUI(text) {
    if (typeof text !== 'string' || !/[\[［]/.test(text) || !SF_QUICK_RE.test(text)) return text;
    const lines = text.replace(/\r\n?/g, '\n').match(/[^\n]*\n|[^\n]+$/g) || [];
    const out = [];
    const isSfRow = s => /^--?\s+/.test(s) || /^\[(?:영상|장면|설명|화면|클립|자막|캡션|대사|Scene|Video|Subtitle|Caption)\s*[:：]/i.test(s) || !!parseCnuiIllustTag(s, { allowLegacy: true });
    for (let i = 0; i < lines.length;) {
      const meta = parseShortformHeader(lines[i]);
      if (!meta || !enabled('streaming', meta.cfgKey)) {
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
            const peek = cnuiUnwrapLine(lines[j + 1]);
            if (peek && !isAnyCnuiBlockBoundary(lines[j + 1]) && !SF_OTHER_HEADER_RE.test(peek) && isSfRow(peek)) {
              j++;
              continue;
            }
          }
          break;
        }
        const cur = cnuiUnwrapLine(rawTrim);
        if (isAnyCnuiBlockBoundary(rawTrim) || SF_OTHER_HEADER_RE.test(cur)) break;
        if (isSfRow(cur)) {
          empty = 0;
          bodyLines.push(cur);
          j++;
          continue;
        }
        const emb = consumeForeignEmbedLines(lines, j);
        if (emb) {
          empty = 0;
          if (bodyLines.length && /^--?\s+/.test(bodyLines[bodyLines.length - 1].trim())) {
            const nextCur = cnuiUnwrapLine(lines[emb.endIdx + 1] || '');
            if (nextCur && /^--?\s+/.test(nextCur)) {
              bodyLines[bodyLines.length - 1] += '\n' + emb.raw;
              j = emb.endIdx + 1;
              continue;
            }
          }
          bodyLines.push(emb.raw);
          j = emb.endIdx + 1;
          continue;
        }
        break;
      }
      const rendered = renderShortformCard(meta, bodyLines);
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
