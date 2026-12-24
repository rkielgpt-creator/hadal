// The web app: first visit, everything kept, then the network goes away and it must still start. Run with --root on a folder made by tools/pwa.py
export default async ({ p, js, sleep, shot, cx }) => {
  const ready = async () => { for (let i = 0; i < 400; i++) { if (await p.evaluate(() => { try { return !!App.ready; } catch (e) { return false; } }).catch(() => false)) return true; await sleep(200); } return false; };
  console.log('first visit ready', await ready()); let n = 0;
  for (let i = 0; i < 300; i++) { n = await js(`const k=await caches.keys();if(!k[0])return 0;return (await (await caches.open(k[0])).keys()).length`); if (n && await js(`const r=await navigator.serviceWorker.getRegistration();return !!(r&&r.active&&r.active.state==='activated')`)) break; await sleep(300); }
  console.log('kept files', n, 'controlled', await js(`return !!navigator.serviceWorker.controller`)); await sleep(1500); await shot('pwa');
  await cx.setOffline(true); await p.reload(); console.log('offline reload ready', await ready(), await js(`return JSON.stringify([App.err||null,Object.keys(Snd.buf).length,navigator.onLine])`)); await shot('pwa_offline');
};
