const PREFIX='nova-cache:'+self.registration.scope+':';
const V=PREFIX+'v4';
const FILES=['./','./index.html','./db.js','./config.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const root=new URL(self.registration.scope);
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys
    .filter(key=>key!==V&&(key.startsWith(PREFIX)||key==='nova-v2')).map(key=>caches.delete(key))))
    .then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const request=event.request,u=new URL(request.url);
  if(request.method!=='GET'||u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return;
  event.respondWith((async()=>{
    const cache=await caches.open(V);
    try{
      const response=await fetch(request,{cache:'no-cache'});
      if(response.ok)try{await cache.put(request,response.clone());}catch{}
      return response;
    }catch{
      const existing=await cache.match(request);
      if(existing)return existing;
      if(request.mode==='navigate')return await cache.match('./index.html')||Response.error();
      return Response.error();
    }
  })());
});
