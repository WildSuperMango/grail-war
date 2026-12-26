const key='grail-war-v18',base=self.registration.scope;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(key);
 await c.addAll([new Request(new URL('./',base),{cache:'reload'}),'v18-play.js','v17-banner.webp','mark.svg']);
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||!r.url.startsWith(base))return;
 const path=r.url.slice(base.length).split('?')[0];
 if(r.mode==='navigate'&&(!path||path==='index.html')){
  e.respondWith((async()=>{
   const c=await caches.open(key);
   try{return await fetch(r,{cache:'no-cache',signal:AbortSignal.timeout?.(6000)})}
   catch{return await c.match('./')||Response.error()}
  })());return
 }
 if(!/^v1[78]-[\w-]+\.(webp|js)$|^mark\.svg$/.test(path))return;
 e.respondWith((async()=>{
  const c=await caches.open(key),existing=await c.match(r);
  if(existing)return existing;
  const result=await fetch(r);
  if(result.ok)await c.put(r,result.clone()).catch(()=>{});
  return result
 })())
});
