  // NovelAI API client: isolated auth storage, round-robin key rotation, V5 multipart & V4.5 JSON generation, ZIP extractor, WebP encoder.
  const NAI_AUTH_STORAGE_KEY = 'cnui.nai.auth.v1';
  const NAI_GENERATE_URL = 'https://image.novelai.net/ai/generate-image';
  const NAI_SUBSCRIPTION_URL = 'https://image.novelai.net/user/subscription';
  const NAI_AUX_PROVIDERS = Object.freeze(['openai', 'gemini', 'vertex', 'anthropic', 'openrouter', 'custom']);

  let naiAuthCache = null;
  let naiKeyRoundRobinIndex = 0;

  function naiDefaultAuth() {
    return {
      keys: [],
      auxKeys: {
        openai: '',
        gemini: '',
        vertex: '',
        anthropic: '',
        openrouter: '',
        custom: ''
      }
    };
  }

  function naiNormalizeAuth(raw) {
    const base = naiDefaultAuth();
    if (!raw || typeof raw !== 'object') return base;
    if (Array.isArray(raw.keys)) {
      base.keys = raw.keys
        .filter((k) => k && typeof k === 'object')
        .map((k, idx) => ({
          id: String(k.id || ('key_' + (idx + 1) + '_' + Date.now().toString(36))),
          label: String(k.label || ('NAI 키 #' + (idx + 1))).trim(),
          token: String(k.token || '').trim(),
          enabled: k.enabled !== false,
          cooldownUntil: Number.isFinite(Number(k.cooldownUntil)) ? Number(k.cooldownUntil) : 0,
          lastError: String(k.lastError || ''),
          lastUsedAt: Number.isFinite(Number(k.lastUsedAt)) ? Number(k.lastUsedAt) : 0
        }));
    }
    if (raw.auxKeys && typeof raw.auxKeys === 'object') {
      for (const p of NAI_AUX_PROVIDERS) {
        if (typeof raw.auxKeys[p] === 'string') {
          base.auxKeys[p] = raw.auxKeys[p].trim();
        }
      }
    }
    return base;
  }

  function naiMaskToken(tok) {
    const s = String(tok || '').trim();
    if (!s) return '';
    if (s.length <= 10) return '****';
    return s.slice(0, 6) + '…' + s.slice(-4);
  }

  async function naiLoadAuth() {
    try {
      if (API && API.pluginStorage && typeof API.pluginStorage.getItem === 'function') {
        const raw = await API.pluginStorage.getItem(NAI_AUTH_STORAGE_KEY);
        if (raw) {
          const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
          naiAuthCache = naiNormalizeAuth(parsed);
          return naiAuthCache;
        }
      }
    } catch (err) {
      console.warn('[CNUI NAI] Failed to load auth from pluginStorage', err);
    }
    if (!naiAuthCache) naiAuthCache = naiDefaultAuth();
    return naiAuthCache;
  }

  async function naiSaveAuth(next) {
    const normalized = naiNormalizeAuth(next);
    naiAuthCache = normalized;
    try {
      if (API && API.pluginStorage && typeof API.pluginStorage.setItem === 'function') {
        await API.pluginStorage.setItem(NAI_AUTH_STORAGE_KEY, JSON.stringify(normalized));
      }
    } catch (err) {
      console.warn('[CNUI NAI] Failed to save auth to pluginStorage', err);
      throw err;
    }
    return naiGetAuthSnapshot();
  }

  function naiGetAuthSnapshot() {
    const auth = naiAuthCache || naiDefaultAuth();
    const auxConfigured = {};
    const auxMasked = {};
    for (const p of NAI_AUX_PROVIDERS) {
      const val = auth.auxKeys[p] || '';
      auxConfigured[p] = Boolean(val);
      auxMasked[p] = naiMaskToken(val);
    }
    return {
      keys: auth.keys.map((k) => ({
        id: k.id,
        label: k.label,
        enabled: k.enabled,
        hasToken: Boolean(k.token),
        maskedToken: naiMaskToken(k.token),
        cooldownUntil: k.cooldownUntil,
        lastError: k.lastError,
        lastUsedAt: k.lastUsedAt
      })),
      auxConfigured,
      auxMasked
    };
  }

  function naiGetAuxApiKey(providerId) {
    const auth = naiAuthCache || naiDefaultAuth();
    return String((auth.auxKeys && auth.auxKeys[providerId]) || '').trim();
  }

  function naiHasActiveKey() {
    const auth = naiAuthCache || naiDefaultAuth();
    return auth.keys.some((k) => k.enabled && Boolean(k.token));
  }

  function naiPickNextKey(excludeIds) {
    const auth = naiAuthCache || naiDefaultAuth();
    const excluded = excludeIds instanceof Set ? excludeIds : new Set(Array.isArray(excludeIds) ? excludeIds : []);
    const active = auth.keys.filter((k) => k.enabled && k.token && !excluded.has(k.id));
    if (!active.length) return null;

    const now = Date.now();
    const ready = active.filter((k) => !k.cooldownUntil || k.cooldownUntil <= now);
    const pool = ready.length ? ready : active.slice().sort((a, b) => (a.cooldownUntil || 0) - (b.cooldownUntil || 0));
    const idx = ready.length ? (naiKeyRoundRobinIndex++ % pool.length) : 0;
    const chosen = pool[idx];
    chosen.lastUsedAt = now;
    return chosen;
  }

  function naiMarkKeyRateLimited(id, cooldownMs = 25000) {
    const auth = naiAuthCache || naiDefaultAuth();
    const found = auth.keys.find((k) => k.id === id);
    if (!found) return;
    found.cooldownUntil = Date.now() + Math.max(1000, Number(cooldownMs) || 25000);
    found.lastError = 'HTTP 429 (요청 제한 · 쿨다운 중)';
  }

  function naiMarkKeyError(id, msg) {
    const auth = naiAuthCache || naiDefaultAuth();
    const found = auth.keys.find((k) => k.id === id);
    if (!found) return;
    found.lastError = String(msg || '알 수 없는 오류').slice(0, 240);
  }

  async function naiReadFetchBytes(res) {
    if (!res) return new Uint8Array(0);
    if (typeof res.arrayBuffer === 'function') {
      const buf = await res.arrayBuffer();
      return new Uint8Array(buf);
    }
    if (res.data instanceof Uint8Array) return res.data;
    if (res.data instanceof ArrayBuffer) return new Uint8Array(res.data);
    if (Array.isArray(res.data)) return new Uint8Array(res.data);
    return new Uint8Array(0);
  }

  async function naiReadFetchText(res) {
    if (!res) return '';
    if (typeof res.text === 'function') {
      try { return await res.text(); } catch { /* fallback */ }
    }
    if (typeof res.data === 'string') return res.data;
    const bytes = await naiReadFetchBytes(res);
    if (bytes.length && typeof TextDecoder !== 'undefined') {
      return new TextDecoder('utf-8').decode(bytes);
    }
    return '';
  }

  async function naiTestSubscription(token) {
    const clean = String(token || '').trim();
    if (!clean) {
      return { ok: false, status: 0, error: '토큰이 비어 있습니다.' };
    }
    if (!API || typeof API.nativeFetch !== 'function') {
      return { ok: false, status: 0, error: 'API.nativeFetch를 사용할 수 없는 환경입니다.' };
    }
    try {
      const res = await API.nativeFetch(NAI_SUBSCRIPTION_URL, {
        method: 'GET',
        headers: {
          Authorization: 'Bearer ' + clean,
          Accept: 'application/json'
        }
      });
      const status = Number(res?.status || 0);
      if (!res?.ok) {
        const errText = await naiReadFetchText(res);
        return { ok: false, status, error: `HTTP ${status}${errText ? ': ' + errText.slice(0, 140) : ''}` };
      }
      const txt = await naiReadFetchText(res);
      let data = {};
      try { data = JSON.parse(txt); } catch { /* ignore */ }
      const tier = Number(data.tier ?? -1);
      const isOpus = Boolean(data?.perks?.unlimitedMaxPriority) || tier === 3;
      const tierNames = { 0: 'Paper (무료)', 1: 'Tablet', 2: 'Scroll', 3: 'Opus' };
      const anlasFixed = Number(data?.trainingStepsLeft?.fixedTrainingStepsLeft || 0);
      const anlasPurchased = Number(data?.trainingStepsLeft?.purchasedTrainingSteps || 0);
      return {
        ok: true,
        status,
        tier: isOpus ? 3 : tier,
        tierName: isOpus ? 'Opus' : (tierNames[tier] || ('Tier ' + tier)),
        active: Boolean(data.active) || isOpus,
        anlas: anlasFixed + anlasPurchased,
        trainingStepsLeft: data.trainingStepsLeft || null
      };
    } catch (err) {
      return { ok: false, status: 0, error: String(err?.message || err) };
    }
  }

  function naiBuildMultipartBody(jsonPayload, binaryParts) {
    const boundary = '----CNUINaiBoundary' + Math.random().toString(36).slice(2) + Date.now().toString(36);
    const enc = new TextEncoder();
    const chunks = [];

    const pushStr = (s) => chunks.push(enc.encode(s));
    const jsonBytes = enc.encode(JSON.stringify(jsonPayload));

    pushStr(`--${boundary}\r\n`);
    pushStr('Content-Disposition: form-data; name="request"; filename="blob"\r\n');
    pushStr('Content-Type: application/json\r\n\r\n');
    chunks.push(jsonBytes);
    pushStr('\r\n');

    for (const part of binaryParts) {
      pushStr(`--${boundary}\r\n`);
      pushStr(`Content-Disposition: form-data; name="${part.name}"; filename="${part.name}.png"\r\n`);
      pushStr('Content-Type: image/png\r\n\r\n');
      chunks.push(part.bytes instanceof Uint8Array ? part.bytes : new Uint8Array(part.bytes));
      pushStr('\r\n');
    }

    pushStr(`--${boundary}--\r\n`);

    let totalLen = 0;
    for (const c of chunks) totalLen += c.length;
    const out = new Uint8Array(totalLen);
    let offset = 0;
    for (const c of chunks) {
      out.set(c, offset);
      offset += c.length;
    }
    return { body: out, contentType: `multipart/form-data; boundary=${boundary}` };
  }

  async function naiInflateRaw(compressedBytes) {
    if (typeof DecompressionStream !== 'function') {
      throw new Error('이 브라우저는 DecompressionStream(deflate-raw)을 지원하지 않습니다.');
    }
    const ds = new DecompressionStream('deflate-raw');
    const writer = ds.writable.getWriter();
    writer.write(compressedBytes);
    writer.close();
    const reader = ds.readable.getReader();
    const parts = [];
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        parts.push(value);
        total += value.length;
      }
    }
    const out = new Uint8Array(total);
    let off = 0;
    for (const p of parts) {
      out.set(p, off);
      off += p.length;
    }
    return out;
  }

  function naiFindCentralDirEntrySize(u8) {
    // Scan for Central Directory File Header (0x50 0x4b 0x01 0x02) to read compressed size when Data Descriptor flag is set
    const view = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    for (let i = u8.length - 46; i >= 0; i--) {
      if (u8[i] === 0x50 && u8[i + 1] === 0x4b && u8[i + 2] === 0x01 && u8[i + 3] === 0x02) {
        return view.getUint32(i + 20, true);
      }
    }
    return 0;
  }

  async function naiExtractFirstPngFromZip(uint8Array) {
    const u8 = uint8Array instanceof Uint8Array ? uint8Array : new Uint8Array(uint8Array);
    if (u8.length < 8) {
      throw new Error('NovelAI 응답 데이터가 너무 짧습니다.');
    }
    // Already a raw PNG?
    if (u8[0] === 0x89 && u8[1] === 0x50 && u8[2] === 0x4e && u8[3] === 0x47) {
      return u8;
    }
    // ZIP Local File Header: PK\x03\x04
    if (u8[0] !== 0x50 || u8[1] !== 0x4b || u8[2] !== 0x03 || u8[3] !== 0x04) {
      throw new Error('NovelAI 응답이 유효한 ZIP 또는 PNG 형식이 아닙니다.');
    }
    const view = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    const flags = view.getUint16(6, true);
    const method = view.getUint16(8, true);
    let compSize = view.getUint32(18, true);
    const nameLen = view.getUint16(26, true);
    const extraLen = view.getUint16(28, true);
    const dataStart = 30 + nameLen + extraLen;

    if ((flags & 0x08) && compSize === 0) {
      compSize = naiFindCentralDirEntrySize(u8);
    }
    if (compSize <= 0 || dataStart + compSize > u8.length) {
      // Fallback: find next PK signature (Central Directory or Data Descriptor)
      let endIdx = u8.length;
      for (let i = dataStart; i < u8.length - 4; i++) {
        if (u8[i] === 0x50 && u8[i + 1] === 0x4b && (u8[i + 2] === 0x01 || u8[i + 2] === 0x07)) {
          endIdx = i;
          break;
        }
      }
      compSize = Math.max(0, endIdx - dataStart);
    }

    const slice = u8.subarray(dataStart, dataStart + compSize);
    if (method === 0) {
      return new Uint8Array(slice);
    }
    if (method === 8) {
      return await naiInflateRaw(slice);
    }
    throw new Error(`지원하지 않는 ZIP 압축 방식입니다 (method=${method}).`);
  }

  async function naiEncodeImageBytes(pngBytes, format = 'webp', webpQuality = 0.85) {
    const u8 = pngBytes instanceof Uint8Array ? pngBytes : new Uint8Array(pngBytes);
    const wantWebp = String(format || 'webp').toLowerCase() === 'webp';
    const quality = Math.max(0.1, Math.min(1.0, Number.isFinite(Number(webpQuality)) ? Number(webpQuality) : 0.85));

    if (wantWebp && typeof document !== 'undefined' && typeof document.createElement === 'function' && typeof Blob === 'function') {
      try {
        const pngBlob = new Blob([u8], { type: 'image/png' });
        const url = URL.createObjectURL(pngBlob);
        try {
          const img = await naiLoadImageFromSrc(url);
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || img.width;
          canvas.height = img.naturalHeight || img.height;
          const ctx = canvas.getContext('2d');
          if (ctx && typeof canvas.toBlob === 'function') {
            ctx.drawImage(img, 0, 0);
            const webpBlob = await new Promise((res) => canvas.toBlob(res, 'image/webp', quality));
            if (webpBlob && webpBlob.type === 'image/webp') {
              const buf = await webpBlob.arrayBuffer();
              const outBytes = new Uint8Array(buf);
              const b64 = naiBytesToBase64(outBytes);
              return {
                bytes: outBytes,
                dataUri: 'data:image/webp;base64,' + b64,
                format: 'webp',
                mime: 'image/webp',
                byteLength: outBytes.length
              };
            }
          }
        } finally {
          URL.revokeObjectURL(url);
        }
      } catch (err) {
        console.warn('[CNUI NAI] WebP encoding fallback to PNG', err);
      }
    }

    const b64 = naiBytesToBase64(u8);
    return {
      bytes: u8,
      dataUri: 'data:image/png;base64,' + b64,
      format: 'png',
      mime: 'image/png',
      byteLength: u8.length
    };
  }

  function naiNormalizeCharCaptions(list) {
    if (!Array.isArray(list)) return [];
    return list
      .filter((c) => c && typeof c === 'object' && String(c.char_caption || c.caption || '').trim())
      .map((c) => ({
        char_caption: String(c.char_caption || c.caption || '').trim(),
        centers: Array.isArray(c.centers) && c.centers.length
          ? c.centers
          : [{ x: Number.isFinite(Number(c.x)) ? Number(c.x) : 0.5, y: Number.isFinite(Number(c.y)) ? Number(c.y) : 0.5 }]
      }));
  }

  async function naiGenerateImage(opts = {}) {
    if (!naiAuthCache) await naiLoadAuth();
    if (!API || typeof API.nativeFetch !== 'function') {
      throw new Error('API.nativeFetch를 지원하지 않는 환경입니다.');
    }

    const spec = getNaiModelSpec(opts.modelKey || 'NAID5F');
    const promptText = String(opts.prompt || '').trim();
    const negText = spec.supportsNegative ? String(opts.negative || '').trim() : '';
    const width = snapTo64(opts.width || 1024);
    const height = snapTo64(opts.height || 1024);

    const fixed = spec.fixedParams || {};
    const steps = fixed.steps ?? (Number.isFinite(Number(opts.steps)) ? Number(opts.steps) : 24);
    const scale = Number.isFinite(Number(opts.scale)) ? Number(opts.scale) : 4.0;
    const cfgRescale = fixed.cfg_rescale ?? (Number.isFinite(Number(opts.cfgRescale)) ? Number(opts.cfgRescale) : 0.5);
    const sampler = fixed.sampler ?? (String(opts.sampler || '').trim() || 'k_euler_ancestral');
    const scheduler = fixed.scheduler ?? (String(opts.scheduler || '').trim() || 'karras');
    const finalSeed = Number.isFinite(Number(opts.seed)) && Number(opts.seed) > 0
      ? Math.floor(Number(opts.seed))
      : Math.floor(Math.random() * 4294967295);

    const charCaptions = naiNormalizeCharCaptions(opts.charCaptions);
    const charNegCaptions = spec.supportsNegative ? naiNormalizeCharCaptions(opts.charNegCaptions) : [];

    const parameters = {
      params_version: 3,
      width,
      height,
      scale,
      sampler,
      steps,
      n_samples: 1,
      ucPreset: 0,
      qualityToggle: false,
      autoSmea: false,
      dynamic_thresholding: false,
      controlnet_strength: 1,
      legacy: false,
      legacy_v3_extend: false,
      add_original_image: true,
      cfg_rescale: cfgRescale,
      noise_schedule: scheduler,
      seed: finalSeed,
      extra_noise_seed: finalSeed,
      negative_prompt: negText,
      v4_prompt: {
        caption: {
          base_caption: promptText,
          char_captions: charCaptions
        },
        use_coords: charCaptions.length >= 2 && charCaptions.some((c) => c.centers && (c.centers[0]?.x !== 0.5 || c.centers[0]?.y !== 0.5)),
        use_order: true
      },
      v4_negative_prompt: {
        caption: {
          base_caption: negText,
          char_captions: charNegCaptions
        },
        legacy_uc: false
      }
    };

    // Character Reference processing
    const refsInput = Array.isArray(opts.references) ? opts.references : [];
    const binaryParts = [];
    let hasActiveCr = false;

    if (spec.supportsCr && refsInput.length > 0) {
      const descriptions = [];
      const images = [];
      const infoExtracted = [];
      const strengthValues = [];
      const secondaryStrengthValues = [];

      for (let i = 0; i < refsInput.length; i++) {
        const ref = refsInput[i];
        if (!ref || !ref.image) continue;
        const sentType = adaptNaiRefType(ref.type, spec);
        if (!sentType) continue;
        const fitted = await fitReferenceImageForProfile(ref.image, spec);
        const rawStrength = Number.isFinite(Number(ref.strength)) ? Number(ref.strength) : 1.0;
        const clampedStrength = Math.round(Math.max(0, Math.min(spec.crStrengthMax, rawStrength)) * 20) / 20;
        const rawSecondary = Number.isFinite(Number(ref.secondaryStrength))
          ? Number(ref.secondaryStrength)
          : (Number.isFinite(Number(ref.fidelity)) ? (1 - Number(ref.fidelity)) : 0);
        const secondary = spec.crFidelity ? Math.max(0, Math.min(1, rawSecondary)) : 0.0;
        const info = Number.isFinite(Number(ref.infoExtracted)) ? Math.max(0, Math.min(1, Number(ref.infoExtracted))) : 1.0;

        descriptions.push({
          caption: { base_caption: sentType, char_captions: [] },
          legacy_uc: false
        });
        if (spec.multipart) {
          const partName = `director_reference_images_${images.length}`;
          images.push(partName);
          binaryParts.push({ name: partName, bytes: fitted.bytes });
        } else {
          images.push(fitted.base64);
        }
        infoExtracted.push(info);
        strengthValues.push(clampedStrength);
        secondaryStrengthValues.push(secondary);
      }

      if (images.length > 0) {
        hasActiveCr = true;
        parameters.director_reference_descriptions = descriptions;
        parameters.director_reference_images = images;
        parameters.director_reference_information_extracted = infoExtracted;
        parameters.director_reference_strength_values = strengthValues;
        parameters.director_reference_secondary_strength_values = secondaryStrengthValues;
      }
    }

    // VAR+ (skip_cfg_above_sigma): never send when Character Reference is active
    if (opts.varPlus && spec.skipCfgAboveSigma !== null && !hasActiveCr) {
      parameters.skip_cfg_above_sigma = spec.skipCfgAboveSigma;
    } else {
      delete parameters.skip_cfg_above_sigma;
    }

    const payload = {
      input: promptText,
      model: spec.apiModel,
      action: 'generate',
      parameters
    };

    let reqBody;
    let contentType;
    if (spec.multipart) {
      const mp = naiBuildMultipartBody(payload, binaryParts);
      reqBody = mp.body;
      contentType = mp.contentType;
    } else {
      reqBody = JSON.stringify(payload);
      contentType = 'application/json';
    }

    const triedIds = new Set();
    let lastError = null;
    while (true) {
      const keyEntry = naiPickNextKey(triedIds);
      if (!keyEntry) {
        throw lastError || new Error('사용 가능한 NovelAI API 키가 없습니다. 설정창에서 키를 등록·활성화해 주세요.');
      }
      triedIds.add(keyEntry.id);

      let res;
      try {
        res = await API.nativeFetch(NAI_GENERATE_URL, {
          method: 'POST',
          headers: {
            Authorization: 'Bearer ' + keyEntry.token,
            'Content-Type': contentType,
            Accept: 'application/x-zip-compressed, application/zip, image/png, */*'
          },
          body: reqBody
        });
      } catch (netErr) {
        naiMarkKeyError(keyEntry.id, netErr?.message || '네트워크 오류');
        lastError = new Error('NovelAI 네트워크 오류: ' + String(netErr?.message || netErr));
        continue;
      }

      const status = Number(res?.status || 0);
      if (res?.ok) {
        keyEntry.lastError = '';
        const rawBytes = await naiReadFetchBytes(res);
        const pngBytes = await naiExtractFirstPngFromZip(rawBytes);
        const encoded = await naiEncodeImageBytes(pngBytes, opts.storageFormat || 'webp', opts.webpQuality ?? 0.85);
        return {
          ...encoded,
          seed: finalSeed,
          width,
          height,
          modelKey: spec.key,
          apiModel: spec.apiModel,
          keyId: keyEntry.id,
          keyLabel: keyEntry.label
        };
      }

      const errText = await naiReadFetchText(res);
      const shortErr = `HTTP ${status}${errText ? ': ' + errText.slice(0, 160) : ''}`;
      if (status === 429) {
        naiMarkKeyRateLimited(keyEntry.id, 25000);
        lastError = new Error('NovelAI 요청 제한(429): ' + shortErr);
        continue;
      }
      if (status === 401 || status === 402) {
        naiMarkKeyError(keyEntry.id, shortErr);
        lastError = new Error(`NovelAI 인증/잔액 오류(${status}): ` + shortErr);
        continue;
      }
      naiMarkKeyError(keyEntry.id, shortErr);
      throw new Error('NovelAI 이미지 생성 실패: ' + shortErr);
    }
  }
