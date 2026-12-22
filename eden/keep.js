/* ---------- starts the helper that keeps the models on the device (sw.js), after the garden is open so that it never delays it ---------- */
(() => {
if (!('serviceWorker' in navigator) || !/^http/.test(location.protocol) || !window.PRINTS) return;
const t = setInterval(() => { if (!worldReady || cover) return; clearInterval(t); setTimeout(async () => { try {
  await navigator.serviceWorker.register('sw.js'); const w = (await navigator.serviceWorker.ready).active, full = f => new URL(FILED(f), location.href).href;
  w.postMessage({used: performance.getEntriesByType('resource').map(r => r.name).filter(n => /\?v=[0-9a-f]{8}$/.test(n)), valid: Object.keys(PRINTS).map(full)});
} catch { /* it only makes the next visit faster */ } }, 4000); }, 1000);
})();
