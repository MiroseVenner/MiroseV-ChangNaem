  // Hybrid persistent image vault & generation log manager (Memory LRU + IndexedDB + optional host inlay/vault module).
  const NAI_LOGS_STORAGE_KEY = 'cnui.nai.logs.v1';
  const NAI_IDB_NAME = 'cnui_nai_vault_v1';
  const NAI_IDB_VERSION = 1;
  const NAI_VAULT_MODULE_ID = 'cnui-image-vault-v1';
  const NAI_LRU_MAX = 36;
  const NAI_LOG_META_MAX = 500;

  const naiMemoryLru = new Map();
  const naiSlotRuntimeStates = new Map();
  const inflightHydration = new Set();
  const naiHydrationMissSet = new Set();
  const naiLegacyKeyAlias = new Map();
  let naiRenderVersion = 0;
  let naiLogsCache = [];
  let naiVaultInitialized = false;
  let naiIdbPromise = null;

  function naiBumpRenderVersion() {
    naiRenderVersion += 1;
    return naiRenderVersion;
  }

  function naiGetRenderVersion() {
    return naiRenderVersion;
  }

  function naiLruGet(slotKey) {
    if (!slotKey || !naiMemoryLru.has(slotKey)) return null;
    const item = naiMemoryLru.get(slotKey);
    naiMemoryLru.delete(slotKey);
    naiMemoryLru.set(slotKey, item);
    return item;
  }

  function naiLruSet(slotKey, value) {
    if (!slotKey) return;
    if (naiMemoryLru.has(slotKey)) naiMemoryLru.delete(slotKey);
    naiMemoryLru.set(slotKey, value);
    while (naiMemoryLru.size > NAI_LRU_MAX) {
      const oldest = naiMemoryLru.keys().next().value;
      if (oldest !== undefined) naiMemoryLru.delete(oldest);
      else break;
    }
  }

  function naiSetSlotRuntimeState(slotKey, state) {
    if (!slotKey) return;
    if (!state) {
      naiSlotRuntimeStates.delete(slotKey);
      naiBumpRenderVersion();
      return;
    }
    const prev = naiSlotRuntimeStates.get(slotKey) || {};
    const next = {
      status: String(state.status || prev.status || 'queued'),
      dataUri: state.dataUri !== undefined ? state.dataUri : (prev.dataUri || ''),
      error: state.error !== undefined ? String(state.error || '') : (prev.error || ''),
      meta: state.meta !== undefined ? state.meta : (prev.meta || null),
      updatedAt: Date.now()
    };
    naiSlotRuntimeStates.set(slotKey, next);
    naiBumpRenderVersion();
  }

  function _naiMergeSlotMeta(logHit, cacheOrMeta, rtMeta) {
    if (!logHit && !cacheOrMeta && !rtMeta) return null;
    return {
      ...(logHit || {}),
      ...(cacheOrMeta || {}),
      ...(rtMeta || {})
    };
  }

  function _naiLookupSingleKey(key) {
    if (!key) return { status: 'idle', dataUri: '', error: '', meta: null };
    const cached = naiLruGet(key);
    const rt = naiSlotRuntimeStates.get(key);
    const logHit = naiLogsCache.find((l) => l && l.slotKey === key) || null;
    if (rt && rt.status && rt.status !== 'done') {
      return {
        status: rt.status,
        dataUri: rt.dataUri || (cached ? cached.dataUri : ''),
        error: rt.error || '',
        meta: _naiMergeSlotMeta(logHit, cached, rt.meta)
      };
    }
    if (cached && cached.dataUri) {
      return {
        status: 'done',
        dataUri: cached.dataUri,
        error: '',
        meta: _naiMergeSlotMeta(logHit, cached, rt ? rt.meta : null)
      };
    }
    if (rt) {
      return {
        status: rt.status || 'idle',
        dataUri: rt.dataUri || '',
        error: rt.error || '',
        meta: _naiMergeSlotMeta(logHit, null, rt.meta)
      };
    }
    if (logHit && !naiHydrationMissSet.has(key)) {
      return {
        status: 'stored',
        dataUri: '',
        error: '',
        meta: logHit
      };
    }
    return { status: 'idle', dataUri: '', error: '', meta: null };
  }

  function naiLookupSlotView(slotKey, legacyKey = '') {
    if (!slotKey) return { status: 'idle', dataUri: '', error: '', meta: null };
    const primary = _naiLookupSingleKey(slotKey);
    if (primary.status !== 'idle') return primary;
    if (legacyKey && legacyKey !== slotKey) {
      const fallback = _naiLookupSingleKey(legacyKey);
      if (fallback.status !== 'idle') {
        naiLegacyKeyAlias.set(slotKey, legacyKey);
        return fallback;
      }
    }
    return { status: 'idle', dataUri: '', error: '', meta: null };
  }

  function naiOpenIdb() {
    if (naiIdbPromise) return naiIdbPromise;
    if (typeof indexedDB === 'undefined') {
      naiIdbPromise = Promise.resolve(null);
      return naiIdbPromise;
    }
    naiIdbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(NAI_IDB_NAME, NAI_IDB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('images')) {
            db.createObjectStore('images', { keyPath: 'slotKey' });
          }
          if (!db.objectStoreNames.contains('logs')) {
            db.createObjectStore('logs', { keyPath: 'id' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    return naiIdbPromise;
  }

  async function naiIdbOp(storeName, mode, fn) {
    const db = await naiOpenIdb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        const req = fn(store);
        if (req && typeof req === 'object' && 'onsuccess' in req) {
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(null);
        } else {
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(null);
        }
      } catch {
        resolve(null);
      }
    });
  }

  async function naiPersistLogsMeta() {
    if (naiLogsCache.length > NAI_LOG_META_MAX) {
      naiLogsCache = naiLogsCache.slice(0, NAI_LOG_META_MAX);
    }
    try {
      if (API && API.pluginStorage && typeof API.pluginStorage.setItem === 'function') {
        await API.pluginStorage.setItem(NAI_LOGS_STORAGE_KEY, JSON.stringify(naiLogsCache));
      }
    } catch (err) {
      console.warn('[CNUI NAI] Failed to save logs to pluginStorage', err);
    }
  }

  async function naiPrewarmMemoryLru(db) {
    if (!db) return 0;
    const targetKeys = [];
    const seen = new Set();
    for (const l of naiLogsCache) {
      const sk = l && l.slotKey ? String(l.slotKey) : '';
      if (sk && !seen.has(sk)) {
        seen.add(sk);
        targetKeys.push(sk);
        if (targetKeys.length >= NAI_LRU_MAX) break;
      }
    }
    if (targetKeys.length < NAI_LRU_MAX) {
      const allKeys = await naiIdbOp('images', 'readonly', (store) => (
        typeof store.getAllKeys === 'function' ? store.getAllKeys() : null
      ));
      if (Array.isArray(allKeys)) {
        for (let i = allKeys.length - 1; i >= 0 && targetKeys.length < NAI_LRU_MAX; i--) {
          const sk = allKeys[i] ? String(allKeys[i]) : '';
          if (sk && !seen.has(sk)) {
            seen.add(sk);
            targetKeys.push(sk);
          }
        }
      }
    }
    if (!targetKeys.length) return 0;

    // Fetch up to NAI_LRU_MAX records in a single readonly transaction (oldest->newest for MRU order).
    const orderedKeys = targetKeys.slice(0, NAI_LRU_MAX).reverse();
    const records = await new Promise((resolve) => {
      try {
        const tx = db.transaction('images', 'readonly');
        const store = tx.objectStore('images');
        const out = [];
        for (const sk of orderedKeys) {
          const req = store.get(sk);
          req.onsuccess = () => {
            if (req.result && req.result.dataUri) out.push(req.result);
          };
        }
        tx.oncomplete = () => resolve(out);
        tx.onerror = () => resolve(out);
      } catch {
        resolve([]);
      }
    });

    let hydrated = 0;
    for (const rec of records) {
      if (!rec || !rec.slotKey || !rec.dataUri) continue;
      const logHit = naiLogsCache.find((l) => l && l.slotKey === rec.slotKey) || null;
      const enriched = logHit ? { ...logHit, ...rec, dataUri: rec.dataUri } : rec;
      naiLruSet(rec.slotKey, enriched);
      hydrated += 1;
    }
    if (hydrated > 0) naiBumpRenderVersion();
    return hydrated;
  }

  async function naiInitVault() {
    if (naiVaultInitialized) return { ok: true, count: naiLogsCache.length };
    try {
      if (API && API.pluginStorage && typeof API.pluginStorage.getItem === 'function') {
        const raw = await API.pluginStorage.getItem(NAI_LOGS_STORAGE_KEY);
        if (raw) {
          const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
          if (Array.isArray(parsed)) {
            naiLogsCache = parsed.filter((x) => x && typeof x === 'object' && x.id);
          }
        }
      }
    } catch (err) {
      console.warn('[CNUI NAI] Failed to load logs from pluginStorage', err);
    }
    const db = await naiOpenIdb();
    const hydrated = await naiPrewarmMemoryLru(db);
    naiVaultInitialized = true;
    return { ok: true, count: naiLogsCache.length, hydrated };
  }

  async function naiTrySaveToHostVault(record, bytes) {
    // Respect host write consent strictly: NEVER bypass RisuAI dbWrite denial to PocketRisu setDatabaseLite()
    const storageBackend = typeof config !== 'undefined' && config?.nai?.storageBackend ? config.nai.storageBackend : 'hybrid';
    if (storageBackend === 'local') return { backend: 'indexeddb', inlayId: '', assetId: '' };
    if (typeof ensureHostForWrite !== 'function') return { backend: 'indexeddb', inlayId: '', assetId: '' };

    try {
      const confirmed = typeof pocketLoreSessionConsent !== 'undefined' ? Boolean(pocketLoreSessionConsent) : false;
      await ensureHostForWrite('NAI 이미지 볼트 저장', { userConfirmed: confirmed });
    } catch {
      return { backend: 'indexeddb', inlayId: '', assetId: '' };
    }

    const u8 = bytes instanceof Uint8Array ? bytes : (bytes ? new Uint8Array(bytes) : null);
    if (!u8 || !u8.length) return { backend: 'indexeddb', inlayId: '', assetId: '' };

    // 1) Prefer API.createInlay if available
    if (API && typeof API.createInlay === 'function') {
      try {
        const inlay = await API.createInlay(u8, { name: `cnui_${record.id}.${record.format || 'webp'}` });
        const inlayId = typeof inlay === 'string' ? inlay : String(inlay?.id || inlay?.inlayId || '');
        if (inlayId) {
          return { backend: 'host_inlay', inlayId, assetId: '' };
        }
      } catch (err) {
        console.warn('[CNUI NAI] API.createInlay failed, falling back', err);
      }
    }

    // 2) Fallback: dedicated cnui-image-vault-v1 module + API.saveAsset
    if (API && typeof API.saveAsset === 'function' && typeof API.getDatabase === 'function' && typeof API.setDatabaseLite === 'function') {
      try {
        const assetId = await API.saveAsset(u8);
        if (assetId) {
          const db = await API.getDatabase(['modules']);
          const mods = Array.isArray(db?.modules) ? db.modules.slice() : [];
          let idx = mods.findIndex((m) => m && m.id === NAI_VAULT_MODULE_ID);
          const assetEntry = [record.slotKey || record.id, String(assetId), record.format || 'webp'];
          if (idx === -1) {
            mods.push({
              id: NAI_VAULT_MODULE_ID,
              namespace: 'cnui_image_vault',
              name: '창냄(ChangNaem) NAI 이미지 보관함',
              description: '창냄 NovelAI 생성 이미지 자동 보관 모듈 (직접 수정 불필요)',
              lorebook: [],
              regex: [],
              trigger: [],
              assets: [assetEntry]
            });
          } else {
            const existing = mods[idx];
            const prevAssets = Array.isArray(existing.assets) ? existing.assets.filter((a) => a && a[0] !== assetEntry[0]) : [];
            mods[idx] = { ...existing, assets: [assetEntry, ...prevAssets].slice(0, 200) };
          }
          await API.setDatabaseLite({ modules: mods });
          return { backend: 'host_module', inlayId: '', assetId: String(assetId) };
        }
      } catch (err) {
        console.warn('[CNUI NAI] Host vault module save failed, falling back to IndexedDB', err);
      }
    }

    return { backend: 'indexeddb', inlayId: '', assetId: '' };
  }

  async function naiSaveGeneratedImage(record = {}, bytes = null, dataUri = '') {
    if (!naiVaultInitialized) await naiInitVault();
    const id = String(record.id || ('nai_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7)));
    const slotKey = String(record.slotKey || id);
    const format = String(record.format || 'webp');
    const mime = String(record.mime || (format === 'png' ? 'image/png' : 'image/webp'));
    const byteLength = Number(record.byteLength) || (bytes ? bytes.byteLength || bytes.length : 0);

    const hostRes = await naiTrySaveToHostVault({ ...record, id, slotKey, format }, bytes);

    const styleName = String(record.styleName || '');
    const desc = String(record.desc || '');
    const ratioKey = String(record.ratioKey || '');

    const logEntry = {
      id,
      slotKey,
      ts: Number(record.ts) || Date.now(),
      modelKey: String(record.modelKey || 'NAID5F'),
      styleId: String(record.styleId || ''),
      styleName,
      prompt: String(record.prompt || ''),
      negative: String(record.negative || ''),
      width: Number(record.width) || 0,
      height: Number(record.height) || 0,
      seed: Number(record.seed) || 0,
      format,
      mime,
      byteLength,
      platform: String(record.platform || ''),
      desc,
      ratioKey,
      characters: Array.isArray(record.characters) ? record.characters.slice(0, 8) : [],
      backend: hostRes.backend,
      inlayId: hostRes.inlayId,
      assetId: hostRes.assetId
    };

    const cacheItem = {
      id,
      slotKey,
      ts: logEntry.ts,
      dataUri: String(dataUri || ''),
      mime,
      format,
      byteLength,
      width: logEntry.width,
      height: logEntry.height,
      modelKey: logEntry.modelKey,
      styleId: logEntry.styleId,
      styleName,
      seed: logEntry.seed,
      platform: logEntry.platform,
      desc,
      ratioKey,
      prompt: logEntry.prompt
    };

    naiHydrationMissSet.delete(slotKey);
    naiLruSet(slotKey, cacheItem);
    naiSetSlotRuntimeState(slotKey, { status: 'done', dataUri: cacheItem.dataUri, error: '', meta: logEntry });

    // Update log list (dedupe by slotKey or id, newest first)
    naiLogsCache = [logEntry, ...naiLogsCache.filter((l) => l && l.id !== id && l.slotKey !== slotKey)];
    await naiPersistLogsMeta();

    // Persist image payload & log in IndexedDB
    await naiIdbOp('images', 'readwrite', (store) => store.put(cacheItem));
    await naiIdbOp('logs', 'readwrite', (store) => store.put(logEntry));

    return logEntry;
  }

  async function naiLoadSlotImage(slotKey) {
    if (!slotKey) return null;
    if (!naiVaultInitialized) await naiInitVault();

    const hit = naiLruGet(slotKey);
    if (hit && hit.dataUri) return hit;

    const aliasKey = naiLegacyKeyAlias.get(slotKey) || '';
    if (aliasKey) {
      const aliasHit = naiLruGet(aliasKey);
      if (aliasHit && aliasHit.dataUri) {
        naiLruSet(slotKey, aliasHit);
        return aliasHit;
      }
    }

    let idbRec = await naiIdbOp('images', 'readonly', (store) => store.get(slotKey));
    if ((!idbRec || !idbRec.dataUri) && aliasKey) {
      idbRec = await naiIdbOp('images', 'readonly', (store) => store.get(aliasKey));
    }
    const logHit = naiLogsCache.find((l) => l && (l.slotKey === slotKey || (aliasKey && l.slotKey === aliasKey))) || null;
    if (idbRec && idbRec.dataUri) {
      const enriched = logHit ? { ...logHit, ...idbRec, slotKey, dataUri: idbRec.dataUri } : { ...idbRec, slotKey };
      naiHydrationMissSet.delete(slotKey);
      naiLruSet(slotKey, enriched);
      naiSetSlotRuntimeState(slotKey, { status: 'done', dataUri: enriched.dataUri, error: '', meta: enriched });
      return enriched;
    }

    if (logHit && logHit.inlayId && API && typeof API.getInlay === 'function') {
      try {
        const inlayData = await API.getInlay(logHit.inlayId);
        let dataUri = '';
        if (typeof inlayData === 'string') {
          dataUri = /^data:/i.test(inlayData) ? inlayData : `data:${logHit.mime || 'image/webp'};base64,${inlayData}`;
        } else if (inlayData && typeof inlayData.data === 'string') {
          dataUri = /^data:/i.test(inlayData.data) ? inlayData.data : `data:${logHit.mime || 'image/webp'};base64,${inlayData.data}`;
        }
        if (dataUri) {
          const item = {
            ...logHit,
            id: logHit.id,
            slotKey,
            ts: logHit.ts,
            dataUri,
            mime: logHit.mime || 'image/webp',
            format: logHit.format || 'webp',
            byteLength: logHit.byteLength || 0,
            width: logHit.width || 0,
            height: logHit.height || 0,
            styleName: String(logHit.styleName || ''),
            desc: String(logHit.desc || ''),
            ratioKey: String(logHit.ratioKey || '')
          };
          naiHydrationMissSet.delete(slotKey);
          naiLruSet(slotKey, item);
          naiSetSlotRuntimeState(slotKey, { status: 'done', dataUri, error: '', meta: item });
          return item;
        }
      } catch (err) {
        console.warn('[CNUI NAI] Failed to restore inlay', err);
      }
    }

    return null;
  }

  function naiScheduleSlotHydration(slotKey) {
    if (!slotKey || inflightHydration.has(slotKey)) return;
    inflightHydration.add(slotKey);
    (async () => {
      try {
        const loaded = await naiLoadSlotImage(slotKey);
        if (loaded && loaded.dataUri) {
          if (typeof invalidateDisplayCache === 'function') invalidateDisplayCache();
          if (typeof naiTriggerChatRefresh === 'function') await naiTriggerChatRefresh();
        } else {
          naiHydrationMissSet.add(slotKey);
          const aliasKey = naiLegacyKeyAlias.get(slotKey);
          if (aliasKey) naiHydrationMissSet.add(aliasKey);
          naiBumpRenderVersion();
          if (typeof invalidateDisplayCache === 'function') invalidateDisplayCache();
        }
      } catch (err) {
        console.warn('[CNUI NAI] Slot hydration failed', slotKey, err);
      } finally {
        inflightHydration.delete(slotKey);
      }
    })();
  }

  function naiListLogs(filter = {}) {
    let items = naiLogsCache.slice();
    if (filter && typeof filter === 'object') {
      if (filter.modelKey) {
        items = items.filter((l) => l.modelKey === filter.modelKey);
      }
      if (filter.platform) {
        items = items.filter((l) => l.platform === filter.platform);
      }
      if (filter.search) {
        const q = String(filter.search).trim().toLowerCase();
        if (q) {
          items = items.filter((l) =>
            String(l.prompt || '').toLowerCase().includes(q) ||
            String(l.desc || '').toLowerCase().includes(q) ||
            String(l.styleName || '').toLowerCase().includes(q) ||
            String(l.platform || '').toLowerCase().includes(q) ||
            (Array.isArray(l.characters) && l.characters.some((c) => String(c).toLowerCase().includes(q)))
          );
        }
      }
      if (Number.isFinite(Number(filter.limit)) && Number(filter.limit) > 0) {
        items = items.slice(0, Number(filter.limit));
      }
    }
    return items;
  }

  async function naiDeleteLog(id) {
    if (!id) return false;
    if (!naiVaultInitialized) await naiInitVault();
    const target = naiLogsCache.find((l) => l && (l.id === id || l.slotKey === id));
    if (!target) return false;

    naiLogsCache = naiLogsCache.filter((l) => l && l.id !== target.id);
    if (target.slotKey) {
      naiMemoryLru.delete(target.slotKey);
      naiSlotRuntimeStates.delete(target.slotKey);
      await naiIdbOp('images', 'readwrite', (store) => store.delete(target.slotKey));
    }
    await naiIdbOp('logs', 'readwrite', (store) => store.delete(target.id));
    await naiPersistLogsMeta();
    naiBumpRenderVersion();
    return true;
  }

  async function naiClearLogs() {
    if (!naiVaultInitialized) await naiInitVault();
    naiLogsCache = [];
    naiMemoryLru.clear();
    naiSlotRuntimeStates.clear();
    await naiIdbOp('images', 'readwrite', (store) => store.clear());
    await naiIdbOp('logs', 'readwrite', (store) => store.clear());
    await naiPersistLogsMeta();
    naiBumpRenderVersion();
    return true;
  }

  async function naiPruneVault(maxCount = 100) {
    if (!naiVaultInitialized) await naiInitVault();
    const limit = Math.max(0, Math.floor(Number(maxCount) || 100));
    if (naiLogsCache.length <= limit) {
      return { removed: 0, remaining: naiLogsCache.length };
    }
    const keep = naiLogsCache.slice(0, limit);
    const drop = naiLogsCache.slice(limit);
    naiLogsCache = keep;

    for (const item of drop) {
      if (item.slotKey) {
        naiMemoryLru.delete(item.slotKey);
        naiSlotRuntimeStates.delete(item.slotKey);
        await naiIdbOp('images', 'readwrite', (store) => store.delete(item.slotKey));
      }
      if (item.id) {
        await naiIdbOp('logs', 'readwrite', (store) => store.delete(item.id));
      }
    }
    await naiPersistLogsMeta();
    naiBumpRenderVersion();
    return { removed: drop.length, remaining: keep.length };
  }

  function naiGetVaultStats() {
    let totalBytes = 0;
    for (const l of naiLogsCache) {
      totalBytes += Number(l?.byteLength || 0);
    }
    return {
      logCount: naiLogsCache.length,
      lruCount: naiMemoryLru.size,
      lruMax: NAI_LRU_MAX,
      totalBytes,
      backend: (typeof config !== 'undefined' && config?.nai?.storageBackend) || 'hybrid',
      indexedDbAvailable: typeof indexedDB !== 'undefined'
    };
  }

  function naiExportLogsJson() {
    const safeLogs = naiLogsCache.map((l) => ({
      id: l.id,
      slotKey: l.slotKey,
      ts: l.ts,
      modelKey: l.modelKey,
      styleId: l.styleId,
      styleName: l.styleName || '',
      prompt: l.prompt,
      negative: l.negative,
      width: l.width,
      height: l.height,
      seed: l.seed,
      format: l.format,
      byteLength: l.byteLength,
      platform: l.platform,
      desc: l.desc || '',
      ratioKey: l.ratioKey || '',
      characters: l.characters,
      backend: l.backend
    }));
    return JSON.stringify({
      schema: 'cnui.nai.logs.v1',
      exportedAt: new Date().toISOString(),
      count: safeLogs.length,
      logs: safeLogs
    }, null, 2);
  }
