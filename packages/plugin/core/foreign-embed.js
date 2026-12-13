  // Generalized external illustration / media / plugin embed protection.
  // Preserves safe third-party HTML/markers (Argon, Carbon, RisuAI inlays/assets,
  // and other image/widget modules) inside CNUI UI blocks while strictly rejecting
  // active XSS payloads (P09) and avoiding interference with CNUI's own markup.
  const CNUI_VOID_HTML_TAGS = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta',
    'param', 'source', 'track', 'wbr', 'path', 'circle', 'rect', 'line',
    'polyline', 'polygon', 'stop', 'use',
  ]);
  const CNUI_FOREIGN_CONTAINERS = new Set([
    'div', 'span', 'fieldset', 'section', 'details', 'article', 'form', 'aside',
    'figure', 'picture', 'video', 'audio', 'label', 'a',
  ]);
  const CNUI_CUSTOM_TAG_RE = /^[a-z][a-z0-9]*-[a-z0-9-]+$/i;
  const CNUI_OWN_CUSTOM_TAG_RE = /^(?:cnui|icui|x-risu-(?:cnui|icui))-/i;
  const CNUI_ANCHOR_MEDIA_HINT_RE = /<(?:img|picture|figure|video|audio)\b|\{\{(?:img|inlay|inlayed|inlayeddata|asset|image|video|audio)::/i;
  const CNUI_ALWAYS_MEDIA_TAGS = new Set(['figure', 'picture', 'video', 'audio']);
  const CNUI_OWN_CLASS_RE = /(?:^|\s)(?:cnui11-|cnui12-|cnui-|icui11-|icui12-|x-risu-(?:cnui|icui))/i;
  const CNUI_FOREIGN_OPEN_HINT_RE = /\b(?:x-risu-(?!cnui|icui)[a-z0-9_-]+|argon(?:-[a-z0-9_-]+)?|at-seed|at-card_[a-z0-9_-]+|at-meta_[a-f0-9]+|at-empty|at-slide|at-picture|nai-[a-z0-9_-]+|inlay-[a-z0-9_-]+|illust(?:ration)?-[a-z0-9_-]+|img-card|image-card|image-width|image-gen|sd-card|comfy-[a-z0-9_-]+|pixai-[a-z0-9_-]+|gallery-shell|gallery-box|asset-card)\b|\bdata-(?:argon|inlay|illust|image|img|nai|sd|comfy|asset|risu|plugin|card|slot|gen)[a-z0-9_-]*\s*=/i;
  const CNUI_FOREIGN_INNER_HINT_RE = /<(?:img|picture|video|audio|figure|button|input|form|style)\b|\{\{(?:img|inlay|inlayed|inlayeddata|asset|image|video|audio|raw)::|\bx-risu-(?!cnui|icui)[a-z0-9_-]+|<!--(?:argon|inlay|nai|sd|comfy|illust|img)/i;
  const CNUI_DANGEROUS_TAG_RE = /<(?:script|iframe|object|embed|applet|base|meta|link|frameset|frame)\b/i;
  const CNUI_DANGEROUS_URI_RE = /(?:javascript|vbscript)\s*:|data\s*:\s*(?:text\/html|application\/xhtml|image\/svg\+xml)/i;
  const CNUI_DANGEROUS_CSS_RE = /expression\s*\(|@import\b|url\s*\(\s*["']?\s*(?:javascript|vbscript):/i;
  const CNUI_LARGE_DATA_URI_RE = /data:(?:image\/(?:png|jpeg|jpg|webp|gif|avif|bmp|x-icon|ico)|audio\/[a-z0-9.-]+|video\/[a-z0-9.-]+);base64,[A-Za-z0-9+/=]{128,}/gi;
  const CNUI_FOREIGN_STANDALONE_COMMENT_RE = /^<!--(?:argon|inlay|nai|sd|comfy|illust|img)[\s\S]*?-->/i;
  const CNUI_FOREIGN_CBS_TOKEN_RE = /^\{\{(?:img|inlay|inlayed|inlayeddata|asset|image|video|audio)::[^}\r\n]+\}\}/i;
  const CNUI_ARGON_UI_TOKEN_RE = /^⟬argon_nai_ui_v1:[^⟭\r\n]+⟭/;
  const CNUI_ARGON_INFO_TAG_RE = /^<삽화확인>[\s\S]*?<\/삽화확인>/;
  const CNUI_FOREIGN_STYLE_HINT_RE = /(?:argon|x-risu-(?!cnui|icui)|at-card_|at-slide|nai-|inlay-|illust|image-width)/i;
  const CNUI_TAG_TOKEN_RE = /<(style|script|textarea)\b(?:"[^"]*"|'[^']*'|[^'"<>])*>[\s\S]*?<\/\1\s*>|<!--[\s\S]*?-->|<\/?([a-z][\w:-]*)(?:"[^"]*"|'[^']*'|[^'"<>])*?>/gi;
  const CNUI_COMMUNITY_END_RE = /^\[\/게시글\](?:\s*(?:<!--[\s\S]*?-->\s*)*)$/;

  function hoistLargeDataUris(text) {
    if (typeof text !== 'string' || !text.includes('data:')) return { text, slots: null };
    const slots = [];
    const masked = text.replace(CNUI_LARGE_DATA_URI_RE, (whole) => {
      const idx = slots.length;
      slots.push(whole);
      return `\x06CNUI_DATA_${idx}\x07`;
    });
    return { text: masked, slots: slots.length ? slots : null };
  }

  function restoreLargeDataUris(text, slots) {
    if (!slots || !slots.length || typeof text !== 'string') return text;
    return text.replace(/\x06CNUI_DATA_(\d+)\x07/g, (_, idx) => slots[Number(idx)] ?? '');
  }

  function isSafeTagAttrs(attrStr) {
    if (!attrStr) return true;
    const attrRe = /\s([a-zA-Z_:][\w:.-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let m;
    while ((m = attrRe.exec(attrStr))) {
      const name = m[1];
      const val = m[2] ?? m[3] ?? m[4] ?? '';
      if (/^on[a-z]+$/i.test(name)) return false;
      if (val && CNUI_DANGEROUS_URI_RE.test(val)) return false;
      if (name.toLowerCase() === 'style' && val && CNUI_DANGEROUS_CSS_RE.test(val)) return false;
    }
    return true;
  }

  function hasSafeImgSrc(imgTag) {
    const m = /\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i.exec(imgTag);
    if (!m) return false;
    const src = (m[1] ?? m[2] ?? m[3] ?? '').trim();
    if (!src || CNUI_DANGEROUS_URI_RE.test(src)) return false;
    return true;
  }

  function isSafeForeignHtml(fragment) {
    if (typeof fragment !== 'string' || !fragment) return false;
    if (CNUI_DANGEROUS_TAG_RE.test(fragment)) return false;
    const re = new RegExp(CNUI_TAG_TOKEN_RE.source, 'gi');
    let m;
    while ((m = re.exec(fragment))) {
      const tok = m[0];
      if (tok.startsWith('<!--')) continue;
      if (m[1]) {
        const rawTag = m[1].toLowerCase();
        if (rawTag === 'script') return false;
        const gt = tok.indexOf('>');
        const openTag = tok.slice(0, gt + 1);
        const openAttrs = openTag.replace(/^<[a-z][\w:-]*/i, '').replace(/\/?>$/, '');
        if (!isSafeTagAttrs(openAttrs)) return false;
        if (rawTag === 'style') {
          const cssBody = tok.slice(gt + 1, tok.lastIndexOf('</'));
          if (CNUI_DANGEROUS_CSS_RE.test(cssBody)) return false;
        }
        continue;
      }
      if (tok.startsWith('</')) continue;
      const attrs = tok.replace(/^<[a-z][\w:-]*/i, '').replace(/\/?>$/, '');
      if (!isSafeTagAttrs(attrs)) return false;
    }
    return true;
  }

  function findBalancedHtmlEnd(text, startIdx) {
    const re = new RegExp(CNUI_TAG_TOKEN_RE.source, 'gi');
    re.lastIndex = startIdx;
    const first = re.exec(text);
    if (!first || first.index !== startIdx) return -1;
    const tok0 = first[0];
    if (tok0.startsWith('<!--') || tok0.startsWith('</')) return -1;
    if (first[1]) return re.lastIndex;
    const name0 = first[2].toLowerCase();
    if (tok0.endsWith('/>') || CNUI_VOID_HTML_TAGS.has(name0)) return re.lastIndex;
    const stack = [name0];
    let tok;
    while ((tok = re.exec(text))) {
      const raw = tok[0];
      if (raw.startsWith('<!--') || tok[1]) continue;
      const name = tok[2].toLowerCase();
      if (raw.startsWith('</')) {
        if (stack[stack.length - 1] === name) stack.pop();
        else return -1;
      } else if (!raw.endsWith('/>') && !CNUI_VOID_HTML_TAGS.has(name)) {
        stack.push(name);
      }
      if (stack.length === 0) return re.lastIndex;
    }
    return -1;
  }

  function collapseForeignBlankLines(fragment) {
    if (!/\r?\n[ \t]*\r?\n/.test(fragment)) return fragment;
    const re = /<(pre|code|textarea)\b(?:"[^"]*"|'[^']*'|[^'"<>])*>[\s\S]*?<\/\1\s*>/gi;
    let cursor = 0, out = '', m;
    while ((m = re.exec(fragment))) {
      out += fragment.slice(cursor, m.index).replace(/\r?\n[ \t]*\r?\n+/g, '\n');
      out += m[0];
      cursor = m.index + m[0].length;
    }
    return out + fragment.slice(cursor).replace(/\r?\n[ \t]*\r?\n+/g, '\n');
  }

  function matchForeignEmbedAt(text, pos, allowStyleLookahead = true) {
    const ch = text[pos];
    if (ch === '{') {
      const m = CNUI_FOREIGN_CBS_TOKEN_RE.exec(text.slice(pos));
      return m ? { end: pos + m[0].length, html: m[0] } : null;
    }
    if (ch === '⟬') {
      const m = CNUI_ARGON_UI_TOKEN_RE.exec(text.slice(pos));
      return m ? { end: pos + m[0].length, html: m[0] } : null;
    }
    if (ch !== '<') return null;

    const rest = text.slice(pos);

    // 1. Paired HTML comment envelope: <!--name:...-->...<!--/name-->
    if (rest.startsWith('<!--')) {
      const openM = /^<!--([a-z][a-z0-9_-]*)(?::[\s\S]*?)?-->/i.exec(rest);
      if (openM) {
        const closeMarker = `<!--/${openM[1]}-->`;
        const closeIdx = rest.toLowerCase().indexOf(closeMarker.toLowerCase(), openM[0].length);
        if (closeIdx > 0) {
          const endOffset = closeIdx + closeMarker.length;
          const whole = rest.slice(0, endOffset);
          if (isSafeForeignHtml(whole)) {
            return { end: pos + endOffset, html: collapseForeignBlankLines(whole) };
          }
          return null;
        }
      }
      // 2. Standalone known illustration/plugin metadata comment or safe inert comment
      const soloM = CNUI_FOREIGN_STANDALONE_COMMENT_RE.exec(rest);
      if (soloM) return { end: pos + soloM[0].length, html: soloM[0] };
      const inertM = /^<!--[^<>]{0,200}-->/.exec(rest);
      if (inertM && !inertM[0].includes('--!>')) {
        return { end: pos + inertM[0].length, html: inertM[0], inert: true };
      }
      return null;
    }

    // 3. Argon <삽화확인>...</삽화확인> custom info tag
    if (rest.startsWith('<삽화확인>')) {
      const infoM = CNUI_ARGON_INFO_TAG_RE.exec(rest);
      if (infoM && isSafeForeignHtml(infoM[0])) {
        return { end: pos + infoM[0].length, html: collapseForeignBlankLines(infoM[0]) };
      }
      return null;
    }

    // 4. Scoped <style>...</style> emitted by external illustration modules
    const styleM = /^<style\b(?:"[^"]*"|'[^']*'|[^'"<>])*>([\s\S]*?)<\/style\s*>/i.exec(rest);
    if (styleM) {
      const whole = styleM[0];
      if (!isSafeForeignHtml(whole)) return null;
      const afterPos = pos + whole.length;
      let qualifies = CNUI_FOREIGN_STYLE_HINT_RE.test(styleM[1]);
      if (!qualifies && allowStyleLookahead) {
        const ws = /^[ \t\r\n]*/.exec(text.slice(afterPos))?.[0].length || 0;
        if (afterPos + ws < text.length && matchForeignEmbedAt(text, afterPos + ws, false)) {
          qualifies = true;
        }
      }
      if (qualifies) return { end: afterPos, html: collapseForeignBlankLines(whole) };
      return null;
    }

    // 5. Standalone safe <img>
    const imgM = /^<img\b(?:"[^"]*"|'[^']*'|[^'"<>])*>/i.exec(rest);
    if (imgM) {
      if (hasSafeImgSrc(imgM[0]) && isSafeForeignHtml(imgM[0])) {
        return { end: pos + imgM[0].length, html: imgM[0] };
      }
      return null;
    }

    // 6. Balanced safe external container (div, span, figure, fieldset, details, form, a-wrapping-media, or hyphenated custom web component)
    const openTagM = /^<([a-z][\w:-]*)((?:"[^"]*"|'[^']*'|[^'"<>])*)>/i.exec(rest);
    if (!openTagM) return null;
    const tagName = openTagM[1].toLowerCase();
    const isCustomTag = CNUI_CUSTOM_TAG_RE.test(tagName) && !CNUI_OWN_CUSTOM_TAG_RE.test(tagName);
    if (!CNUI_FOREIGN_CONTAINERS.has(tagName) && !isCustomTag) return null;
    const attrs = openTagM[2] || '';
    if (CNUI_OWN_CLASS_RE.test(attrs)) return null;
    const endPos = findBalancedHtmlEnd(text, pos);
    if (endPos < 0) return null;
    const whole = text.slice(pos, endPos);
    const hasContainerId = /\b(?:class|id|data-[a-z0-9_-]+)\s*=/i.test(attrs);
    let qualifies = false;
    if (tagName === 'a') {
      qualifies = CNUI_ANCHOR_MEDIA_HINT_RE.test(whole);
    } else if (isCustomTag) {
      qualifies = CNUI_FOREIGN_OPEN_HINT_RE.test(attrs) || CNUI_FOREIGN_INNER_HINT_RE.test(whole) || hasContainerId;
    } else {
      qualifies = CNUI_ALWAYS_MEDIA_TAGS.has(tagName)
        || CNUI_FOREIGN_OPEN_HINT_RE.test(attrs)
        || (hasContainerId && CNUI_FOREIGN_INNER_HINT_RE.test(whole));
    }
    if (!qualifies) return null;
    if (!isSafeForeignHtml(whole)) return null;
    return { end: endPos, html: collapseForeignBlankLines(whole) };
  }

  function splitForeignEmbedParts(text) {
    const raw = String(text ?? '');
    if (!raw || !/[<{⟬]/.test(raw)) return [{ embed: false, text: raw }];
    const parts = [];
    let cursor = 0;
    const triggerRe = /<|\{\{(?:img|inlay|inlayed|inlayeddata|asset|image|video|audio)::|⟬argon_nai_ui_v1:/gi;
    let m;
    while ((m = triggerRe.exec(raw))) {
      if (m.index < cursor) continue;
      const found = matchForeignEmbedAt(raw, m.index, true);
      if (!found) continue;
      if (m.index > cursor) parts.push({ embed: false, text: raw.slice(cursor, m.index) });
      parts.push({ embed: true, inert: !!found.inert, text: found.html });
      cursor = found.end;
      triggerRe.lastIndex = cursor;
    }
    if (cursor < raw.length) parts.push({ embed: false, text: raw.slice(cursor) });
    return parts.length ? parts : [{ embed: false, text: raw }];
  }

  function formatWithForeignEmbeds(text, transformSegment) {
    const raw = String(text ?? '');
    if (!raw || !/[<{⟬]/.test(raw)) return transformSegment(raw);
    const parts = splitForeignEmbedParts(raw);
    if (parts.length === 1 && !parts[0].embed) return transformSegment(raw);
    return parts.map((p) => (p.embed ? p.text : transformSegment(p.text))).join('');
  }

  function hasForeignEmbed(text) {
    if (typeof text !== 'string' || !/[<{⟬]/.test(text)) return false;
    return splitForeignEmbedParts(text).some((p) => p.embed);
  }

  function consumeForeignEmbedLines(lines, startIdx) {
    if (!Array.isArray(lines) || startIdx < 0 || startIdx >= lines.length) return null;
    const first = String(lines[startIdx] ?? '').trim();
    if (!first || !/^(?:<|\{\{(?:img|inlay|inlayed|inlayeddata|asset|image|video|audio)::|⟬argon_nai_ui_v1:)/i.test(first)) {
      return null;
    }
    const maxLines = Math.min(lines.length, startIdx + 120);
    const slice = [];
    const lineEnds = [];
    let offset = 0;
    for (let i = startIdx; i < maxLines; i++) {
      const clean = String(lines[i] ?? '').replace(/[\r\n]+$/, '');
      slice.push(clean);
      offset += clean.length;
      lineEnds.push(offset);
      offset += 1; // '\n'
    }
    const joined = slice.join('\n');
    const parts = splitForeignEmbedParts(joined);
    let consumed = 0;
    let embedCount = 0;
    for (const p of parts) {
      if (p.embed) {
        consumed += p.text.length;
        if (!p.inert) embedCount += 1;
      } else if (/^[ \t]*$/.test(p.text)) {
        consumed += p.text.length;
      } else {
        const leadWs = /^[ \t]*(?:\r?\n)?/.exec(p.text)?.[0] || '';
        consumed += leadWs.length;
        break;
      }
    }
    if (!embedCount) return null;
    // Find the furthest complete line whose non-whitespace content is entirely covered by embeds.
    let matchedRel = -1;
    let cursor = 0;
    for (let rel = 0; rel < slice.length; rel++) {
      const lineStart = cursor;
      const lineEnd = lineEnds[rel];
      cursor = lineEnd + 1;
      if (consumed >= lineEnd) {
        if (slice[rel].trim()) matchedRel = rel;
        // Stop right after we finish the line where embeds ended (avoid swallowing trailing blank lines).
        if (consumed === lineEnd || (consumed > lineEnd && !joined.slice(lineEnd + 1, consumed).trim())) {
          break;
        }
      } else if (consumed > lineStart) {
        // Embed ended mid-line with trailing non-whitespace text -> not a standalone embed line block.
        return null;
      } else {
        break;
      }
    }
    if (matchedRel < 0) return null;
    return {
      endIdx: startIdx + matchedRel,
      raw: slice.slice(0, matchedRel + 1).join('\n'),
    };
  }

  // Safely unwrap single-line markdown inline wrappers (`...`, **...**, *...*, __...__, _..._, ### )
  // when LLMs accidentally decorate CNUI headers or item rows (fenced ``` code blocks are already skipped by renderProtected).
  function cnuiUnwrapLine(raw) {
    let s = String(raw ?? '').trim();
    if (!s) return '';
    s = s.replace(/^#{1,6}[ \t]+/, '').trim();
    for (let pass = 0; pass < 3; pass++) {
      const prev = s;
      const m = /^(\*\*|__|\*|_|`)([^\r\n]+?)\1$/.exec(s);
      if (m && !(m[1] === '`' && m[2].includes('`'))) {
        s = m[2].trim();
      }
      if (s === prev) break;
    }
    return s;
  }

  const CNUI_RENDERED_HTML_LINE_RE = /^<(?:section|div|article)\b[^>]*\bclass\s*=\s*["'][^"']*(?:cnui11-|icui12-|cnui12-|cnui-|x-risu-(?:cnui|icui))/i;
  function isAnyCnuiBlockBoundary(line) {
    if (!line || line.length > 1500) return false;
    const trimmed = String(line).trim();
    if (!trimmed) return false;
    if (CNUI_RENDERED_HTML_LINE_RE.test(trimmed)) return true;
    const clean = cnuiUnwrapLine(trimmed);
    if (!/^[\[［]/.test(clean)) return false;
    if (typeof detectHeader === 'function' && detectHeader(clean)) return true;
    if (typeof isMessengerHeader === 'function' && isMessengerHeader(clean)) return true;
    if (typeof parseMobileHeader === 'function' && parseMobileHeader(clean)) return true;
    if (typeof parseShortformHeader === 'function' && parseShortformHeader(clean)) return true;
    if (typeof parseCommerceHeader === 'function' && parseCommerceHeader(clean)) return true;
    if (typeof parseFandomBlogHeader === 'function' && parseFandomBlogHeader(clean)) return true;
    if (typeof parseMailHeader === 'function' && parseMailHeader(clean)) return true;
    if (typeof parseDarkwebHeader === 'function' && parseDarkwebHeader(clean)) return true;
    if (typeof parsePortalHeader === 'function' && parsePortalHeader(clean)) return true;
    if (typeof parseMediaHeader === 'function' && parseMediaHeader(clean)) return true;
    if (typeof parseWorkHeader === 'function' && parseWorkHeader(clean)) return true;
    if (typeof parseSystemHeader === 'function' && parseSystemHeader(clean)) return true;
    if (typeof parseRealtimeHeader === 'function' && parseRealtimeHeader(clean)) return true;
    if (typeof parseBroadcastHeader === 'function' && parseBroadcastHeader(clean)) return true;
    if (typeof parsePassHeader === 'function' && parsePassHeader(clean)) return true;
    if (typeof parseLifestyleHeader === 'function' && parseLifestyleHeader(clean)) return true;
    if (typeof parseAiHeader === 'function' && parseAiHeader(clean)) return true;
    return false;
  }

  // Phase 6 (v0.7.0): ChangNaem-exclusive [🖼...] illustration slot parser & renderer helpers.
  // Uses the 🖼 delimiter so third-party illustration modules (Argon/Carbon) never clash.
  const CNUI_ILLUST_TAG_RE = /[\[［]\s*🖼\uFE0F?\s*(삽화|장면|사진|짤방|방송화면|배경|이미지)(?:\s*\|\s*([^:\]］\r\n]+))?\s*[:：]\s*([\s\S]+?)\s*[\]］]/;
  const CNUI_ILLUST_RATIO_CLASS_MAP = {
    square: 'cnui-nai-ratio-square',
    tall: 'cnui-nai-ratio-tall',
    portrait: 'cnui-nai-ratio-portrait',
    mild_wide: 'cnui-nai-ratio-mild-wide',
    wide: 'cnui-nai-ratio-wide',
  };
  const CNUI_ILLUST_BRANDS = new Set(['chzzk', 'soop', 'twitch', 'youtube', 'kick', 'tiktok', 'general']);

  function _cnuiNaiEsc(val) {
    if (typeof esc === 'function') return esc(val);
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cnuiIllustHash(str) {
    const s = String(str ?? '');
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  function cnuiIllustSlotKey(platformId, rawDesc, ordinal = 0) {
    const pid = String(platformId || 'general').trim() || 'general';
    const ord = Number.isFinite(Number(ordinal)) ? Number(ordinal) : 0;
    const desc = String(rawDesc ?? '').trim().slice(0, 160);
    return 'cnimg_' + cnuiIllustHash(pid + '|' + ord + '|' + desc);
  }

  function _cnuiNormalizeIllustRatio(rawRatio) {
    const k = String(rawRatio ?? '').trim().toLowerCase().replace(/\s+/g, '');
    if (!k) return null;
    if (k === 'square' || k === '1:1' || k === '정사각' || k === '정사각형') return 'square';
    if (k === 'tall' || k === '9:16' || k === '숏폼' || k === '배경' || k === '세로긴') return 'tall';
    if (k === 'portrait' || k === '2:3' || k === '세로' || k === '인물') return 'portrait';
    if (k === 'mild_wide' || k === 'mild-wide' || k === '3:2' || k === '살짝가로') return 'mild_wide';
    if (k === 'wide' || k === '16:9' || k === '가로' || k === '와이드' || k === '방송') return 'wide';
    return null;
  }

  function parseCnuiIllustTag(rawTag) {
    const src = String(rawTag ?? '');
    if (!src || !src.includes('🖼')) return null;
    const cleaned = cnuiUnwrapLine(src);
    const m = CNUI_ILLUST_TAG_RE.exec(cleaned) || CNUI_ILLUST_TAG_RE.exec(src);
    if (!m) return null;

    const kind = m[1];
    const headerPipes = m[2] ? m[2].split('|') : [];
    const bodyRaw = String(m[3] ?? '').trim();

    let ratioOverride = null;
    const characters = [];
    let directPrompt = '';

    const applyParam = (segment) => {
      const seg = String(segment ?? '').trim();
      if (!seg) return false;
      const kv = /^(비율|ratio|캐릭터|인물|char|characters|프롬프트|prompt)\s*(?:=|[:：])\s*([\s\S]+)$/i.exec(seg);
      if (!kv) {
        const directRatio = _cnuiNormalizeIllustRatio(seg);
        if (directRatio) {
          ratioOverride = directRatio;
          return true;
        }
        return false;
      }
      const key = kv[1].toLowerCase();
      const val = kv[2].trim();
      if (!val) return true;
      if (key === '비율' || key === 'ratio') {
        const r = _cnuiNormalizeIllustRatio(val);
        if (r) ratioOverride = r;
      } else if (key === '캐릭터' || key === '인물' || key === 'char' || key === 'characters') {
        for (const item of val.split(/[,，]/)) {
          const name = item.trim();
          if (name && !characters.includes(name)) characters.push(name);
        }
      } else if (key === '프롬프트' || key === 'prompt') {
        directPrompt = val;
      }
      return true;
    };

    for (const hp of headerPipes) applyParam(hp);

    let desc = bodyRaw;
    if (bodyRaw.includes('|')) {
      const segs = bodyRaw.split('|');
      const kept = [segs[0]];
      for (let i = 1; i < segs.length; i++) {
        if (!applyParam(segs[i])) kept.push(segs[i]);
      }
      desc = kept.join('|').trim();
    }

    if (!desc && !directPrompt) return null;
    return {
      kind,
      desc: desc || directPrompt,
      ratioOverride,
      characters,
      directPrompt,
      raw: m[0],
    };
  }

  function cnuiNaiRuntimeEnabled() {
    return Boolean(
      typeof config !== 'undefined'
      && config?.nai?.enabled
      && typeof naiHasActiveKey === 'function'
      && naiHasActiveKey()
    );
  }

  function renderCnuiIllustSlot(rawTag, {
    platformId = 'general',
    layout = 'inline',
    defaultRatio = 'mild_wide',
    ordinal = 0,
    fallbackHtml = null,
  } = {}) {
    const parsed = parseCnuiIllustTag(rawTag);
    if (!parsed) return '';

    if (!cnuiNaiRuntimeEnabled()) {
      if (typeof fallbackHtml === 'function') return fallbackHtml(parsed.desc);
      return `<div class="cnui-nai-fallback"><span>${_cnuiNaiEsc(parsed.desc)}</span></div>`;
    }

    const pid = String(platformId || 'general').trim() || 'general';
    const ratioKey = parsed.ratioOverride || _cnuiNormalizeIllustRatio(defaultRatio) || 'mild_wide';
    const ratioCls = CNUI_ILLUST_RATIO_CLASS_MAP[ratioKey] || 'cnui-nai-ratio-mild-wide';
    const slotKey = cnuiIllustSlotKey(pid, parsed.desc, ordinal);
    const view = typeof naiLookupSlotView === 'function' ? naiLookupSlotView(slotKey) : null;
    const status = view?.status || 'idle';
    const attrs = `data-cnui-slot="${_cnuiNaiEsc(slotKey)}" data-cnui-platform="${_cnuiNaiEsc(pid)}" data-cnui-ratio="${_cnuiNaiEsc(ratioKey)}"`;

    if (status === 'done' && view?.dataUri) {
      const imgHtml = `<img class="cnui-nai-img" src="${_cnuiNaiEsc(view.dataUri)}" alt="${_cnuiNaiEsc(parsed.desc)}" loading="lazy" decoding="async">`;
      if (layout === 'bg') {
        return `<div class="cnui-nai-bg-layer" ${attrs}>${imgHtml}</div>`;
      }
      const styleLabel = view.styleName ? `<span class="cnui-nai-meta-kv">화풍: <b>${_cnuiNaiEsc(view.styleName)}</b></span>` : '';
      const seedLabel = (view.seed !== undefined && view.seed !== null && view.seed !== '')
        ? `<span class="cnui-nai-meta-kv">시드: <b>${_cnuiNaiEsc(view.seed)}</b></span>`
        : '';
      const metaHtml = `<details class="cnui-nai-meta"><summary class="cnui-nai-meta-sum"><span>삽화 정보 · ${_cnuiNaiEsc(parsed.kind)}</span><span>열기</span></summary><div class="cnui-nai-meta-body"><div class="cnui-nai-meta-row">${styleLabel}${seedLabel}<span class="cnui-nai-act is-subtle" data-cnui-img-action="regen" data-cnui-slot="${_cnuiNaiEsc(slotKey)}">재생성</span></div><div class="cnui-nai-desc">${_cnuiNaiEsc(parsed.desc)}</div></div></details>`;
      if (layout === 'frame') {
        return `<div class="cnui-nai-frame ${ratioCls}" ${attrs}>${imgHtml}</div>${metaHtml}`;
      }
      return `<figure class="cnui-nai-box" ${attrs}><div class="cnui-nai-frame ${ratioCls}">${imgHtml}</div>${metaHtml}</figure>`;
    }

    if (status === 'generating' || status === 'queued') {
      const label = status === 'generating' ? '삽화 생성 중...' : '삽화 생성 대기 중...';
      if (layout === 'bg') {
        return `<div class="cnui-nai-bg-layer is-placeholder" ${attrs}><div class="cnui-nai-bg-status"><span>${label}</span></div></div>`;
      }
      return `<div class="cnui-nai-placeholder is-loading ${ratioCls}" ${attrs}><div class="cnui-nai-status">${label}</div><div class="cnui-nai-desc">${_cnuiNaiEsc(parsed.desc)}</div></div>`;
    }

    const isError = status === 'error';
    const isLimit = status === 'skipped_limit';
    const stateCls = isError ? 'is-error' : (isLimit ? 'is-limit' : '');
    const statusText = isError
      ? (view?.error ? `생성 실패: ${view.error}` : '삽화 생성 실패')
      : (isLimit ? '턴당 자동 생성 한도 도달' : '삽화 생성 준비됨');
    const btnLabel = isError ? '다시 생성' : '이미지 생성';
    const actHtml = `<span class="cnui-nai-act" data-cnui-img-action="gen" data-cnui-slot="${_cnuiNaiEsc(slotKey)}">${btnLabel}</span>`;

    if (layout === 'bg') {
      return `<div class="cnui-nai-bg-layer is-placeholder" ${attrs}><div class="cnui-nai-bg-status"><span>${_cnuiNaiEsc(statusText)}</span>${actHtml}</div></div>`;
    }
    return `<div class="cnui-nai-placeholder ${stateCls} ${ratioCls}" ${attrs}><div class="cnui-nai-status">${_cnuiNaiEsc(statusText)}</div><div class="cnui-nai-desc">${_cnuiNaiEsc(parsed.desc)}</div>${actHtml}</div>`;
  }

  function renderCnuiStreamFrame(rawTag, {
    platformId = 'general',
    brandLabel = 'LIVE',
    viewers = '',
    title = '',
    ordinal = 0,
  } = {}) {
    const parsed = parseCnuiIllustTag(rawTag);
    if (!parsed) return '';
    const brand = CNUI_ILLUST_BRANDS.has(platformId) ? platformId : 'general';
    const pillText = String(brandLabel || 'LIVE').trim() || 'LIVE';

    if (!cnuiNaiRuntimeEnabled()) {
      return `<div class="cnui-nai-stream-fallback cnui-nai-brand-${brand}"><span class="cnui-nai-live-pill">${_cnuiNaiEsc(pillText)}</span><span class="cnui-nai-stream-fallback-txt">${_cnuiNaiEsc(parsed.desc)}</span></div>`;
    }

    const slotHtml = renderCnuiIllustSlot(rawTag, {
      platformId: brand,
      layout: 'frame',
      defaultRatio: 'wide',
      ordinal,
    });
    const viewersHtml = viewers ? `<span class="cnui-nai-viewers">${_cnuiNaiEsc(viewers)}</span>` : '';
    const barTitle = String(title || parsed.desc).trim();
    return `<div class="cnui-nai-stream-stage cnui-nai-brand-${brand}"><div class="cnui-nai-stream-viewport">${slotHtml}<div class="cnui-nai-stream-top"><span class="cnui-nai-live-pill">${_cnuiNaiEsc(pillText)}</span>${viewersHtml}</div></div><div class="cnui-nai-stream-bar"><span class="cnui-nai-stream-title">${_cnuiNaiEsc(barTitle)}</span><span class="cnui-nai-stream-prog"><span></span></span></div></div>`;
  }

  function extractCnuiIllustTags(text) {
    const raw = String(text ?? '');
    if (!raw || !raw.includes('🖼')) return [];
    // Mask fenced code blocks with same-length spaces so indices stay exact.
    const masked = raw.replace(/```[\s\S]*?```/g, (m) => ' '.repeat(m.length));
    const re = new RegExp(CNUI_ILLUST_TAG_RE.source, 'g');
    const out = [];
    let m;
    while ((m = re.exec(masked))) {
      const parsed = parseCnuiIllustTag(m[0]);
      if (!parsed) continue;
      out.push({
        index: m.index,
        end: m.index + m[0].length,
        ordinal: out.length,
        raw: parsed.raw,
        kind: parsed.kind,
        desc: parsed.desc,
        ratioOverride: parsed.ratioOverride,
        characters: parsed.characters,
        directPrompt: parsed.directPrompt,
      });
    }
    return out;
  }
