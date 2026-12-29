const root=self.registration.scope, name='card-notebook-v200'
async function syncGuide(url){
 const r=await fetch(url,{cache:'reload',signal:AbortSignal.timeout(8000)})
 if(!r.ok||!r.headers.get('content-type')?.includes('text/html')||!(await r.clone().text()).includes('openGuide(k)'))throw Error()
 try{await (await caches.open(name)).put(root,r.clone())}catch{}
 return r
}
self.oninstall=e=>e.waitUntil(syncGuide(root+'?v=200').then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin+u.pathname!==root)return
 if(u.searchParams.has('refresh'))e.respondWith(syncGuide(u.href))
 else if(e.request.mode==='navigate')e.respondWith(syncGuide(u.href).catch(async()=>await caches.match(root)||Response.error()))
}
