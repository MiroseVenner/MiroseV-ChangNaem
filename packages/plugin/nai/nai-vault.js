  // Hybrid persistent image vault & generation log manager (v0.9.4: Carbon-style Inlay + Host Module Asset + Host LocalPluginStorage).
  const NAI_LOGS_STORAGE_KEY = 'cnui.nai.logs.v1';
  const NAI_LOCAL_LOGS_KEY = 'cnui_nai_logs_v1';
  const NAI_LOCAL_IMG_PREFIX = 'cnui_nai_img_';
  const NAI_VAULT_MODULE_ID = 'cnui-image-vault-v1';
  const NAI_INLAY_TIMEOUT_MS = 12000;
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
  let naiLocalStorePromise = null;
  let naiLocalStoreReady = false;
  let naiCreateInlayUnsupported = false;
  let naiInlayPending = null;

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
      inlayId: state.inlayId !== undefined ? String(state.inlayId || '') : (prev.inlayId || ''),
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
    if (!key) return { status: 'idle', inlayId: '', dataUri: '', error: '', meta: null };
    const cached = naiLruGet(key);
    const rt = naiSlotRuntimeStates.get(key);
    const logHit = naiLogsCache.find((l) => l && l.slotKey === key) || null;
    if (rt && rt.status && rt.status !== 'done') {
      return {
        status: rt.status,
        inlayId: rt.inlayId || cached?.inlayId || logHit?.inlayId || '',
        dataUri: rt.dataUri || (cached ? cached.dataUri : ''),
        error: rt.error || '',
        meta: _naiMergeSlotMeta(logHit, cached, rt.meta)
      };
    }
    if (cached && cached.dataUri) {
      return {
        status: 'done',
        inlayId: String(cached.inlayId || logHit?.inlayId || rt?.inlayId || ''),
        dataUri: cached.dataUri,
        error: '',
        meta: _naiMergeSlotMeta(logHit, cached, rt ? rt.meta : null)
      };
    }
    if (logHit && logHit.inlayId && !naiHydrationMissSet.has(key)) {
      return {
        status: 'inlay_ready',
        inlayId: String(logHit.inlayId),
        dataUri: '',
        error: '',
        meta: _naiMergeSlotMeta(logHit, null, rt ? rt.meta : null)
      };
    }
    if (rt) {
      return {
        status: rt.status || 'idle',
        inlayId: String(rt.inlayId || logHit?.inlayId || ''),
        dataUri: rt.dataUri || '',
        error: rt.error || '',
        meta: _naiMergeSlotMeta(logHit, null, rt.meta)
      };
    }
    if (logHit && !naiHydrationMissSet.has(key)) {
      return {
        status: 'stored',
        inlayId: '',
        dataUri: '',
        error: '',
        meta: logHit
      };
    }
    return { status: 'idle', inlayId: '', dataUri: '', error: '', meta: null };
  }

  function naiLookupSlotView(slotKey, legacyKey = '') {
    if (!slotKey) return { status: 'idle', inlayId: '', dataUri: '', error: '', meta: null };
    const primary = _naiLookupSingleKey(slotKey);
    if (primary.status !== 'idle') return primary;
    if (legacyKey && legacyKey !== slotKey) {
      const fallback = _naiLookupSingleKey(legacyKey);
      if (fallback.status !== 'idle') {
        naiLegacyKeyAlias.set(slotKey, legacyKey);
        return fallback;
      }
    }
    return { status: 'idle', inlayId: '', dataUri: '', error: '', meta: null };
  }

  // Host-bridged device-local IndexedDB (RisuAI V3 srcdoc sandbox iframe is an opaque null origin,
  // so window.indexedDB throws SecurityError; API.getLocalPluginStorage() bridges the host's IDB).
  function naiGetLocalStore() {
    if (naiLocalStorePromise) return naiLocalStorePromise;
    naiLocalStorePromise = (async () => {
      if (!API || typeof API.getLocalPluginStorage !== 'function') return null;
      try {
        const store = await API.getLocalPluginStorage();
        if (store && typeof store.getItem === 'function' && typeof store.setItem === 'function') {
          naiLocalStoreReady = true;
          return store;
        }
      } catch (err) {
        console.warn('[CNUI NAI] Host local plugin storage unavailable', err);
      }
      return null;
    })();
    return naiLocalStorePromise;
  }

  async function naiLocalGet(key) {
    try {
      const store = await naiGetLocalStore();
      if (!store) return null;
      return await store.getItem(key);
    } catch {
      return null;
    }
  }

  async function naiLocalSet(key, val) {
    try {
      const store = await naiGetLocalStore();
      if (!store) return false;
      await store.setItem(key, val);
      return true;
    } catch {
      return false;
    }
  }

  async function naiLocalRemove(key) {
    try {
      const store = await naiGetLocalStore();
      if (!store || typeof store.removeItem !== 'function') return false;
      await store.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }

  function _naiParseLogsRaw(raw) {
    if (!raw) return [];
    try {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      return Array.isArray(parsed) ? parsed.filter((x) => x && typeof x === 'object' && x.id) : [];
    } catch {
      return [];
    }
  }

  function _naiMergeLogLists(primary, secondary) {
    const bySlot = new Map();
    const byId = new Set();
    const all = [...primary, ...secondary].sort((a, b) => (Number(b?.ts) || 0) - (Number(a?.ts) || 0));
    const merged = [];
    for (const entry of all) {
      if (!entry || !entry.id) continue;
      if (byId.has(entry.id)) continue;
      const sk = entry.slotKey ? String(entry.slotKey) : '';
      if (sk && bySlot.has(sk)) continue;
      byId.add(entry.id);
      if (sk) bySlot.set(sk, entry);
      merged.push(entry);
      if (merged.length >= NAI_LOG_META_MAX) break;
    }
    return merged;
  }

  async function naiPersistLogsMeta() {
    if (naiLogsCache.length > NAI_LOG_META_MAX) {
      naiLogsCache = naiLogsCache.slice(0, NAI_LOG_META_MAX);
    }
    const serialized = JSON.stringify(naiLogsCache);
    try {
      if (API && API.pluginStorage && typeof API.pluginStorage.setItem === 'function') {
        await API.pluginStorage.setItem(NAI_LOGS_STORAGE_KEY, serialized);
      }
    } catch (err) {
      console.warn('[CNUI NAI] Failed to save logs to pluginStorage', err);
    }
    await naiLocalSet(NAI_LOCAL_LOGS_KEY, serialized);
  }

  async function naiInitVault() {
    if (naiVaultInitialized) return { ok: true, count: naiLogsCache.length };
    let fromPlugin = [];
    let fromLocal = [];
    try {
      if (API && API.pluginStorage && typeof API.pluginStorage.getItem === 'function') {
        fromPlugin = _naiParseLogsRaw(await API.pluginStorage.getItem(NAI_LOGS_STORAGE_KEY));
      }
    } catch (err) {
      console.warn('[CNUI NAI] Failed to load logs from pluginStorage', err);
    }
    try {
      fromLocal = _naiParseLogsRaw(await naiLocalGet(NAI_LOCAL_LOGS_KEY));
    } catch { /* ignore */ }

    naiLogsCache = _naiMergeLogLists(fromPlugin, fromLocal);
    if (naiLogsCache.length > 0 && fromPlugin.length === 0 && fromLocal.length > 0) {
      // Recover pluginStorage mirror from host local storage if plugin was reinstalled.
      try {
        if (API && API.pluginStorage && typeof API.pluginStorage.setItem === 'function') {
          await API.pluginStorage.setItem(NAI_LOGS_STORAGE_KEY, JSON.stringify(naiLogsCache));
        }
      } catch { /* ignore */ }
    }
    naiVaultInitialized = true;
    return { ok: true, count: naiLogsCache.length, hydrated: 0 };
  }

  async function naiTrySaveToHostVault(record, bytes) {
    const storageBackend = typeof config !== 'undefined' && config?.nai?.storageBackend ? config.nai.storageBackend : 'hybrid';
    if (storageBackend === 'local') return { backend: 'local_storage', inlayId: '', assetId: '' };

    const u8 = bytes instanceof Uint8Array ? bytes : (bytes ? new Uint8Array(bytes) : null);
    if (!u8 || !u8.length) return { backend: 'local_storage', inlayId: '', assetId: '' };

    // 1) Primary (Carbon-style): API.createInlay uses RisuAI's dedicated `inlay` permission,
    //    NOT `dbWrite`. Try it BEFORE ensureHostForWrite so inlay works even without dbWrite.
    if (!naiCreateInlayUnsupported && !naiInlayPending && API && typeof API.createInlay === 'function') {
      try {
        // Pass a copy because V3 RPC may transfer/detach ArrayBuffers.
        const copy = u8.slice();
        const rawPromise = Promise.resolve(API.createInlay(copy, { name: `cnui_${record.id}.${record.format || 'webp'}` }));
        const TIMEOUT = Symbol('inlay_timeout');
        let timerId = null;
        const result = await Promise.race([
          rawPromise,
          new Promise((resolve) => { timerId = setTimeout(() => resolve(TIMEOUT), NAI_INLAY_TIMEOUT_MS); })
        ]);
        if (timerId) clearTimeout(timerId);
        if (result === TIMEOUT) {
          naiInlayPending = rawPromise;
          rawPromise.finally(() => { if (naiInlayPending === rawPromise) naiInlayPending = null; }).catch(() => {});
          console.warn('[CNUI NAI] API.createInlay timed out waiting for host response; falling back');
        } else {
          const inlayId = typeof result === 'string' ? result : String(result?.id || result?.inlayId || '');
          if (inlayId) {
            return { backend: 'host_inlay', inlayId, assetId: '' };
          }
        }
      } catch (err) {
        const emsg = String(err?.message || err);
        if (/not found|unsupported|missing on/i.test(emsg)) {
          naiCreateInlayUnsupported = true;
        }
        console.warn('[CNUI NAI] API.createInlay failed, falling back', err);
      }
    }

    // 2) Fallback: dedicated cnui-image-vault-v1 module + API.saveAsset.
    //    Respect host write consent strictly: NEVER bypass RisuAI dbWrite denial to PocketRisu setDatabaseLite().
    if (typeof ensureHostForWrite === 'function') {
      try {
        const confirmed = typeof pocketLoreSessionConsent !== 'undefined' ? Boolean(pocketLoreSessionConsent) : false;
        await ensureHostForWrite('NAI 이미지 볼트 저장', { userConfirmed: confirmed });
      } catch {
        return { backend: 'local_storage', inlayId: '', assetId: '' };
      }

      if (API && typeof API.saveAsset === 'function' && typeof API.getDatabase === 'function' && typeof API.setDatabaseLite === 'function') {
        try {
          const assetId = await API.saveAsset(u8.slice());
          if (assetId) {
            // Share the module write queue with lorebook sync (whole `modules` array is replaced).
            await cnuiModuleWrite(async () => {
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
            });
            return { backend: 'host_module', inlayId: '', assetId: String(assetId) };
          }
        } catch (err) {
          console.warn('[CNUI NAI] Host vault module save failed, falling back to local storage', err);
        }
      }
    }

    return { backend: 'local_storage', inlayId: '', assetId: '' };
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
      favorite: Boolean(record.favorite),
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
      prompt: logEntry.prompt,
      favorite: logEntry.favorite,
      inlayId: hostRes.inlayId,
      assetId: hostRes.assetId
    };

    naiHydrationMissSet.delete(slotKey);
    naiLruSet(slotKey, cacheItem);
    naiSetSlotRuntimeState(slotKey, {
      status: 'done',
      inlayId: hostRes.inlayId,
      dataUri: cacheItem.dataUri,
      error: '',
      meta: logEntry
    });

    // Update log list (dedupe by slotKey or id, newest first)
    naiLogsCache = [logEntry, ...naiLogsCache.filter((l) => l && l.id !== id && l.slotKey !== slotKey)];
    await naiPersistLogsMeta();

    // Persist payload to host local IndexedDB when not already stored in RisuAI's inlay store.
    if (!hostRes.inlayId && cacheItem.dataUri) {
      await naiLocalSet(NAI_LOCAL_IMG_PREFIX + slotKey, cacheItem);
    }

    return logEntry;
  }

  function _naiBuildRestoredItem(slotKey, logHit, dataUri, extra = null) {
    const base = logHit || extra || {};
    return {
      ...base,
      ...(extra || {}),
      id: base.id || slotKey,
      slotKey,
      ts: base.ts || Date.now(),
      dataUri,
      mime: base.mime || 'image/webp',
      format: base.format || 'webp',
      byteLength: base.byteLength || 0,
      width: base.width || 0,
      height: base.height || 0,
      styleName: String(base.styleName || ''),
      desc: String(base.desc || ''),
      ratioKey: String(base.ratioKey || ''),
      inlayId: String(base.inlayId || ''),
      assetId: String(base.assetId || '')
    };
  }

  async function naiLoadSlotImage(slotKey) {
    if (!slotKey) return null;
    if (!naiVaultInitialized) await naiInitVault();

    // 1) Memory LRU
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

    const logHit = naiLogsCache.find((l) => l && (l.slotKey === slotKey || (aliasKey && l.slotKey === aliasKey))) || null;

    // 2) Host inlay store (RisuAI V3 API is `readInlay`, NOT `getInlay`)
    if (logHit && logHit.inlayId && API && typeof API.readInlay === 'function') {
      try {
        const inlayData = await API.readInlay(logHit.inlayId);
        const rawStr = typeof inlayData === 'string'
          ? inlayData
          : (inlayData && typeof inlayData.data === 'string' ? inlayData.data : '');
        const dataUri = rawStr
          ? (/^data:/i.test(rawStr) ? rawStr : `data:${logHit.mime || 'image/webp'};base64,${rawStr}`)
          : '';
        if (dataUri) {
          const item = _naiBuildRestoredItem(slotKey, logHit, dataUri);
          naiHydrationMissSet.delete(slotKey);
          naiLruSet(slotKey, item);
          naiSetSlotRuntimeState(slotKey, { status: 'done', inlayId: item.inlayId, dataUri, error: '', meta: item });
          return item;
        }
      } catch (err) {
        console.warn('[CNUI NAI] Failed to restore inlay via readInlay', err);
      }
    }

    // 3) Host module asset fallback (API.readImage)
    if (logHit && logHit.assetId && API && typeof API.readImage === 'function') {
      try {
        const raw = await API.readImage(logHit.assetId);
        let dataUri = '';
        if (typeof raw === 'string' && raw) {
          dataUri = /^data:/i.test(raw) ? raw : `data:${logHit.mime || 'image/webp'};base64,${raw}`;
        } else if (raw instanceof Uint8Array || raw instanceof ArrayBuffer || ArrayBuffer.isView(raw)) {
          const u8 = raw instanceof Uint8Array
            ? raw
            : (raw instanceof ArrayBuffer ? new Uint8Array(raw) : new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength));
          if (u8.length && typeof naiBytesToBase64 === 'function') {
            dataUri = `data:${logHit.mime || 'image/webp'};base64,${naiBytesToBase64(u8)}`;
          }
        }
        if (dataUri) {
          const item = _naiBuildRestoredItem(slotKey, logHit, dataUri);
          naiHydrationMissSet.delete(slotKey);
          naiLruSet(slotKey, item);
          naiSetSlotRuntimeState(slotKey, { status: 'done', inlayId: item.inlayId, dataUri, error: '', meta: item });
          return item;
        }
      } catch (err) {
        console.warn('[CNUI NAI] Failed to restore module asset via readImage', err);
      }
    }

    // 4) Host device-local IndexedDB (API.getLocalPluginStorage())
    let localRec = await naiLocalGet(NAI_LOCAL_IMG_PREFIX + slotKey);
    if ((!localRec || !localRec.dataUri) && aliasKey) {
      localRec = await naiLocalGet(NAI_LOCAL_IMG_PREFIX + aliasKey);
    }
    if (localRec && localRec.dataUri) {
      const item = _naiBuildRestoredItem(slotKey, logHit, localRec.dataUri, localRec);
      naiHydrationMissSet.delete(slotKey);
      naiLruSet(slotKey, item);
      naiSetSlotRuntimeState(slotKey, { status: 'done', inlayId: item.inlayId, dataUri: item.dataUri, error: '', meta: item });
      return item;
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
          // Incremental 1-slot repaint without blowing away the whole display LRU cache.
          if (typeof naiTriggerChatRefresh === 'function') {
            await naiTriggerChatRefresh({ invalidateCache: false, onlyKeys: [slotKey] });
          }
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

  async function naiToggleFavorite(id) {
    if (!id) return false;
    if (!naiVaultInitialized) await naiInitVault();
    const target = naiLogsCache.find((l) => l && (l.id === id || l.slotKey === id));
    if (!target) return false;
    target.favorite = !target.favorite;
    const cached = target.slotKey ? naiLruGet(target.slotKey) : null;
    if (cached) cached.favorite = target.favorite;
    await naiPersistLogsMeta();
    return target.favorite;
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
      if (filter.favoriteOnly) {
        items = items.filter((l) => Boolean(l.favorite));
      }
      if (filter.search) {
        const q = String(filter.search).trim().toLowerCase();
        if (q) {
          items = items.filter((l) =>
            String(l.prompt || '').toLowerCase().includes(q) ||
            String(l.desc || '').toLowerCase().includes(q) ||
            String(l.styleName || '').toLowerCase().includes(q) ||
            String(l.platform || '').toLowerCase().includes(q) ||
            String(l.seed || '').toLowerCase().includes(q) ||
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
      await naiLocalRemove(NAI_LOCAL_IMG_PREFIX + target.slotKey);
    }
    await naiPersistLogsMeta();
    naiBumpRenderVersion();
    return true;
  }

  async function naiClearLogs() {
    if (!naiVaultInitialized) await naiInitVault();
    const prevSlots = naiLogsCache.map((l) => l?.slotKey).filter(Boolean);
    naiLogsCache = [];
    naiMemoryLru.clear();
    naiSlotRuntimeStates.clear();
    for (const sk of prevSlots) {
      await naiLocalRemove(NAI_LOCAL_IMG_PREFIX + sk);
    }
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
        await naiLocalRemove(NAI_LOCAL_IMG_PREFIX + item.slotKey);
      }
    }
    await naiPersistLogsMeta();
    naiBumpRenderVersion();
    return { removed: drop.length, remaining: keep.length };
  }

  function naiGetVaultStats() {
    let totalBytes = 0;
    let inlayCount = 0;
    let moduleCount = 0;
    let localCount = 0;
    for (const l of naiLogsCache) {
      totalBytes += Number(l?.byteLength || 0);
      if (l?.inlayId) inlayCount += 1;
      else if (l?.assetId) moduleCount += 1;
      else localCount += 1;
    }
    return {
      logCount: naiLogsCache.length,
      lruCount: naiMemoryLru.size,
      lruMax: NAI_LRU_MAX,
      totalBytes,
      inlayCount,
      moduleCount,
      localCount,
      backend: (typeof config !== 'undefined' && config?.nai?.storageBackend) || 'hybrid',
      localStorageAvailable: naiLocalStoreReady,
      indexedDbAvailable: naiLocalStoreReady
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
      favorite: Boolean(l.favorite),
      backend: l.backend
    }));
    return JSON.stringify({
      schema: 'cnui.nai.logs.v1',
      exportedAt: new Date().toISOString(),
      count: safeLogs.length,
      logs: safeLogs
    }, null, 2);
  }
