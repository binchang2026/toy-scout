// 只處理「從其他 App 分享照片進來」，不快取網站內容
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='POST'||!u.pathname.endsWith('/share'))return;
 e.respondWith((async()=>{try{const d=await e.request.formData(),c=await caches.open('shared');let n=0;
  for(const f of d.getAll('photos'))if(f&&f.size&&n<12)await c.put('./shared-'+Date.now()+'-'+n++,new Response(f,{headers:{'content-type':f.type||'image/jpeg'}}))}catch{}
  return Response.redirect('talk.html?shared=1',303)})())});
