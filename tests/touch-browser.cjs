/* Touch and media acceptance checks with viewport screenshots. */
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const root=path.join(__dirname,".."),target=path.join(root,"test-results");
fs.mkdirSync(target,{recursive:true});
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp",".webmanifest":"application/manifest+json"};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,"http://127.0.0.1"),scope="/kazoekata/";
 if(!url.pathname.startsWith(scope)){res.writeHead(404).end();return}
 const file=path.resolve(root,url.pathname.slice(scope.length)||"index.html");
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return}
 res.setHeader("Content-Type",mime[path.extname(file)]||"application/octet-stream");
 res.setHeader("Cache-Control","no-store");fs.createReadStream(file).pipe(res);
});
(async()=>{
 let b;
 try{
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 const url="http://127.0.0.1:"+server.address().port+"/kazoekata/";
 b=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH||undefined});
 const dir=path.join(target,"touch");fs.mkdirSync(dir,{recursive:true});
 for(const [width,height] of [[320,568],[390,844],[768,1024]]){
  const p=await b.newPage({viewport:{width,height},serviceWorkers:"block",reducedMotion:"reduce"});
  const errors=[];p.on("pageerror",e=>errors.push(e.message));p.setDefaultTimeout(9000);
  const at=s=>p.locator(s).first(),click=s=>at(s).click(),go=async(h,s)=>{await p.goto(url+"#"+h);await at(s).waitFor()};
  const shot=async name=>{
   await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.loading!=="lazy"||i.getBoundingClientRect().top<innerHeight).map(i=>i.decode().catch(()=>{})))});
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+" overflow "+width);
   await p.screenshot({path:path.join(dir,width+"-"+name+".png")});
  };
  const visible=async s=>{let a=await at(s).boundingBox();console.log(width,s,a.y+a.height,height);assert.ok(a.y>=0&&a.y+a.height<=height&&await p.evaluate(()=>scrollY===0),s)};
  await go("home/",".count-piece");await shot("01-home");
  for(let i of [2,2,0,1])await click('[data-count-item="'+i+'"]');
  assert.equal(await p.locator(".count-mark").count(),3);await shot("02-move");await visible('[data-count-do="move"]');
  await go("reading",".lab-number");await click('[data-lab-number="3"]');await visible(".lab-reading");await shot("03-reading");
  await go("book",".quick-object-section");await shot("04-book");
  const cat='.quick-object-section [data-object-name="猫"]';assert.equal(await p.locator(cat+' .generated-art[src*="/cat.webp?v="]').count(),1);
  await click(cat);await at(".object-page").waitFor();await shot("05-cat-art");
  const photo='[data-object-medium="photo"]';await click(photo);
  await at(".photo-loaded").waitFor();assert.ok(await at(".photo-credit").count());await shot("06-cat-photo");
  assert.ok(await at(photo).evaluate(el=>el===document.activeElement&&el.getAttribute("aria-pressed")==="true"&&el.offsetHeight>=48));
  await go("object/犬",".object-thumb-illustration");assert.equal(await p.locator(".object-page .object-photo").count(),0);
  await go("compare",".flip-picks");await shot("07-compare");
  await go("scene/1",".scene-source-link");await shot("08-scene-art");await click(".scene-source-link");await click('[data-object-medium="photo"]');await at(".photo-loaded").waitFor();await shot("09-scene-dictionary-photo");
  await go("quiz",".hear-prompt");await shot("10-quiz");
  await p.evaluate(()=>{const t=window.KAZOEKATA_TEST;t.start(1,["b4","b0"].map(id=>t.pools[1].find(q=>q.id===id)))});
  await at(".choice").waitFor();await shot("11-b4-art");
  const state=()=>p.evaluate(()=>localStorage.getItem("kazoekata-session-v2"));
  const before=await state();assert.equal(await p.locator("[data-photo-key],.quiz-ref-img").count(),0);assert.equal(await state(),before);
  await p.evaluate(()=>{const t=window.KAZOEKATA_TEST,q=t.getSession().questions[0];t.choose(q.choices.indexOf(q.correct))});
  const answered=await state();assert.equal(await p.evaluate(()=>window.KAZOEKATA_TEST.getSession().score),1);await click(".quiz-object-link");await click('[data-object-medium="photo"]');await at(".photo-loaded").waitFor();await shot("12-b4-dictionary-photo");await click(".object-quiz-return");await at("#next").waitFor();assert.equal(await state(),answered);
  await p.reload();await at("#next").waitFor();assert.equal(await state(),answered);assert.equal(await p.evaluate(()=>window.KAZOEKATA_TEST.getSession().score),1);await click("#next");await at('.quizart [src*="/pencil.webp?v="]').waitFor({state:"attached"});
  await go("visual-book/photo",".atlas-card");await at('[data-atlas-name="りんご"] .object-photo').waitFor({state:"attached"});
  await go("photo-practice",".photo-practice-card");assert.ok(await p.locator(".photo-practice-card .object-photo").count()>0);
  await go("book",".counter-list");await click(".counter-list summary");await click("#galleryToggle");await at(".counter-list[open]").waitFor();
  const item=p.locator(".entry").nth(40);await item.evaluate(n=>n.scrollIntoView({block:"center"}));const top=await p.evaluate(()=>scrollY);
  await item.click();await at(".detail").waitFor();await click(".breadcrumb");await at(".counter-list[open]").waitFor();
  assert.ok(Math.abs(await p.evaluate(()=>scrollY)-top)<3,"restore scroll");
  await p.route("**/dog.webp*",r=>r.abort());await go("object/犬",".object-page");await p.reload();await at(".object-page").waitFor();
  assert.equal(await p.locator(".object-hero .art-fallback svg g > *").count(),0);
  await require("./touch-review.cjs")({p,at,go,click,visible,width,shot:async name=>{
   const folder=path.join(target,"review");fs.mkdirSync(folder,{recursive:true});
   await p.evaluate(async()=>{window.scrollTo(0,0);await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))});
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name);
   await p.screenshot({path:path.join(folder,width+"-"+name+".png"),fullPage:true});
  }});
  assert.deepEqual(errors,[]);await p.close();console.log("PASS touch",width);
 }
 }finally{await b?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
