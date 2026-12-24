// Saves the whole guide on first open so it works without signal. Raise V after any change.
const V='shivashray-v2-2';
const FILES=['./','index.html','style.css','app.js','route.json','manifest.webmanifest','icon-192.png','icon-512.png',
 ...[1,2,3,4,5,6,7].map(n=>`photos/${n}.jpg`),
 ...['khand-latin-500','khand-latin-700','khand-devanagari-500','khand-devanagari-700','mukta-latin-400','mukta-latin-600','mukta-devanagari-400','mukta-devanagari-600'].map(f=>`fonts/${f}-normal.woff2`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Page, code and route: newest first, saved copy if there is no signal. Photos and fonts: saved copy first.
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin) return;
  const still=/\.(jpg|png|woff2)$/.test(u.pathname), hit=()=>caches.match(e.request,{ignoreSearch:true});
  const net=()=>fetch(e.request,{signal:AbortSignal.timeout(4000)}).then(r=>{ if(r.ok){const c=r.clone(); e.waitUntil(caches.open(V).then(x=>x.put(u.origin+u.pathname,c)));} return r; });
  e.respondWith(still?hit().then(r=>r||net()):net().catch(()=>hit().then(r=>r||Response.error())));
});
