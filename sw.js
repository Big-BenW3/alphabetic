importScripts('./offline-manifest.js?v=7');
const {cache:CACHE,files:FILES}=globalThis.ALPHABETIC_OFFLINE;
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('alphabetic-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
 // Hash routes and query strings all use the same locally cached app shell.
 const key=event.request.mode==='navigate'?'./index.html':event.request;
 event.respondWith(caches.match(key).then(hit=>hit||fetch(event.request)));
});
