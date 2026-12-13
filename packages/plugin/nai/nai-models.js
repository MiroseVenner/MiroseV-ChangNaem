  // NovelAI model specifications, resolution tiers, platform ratios, and Character Reference image fitting.
  const NAI_MODEL_SPECS = Object.freeze({
    NAID5F: Object.freeze({
      key: 'NAID5F',
      apiModel: 'nai-diffusion-5-full',
      label: 'NAI Diffusion V5 Full',
      profile: 'v5',
      multipart: true,
      supportsCr: true,
      crStrengthMax: 5.0,
      crFidelity: false,
      crOutfit: true,
      crBucket: true,
      skipCfgAboveSigma: null,
      supportsNegative: true,
      fixedParams: null
    }),
    NAID5C: Object.freeze({
      key: 'NAID5C',
      apiModel: 'nai-diffusion-5-curated',
      label: 'NAI Diffusion V5 Curated',
      profile: 'v5',
      multipart: true,
      supportsCr: true,
      crStrengthMax: 5.0,
      crFidelity: false,
      crOutfit: true,
      crBucket: true,
      skipCfgAboveSigma: null,
      supportsNegative: true,
      fixedParams: null
    }),
    NAID5FM: Object.freeze({
      key: 'NAID5FM',
      apiModel: 'nai-diffusion-5-full-medium',
      label: 'NAI Diffusion V5 Full Medium',
      profile: 'v5',
      multipart: true,
      supportsCr: false,
      crStrengthMax: 0,
      crFidelity: false,
      crOutfit: false,
      crBucket: false,
      skipCfgAboveSigma: null,
      supportsNegative: false,
      fixedParams: Object.freeze({
        steps: 14,
        sampler: 'k_euler_ancestral',
        scheduler: 'karras',
        cfg_rescale: 0
      })
    }),
    'NAID4.5F': Object.freeze({
      key: 'NAID4.5F',
      apiModel: 'nai-diffusion-4-5-full',
      label: 'NAI Diffusion V4.5 Full',
      profile: 'v4.5',
      multipart: false,
      supportsCr: true,
      crStrengthMax: 1.0,
      crFidelity: true,
      crOutfit: false,
      crBucket: false,
      skipCfgAboveSigma: 58,
      supportsNegative: true,
      fixedParams: null
    }),
    'NAID4.5C': Object.freeze({
      key: 'NAID4.5C',
      apiModel: 'nai-diffusion-4-5-curated',
      label: 'NAI Diffusion V4.5 Curated',
      profile: 'v4.5',
      multipart: false,
      supportsCr: true,
      crStrengthMax: 1.0,
      crFidelity: true,
      crOutfit: false,
      crBucket: false,
      skipCfgAboveSigma: 58,
      supportsNegative: true,
      fixedParams: null
    }),
    NAID4F: Object.freeze({
      key: 'NAID4F',
      apiModel: 'nai-diffusion-4-full',
      label: 'NAI Diffusion V4 Full',
      profile: 'v4',
      multipart: false,
      supportsCr: false,
      crStrengthMax: 0,
      crFidelity: false,
      crOutfit: false,
      crBucket: false,
      skipCfgAboveSigma: 19,
      supportsNegative: true,
      fixedParams: null
    })
  });

  function getNaiModelSpec(modelKey) {
    if (modelKey && NAI_MODEL_SPECS[modelKey]) return NAI_MODEL_SPECS[modelKey];
    const byApi = Object.values(NAI_MODEL_SPECS).find((s) => s.apiModel === modelKey);
    return byApi || NAI_MODEL_SPECS.NAID5F;
  }

  const NAI_RESOLUTION_TIERS = Object.freeze({
    opus_free: Object.freeze({
      square: Object.freeze([1024, 1024]),
      tall: Object.freeze([768, 1344]),
      portrait: Object.freeze([832, 1216]),
      mild_wide: Object.freeze([1216, 832]),
      wide: Object.freeze([1344, 768])
    }),
    small: Object.freeze({
      square: Object.freeze([640, 640]),
      tall: Object.freeze([512, 896]),
      portrait: Object.freeze([512, 768]),
      mild_wide: Object.freeze([768, 512]),
      wide: Object.freeze([896, 512])
    }),
    large: Object.freeze({
      square: Object.freeze([1472, 1472]),
      tall: Object.freeze([1088, 1920]),
      portrait: Object.freeze([1024, 1536]),
      mild_wide: Object.freeze([1536, 1024]),
      wide: Object.freeze([1920, 1088])
    })
  });

  const NAI_PLATFORM_RATIO_MAP = Object.freeze({
    instagram: 'square',
    weverse: 'square',
    music: 'square',
    karrot: 'square',
    coupang: 'square',
    navershop: 'square',
    musinsa: 'portrait',
    dating: 'portrait',
    webtoon: 'portrait',
    creator: 'portrait',
    lockscreen: 'tall',
    shorts: 'tall',
    ytshorts: 'tall',
    tiktok: 'tall',
    chzzkclip: 'tall',
    soopclip: 'tall',
    mobile: 'tall',
    youtube: 'wide',
    ytlive: 'wide',
    chzzk: 'wide',
    soop: 'wide',
    twitch: 'wide',
    kick: 'wide',
    streaming: 'wide',
    ott: 'wide',
    steam: 'wide',
    videocall: 'wide',
    cctv: 'wide',
    tvnews: 'wide',
    news: 'mild_wide',
    x: 'mild_wide',
    threads: 'square',
    bluesky: 'mild_wide',
    blog: 'mild_wide',
    community: 'mild_wide',
    dc: 'mild_wide',
    arca: 'mild_wide',
    fm: 'mild_wide',
    naver: 'mild_wide',
    ruli: 'mild_wide',
    messenger: 'portrait',
    kakao: 'portrait',
    line: 'portrait',
    telegram: 'portrait',
    discord: 'mild_wide',
    default: 'mild_wide'
  });

  function snapTo64(n) {
    const num = Number(n);
    if (!Number.isFinite(num) || num <= 0) return 64;
    return Math.max(64, Math.round(num / 64) * 64);
  }

  function resolveNaiDimensions(ratioKey, tier) {
    const tierObj = NAI_RESOLUTION_TIERS[tier] || NAI_RESOLUTION_TIERS.opus_free;
    const rawKey = String(ratioKey || '').trim().toLowerCase();
    // Allow explicit "WxH" override
    const dimMatch = /^(\d{2,4})\s*[x×]\s*(\d{2,4})$/i.exec(rawKey);
    if (dimMatch) {
      return { width: snapTo64(parseInt(dimMatch[1], 10)), height: snapTo64(parseInt(dimMatch[2], 10)) };
    }
    const mapped = tierObj[rawKey] ? rawKey : (NAI_PLATFORM_RATIO_MAP[rawKey] || 'mild_wide');
    const pair = tierObj[mapped] || tierObj.mild_wide || [1024, 1024];
    return { width: pair[0], height: pair[1] };
  }

  // Exact 97 ~1MP 64px buckets from NovelAI V5 web bundle (nai_character_reference_spec.py)
  const NAI_V5_BUCKETS = Object.freeze((() => {
    const list = [];
    for (let h = 4096; h >= 3328; h -= 64) list.push(Object.freeze([256, h]));
    for (let h = 3264; h >= 2752; h -= 64) list.push(Object.freeze([320, h]));
    for (let h = 2688; h >= 2368; h -= 64) list.push(Object.freeze([384, h]));
    for (let h = 2304; h >= 2112; h -= 64) list.push(Object.freeze([448, h]));
    for (let h = 2048; h >= 1856; h -= 64) list.push(Object.freeze([512, h]));
    const middle = [
      [576, 1792], [576, 1728], [576, 1664], [640, 1600], [640, 1536], [704, 1472], [704, 1408],
      [768, 1344], [768, 1280], [832, 1216], [896, 1152], [960, 1088], [1024, 1024],
      [1088, 960], [1152, 896], [1216, 832], [1280, 768], [1344, 768], [1408, 704], [1472, 704],
      [1536, 640], [1600, 640], [1664, 576], [1728, 576], [1792, 576]
    ];
    for (const pair of middle) list.push(Object.freeze(pair));
    for (let w = 1856; w <= 2048; w += 64) list.push(Object.freeze([w, 512]));
    for (let w = 2112; w <= 2304; w += 64) list.push(Object.freeze([w, 448]));
    for (let w = 2368; w <= 2688; w += 64) list.push(Object.freeze([w, 384]));
    for (let w = 2752; w <= 3264; w += 64) list.push(Object.freeze([w, 320]));
    for (let w = 3328; w <= 4096; w += 64) list.push(Object.freeze([w, 256]));
    return list;
  })());

  const NAI_VALID_REF_TYPES = new Set([
    'character&style',
    'character&style_anyoutfit',
    'character',
    'character_mainoutfit',
    'style',
    'costume'
  ]);

  function adaptNaiRefType(refType, spec) {
    if (!spec || !spec.supportsCr) return null;
    const raw = String(refType || 'character&style').trim().toLowerCase();
    const normalized = NAI_VALID_REF_TYPES.has(raw) ? raw : 'character&style';
    if (spec.crOutfit) return normalized;
    if (normalized === 'costume') return null;
    if (normalized === 'character_mainoutfit') return 'character';
    if (normalized === 'character&style_anyoutfit') return 'character&style';
    return normalized;
  }

  function naiBase64ToBytes(b64) {
    const clean = String(b64 || '').replace(/^data:[^;]+;base64,/i, '').replace(/\s+/g, '');
    const bin = atob(clean);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function naiBytesToBase64(bytes) {
    const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < u8.length; i += chunk) {
      bin += String.fromCharCode.apply(null, u8.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function naiSelectV5Bucket(width, height) {
    const aspect = Math.log(Math.max(1, width) / Math.max(1, height));
    let best = NAI_V5_BUCKETS[0];
    let bestGap = Math.abs(aspect - Math.log(best[0] / best[1]));
    for (let i = 1; i < NAI_V5_BUCKETS.length; i++) {
      const b = NAI_V5_BUCKETS[i];
      const gap = Math.abs(aspect - Math.log(b[0] / b[1]));
      if (gap < bestGap) {
        best = b;
        bestGap = gap;
      }
    }
    return best;
  }

  function naiLoadImageFromSrc(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('레퍼런스 이미지 디코딩에 실패했습니다.'));
      img.src = src;
    });
  }

  const NAI_REF_FIT_CACHE = new Map();
  const NAI_REF_FIT_CACHE_MAX = 24;

  function naiShortHash(str) {
    let h = 2166136261;
    const len = str.length;
    const step = len > 4096 ? Math.floor(len / 2048) : 1;
    for (let i = 0; i < len; i += step) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36) + '_' + len;
  }

  async function fitReferenceImageForProfile(dataUriOrB64, spec) {
    const raw = String(dataUriOrB64 || '').trim();
    if (!raw) throw new Error('레퍼런스 이미지 데이터가 비어 있습니다.');
    const mode = spec && spec.crBucket ? 'v5_bucket' : 'v45_canvas';
    const cacheKey = mode + ':' + naiShortHash(raw);
    if (NAI_REF_FIT_CACHE.has(cacheKey)) {
      const hit = NAI_REF_FIT_CACHE.get(cacheKey);
      NAI_REF_FIT_CACHE.delete(cacheKey);
      NAI_REF_FIT_CACHE.set(cacheKey, hit);
      return hit;
    }

    const src = /^data:image\//i.test(raw) ? raw : 'data:image/png;base64,' + raw;
    if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
      const b64 = raw.replace(/^data:[^;]+;base64,/i, '');
      return { base64: b64, bytes: naiBase64ToBytes(b64) };
    }

    const img = await naiLoadImageFromSrc(src);
    const iw = Math.max(1, img.naturalWidth || img.width || 1);
    const ih = Math.max(1, img.naturalHeight || img.height || 1);

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      const b64 = raw.replace(/^data:[^;]+;base64,/i, '');
      return { base64: b64, bytes: naiBase64ToBytes(b64) };
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (mode === 'v5_bucket') {
      const [bw, bh] = naiSelectV5Bucket(iw, ih);
      canvas.width = bw;
      canvas.height = bh;
      // Preserve alpha (no opaque fill); cover-scale and center-crop
      const scale = Math.max(bw / iw, bh / ih);
      const rw = Math.max(bw, Math.round(iw * scale));
      const rh = Math.max(bh, Math.round(ih * scale));
      const dx = Math.floor((bw - rw) / 2);
      const dy = Math.floor((bh - rh) / 2);
      ctx.drawImage(img, dx, dy, rw, rh);
    } else {
      // V4.5: 3-canvas (1024x1536, 1536x1024, 1472x1472) contain-scale with black padding
      const ratio = iw / ih;
      const candidates = [
        [2 / 3, 1024, 1536],
        [3 / 2, 1536, 1024],
        [1, 1472, 1472]
      ];
      let best = candidates[0];
      let bestDiff = Math.abs(ratio - best[0]);
      for (let i = 1; i < candidates.length; i++) {
        const diff = Math.abs(ratio - candidates[i][0]);
        if (diff < bestDiff) {
          best = candidates[i];
          bestDiff = diff;
        }
      }
      const cw = best[1];
      const ch = best[2];
      canvas.width = cw;
      canvas.height = ch;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, cw, ch);
      const scale = Math.min(cw / iw, ch / ih);
      const rw = Math.max(1, Math.floor(iw * scale));
      const rh = Math.max(1, Math.floor(ih * scale));
      const dx = Math.floor((cw - rw) / 2);
      const dy = Math.floor((ch - rh) / 2);
      ctx.drawImage(img, dx, dy, rw, rh);
    }

    let bytes;
    let base64;
    if (typeof canvas.toBlob === 'function') {
      const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
      if (blob) {
        const buf = await blob.arrayBuffer();
        bytes = new Uint8Array(buf);
        base64 = naiBytesToBase64(bytes);
      }
    }
    if (!bytes) {
      const dataUrl = canvas.toDataURL('image/png');
      base64 = dataUrl.replace(/^data:[^;]+;base64,/i, '');
      bytes = naiBase64ToBytes(base64);
    }

    const result = { base64, bytes };
    NAI_REF_FIT_CACHE.set(cacheKey, result);
    if (NAI_REF_FIT_CACHE.size > NAI_REF_FIT_CACHE_MAX) {
      const oldest = NAI_REF_FIT_CACHE.keys().next().value;
      if (oldest !== undefined) NAI_REF_FIT_CACHE.delete(oldest);
    }
    return result;
  }
