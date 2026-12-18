// Browser-local IndexedDB cache and streaming same-origin asset fetcher
// for TinyPathTracer WebGPU on GitHub Pages.

const DB_NAME = 'tds-pathtracer-cache-v1';
const STORE_NAME = 'assets';

function openCacheDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getCachedAsset(key) {
  try {
    const db = await openCacheDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function putCachedAsset(key, arrayBuffer) {
  try {
    const db = await openCacheDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(arrayBuffer, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) {
    console.warn('[cache] Could not store asset in IndexedDB:', e);
  }
}

export async function listCachedUrls() {
  try {
    const db = await openCacheDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAllKeys();
      req.onsuccess = () => resolve(new Set(req.result || []));
      req.onerror = () => reject(req.error);
    });
  } catch {
    return new Set();
  }
}

export async function clearAssetCache() {
  const db = await openCacheDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function fetchWithProgress(fetchUrl, label, onProgress) {
  const resp = await fetch(fetchUrl);
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status} ${resp.statusText} for ${fetchUrl}`);
  }
  const total = parseInt(resp.headers.get('content-length') || '0', 10);
  if (!resp.body || !resp.body.getReader) {
    const buf = await resp.arrayBuffer();
    if (onProgress) onProgress(label, `${(buf.byteLength / 1e6).toFixed(1)} MB`, 1);
    return buf;
  }
  const reader = resp.body.getReader();
  const chunks = [];
  let got = 0;
  let lastUi = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.byteLength;
    const now = performance.now();
    if (onProgress && (now - lastUi > 60 || (total > 0 && got >= total))) {
      lastUi = now;
      if (total > 0) {
        const frac = Math.min(1, got / total);
        onProgress(label, `${(got / 1e6).toFixed(1)} / ${(total / 1e6).toFixed(1)} MB (${Math.round(frac * 100)}%)`, frac);
      } else {
        onProgress(label, `${(got / 1e6).toFixed(1)} MB`, null);
      }
    }
  }
  const out = new Uint8Array(got);
  let off = 0;
  for (const c of chunks) {
    out.set(c, off);
    off += c.byteLength;
  }
  return out.buffer;
}

/**
 * Fetches an asset from same-origin ./assets/ (or any direct URL),
 * checking local IndexedDB cache first and caching downloaded bytes for future sessions.
 */
export async function fetchCachedAsset(url, label = 'Downloading', onProgress = null) {
  const cached = await getCachedAsset(url);
  if (cached) {
    if (onProgress) onProgress(label, `Loaded from local browser cache (${(cached.byteLength / 1e6).toFixed(1)} MB)`, 1);
    return cached;
  }
  if (onProgress) onProgress(label, `Fetching ${url.split('/').pop()}...`, 0.02);
  const buf = await fetchWithProgress(url, label, onProgress);
  await putCachedAsset(url, buf);
  return buf;
}
