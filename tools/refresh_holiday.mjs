// Refresh only the holiday tab in a local Chrome started with --remote-debugging-port=9223.
// Replaces this scene's IndexedDB entry so the preview uses the latest generated geometry.
const port = process.argv[2] || '9223';
const tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const tab = tabs.find(t => t.type === 'page' &&
  ['holiday', '0'].includes(new URL(t.url).searchParams.get('scene')));
if (!tab) throw new Error('No holiday preview tab is open.');
const socket = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let id = 0;
const pending = new Map();
socket.onmessage = event => {
  const message = JSON.parse(event.data);
  if (message.id) { pending.get(message.id)?.(message); pending.delete(message.id); }
};
const call = (method, params) => new Promise(resolve => {
  const key = ++id; pending.set(key, resolve);
  socket.send(JSON.stringify({ id: key, method, params }));
});
try {
  const result = await call('Runtime.evaluate', {
    expression: `(async () => {
      const release = new URL(document.querySelector('script[type="module"][src]').src).search;
      const cache = await import('./js/asset_cache.js' + release);
      const {MODELS} = await import('./js/scenes.js' + release);
      const url = MODELS.find(m => m.id === 'holiday').urls[0];
      const response = await fetch(url + (url.includes('?') ? '&' : '?') + 'preview=' + Date.now(), {cache:'no-store'});
      if (!response.ok) throw new Error('Holiday asset: HTTP ' + response.status);
      await cache.putCachedAsset(url, await response.arrayBuffer());
      await window.__ptDebug.setScene('holiday');
      document.title = 'Holiday scene — updated ' + new Date().toLocaleTimeString();
      return window.__ptDebug.getStats();
    })()`,
    awaitPromise: true, returnByValue: true,
  });
  if (result.error || result.result.exceptionDetails) throw new Error(JSON.stringify(result));
  console.log(JSON.stringify(result.result.result.value, null, 2));
} finally {
  socket.close();
}
