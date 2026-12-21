const CACHE='panelki-winter-1',root=self.registration.scope;
const page=new URL('index.html',root).href,manifest=new URL('game.webmanifest',root).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const store=await caches.open(CACHE);
 await store.addAll([new Request(page,{cache:'reload'}),new Request(manifest,{cache:'reload'})]);
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('panelki-winter-')&&key!==CACHE)await caches.delete(key);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 u.search='';u.hash='';
 if(req.method!=='GET'||![page,root,manifest].includes(u.href))return;
 const key=u.href===manifest?manifest:page;
 event.respondWith((async()=>{
  const store=await caches.open(CACHE);
  try{
   const r=await fetch(req);
   if(r.ok&&!r.redirected){try{await store.put(key,r.clone())}catch{}return r}
   return (await store.match(key))||r
  }catch{return (await store.match(key))||Response.error()}
 })())
});
