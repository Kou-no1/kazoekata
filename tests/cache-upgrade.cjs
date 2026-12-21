// Run after pages:prepare. Pass a previous dist directory to test an actual release.
// Without it, model a legacy deployment with unversioned URLs and stale image bytes.
const fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const assert=require("node:assert/strict"),{chromium}=require("playwright");
const {versioned}=require("../scripts/asset-url.cjs");
const current=process.env.TEST_SITE_ROOT?path.resolve(process.env.TEST_SITE_ROOT):path.resolve(__dirname,"../dist");
const previous=process.argv[2]?path.resolve(process.argv[2]):current;
const stale=new Set(["pencil","banana","fishSlice"].map(id=>"assets/illustrations/"+id+".webp"));
const mime={".js":"application/javascript",".css":"text/css",".html":"text/html",".webp":"image/webp",".svg":"image/svg+xml",".png":"image/png",".webmanifest":"application/manifest+json"};
let staleIndex=false,upgrading=false,nextRelease=false;
const server=http.createServer((req,res)=>{
 const root=upgrading?current:previous;
 const pathname=new URL(req.url,"http://localhost").pathname;
 const key=pathname.slice("/kazoekata/".length)||"index.html";
 const file=path.resolve(root,key);
 if(!pathname.startsWith("/kazoekata/")||!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 let body=fs.readFileSync(file);
 if(nextRelease&&key==="sw.js")body=body.toString().replace(/^const VERSION="[^"]+";/m,'const VERSION="next-release";');
 if(staleIndex&&key==="index.html")body=body.toString().replace(/app\.js\?v=[a-f0-9]{12}/,"app.js?v=000000000000");
 if(!upgrading){
  if(key==="index.html")body=body.toString().replace(/<button[^>]*id="pwaUpdate"[^>]*>.*?<\/button>/,"");
  if(key==="pwa.js")body=Buffer.from('navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"})');
  if(stale.has(key))body=fs.readFileSync(path.join(root,"assets/illustrations/apple.webp"));
  if(key==="app.js")body=Buffer.concat([body,Buffer.from("\nwindow.legacyScript=true;")]);
  if(previous===current&&/\.(js|html)$/.test(key))body=body.toString().replace(/\?v=[a-f0-9]{12}/g,"").replace(/^const VERSION="[^"]+";/m,'const VERSION="legacy";');
 }
 res.writeHead(200,{"content-type":mime[path.extname(file)],"cache-control":key==="sw.js"?"no-cache":"public,max-age=86400"}).end(body);
});
(async()=>{
 let browser;
 try{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const url="http://127.0.0.1:"+server.address().port+"/kazoekata/";
  browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH||undefined});
  const page=await browser.newPage({viewport:{width:390,height:844}});
  await page.goto(url);
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.evaluate(()=>{
   localStorage.setItem("kazoekata-record-v1",JSON.stringify([{level:1,score:7,total:10,date:"2026-12-08T00:00:00.000Z",retry:false}]));
   const t=window.KAZOEKATA_TEST;t.start(1,t.pools[1].slice(0,3));
  });
  await page.locator(".choice").first().click();await page.locator("#next").waitFor();
  const saved=()=>page.evaluate(()=>["kazoekata-record-v1","kazoekata-session-v2"].map(k=>localStorage.getItem(k)));
  const before=await saved();assert.ok(before.every(Boolean));assert.notEqual(JSON.parse(before[1]).chosen,null);
  const digest=async files=>page.evaluate(async files=>{
   const result=[];
   for(const file of files){
    const response=await fetch("./"+file);
    assertResponse(response);
    const bytes=await crypto.subtle.digest("SHA-256",await response.arrayBuffer());
    result.push(Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("").slice(0,12));
   }
   function assertResponse(response){if(!response.ok)throw Error(response.url)}
   return result;
  },files);
  assert.equal(await page.evaluate(()=>window.legacyScript),true);
  const old=await digest([...stale]);assert.equal(new Set(old).size,1);
  upgrading=true;
  staleIndex=true;
  const rejected=await page.evaluate(async()=>{
    const reg=await navigator.serviceWorker.ready,original=reg.active;
    const keys=await caches.keys();
    const failure=new Promise(resolve=>reg.addEventListener("updatefound",()=>{
      const worker=reg.installing;
      worker.addEventListener("statechange",()=>{
        if(["redundant","installed"].includes(worker.state))resolve(worker.state);
      });
    },{once:true}));
    await reg.update();
    return [await failure,original===reg.active,JSON.stringify(keys)===JSON.stringify(await caches.keys())];
  });
  assert.deepEqual(rejected,["redundant",true,true]);
  assert.deepEqual(await digest([...stale]),old);
  console.log("PASS stale index rejected; previous worker and cache preserved");
  staleIndex=false;
  assert.equal(await page.locator("#pwaUpdate").count(),0);
  await page.evaluate(async()=>{
    const changed=new Promise(resolve=>navigator.serviceWorker.addEventListener("controllerchange",()=>resolve(true),{once:true}));
    await (await navigator.serviceWorker.ready).update();
    return changed;
  });
  assert.equal(await page.evaluate(()=>window.legacyScript),true,"legacy lesson stays open");
  assert.deepEqual(await saved(),before);
  if(previous===current){
    await page.context().setOffline(true);
    assert.deepEqual(await digest([...stale]),old);
    await page.evaluate(async files=>{
      for(const file of files){const img=new Image();img.src=file;await img.decode()}
    },[...stale]);
    console.log("PASS legacy unversioned images offline under new controller");
    await page.context().setOffline(false);
  }
  await page.reload();
  await page.waitForFunction(()=>!window.legacyScript&&document.querySelector(".quiz-illustration")?.naturalWidth===480);
  await page.context().setOffline(true);await page.reload();await page.locator("#next").waitFor();
  assert.equal(await page.evaluate(()=>!!window.legacyScript),false);
  assert.deepEqual(await saved(),before);
  const urls=[...stale,"app.js","style.css","data.js"].map(p=>versioned(p,fs.readFileSync(path.join(current,p))));
  const live=await page.evaluate(()=>[...document.querySelectorAll("script[src],link[rel=stylesheet],.quiz-illustration")].map(e=>(e.src||e.href).split("/kazoekata/")[1]));
  for(const i of [0,3,4,5])assert.ok(live.includes(urls[i]),urls[i]);
  assert.deepEqual(await digest(urls),urls.map(p=>p.split("?v=")[1]));
  assert.ok(urls.slice(0,3).every(p=>!p.endsWith(old[0])));
  await page.locator("#next").click();await page.locator(".choice").first().waitFor();
  assert.equal(JSON.parse((await saved())[1]).index,1);
  // On subsequent releases the app itself checks when connectivity returns.
  const resumed=await saved();
  await page.evaluate(()=>{window.sameDocument=true});
  nextRelease=true;
  await page.evaluate(()=>{
    navigator.serviceWorker.addEventListener("controllerchange",()=>{window.promoted=true},{once:true});
  });
  await page.context().setOffline(false);
  await page.waitForFunction(()=>window.promoted,null,{timeout:90000});
  assert.equal(await page.evaluate(()=>window.sameDocument),true);
  assert.deepEqual(await saved(),resumed);
  await page.evaluate(()=>{location.hash="home"});
  await page.waitForFunction(()=>!window.sameDocument&&document.querySelector(".count-stage"));
  assert.deepEqual(await saved(),resumed);
  console.log("PASS automatic online check, deferred home reload, saved progress");
  console.log("PASS update, offline hashes, record and answered quiz resume",urls);
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
