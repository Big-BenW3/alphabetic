const CACHE='alphabetic-v4';
const FILES=['./','./index.html','./styles.css?v=4','./content.js','./app.js?v=4','./icons.js?v=4','./polish.css?v=4','./fonts/Nunito-Variable.ttf','./learning.js?v=4','./learning.css?v=4','./vendor/echarts.min.js','./courses/physical.js','./courses/life-computing.js','./courses/human-context.js','./courses/english.js','./icon.svg','./manifest.webmanifest'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('alphabetic-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
 // Hash routes and query strings all use the same locally cached app shell.
 const key=event.request.mode==='navigate'?'./index.html':event.request;
 event.respondWith(caches.match(key).then(hit=>hit||fetch(event.request)));
});
