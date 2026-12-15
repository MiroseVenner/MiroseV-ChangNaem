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

  // Phase 6 (v0.7.0 → v0.9.1): ChangNaem-exclusive [🖼...] illustration slot parser & renderer helpers.
  // Uses the 🖼 delimiter so third-party illustration modules (Argon/Carbon) never clash.
  // v0.9.1: description-only canonical slot keys, opt-in legacy [장면:]/[사진:] auto-upgrade,
  // class-based slot/action hooks (RisuAI keeps classes with x-risu- prefix), vault hydration.
  const CNUI_ILLUST_TAG_RE = /[\[［]\s*🖼\uFE0F?\s*(삽화|장면|사진|짤방|방송화면|배경|이미지)(?:\s*\|\s*([^:\]］\r\n]+))?\s*[:：]\s*([\s\S]+?)\s*[\]］]/;
  // Plain legacy visual tags (only honored when NAI runtime is ON and legacy auto-upgrade is allowed).
  const CNUI_LEGACY_ILLUST_TAG_RE = /^[\[［]\s*(장면|사진|이미지|짤방|방송화면|화면|영상|배경|포스터|썸네일|앨범)(?:\s*\|\s*([^:\]］\r\n]+))?\s*[:：]\s*([\s\S]+?)\s*[\]］]$/i;
  // Inline (non-anchored, single-line, no nested brackets) variant for response scanning.
  const CNUI_LEGACY_ILLUST_SCAN_RE = /[\[［]\s*(?:장면|사진|이미지|짤방|방송화면|화면|영상|배경|포스터|썸네일|앨범)(?:\s*\|\s*[^:\[\]［］\r\n]+)?\s*[:：]\s*[^\[\]［］\r\n]+?\s*[\]］]/gi;
  const CNUI_LEGACY_ILLUST_KIND_MAP = {
    장면: '장면', 화면: '장면', 영상: '장면',
    사진: '사진', 앨범: '사진',
    이미지: '이미지', 포스터: '이미지', 썸네일: '이미지',
    짤방: '짤방', 방송화면: '방송화면', 배경: '배경',
  };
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

  // Class-token safe identifier (slot keys are already cnimg_[0-9a-f]; platform ids are ascii).
  function _cnuiNaiClassId(val, fallback = 'general') {
    const s = String(val ?? '').toLowerCase().replace(/[^a-z0-9_-]+/g, '');
    return s || fallback;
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

  function cnuiNormalizeIllustDesc(rawDesc) {
    return String(rawDesc ?? '').replace(/\s+/g, ' ').trim().slice(0, 200);
  }

  // v0.9.1 canonical key: description-only so the response pipeline and every renderer
  // compute the identical key regardless of platform aliases or ordinal drift.
  // (platformId / ordinal kept in the signature for call-site compatibility.)
  // eslint-disable-next-line no-unused-vars
  function cnuiIllustSlotKey(platformId, rawDesc, ordinal = 0) {
    return 'cnimg_' + cnuiIllustHash(cnuiNormalizeIllustDesc(rawDesc));
  }

  // v0.9.0 key formula (platform|ordinal|desc) for backward lookup of existing vault logs.
  function cnuiLegacyIllustSlotKey(platformId, rawDesc, ordinal = 0) {
    const pid = String(platformId || 'general').trim() || 'general';
    const ord = Number.isFinite(Number(ordinal)) ? Number(ordinal) : 0;
    const desc = String(rawDesc ?? '').trim();
    return 'cnimg_' + cnuiIllustHash(pid + '|' + ord + '|' + desc.slice(0, 160));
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

  function cnuiNaiRuntimeEnabled() {
    return Boolean(
      typeof config !== 'undefined'
      && config?.nai?.enabled
      && typeof naiHasActiveKey === 'function'
      && naiHasActiveKey()
    );
  }

  // Legacy plain [장면:]/[사진:]... tags are upgraded only when NAI is active, the user did not
  // opt out, and the Aux-Auto mode (which picks windows itself) is not selected.
  function cnuiNaiShouldUpgradeLegacy() {
    return Boolean(
      cnuiNaiRuntimeEnabled()
      && config?.nai?.autoUpgradeLegacyTags !== false
      && (config?.nai?.promptMode || 'aux_convert') !== 'aux_auto'
    );
  }

  // Reject non-descriptive legacy bodies: too short, URL/file/number, HTML, CBS macros, nested tags.
  function _cnuiIsDescriptiveLegacyBody(body) {
    const s = String(body ?? '').trim();
    if (!s) return false;
    if (s.includes('<') || s.includes('{{') || /[\[\]［］\r\n`]/.test(s)) return false;
    if (s.replace(/\s+/g, '').length < 4) return false;
    if (/^(?:https?:\/\/|www\.|data:|blob:|file:)/i.test(s)) return false;
    if (/^[^\s|]+\.(?:png|jpe?g|webp|gif|avif|bmp|svg|mp4|webm|mov|mp3|wav|pdf|zip)(?:\s*\([^)]*\))?$/i.test(s)) return false;
    if (/^[\d\s.,:;/%+\-×x()원개장명회분초]+$/i.test(s)) return false;
    return true;
  }

  function _cnuiParseIllustParts(kind, headerRaw, bodyRaw, raw, legacy) {
    const headerPipes = headerRaw ? String(headerRaw).split('|') : [];
    const body = String(bodyRaw ?? '').trim();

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

    let desc = body;
    if (body.includes('|')) {
      const segs = body.split('|');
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
      raw,
      legacy: !!legacy,
    };
  }

  function parseCnuiIllustTag(rawTag, { allowLegacy = false } = {}) {
    const src = String(rawTag ?? '');
    if (!src) return null;
    if (src.includes('🖼')) {
      const cleaned = cnuiUnwrapLine(src).trim();
      let m = CNUI_ILLUST_TAG_RE.exec(cleaned);
      if (m && m[0].trim() === cleaned) {
        return _cnuiParseIllustParts(m[1], m[2], m[3], m[0], false);
      }
      const trimmedSrc = src.trim();
      m = CNUI_ILLUST_TAG_RE.exec(trimmedSrc);
      if (m && m[0].trim() === trimmedSrc) {
        return _cnuiParseIllustParts(m[1], m[2], m[3], m[0], false);
      }
      return null;
    }
    if (!allowLegacy || !/[\[［]/.test(src) || !cnuiNaiShouldUpgradeLegacy()) return null;
    const cleanedLegacy = cnuiUnwrapLine(src);
    const lm = CNUI_LEGACY_ILLUST_TAG_RE.exec(cleanedLegacy);
    if (!lm) return null;
    if (lm[2] && /[\[\]［］<]|\{\{/.test(lm[2])) return null;
    if (!_cnuiIsDescriptiveLegacyBody(lm[3])) return null;
    const kind = CNUI_LEGACY_ILLUST_KIND_MAP[lm[1]] || '장면';
    const parsed = _cnuiParseIllustParts(kind, lm[2], lm[3], lm[0], true);
    if (!parsed || !_cnuiIsDescriptiveLegacyBody(parsed.desc)) return null;
    parsed.legacyKind = lm[1];
    return parsed;
  }

  // Inline scanning helpers for renderers that split body text around illustration tags.
  // Upgrade OFF → identical to the explicit [🖼...] regex / '🖼' guard (behavior unchanged).
  function cnuiIllustScanRe() {
    if (!cnuiNaiShouldUpgradeLegacy()) return new RegExp(CNUI_ILLUST_TAG_RE.source, 'g');
    return new RegExp(CNUI_ILLUST_TAG_RE.source + '|' + CNUI_LEGACY_ILLUST_SCAN_RE.source, 'gi');
  }

  function cnuiHasIllustCandidate(text) {
    const s = String(text ?? '');
    if (s.includes('🖼')) return true;
    return /[\[［]\s*(?:장면|사진|이미지|짤방|방송화면|화면|영상|배경|포스터|썸네일|앨범)/.test(s) && cnuiNaiShouldUpgradeLegacy();
  }

  function _cnuiNaiLookupView(slotKey, legacyKey) {
    if (typeof naiLookupSlotView !== 'function') return null;
    const view = naiLookupSlotView(slotKey, legacyKey);
    if (view && view.status && view.status !== 'idle') return view;
    if (legacyKey && legacyKey !== slotKey) {
      const lv = naiLookupSlotView(legacyKey);
      if (lv && lv.status && lv.status !== 'idle') return lv;
    }
    return view;
  }

  function _cnuiNaiHydrate(slotKey) {
    if (typeof naiScheduleSlotHydration === 'function') naiScheduleSlotHydration(slotKey);
  }

  function _cnuiValidInlayId(id) {
    return typeof id === 'string' && /^[A-Za-z0-9_-]{4,128}$/.test(id);
  }

  function _cnuiNaiMetaHtml(kindLabel, desc, meta, actCls, slotKey) {
    const styleLabel = meta && meta.styleName ? `<span class="cnui-nai-meta-kv">화풍: <b>${_cnuiNaiEsc(meta.styleName)}</b></span>` : '';
    const seedLabel = (meta && meta.seed !== undefined && meta.seed !== null && meta.seed !== '')
      ? `<span class="cnui-nai-meta-kv">시드: <b>${_cnuiNaiEsc(meta.seed)}</b></span>`
      : '';
    const descHtml = desc ? `<div class="cnui-nai-desc">${_cnuiNaiEsc(desc)}</div>` : '';
    return `<details class="cnui-nai-meta"><summary class="cnui-nai-meta-sum"><span>삽화 정보 · ${_cnuiNaiEsc(kindLabel)}</span><span>열기</span></summary><div class="cnui-nai-meta-body"><div class="cnui-nai-meta-row">${styleLabel}${seedLabel}<span class="${actCls('regen')} is-subtle" data-cnui-img-action="regen" data-cnui-slot="${_cnuiNaiEsc(slotKey)}">재생성</span></div>${descHtml}</div></details>`;
  }

  function renderCnuiIllustSlot(rawTag, {
    platformId = 'general',
    layout = 'inline',
    defaultRatio = 'mild_wide',
    ordinal = 0,
    fallbackHtml = null,
  } = {}) {
    // Callers decide whether a legacy tag is routed here; the parser re-checks the runtime gate.
    const parsed = parseCnuiIllustTag(rawTag, { allowLegacy: true });
    if (!parsed) return '';

    if (!cnuiNaiRuntimeEnabled()) {
      if (typeof fallbackHtml === 'function') return fallbackHtml(parsed.desc);
      return `<div class="cnui-nai-fallback"><span>${_cnuiNaiEsc(parsed.desc)}</span></div>`;
    }

    const pidRaw = String(platformId || 'general').trim() || 'general';
    const pid = _cnuiNaiClassId(pidRaw);
    const slotKey = cnuiIllustSlotKey(pidRaw, parsed.desc, ordinal);
    const legacyKey = cnuiLegacyIllustSlotKey(pidRaw, parsed.desc, ordinal);
    const view = _cnuiNaiLookupView(slotKey, legacyKey);
    const meta = (view && view.meta) ? view.meta : (view || {});
    const status = view?.status || 'idle';
    const ratioKey = _cnuiNormalizeIllustRatio(meta?.ratioKey) || parsed.ratioOverride || _cnuiNormalizeIllustRatio(defaultRatio) || 'mild_wide';
    const ratioCls = CNUI_ILLUST_RATIO_CLASS_MAP[ratioKey] || 'cnui-nai-ratio-mild-wide';
    const hookCls = `cnui-slot-${slotKey} cnui-plat-${pid} cnui-rk-${ratioKey}`;
    const attrs = `data-cnui-slot="${_cnuiNaiEsc(slotKey)}" data-cnui-platform="${_cnuiNaiEsc(pid)}" data-cnui-ratio="${_cnuiNaiEsc(ratioKey)}"`;
    const actCls = (actType) => `cnui-nai-act cnui-act-${actType} cnui-act-slot-${slotKey} cnui-act-plat-${pid} cnui-act-ratio-${ratioKey}`;

    const inlayId = _cnuiValidInlayId(view?.inlayId) ? view.inlayId : (_cnuiValidInlayId(meta?.inlayId) ? meta.inlayId : '');

    // v0.9.4 (Carbon-style): emit native {{inlay::id}} so RisuAI parseInlayAssets renders
    // via host blobUrlCache with 0 IPC and 0 Base64 transfer.
    if ((status === 'inlay_ready' || status === 'done') && inlayId) {
      const inlayTok = `{{inlay::${inlayId}}}`;
      if (layout === 'bg') {
        return `<div class="cnui-nai-bg-layer cnui-has-inlay ${hookCls}" ${attrs}>${inlayTok}</div>`;
      }
      const metaHtml = _cnuiNaiMetaHtml(parsed.kind, parsed.desc, meta, actCls, slotKey);
      if (layout === 'frame') {
        return `<div class="cnui-nai-frame cnui-has-inlay ${ratioCls} ${hookCls}" ${attrs}>${inlayTok}</div>${metaHtml}`;
      }
      return `<figure class="cnui-nai-box cnui-has-inlay ${hookCls}" ${attrs}><div class="cnui-nai-frame cnui-has-inlay ${ratioCls} ${hookCls}" ${attrs}>${inlayTok}</div>${metaHtml}</figure>`;
    }

    if (status === 'done' && view?.dataUri) {
      const imgHtml = `<img class="cnui-nai-img" src="${_cnuiNaiEsc(view.dataUri)}" alt="${_cnuiNaiEsc(parsed.desc)}" loading="lazy" decoding="async">`;
      if (layout === 'bg') {
        return `<div class="cnui-nai-bg-layer cnui-has-img ${hookCls}" ${attrs}>${imgHtml}</div>`;
      }
      const metaHtml = _cnuiNaiMetaHtml(parsed.kind, parsed.desc, meta, actCls, slotKey);
      if (layout === 'frame') {
        return `<div class="cnui-nai-frame cnui-has-img ${ratioCls} ${hookCls}" ${attrs}>${imgHtml}</div>${metaHtml}`;
      }
      return `<figure class="cnui-nai-box cnui-has-img ${hookCls}" ${attrs}><div class="cnui-nai-frame cnui-has-img ${ratioCls} ${hookCls}" ${attrs}>${imgHtml}</div>${metaHtml}</figure>`;
    }

    if (status === 'stored' || (status === 'done' && !view?.dataUri)) {
      // Image exists in the IndexedDB vault but not in memory yet → lazy hydrate, no generation.
      _cnuiNaiHydrate(slotKey);
      const label = '보관함 이미지 불러오는 중...';
      if (layout === 'bg') {
        return `<div class="cnui-nai-bg-layer is-placeholder ${hookCls}" ${attrs}><div class="cnui-nai-bg-status"><span>${label}</span></div></div>`;
      }
      return `<div class="cnui-nai-placeholder is-loading ${ratioCls} ${hookCls}" ${attrs}><div class="cnui-nai-status">${label}</div></div>`;
    }

    if (status === 'generating' || status === 'queued') {
      const label = status === 'generating' ? '삽화 생성 중...' : '삽화 생성 대기 중...';
      if (layout === 'bg') {
        return `<div class="cnui-nai-bg-layer is-placeholder ${hookCls}" ${attrs}><div class="cnui-nai-bg-status"><span>${label}</span></div></div>`;
      }
      return `<div class="cnui-nai-placeholder is-loading ${ratioCls} ${hookCls}" ${attrs}><div class="cnui-nai-status">${label}</div><div class="cnui-nai-desc">${_cnuiNaiEsc(parsed.desc)}</div></div>`;
    }

    const isError = status === 'error';
    const isLimit = status === 'skipped_limit';
    const stateCls = isError ? 'is-error' : (isLimit ? 'is-limit' : '');
    const statusText = isError
      ? (view?.error ? `생성 실패: ${view.error}` : '삽화 생성 실패')
      : (isLimit ? '턴당 자동 생성 한도 도달' : '삽화 생성 준비됨');
    const btnLabel = isError ? '다시 생성' : '이미지 생성';
    const actHtml = `<span class="${actCls('gen')}" data-cnui-img-action="gen" data-cnui-slot="${_cnuiNaiEsc(slotKey)}">${btnLabel}</span>`;

    if (layout === 'bg') {
      return `<div class="cnui-nai-bg-layer is-placeholder ${hookCls}" ${attrs}><div class="cnui-nai-bg-status"><span>${_cnuiNaiEsc(statusText)}</span>${actHtml}</div></div>`;
    }
    return `<div class="cnui-nai-placeholder ${stateCls} ${ratioCls} ${hookCls}" ${attrs}><div class="cnui-nai-status">${_cnuiNaiEsc(statusText)}</div><div class="cnui-nai-desc">${_cnuiNaiEsc(parsed.desc)}</div>${actHtml}</div>`;
  }

  function renderCnuiStreamFrame(rawTag, {
    platformId = 'general',
    brandLabel = 'LIVE',
    viewers = '',
    title = '',
    ordinal = 0,
  } = {}) {
    const parsed = parseCnuiIllustTag(rawTag, { allowLegacy: true });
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

  function extractCnuiIllustTags(text, { includeLegacy = false } = {}) {
    const raw = String(text ?? '');
    if (!raw) return [];
    const wantLegacy = !!includeLegacy && cnuiNaiShouldUpgradeLegacy();
    if (!raw.includes('🖼') && !wantLegacy) return [];
    // Mask fenced code blocks with same-length spaces so indices stay exact.
    const masked = raw.replace(/```[\s\S]*?```/g, (m) => ' '.repeat(m.length));
    const found = [];
    if (masked.includes('🖼')) {
      const re = new RegExp(CNUI_ILLUST_TAG_RE.source, 'g');
      let m;
      while ((m = re.exec(masked))) {
        const parsed = parseCnuiIllustTag(m[0]);
        if (parsed) found.push({ index: m.index, end: m.index + m[0].length, parsed });
      }
    }
    if (wantLegacy) {
      const lre = new RegExp(CNUI_LEGACY_ILLUST_SCAN_RE.source, 'gi');
      let m;
      while ((m = lre.exec(masked))) {
        const start = m.index;
        const end = start + m[0].length;
        if (found.some((f) => start < f.end && end > f.index)) continue;
        // Only standalone tag lines or feed/chat rows ("- 이름: ... [사진: ...]") — the contexts that
        // renderers actually upgrade — so no Anlas is spent on tags that would never be displayed.
        const ls = masked.lastIndexOf('\n', start - 1) + 1;
        const leNl = masked.indexOf('\n', end);
        const lineText = masked.slice(ls, leNl < 0 ? masked.length : leNl).trim();
        const isStandalone = cnuiUnwrapLine(lineText) === cnuiUnwrapLine(m[0]);
        if (!isStandalone && !/^-{1,2}\s/.test(lineText)) continue;
        const parsed = parseCnuiIllustTag(m[0], { allowLegacy: true });
        if (parsed) found.push({ index: start, end, parsed });
      }
      found.sort((a, b) => a.index - b.index);
    }
    return found.map((f, ordinal) => ({
      index: f.index,
      end: f.end,
      ordinal,
      raw: f.parsed.raw,
      kind: f.parsed.kind,
      desc: f.parsed.desc,
      ratioOverride: f.parsed.ratioOverride,
      characters: f.parsed.characters,
      directPrompt: f.parsed.directPrompt,
      legacy: !!f.parsed.legacy,
    }));
  }

  // Aux-Auto mode: stable per-window key derived from the window's visible text signature.
  function cnuiAutoWindowSlotKey(winTextOrHtml) {
    const sig = String(winTextOrHtml ?? '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 140);
    return 'cnimg_auto_' + cnuiIllustHash(sig);
  }

  function renderCnuiAutoSlotByKey(slotKey, { platformId = 'general', defaultRatio = 'mild_wide' } = {}) {
    if (!slotKey || typeof naiLookupSlotView !== 'function') return '';
    const view = naiLookupSlotView(slotKey);
    if (!view || !view.status || view.status === 'idle') return '';
    const pid = _cnuiNaiClassId(platformId);
    const meta = view.meta ? view.meta : view;
    const ratioKey = _cnuiNormalizeIllustRatio(meta?.ratioKey) || _cnuiNormalizeIllustRatio(defaultRatio) || 'mild_wide';
    const ratioCls = CNUI_ILLUST_RATIO_CLASS_MAP[ratioKey] || 'cnui-nai-ratio-mild-wide';
    const hookCls = `cnui-slot-${slotKey} cnui-plat-${pid} cnui-rk-${ratioKey}`;
    const attrs = `data-cnui-slot="${_cnuiNaiEsc(slotKey)}" data-cnui-platform="${_cnuiNaiEsc(pid)}" data-cnui-ratio="${_cnuiNaiEsc(ratioKey)}"`;
    const actCls = (actType) => `cnui-nai-act cnui-act-${actType} cnui-act-slot-${slotKey} cnui-act-plat-${pid} cnui-act-ratio-${ratioKey}`;
    const desc = String(meta?.desc || meta?.caption || '').trim();
    const status = view.status;
    let inner = '';

    const inlayId = _cnuiValidInlayId(view?.inlayId) ? view.inlayId : (_cnuiValidInlayId(meta?.inlayId) ? meta.inlayId : '');

    if ((status === 'inlay_ready' || status === 'done') && inlayId) {
      inner = `<div class="cnui-nai-frame cnui-has-inlay ${ratioCls} ${hookCls}" ${attrs}>{{inlay::${inlayId}}}</div>${_cnuiNaiMetaHtml('자동', desc, meta, actCls, slotKey)}`;
    } else if (status === 'done' && view.dataUri) {
      const imgHtml = `<img class="cnui-nai-img" src="${_cnuiNaiEsc(view.dataUri)}" alt="${_cnuiNaiEsc(desc || '자동 삽화')}" loading="lazy" decoding="async">`;
      inner = `<div class="cnui-nai-frame cnui-has-img ${ratioCls} ${hookCls}" ${attrs}>${imgHtml}</div>${_cnuiNaiMetaHtml('자동', desc, meta, actCls, slotKey)}`;
    } else if (status === 'stored' || status === 'done') {
      _cnuiNaiHydrate(slotKey);
      inner = `<div class="cnui-nai-placeholder is-loading ${ratioCls} ${hookCls}" ${attrs}><div class="cnui-nai-status">보관함 이미지 불러오는 중...</div></div>`;
    } else if (status === 'generating' || status === 'queued') {
      const label = status === 'generating' ? '삽화 생성 중...' : '삽화 생성 대기 중...';
      const descHtml = desc ? `<div class="cnui-nai-desc">${_cnuiNaiEsc(desc)}</div>` : '';
      inner = `<div class="cnui-nai-placeholder is-loading ${ratioCls} ${hookCls}" ${attrs}><div class="cnui-nai-status">${label}</div>${descHtml}</div>`;
    } else {
      const isError = status === 'error';
      const isLimit = status === 'skipped_limit';
      const stateCls = isError ? 'is-error' : (isLimit ? 'is-limit' : '');
      const statusText = isError
        ? (view.error ? `생성 실패: ${view.error}` : '삽화 생성 실패')
        : (isLimit ? '턴당 자동 생성 한도 도달' : '삽화 생성 준비됨');
      const btnLabel = isError ? '다시 생성' : '이미지 생성';
      const descHtml = desc ? `<div class="cnui-nai-desc">${_cnuiNaiEsc(desc)}</div>` : '';
      inner = `<div class="cnui-nai-placeholder ${stateCls} ${ratioCls} ${hookCls}" ${attrs}><div class="cnui-nai-status">${_cnuiNaiEsc(statusText)}</div>${descHtml}<span class="${actCls('gen')}" data-cnui-img-action="gen" data-cnui-slot="${_cnuiNaiEsc(slotKey)}">${btnLabel}</span></div>`;
    }
    return `<div class="cnui-nai-auto-box">${inner}</div>`;
  }
