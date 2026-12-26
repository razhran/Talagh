// Talagh V5: a complete versioned offline shell. IndexedDB is never touched.
const CACHE = 'talagh-v5.1';
const STATIC = ['./','./index.html','./assets/identity.css?v=5.1','./assets/identity/star.svg','./assets/icon.svg','./assets/Talagh.png','./assets/brand/icon-192.png','./assets/brand/icon-512.png','./assets/brand/icon-180.png','./assets/brand/symbol.png','./js/app.js?v=5.1','./js/identity-motion.js?v=5.1','./js/db.js?v=4.0','./js/engine.js?v=4.0','./js/learning.js?v=4.0','./data/words.json?v=4.0','./manifest.webmanifest?v=5.1'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(STATIC.map(url=>new Request(new URL(url,self.location.href),{cache:'reload'}))))));
// Let open V4 clients finish; activate V5.1 on next close/reopen rather than mixing old and new code.
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>(k.startsWith('talagh-')||k.startsWith('vocablab-'))&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  if(req.mode==='navigate')return (await cache.match('./index.html'))||fetch(req);
  const cached=await cache.match(req);if(cached)return cached;
  try{const res=await fetch(req);if(res.ok)await cache.put(req,res.clone());return res;}catch{return Response.error();}
 })());
});
