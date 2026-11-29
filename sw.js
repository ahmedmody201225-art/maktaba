/* receives PDFs shared to the installed app; everything else goes to the network as usual */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='POST'||url.origin!==location.origin||!url.pathname.endsWith('/share-target'))return;
  e.respondWith((async()=>{
    try{
      const form=await e.request.formData(),box=await caches.open('maktaba-inbox');
      let n=0;
      for(const f of form.getAll('books')){
        if(typeof f==='string')continue;
        await box.put(new URL('./inbox/'+Date.now()+'-'+(n++),self.registration.scope).href,
          new Response(f,{headers:{'content-type':f.type||'application/pdf','x-name':encodeURIComponent(f.name||'')}}));
      }
      return Response.redirect(new URL(n?'./?shared=ok':'./?shared=error',self.registration.scope).href,303);
    }catch{
      return Response.redirect(new URL('./?shared=error',self.registration.scope).href,303);
    }
  })());
});
