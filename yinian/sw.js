const prefix='yinian-app-',key=prefix+'20261221-3';
const files=['./','index.html','style.css','ritual.css','readings.js','ritual.js','app.js','app.webmanifest','touch.png','icon192.png','icon512.png','landscape.png'];
const urls=new Set(files.map(n=>new URL(n,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(key);
 await cache.addAll([...urls].map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==key)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);url.search='';url.hash='';
 if(!urls.has(url.href))return;
 e.respondWith((async()=>{
  const cache=await caches.open(key);
  return (await cache.match(url.href))||fetch(e.request)
 })())
});
