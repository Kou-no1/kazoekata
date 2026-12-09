/* Bump VERSION whenever any shell asset changes. */
const VERSION="2.7.0-photos-reviewfix1";
const BASE=new URL(self.registration.scope);
const PREFIX="kazoekata-shell-"+BASE.pathname+"-";
const CACHE=PREFIX+VERSION;
const SHELL=["index.html","style.css","data.js","illustrations.js","questions.js","example-photos.js","app.js","pwa.js","manifest.webmanifest","favicon.svg","icons/icon-192.png","icons/icon-512.png"];
const GENERATED_SHELL=["assets/illustrations/apple.webp","assets/illustrations/pencil.webp"]; // sync-art: verified derivatives only
const PHOTO_SHELL=["assets/example-photos/object-308a-3093-3054.webp","assets/example-photos/object-925b-7b46.webp","assets/example-photos/object-30da-30f3.webp","assets/example-photos/object-5098.webp","assets/example-photos/object-6728.webp","assets/example-photos/object-30d0-30ca-30ca.webp","assets/example-photos/object-304d-3085-3046-308a.webp","assets/example-photos/object-30b9-30c8-30ed-30fc.webp","assets/example-photos/object-6620-753b.webp","assets/example-photos/object-30ab-30bb-30c3-30c8-30c6-30fc-30d7.webp","assets/example-photos/object-30ae-30bf-30fc.webp","assets/example-photos/object-30b9-30ab-30fc-30c8.webp","assets/example-photos/object-30ba-30dc-30f3.webp","assets/example-photos/object-30bf-30aa-30eb.webp","assets/example-photos/object-30cd-30af-30bf-30a4.webp","assets/example-photos/object-30d0-30a4-30aa-30ea-30f3.webp","assets/example-photos/object-306f-3055-307f.webp","assets/example-photos/object-6a4b.webp","assets/example-photos/object-3088-3046-304b-3093.webp"]; // synchronized from the local photo catalog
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
