const root=self.registration.scope,art='seven-art-19',core='seven-code-27',pending=new Map();
self.addEventListener('install',e=>e.waitUntil((async()=>{
 if(new URL(root).hostname==='wildsupermango.github.io'){
  const c=await caches.open(core);
  await c.addAll([new Request(root,{cache:'reload'}),'v27-play.js']).catch(()=>{})
 }
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function asset(r,image){
 const c=await caches.open(image?art:core).catch(()=>null);
 const stored=await c?.match(r).catch(()=>null);
 if(stored)return stored;
 let job=pending.get(r.url);
 if(!job){
  job=(async()=>{
   const result=await fetch(r);
   if(c&&result.ok&&(!image||result.headers.get('Content-Type')?.startsWith('image/')))
    await c.put(r,result.clone()).catch(()=>{});
   return result
  })().finally(()=>pending.delete(r.url));
  pending.set(r.url,job)
 }
 return (await job).clone()
}
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||!r.url.startsWith(root))return;
 const f=r.url.slice(root.length);
 if(r.mode==='navigate'&&new URL(root).hostname==='wildsupermango.github.io'&&/^(index\.html)?(\?.*)?$/.test(f)){
  e.respondWith(fetch(r,{cache:'no-cache',signal:AbortSignal.timeout?.(9000)}).catch(async()=>await (await caches.open(core)).match(root)||Response.error()));return
 }
 if(/^(v1[78]-\w+\.webp|mark\.svg)$/.test(f))e.respondWith(asset(r,true));
 else if(/^(v18-play|v17-life|v19-play|v27-play)\.js$/.test(f))e.respondWith(asset(r,false))
});
