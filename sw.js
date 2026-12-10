/* Bump VERSION whenever any shell asset changes. */
const VERSION="2.7.0-photos-reviewed-20261210-3";
const BASE=new URL(self.registration.scope);
const PREFIX="kazoekata-shell-"+BASE.pathname+"-";
const CACHE=PREFIX+VERSION;
const SHELL=["index.html","style.css","data.js","illustrations.js","questions.js","example-photos.js","app.js","pwa.js","manifest.webmanifest","favicon.svg","icons/icon-192.png","icons/icon-512.png"];
const GENERATED_SHELL=["assets/illustrations/apple.webp","assets/illustrations/pencil.webp"]; // sync-art: verified derivatives only
const PHOTO_SHELL=["assets/example-photos/object-308a-3093-3054.webp","assets/example-photos/object-307f-304b-3093.webp","assets/example-photos/object-5375.webp","assets/example-photos/object-6d88-3057-30b4-30e0.webp","assets/example-photos/object-30dc-30fc-30eb.webp","assets/example-photos/object-77f3-3051-3093.webp","assets/example-photos/object-3055-3044-3053-308d.webp","assets/example-photos/object-925b-7b46.webp","assets/example-photos/object-30da-30f3.webp","assets/example-photos/object-5098.webp","assets/example-photos/object-6728.webp","assets/example-photos/object-30d0-30ca-30ca.webp","assets/example-photos/object-304d-3085-3046-308a.webp","assets/example-photos/object-30b9-30c8-30ed-30fc.webp","assets/example-photos/object-74f6-5165-308a-98f2-6599.webp","assets/example-photos/object-6620-753b.webp","assets/example-photos/object-30ab-30bb-30c3-30c8-30c6-30fc-30d7.webp","assets/example-photos/object-30ae-30bf-30fc.webp","assets/example-photos/object-7159.webp","assets/example-photos/object-30b9-30ab-30fc-30c8.webp","assets/example-photos/object-30ba-30dc-30f3.webp","assets/example-photos/object-30bf-30aa-30eb.webp","assets/example-photos/object-96fb-8a71-56de-7dda.webp","assets/example-photos/object-901a-8a71.webp","assets/example-photos/object-5200-5263.webp","assets/example-photos/object-30c8-30f3-30cd-30eb.webp","assets/example-photos/object-30cd-30af-30bf-30a4.webp","assets/example-photos/object-30d0-30a4-30aa-30ea-30f3.webp","assets/example-photos/object-306f-3055-307f.webp","assets/example-photos/object-6a4b.webp","assets/example-photos/object-65d7.webp","assets/example-photos/object-82b1-8f2a.webp","assets/example-photos/object-3072-3082.webp","assets/example-photos/object-30d5-30a3-30eb-30e0.webp","assets/example-photos/object-5e55.webp","assets/example-photos/object-3088-3046-304b-3093.webp","assets/example-photos/object-3061-3087-3046-3061-3093.webp","assets/example-photos/object-305f-3093-3059.webp","assets/example-photos/object-306f-304c-304d.webp","assets/example-photos/object-7d19-5dfb-304d-305f-3070-3053.webp","assets/example-photos/object-7d19.webp","assets/example-photos/object-6298-308a-7d19.webp","assets/example-photos/object-5199-771f.webp","assets/example-photos/object-76bf.webp","assets/example-photos/object-5207-624b.webp","assets/example-photos/object-8449.webp","assets/example-photos/object-30cf-30f3-30ab-30c1.webp","assets/example-photos/object-5207-3063-305f-98df-30d1-30f3.webp","assets/example-photos/object-30ab-30fc-30c6-30f3.webp","assets/example-photos/object-7d75-753b.webp","assets/example-photos/object-93e1.webp","assets/example-photos/object-7b20.webp","assets/example-photos/object-66f8-985e.webp","assets/example-photos/object-30b7-30e3-30c4.webp","assets/example-photos/object-3059-3060-308c.webp","assets/example-photos/object-7530-3093-307c.webp","assets/example-photos/object-7573.webp","assets/example-photos/object-77ed-518a.webp","assets/example-photos/object-6d77-82d4.webp","assets/example-photos/object-5e72-7269.webp","assets/example-photos/object-5e03-56e3.webp","assets/example-photos/object-3056-308b-305d-3070.webp","assets/example-photos/object-672c.webp","assets/example-photos/object-6559-79d1-66f8.webp","assets/example-photos/object-30ce-30fc-30c8.webp","assets/example-photos/object-56f3-9451.webp","assets/example-photos/object-96d1-8a8c.webp","assets/example-photos/object-7d75-672c.webp","assets/example-photos/object-81ea-8ee2-8eca.webp","assets/example-photos/object-81ea-52d5-8eca.webp","assets/example-photos/object-30c6-30ec-30d3.webp","assets/example-photos/object-30d1-30bd-30b3-30f3.webp","assets/example-photos/object-51b7-8535-5eab.webp","assets/example-photos/object-30d4-30a2-30ce.webp","assets/example-photos/object-30a8-30ec-30d9-30fc-30bf-30fc.webp","assets/example-photos/object-30ab-30e1-30e9.webp","assets/example-photos/object-30b3-30f3-30d4-30e5-30fc-30bf-30fc.webp","assets/example-photos/object-305d-308d-3070-3093.webp","assets/example-photos/object-673a.webp","assets/example-photos/object-96fb-8a71-6a5f.webp","assets/example-photos/object-30d9-30c3-30c9.webp","assets/example-photos/object-82b1-675f.webp","assets/example-photos/object-307b-3046-308c-3093-8349.webp","assets/example-photos/object-65b0-805e-7d19.webp","assets/example-photos/object-85aa.webp","assets/example-photos/object-7dda-9999.webp","assets/example-photos/object-4e7e-9eba.webp","assets/example-photos/object-6d0b-670d.webp","assets/example-photos/object-4e09-5473-7dda.webp","assets/example-photos/object-732b.webp","assets/example-photos/object-72ac.webp","assets/example-photos/object-30e1-30c0-30ab.webp","assets/example-photos/object-91d1-9b5a.webp","assets/example-photos/object-30a2-30ea.webp","assets/example-photos/object-30ab-30d6-30c8-30e0-30b7.webp","assets/example-photos/object-30ab-30a8-30eb.webp","assets/example-photos/object-30d8-30d3.webp","assets/example-photos/object-30a4-30ab.webp","assets/example-photos/object-30bf-30b3.webp","assets/example-photos/object-9b5a.webp","assets/example-photos/object-30a6-30b5-30ae.webp","assets/example-photos/object-99ac.webp","assets/example-photos/object-30ab-30cb.webp","assets/example-photos/object-30be-30a6.webp","assets/example-photos/object-725b.webp","assets/example-photos/object-30ad-30ea-30f3.webp","assets/example-photos/object-30e9-30a4-30aa-30f3.webp","assets/example-photos/object-30af-30b8-30e9.webp","assets/example-photos/object-30a4-30eb-30ab.webp","assets/example-photos/object-30b9-30ba-30e1.webp","assets/example-photos/object-30cb-30ef-30c8-30ea.webp","assets/example-photos/object-30cf-30c8.webp","assets/example-photos/object-30d5-30af-30ed-30a6.webp","assets/example-photos/object-30da-30f3-30ae-30f3.webp","assets/example-photos/object-30a8-30d3.webp","assets/example-photos/object-6c34.webp","assets/example-photos/object-725b-4e73.webp","assets/example-photos/object-304a-8336.webp","assets/example-photos/object-30b8-30e5-30fc-30b9.webp","assets/example-photos/object-3054-98ef.webp","assets/example-photos/object-30e9-30fc-30e1-30f3.webp","assets/example-photos/object-5c0f-821f.webp","assets/example-photos/object-7bb8.webp","assets/example-photos/object-914d-81b3-3055-308c-305f-98df-4e8b.webp","assets/example-photos/object-7c73-7c92.webp","assets/example-photos/object-8c46.webp","assets/example-photos/object-30d6-30c9-30a6-306e-5b9f.webp","assets/example-photos/object-7802-7cd6-306e-7c92.webp","assets/example-photos/object-3042-3081.webp","assets/example-photos/object-7a2e.webp","assets/example-photos/object-9320-5264.webp","assets/example-photos/object-30d6-30c9-30a6.webp","assets/example-photos/object-4e0a-7740.webp","assets/example-photos/object-30b3-30fc-30c8.webp","assets/example-photos/object-30ef-30f3-30d4-30fc-30b9.webp","assets/example-photos/object-5236-670d.webp","assets/example-photos/object-9774.webp","assets/example-photos/object-9774-4e0b.webp","assets/example-photos/object-30b9-30ea-30c3-30d1.webp","assets/example-photos/object-8349-5c65.webp","assets/example-photos/object-5c65-7269.webp","assets/example-photos/object-96fb-8eca-306e-8eca-4e21.webp","assets/example-photos/object-8ca8-8eca.webp","assets/example-photos/object-5ba2-8eca.webp"]; // synchronized from the local photo catalog
const urls=[...SHELL,...GENERATED_SHELL,...PHOTO_SHELL].map(p=>new URL(p,BASE).href);
const allowed=new Set(urls);
const indexURL=urls[0];
self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    try{await cache.addAll(urls.map(url=>new Request(url,{cache:"reload"})))}
    catch(error){await caches.delete(CACHE);throw error}
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener("message",event=>{
  if(event.data?.type==="KAZOEKATA_ACTIVATE_UPDATE")event.waitUntil(self.skipWaiting());
});
self.addEventListener("fetch",event=>{
  const req=event.request;
  if(req.method!=="GET")return;
  const url=new URL(req.url);
  if(url.origin!==BASE.origin)return;
  const nav=req.mode==="navigate"&&(url.pathname===BASE.pathname||url.pathname===new URL(indexURL).pathname);
  if(!nav&&!allowed.has(url.href))return;
  const key=nav?indexURL:url.href;
  event.respondWith((async()=>{
    try{
      const cache=await caches.open(CACHE);
      const hit=await cache.match(key);
      if(hit)return hit;
    }catch(error){/* browser storage can be unavailable */}
    try{return await fetch(req)}
    catch(error){
      if(!nav)throw error;
      return new Response("通信できません。オンラインで一度アプリを開いてください。",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
    }
  })());
});
