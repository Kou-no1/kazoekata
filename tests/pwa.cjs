/* Service-worker logic and asset validation using stubs; not real browser tests. */
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const manifest=JSON.parse(read("manifest.webmanifest")),worker=read("sw.js"),exists=p=>fs.existsSync(path.join(root,p));
async function runPwaTests(manifest,worker,exists,check,URLImpl){
 const scope="https://example.test/kazoekata/",old="kazoekata-shell-/kazoekata/-2.3.0",unrelated="kazoekata-shell-/other-app/-1";
 const names=new Map([[old,new Map()],[unrelated,new Map()]]);
 let failInstall=false,networkFail=false,claimed=0,skipped=0,fetches=0,failAt=0,batches=[];
 const handlers={};
 const self={registration:{scope},clients:{matchAll:async()=>[],claim:async()=>{claimed++}},skipWaiting:async()=>{skipped++},addEventListener:(type,fn)=>{handlers[type]=fn}};
 const caches={match:async(url,{cacheName})=>names.get(cacheName)?.get(url),open:async name=>{if(!names.has(name))names.set(name,new Map());const cache=names.get(name);return{addAll:async reqs=>{batches.push(reqs.length);if(failInstall||failAt===batches.length)throw Error("unavailable");for(const req of reqs)cache.set(req.url,{url:req.url,from:"cache",text:async()=>read("index.html")})},match:async key=>cache.get(key)}},keys:async()=>[...names.keys()],delete:async key=>names.delete(key)};
 const request=function(url,opts){this.url=url;Object.assign(this,opts)};
 const response=function(body,opts){this.body=body;Object.assign(this,opts)};
 const network=async req=>{fetches++;if(networkFail)throw Error("offline");return{url:req.url,from:"network"}};
 new Function("self","caches","Request","Response","fetch","URL",worker)(self,caches,request,response,network,URLImpl);
 const dispatch=async(type,extra={})=>{let promise;handlers[type]({...extra,waitUntil:p=>promise=p,respondWith:p=>promise=p});return promise===undefined?undefined:await promise};
 check(manifest.scope==="./"&&manifest.start_url==="./#home","relative manifest scope");
 check(manifest.display==="standalone","standalone");
 for(const icon of manifest.icons)check(exists(icon.src),"icon "+icon.src);
 const required=["index.html","style.css","data.js","questions.js","illustrations.js","example-photos.js","example-diagrams.js","example-texts.js","app.js","pwa.js","manifest.webmanifest","favicon.svg","icons/icon-192.png","icons/icon-512.png",...JSON.parse(worker.match(/const GENERATED_SHELL=(\[[^\n]*\]);/)?.[1]||"[]"),...JSON.parse(worker.match(/const PHOTO_SHELL=(\[[^\n]*\]);/)?.[1]||"[]")];
 for(const p of required)check(exists(p.split("?")[0]),"asset "+p);
 self.registration.active={};failInstall=true;let rejected=false;try{await dispatch("install")}catch{rejected=true}
 check(rejected&&names.has(old)&&names.has(unrelated)&&names.size===2,"failed installation preserves existing caches");
 failInstall=false;batches=[];failAt=2;rejected=false;try{await dispatch("install")}catch{rejected=true}
 check(rejected&&batches.length===2&&names.has(old)&&names.has(unrelated)&&names.size===2,"partial installation preserves previous cache");
 check(skipped===0,"failed updates never activate");failAt=0;batches=[];await dispatch("install");
 check(batches.length>1&&batches.every(n=>n>0&&n<=24)&&batches.reduce((a,b)=>a+b,0)===required.length,"bounded cache batches include every asset");
 const active=[...names.keys()].find(k=>k!==old&&k!==unrelated);
 check(!!active&&names.get(active).size===required.length,"all assets cached");
 check(skipped===1,"automatic activation after complete install");skipped=0;await dispatch("activate");
 check(!names.has(old)&&names.has(unrelated)&&claimed===1,"scope-local cleanup");
 const versioned=JSON.parse(worker.match(/const SHELL=(\[[^\n]*\]);/)[1]);
 const versionOf=p=>versioned.find(v=>v.startsWith(p+"?v="));
 networkFail=true;
 for(const [url,mode] of [[scope,"navigate"],[scope+"index.html?foo=1","navigate"],[scope+versionOf("data.js"),"cors"],[scope+versionOf("questions.js"),"cors"],[scope+"icons/icon-192.png","cors"]]){
 const result=await dispatch("fetch",{request:{method:"GET",url,mode}});check(result?.from==="cache","offline "+url);
 }
 check(fetches===0,"offline hits bypass network");
 names.get(unrelated).set(scope+"unknown",{from:"other app"});
 networkFail=false;
 check((await dispatch("fetch",{request:{method:"GET",url:scope+"unknown"}})).from==="network","skip unrelated cache");
 networkFail=true;
 for(const req of [{method:"POST",url:scope+"app.js"},{method:"GET",url:"https://elsewhere.test/app.js"},{method:"GET",url:"https://example.test/other/app.js"}])check(await dispatch("fetch",{request:req})===undefined,"unrelated request bypass");
 await dispatch("message",{data:{type:"other"}});check(skipped===0&&claimed===1,"unknown message ignored");
 await dispatch("message",{data:{type:"KAZOEKATA_CLAIM_CLIENTS"}});check(claimed===2&&skipped===0,"active worker can reclaim clients without forcing an update");
 await dispatch("message",{data:{type:"KAZOEKATA_ACTIVATE_UPDATE"}});check(skipped===1,"explicit update");
 names.get(active).delete(scope+"index.html");
 const fallback=await dispatch("fetch",{request:{method:"GET",url:scope,mode:"navigate"}});check(fallback.status===503,"evicted cache and offline fallback");
}
let count=0;const check=(ok,msg)=>{assert.ok(ok,msg);count++};
for(const icon of manifest.icons){
 const b=fs.readFileSync(path.join(root,icon.src));
 check(b.subarray(0,8).toString("hex")==="89504e470d0a1a0a","PNG signature");
 check(b.readUInt32BE(16)+"x"+b.readUInt32BE(20)===icon.sizes,"PNG size "+icon.sizes);
}
runPwaTests(manifest,worker,exists,check,URL).then(()=>console.log(count+" PWA checks passed")).catch(error=>{console.error(error);process.exitCode=1});
