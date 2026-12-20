/* Chromium browser runner; pass/fail is not known until executed. */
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
const learningSnapshot=page=>page.evaluate(()=>({
 storage:Object.fromEntries(Object.keys(localStorage).sort().map(key=>[key,localStorage.getItem(key)])),
 summary:window.KAZOEKATA_TEST.getSummary(),session:window.KAZOEKATA_TEST.getSession(),review:window.KAZOEKATA_TEST.getReview()
}));
(async()=>{
 let browser;
 try{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const url="http://127.0.0.1:"+server.address().port+"/kazoekata/";
  browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH||undefined});const errors=[];
  const viewports=[[320,568],[375,667],[390,844],[768,1024],[1024,768],[1440,900],[844,390]];
  const workers=Math.min(3,Math.max(1,Number(process.env.QA_WORKERS)||1));
  await Promise.all(Array.from({length:workers},async()=>{while(viewports.length){
   const [width,height]=viewports.shift();
   const context=await browser.newContext({viewport:{width,height},reducedMotion:"reduce",hasTouch:width<=768});
   const page=await context.newPage();page.on("pageerror",e=>errors.push(e.message));
   async function showPhoto(){await page.locator(".object-page").waitFor();const btn=page.locator('[data-object-medium="photo"]');if(await btn.count())await btn.click()}
   await page.goto(url+"#home");await page.locator(".count-stage").first().waitFor();
   // Finish initial control before navigating among hash routes or starting a quiz.
   // Exercise the same explicit recovery offered to the user if claim was missed.
   await page.waitForFunction(async()=>{const reg=await navigator.serviceWorker.getRegistration();return !!navigator.serviceWorker.controller||reg?.active?.state==="activated";},undefined,{timeout:60000});
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller||(!document.querySelector("#pwaUpdate").hidden&&document.querySelector("#pwaUpdate").textContent==="ページを開き直す"));
   if(await page.evaluate(()=>!navigator.serviceWorker.controller)){
    await page.evaluate(()=>{document.querySelector(".pwa-panel").open=true;if(!navigator.serviceWorker.controller)document.querySelector("#pwaUpdate").click();});
   }
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller,undefined,{timeout:60000});
   await page.locator(".count-stage").first().waitFor();
   await page.locator(".generated-art").first().waitFor({state:"attached"});
   await page.waitForFunction(()=>Array.from(document.querySelectorAll(".generated-art")).every(i=>i.complete&&i.naturalWidth===480&&i.parentElement.classList.contains("art-loaded")));
   assert.equal(await page.locator(".grade-button").count(),0);
   const pieces=page.locator("[data-count-item]");
   await pieces.nth(2).click(); await pieces.nth(2).click();
   assert.equal(await page.locator(".count-mark").count(),1);
   await pieces.first().click(); await pieces.nth(1).click();
   await page.locator('[data-count-do="move"]').click();
   await page.locator('[data-count-guess="4"]').click();
   await page.locator(".count-hint").waitFor();
   await page.locator('[data-count-guess="3"]').click();
   await page.locator('[data-count-do="next"]').click();
   await page.locator('footer [href="#adults"]').click();
   await page.locator(".grade-button[data-grade='3']").click();
   await page.locator(".guide-unit[data-guide-unit='grapes']").waitFor();
   assert.ok((await page.locator(".guide-recommend h3").innerText()).includes("3ねんせい"));
   const guideBoxes=await page.locator(".grade-button,.guide-unit").evaluateAll(nodes=>nodes.map(n=>({w:n.getBoundingClientRect().width,h:n.getBoundingClientRect().height})));
   assert.ok(guideBoxes.every(b=>b.w>=47.5&&b.h>=47.5),"guide targets "+width);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"guide overflow "+width);
   await page.screenshot({path:path.join(target,width+"x"+height+"-grade3.png"),fullPage:true});
   await page.locator(".guide-unit[data-guide-unit='grapes']").click();await page.locator(".scene-lab").waitFor();assert.ok(page.url().endsWith("#scene/1"));
   await page.goto(url+"#adults");await page.reload();await page.locator(".grade-button[data-grade='3'][aria-pressed='true']").waitFor();assert.ok((await page.locator(".guide-last").first().innerText()).includes("まえに"));
   await page.locator(".grade-free").click();assert.equal(await page.locator(".guide-recommend").count(),0);await page.goto(url+"#home");await page.locator(".count-stage").first().waitFor();
   for(const [route,selector] of [["home",".count-piece"],["reading",".lab-number"],["book",".chip"],["compare",".scene-theme-card"],["scene/0",".scene-choice"],["mission",".mission-card"],["mission/pencil","#missionReveal"],["quiz",".level-action"]]){
    await page.goto(url+"#"+route);await page.locator(selector).first().waitFor();
    const dimensions=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
    assert.ok(dimensions.scroll<=dimensions.width+1,"horizontal overflow "+width+" "+route);
    const boxes=await page.locator(selector).evaluateAll(nodes=>nodes.map(n=>({w:n.getBoundingClientRect().width,h:n.getBoundingClientRect().height})));
    assert.ok(boxes.length&&boxes.every(b=>b.w>=47.5&&b.h>=47.5),"touch area "+width+" "+route);
    await page.screenshot({path:path.join(target,width+"x"+height+"-"+route.replaceAll("/","-")+".png"),fullPage:route!=="book"&&route!=="compare"});
   }
   await page.goto(url+"#object/"+encodeURIComponent("魚")+"/"+encodeURIComponent("匹"));
   const related=page.locator('.object-scene-link').first();await related.waitFor();assert.ok(await related.evaluate(el=>el.getBoundingClientRect().height>=48),"scene link target "+width);
   await related.click();await page.locator(".scene-lab").waitFor();assert.ok(page.url().includes("/from/"));
   await page.locator('.scene-choice[data-scene-index="0"]').click();
   await page.locator('.scene-focus-art .generated-art[src*="/fish.webp?v="]').waitFor();
   assert.equal(await page.locator("[data-photo-key],.scene-ref-img").count(),0);
   assert.ok(await page.locator(".scene-source-link").isVisible());await page.locator(".breadcrumb").click();


   assert.ok(page.url().endsWith("#object/"+encodeURIComponent("魚")+"/"+encodeURIComponent("匹")));await page.locator(".object-page").waitFor();
   await page.goto(url+"#scene/0");await page.locator('.scene-choice[data-scene-index="0"]').click();await page.locator("#sceneReveal").click();await page.locator("#sceneAnswer").waitFor();assert.ok((await page.locator(".scene-reading").innerText()).includes("いっぴき"));
   await page.locator(".scene-choice[data-scene-index='2']").click();assert.equal(await page.locator("#sceneAnswer").count(),0);await page.locator("#sceneReveal").click();assert.ok((await page.locator(".scene-reading").innerText()).includes("ひときれ"));
   await page.goto(url+"#mission/pencil");await page.locator(".mission-hero .generated-art").waitFor({state:"attached"});await page.waitForFunction(()=>document.querySelector(".mission-hero .generated-art")?.parentElement.classList.contains("art-loaded"));await page.locator("#missionReveal").click();assert.ok((await page.locator(".mission-reading").innerText()).includes("いっぽん"));await page.locator("#missionDone").click();await page.locator(".mission-finish").waitFor();assert.ok((await page.locator(".mission-finish").innerText()).includes("1 / 18"));
   await page.goto(url+"#entry/"+encodeURIComponent("本"));await page.locator(".example-card").first().waitFor();
   assert.equal(await page.locator(".example-card").count(),33);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"example cards overflow "+width);
   const objectBoxes=await page.locator(".example-card").evaluateAll(nodes=>nodes.map(n=>({w:n.getBoundingClientRect().width,h:n.getBoundingClientRect().height})));
   assert.ok(objectBoxes.every(b=>b.w>=47.5&&b.h>=47.5),"example target sizes");
   const photoCount=await page.locator(".example-card .object-photo").count();assert.ok(photoCount<33);assert.equal(photoCount+await page.locator(".example-card[data-name-only]").count()+await page.locator(".example-card .object-thumb-illustration").count(),33,"all hon thumbnails");await page.locator(".example-card .object-photo").evaluateAll(nodes=>nodes.forEach(n=>n.loading="eager"));await page.waitForFunction(()=>Array.from(document.querySelectorAll(".example-card .object-photo")).every(n=>n.complete&&n.naturalWidth>0&&n.parentElement.classList.contains("photo-loaded")));
   await page.screenshot({path:path.join(target,width+"x"+height+"-example-cards.png"),fullPage:true});
   await page.locator('.example-card[data-object-name="鉛筆"]').click();await page.locator(".object-page").waitFor();assert.ok((await page.locator(".object-page h1").innerText()).includes("鉛筆"));await page.locator(".breadcrumb").click();await page.locator(".example-card").first().waitFor();
   if(width===1440){
    await page.goto(url+"#entry/"+encodeURIComponent("斤"));await page.locator('.example-card[data-object-name="食パン"]').click();await showPhoto();await page.locator(".photo-quantity-note").waitFor();assert.ok((await page.locator(".photo-quantity-note").innerText()).includes("1斤の りょうを はかった ものでは ない"));
    await page.goto(url+"#entry/"+encodeURIComponent("人前"));await page.locator('.example-card[data-object-name="麺料理"]').click();await showPhoto();assert.ok((await page.locator(".photo-quantity-note").innerText()).includes("お店や 料理によって"));
   }
   await page.goto(url+"#reading");await page.locator(".lab-number[data-lab-number='3']").click();
   assert.equal(await page.locator(".lab-reading").textContent(),"さんぼん");
   assert.equal(await page.locator(".lab-number[data-lab-number='3']").getAttribute("aria-pressed"),"true");
   await page.goto(url+"#reading/counter/"+encodeURIComponent("人")+"/1");
   await page.locator(".lab-reading").filter({hasText:"ひとり"}).waitFor();
   const transforms=await page.locator(".lab-result svg [transform]").evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).transform));
   assert.ok(transforms.length && transforms.every(t=>t!=="none"),"人 SVG placement under reduced motion");
   await page.goto(url+"#book");
   await page.locator('.quick-object-section .example-card[data-object-name="りんご"]').waitFor();
   await page.locator('.book-mode[data-book-mode="objects"]').click();
   assert.equal(await page.locator(".object-search-results .example-card").count(),24);
   assert.equal(await page.locator(".bookgrid").count(),0);
   assert.ok((await page.locator(".countline").innerText()).includes("475 / 475"));
   await page.locator("#moreObjects").click();assert.equal(await page.locator(".object-search-results .example-card").count(),48);
   await page.locator('.chip[data-filter="生き物・人"]').click();
   assert.equal(await page.locator('.object-search-results .example-card[data-object-name="鉛筆"]').count(),0);
   await page.locator('.chip[data-filter="すべて"]').click();
   await page.locator("#search").fill("くるま");await page.locator('.object-search-results .example-card[data-object-name="自動車"]').waitFor();
   assert.ok(await page.locator(".object-card-counters").first().isVisible());
   await page.locator('.object-search-results .example-card[data-object-name="自動車"]').click();await page.locator(".object-page").waitFor();await page.locator(".breadcrumb").click();
   assert.equal(await page.locator('.book-mode[data-book-mode="objects"]').getAttribute("aria-pressed"),"true");assert.equal(await page.locator("#search").inputValue(),"くるま");
   await page.locator('.book-mode[data-book-mode="counters"]').click();assert.equal(await page.locator(".object-search-results").count(),0);assert.ok(await page.locator(".entry").count()>0);
   await page.locator('.book-mode[data-book-mode="all"]').click();await page.locator("#clearSearch").click();
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"book modes overflow "+width);
   const bookModeBoxes=await page.locator(".book-mode").evaluateAll(nodes=>nodes.map(n=>({w:n.getBoundingClientRect().width,h:n.getBoundingClientRect().height})));
   assert.ok(bookModeBoxes.every(b=>b.w>=47.5&&b.h>=47.5),"book mode touch area "+width);
   await page.screenshot({path:path.join(target,width+"x"+height+"-book-browse.png"),fullPage:false});
   await page.locator("#search").fill("えんぴつ");assert.ok(await page.locator(".entry").count()>0);
   const direct=page.locator('.object-search-results .example-card[data-object-name="鉛筆"]');await direct.waitFor();
   assert.equal(await direct.count(),1);assert.ok(await direct.evaluate(el=>el.getBoundingClientRect().height>=48),"direct search tap target");
   await direct.click();await page.locator(".object-page").waitFor();assert.ok((await page.locator(".object-page h1").innerText()).includes("鉛筆"));
   await page.locator(".breadcrumb").click();await page.locator('.object-search-results .example-card[data-object-name="鉛筆"]').waitFor();assert.equal(await page.locator("#search").inputValue(),"えんぴつ");
   await page.locator("#search").fill("りんご");assert.equal(await page.locator('.object-search-results .example-card[data-object-name="りんご"]').count(),1);
   await page.locator("#search").fill("和室の広さ");await page.locator('.object-search-results .example-card[data-object-name="和室の広さ"]').waitFor();
   await page.locator("#search").fill("短歌");await page.locator('.object-search-results .example-card[data-object-name="短歌"]').waitFor();
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"object search overflow "+width);
   await page.locator("#search").fill("zzzznotfound");await page.locator("#bookResults .empty").waitFor();assert.equal(await page.locator(".object-search-results").count(),0);
   await page.locator("#clearSearch").click();assert.equal(await page.locator(".object-search-results").count(),0);assert.equal(await page.locator(".bookgrid .entry").count(),148);
   await page.goto(url+"#quiz");await page.locator(".level-action[data-start='1']").click();await page.locator(".choice").first().click();await page.locator("#next").waitFor();
   try{
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller,undefined,{timeout:60000});
   }catch(error){
    const diagnostic=await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();return {status:document.querySelector("#pwaStatus")?.textContent,installing:reg?.installing?.state,waiting:reg?.waiting?.state,active:reg?.active?.state,controller:!!navigator.serviceWorker.controller,cacheNames:await caches.keys()}});
    throw new Error("Service worker not ready at "+width+"x"+height+": "+JSON.stringify(diagnostic),{cause:error});
   }
   await context.setOffline(true);await page.reload();await page.locator("#next").waitFor();
   // Independently decode all registered images from the offline service-worker cache,
   // not only the thumbnails already opened on the current route.
   if(width===1440){
    const expected=JSON.parse(fs.readFileSync(path.join(root,"assets/example-photos/catalog.json"),"utf8")).items.filter(i=>i.status==="registered").map(i=>({name:i.name,...i.photo}));
    const decoded=await page.evaluate(async assets=>{
     return Promise.all(assets.map(asset=>new Promise(resolve=>{
      const img=new Image(),timer=setTimeout(()=>resolve({name:asset.name,ok:false,reason:"timeout"}),10000);
      img.onload=()=>{clearTimeout(timer);resolve({name:asset.name,ok:img.naturalWidth===asset.width&&img.naturalHeight===asset.height,width:img.naturalWidth,height:img.naturalHeight})};
      img.onerror=()=>{clearTimeout(timer);resolve({name:asset.name,ok:false,reason:"load error"})};
      img.src=new URL(asset.path+"?v="+asset.sha256.slice(0,12),location.href).href;
     })));
    },expected);
    assert.equal(decoded.length,expected.length,"all catalog assets included");
    assert.deepEqual(decoded.filter(x=>!x.ok),[],"all registered images must decode offline at recorded dimensions");
    console.log("PASS "+decoded.length+" catalog images decoded offline");
   }
   assert.ok(await page.locator("#offlineNotice").isVisible(),"offline notice");
   await page.locator("#next").click();await page.locator(".choice").first().waitFor();
   assert.ok((await page.locator(".progressrow").innerText()).includes("2 / 10"));
   // Real offline rendering of original diagrams, plus all target detail routes at desktop width.
   const diagrams=await page.evaluate(()=>Object.keys(window.EXAMPLE_DIAGRAMS||{}));assert.equal(diagrams.length,100);
   await page.goto(url+"#entry/"+encodeURIComponent("畳"));await page.locator('.example-card[data-object-name="和室の広さ"]').click();await page.locator(".diagram-tatami").waitFor();assert.equal(await page.locator(".diagram-tatami .diagram-cell").count(),6);assert.equal(await page.locator(".object-page .object-photo").count(),0);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"diagram overflow "+width);
   await page.screenshot({path:path.join(target,width+"x"+height+"-tatami-diagram.png"),fullPage:true});
   // Check representative new diagrams while offline at every viewport.
   for(const name of ["公園の場所","代金","料理の量"]){await page.goto(url+"#object/"+encodeURIComponent(name));await page.locator(".diagram-visual").waitFor();assert.ok(await page.locator(".diagram-note").isVisible(),name);assert.equal(await page.locator(".object-page .object-photo").count(),0);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"offline diagram overflow "+name+" "+width);}
   await page.goto(url+"#object/"+encodeURIComponent("フィルムの画面"));await page.locator(".diagram-film-strip").waitFor();assert.equal(await page.locator(".diagram-film-frame").count(),3);
   assert.ok(await page.locator(".diagram-visual").evaluate(el=>el.scrollHeight<=el.clientHeight+1),"film diagram clipping "+width);
   await page.goto(url+"#object/"+encodeURIComponent("定期便"));await page.locator(".diagram-visual").waitFor();assert.equal(await page.locator(".diagram-row").count(),4);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"timetable overflow "+width);
   // People and grouping are not interchangeable: check both counts offline.
   for(const [name,peopleCount,groupCount] of [["親子ペア",4,2],["家庭",5,2],["参加者",4,1]]){
    await page.goto(url+"#object/"+encodeURIComponent(name));await page.locator(".diagram-people-groups").waitFor();
    assert.equal(await page.locator(".diagram-person").count(),peopleCount,name);
    assert.equal(await page.locator(".diagram-people-group").count(),groupCount,name);
    assert.equal(await page.locator(".object-page .object-photo").count(),0,name);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"people diagram overflow "+name+" "+width);
   }
   await page.goto(url+"#object/"+encodeURIComponent("親子ペア"));await page.locator(".diagram-people-groups").waitFor();
   await page.screenshot({path:path.join(target,width+"x"+height+"-people-groups.png"),fullPage:true});
   for(const [name,itemCount,groupCount] of [["箱入り鉛筆",6,2],["外箱入りの商品",8,2],["上下の洋服",4,2],["おかず",3,1]]){
    await page.goto(url+"#object/"+encodeURIComponent(name));await page.locator(".diagram-object-groups").waitFor();
    assert.equal(await page.locator(".diagram-object").count(),itemCount,name);
    assert.equal(await page.locator(".diagram-object-group").count(),groupCount,name);
    assert.equal(await page.locator(".object-page .object-photo").count(),0,name);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"object grouping overflow "+name+" "+width);
    assert.ok(await page.locator(".diagram-visual").evaluate(el=>el.scrollHeight<=el.clientHeight+1),"object grouping clipped "+name);
   }
   await page.goto(url+"#object/"+encodeURIComponent("箱入り鉛筆"));await page.locator(".diagram-object-groups").waitFor();
   await page.screenshot({path:path.join(target,width+"x"+height+"-object-groups.png"),fullPage:true});
   for(const [name,count] of [["涙",2],["光",2],["花火",2],["雷",2],["茶",1],["食べ物のひと口分",2]]){
    await page.goto(url+"#object/"+encodeURIComponent(name));await page.locator(".diagram-object-groups").waitFor();
    assert.equal(await page.locator(".diagram-object").count(),count,name);
    assert.equal(await page.locator(".object-page .object-photo").count(),0,name);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"event diagram overflow "+name+" "+width);
   }
   for(const [name,expectedText] of [["掛け軸","1幅"],["仏像","1体"],["寺院","別のお寺"],["御堂","1宇"]]){
    await page.goto(url+"#object/"+encodeURIComponent(name));await showPhoto();await page.locator(".object-page .object-photo").waitFor();
    await page.waitForFunction(()=>document.querySelector(".object-page .object-photo")?.naturalWidth>0);
    assert.ok((await page.locator(".object-hero").innerText()).includes(expectedText),name);
    assert.ok((await page.locator(".object-hero").innerText()).includes("文化や 歴史"),name);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"cultural reference overflow "+name+" "+width);
   }
   // Verify the current catalog mapping, allowing valid replacements of previously rejected images.
   for(const name of ["巻物","彫刻像","仏堂","神輿","原子炉","お寺","位牌","騎馬","騎手が乗った馬","菅笠","目刺し","神像","編み笠","掛けて使うもの"]){
    const expectedPhoto=await page.evaluate(n=>window.EXAMPLE_PHOTOS[n]||null,name);
    await page.goto(url+"#object/"+encodeURIComponent(name));await showPhoto();await page.locator(".object-page").waitFor();
    const img=page.locator(".object-page .object-photo");assert.equal(await img.count(),expectedPhoto?1:0,"catalog render "+name);
    if(expectedPhoto){assert.equal(await img.getAttribute("src"),"./"+expectedPhoto.path+"?v="+expectedPhoto.sha256.slice(0,12),name);await page.waitForFunction(()=>document.querySelector(".object-page .object-photo")?.naturalWidth>0);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"replacement overflow "+name);}
   }
   for(const [name,phrase] of [["彫刻像","1躯"],["仏堂","1宇"],["騎馬","1騎"],["目刺し","1連"],["神輿","1基"],["神像","1体"],["編み笠","蓋（がい・かい）"],["お寺","1か寺"]]){
    const p=await page.evaluate(n=>window.EXAMPLE_PHOTOS[n]||null,name);if(p?.visualReview!=="passed")continue;
    await page.goto(url+"#object/"+encodeURIComponent(name));await showPhoto();await page.locator(".object-page").waitFor();assert.ok((await page.locator(".object-hero").innerText()).includes(phrase),name);
   }
   for(const [name,count,groups] of [["和本",3,1],["帙に収めた書物",2,1],["巻物",2,2]]){
    await page.goto(url+"#object/"+encodeURIComponent(name));await page.locator(".diagram-object-groups").waitFor();
    assert.equal(await page.locator(".diagram-object").count(),count,name);assert.equal(await page.locator(".diagram-object-group").count(),groups,name);
    assert.equal(await page.locator(".object-page .object-photo").count(),0,name);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"book grouping overflow "+name+" "+width);
   }
   const texts=await page.evaluate(()=>Object.keys(window.EXAMPLE_TEXTS||{}));assert.equal(texts.length,45);
   await page.goto(url+"#entry/"+encodeURIComponent("字"));await page.locator('.example-card[data-object-name="漢字"]').click();await page.locator(".object-page .text-example-glyphs").waitFor();assert.equal(await page.locator(".text-example-glyph").count(),3);assert.equal(await page.locator(".object-page .object-photo").count(),0);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"text example overflow "+width);
   await page.screenshot({path:path.join(target,width+"x"+height+"-text-glyphs.png"),fullPage:true});
   await page.goto(url+"#object/"+encodeURIComponent("短歌"));await page.locator(".text-example-layout-poem").waitFor();assert.deepEqual(await page.locator(".text-example-mora").allTextContents(),["5","7","5","7","7"]);assert.ok(await page.locator(".text-example-note").isVisible());
   await page.screenshot({path:path.join(target,width+"x"+height+"-text-tanka.png"),fullPage:true});
   await page.goto(url+"#object/"+encodeURIComponent("漫画の巻"));await page.locator(".text-example-layout-volumes").waitFor();assert.equal(await page.locator(".text-example-sheet").count(),2);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"volumes overflow "+width);
   await page.goto(url+"#object/"+encodeURIComponent("名簿の人数"));await page.locator(".text-example-layout-lines").waitFor();assert.equal(await page.locator(".text-example-line").count(),3);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"fictional roster overflow "+width);
   await page.goto(url+"#object/"+encodeURIComponent("神様"));await page.locator(".text-example-layout-story").waitFor();assert.ok((await page.locator(".text-example-visual").innerText()).includes("二柱（ふたはしら）"));assert.equal(await page.locator(".object-page .object-photo").count(),0);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"fictional language example overflow "+width);
   if(width===1440){for(const name of texts){await page.goto(url+"#object/"+encodeURIComponent(name));await page.locator(".text-example-visual").waitFor();assert.ok(await page.locator(".text-example-note").isVisible(),name);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"text example "+name);assert.ok(await page.locator(".text-example-visual").evaluate(el=>el.scrollHeight<=el.clientHeight+1),"text example clipped "+name);}}
   if(width===1440){for(const name of diagrams){await page.goto(url+"#object/"+encodeURIComponent(name));await page.locator(".diagram-visual").waitFor();assert.ok(await page.locator(".diagram-note").isVisible(),name);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"diagram "+name);}}
   await page.goto(url+"#scene/1");await page.locator('.scene-choice[data-scene-index="0"]').click();
   await page.locator('.scene-focus-art .generated-art[src*="/grapeSingle.webp?v="]').waitFor();
   await page.locator('.scene-choice[data-scene-index="1"]').click();await page.locator('.scene-focus-art .generated-art[src*="/grapes.webp?v="]').waitFor();

   assert.equal(await page.locator(".scene-focus-art .scene-reference").getAttribute("data-scene-ref"),"ブドウ");
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"offline scene photo overflow "+width);
   await page.screenshot({path:path.join(target,width+"x"+height+"-scene-photo.png"),fullPage:true});
   await page.goto(url+"#book");await page.locator(".counter-list summary").click();await page.locator(".entry").first().waitFor();assert.equal(await page.locator(".entry").count(),148);
   await page.goto(url+"#entry/"+encodeURIComponent("本"));await page.locator(".example-card").first().waitFor();assert.equal(await page.locator(".example-card").count(),33);assert.equal(await page.locator(".example-card .object-photo,.example-card[data-name-only],.example-card .object-thumb-illustration").count(),33);await page.locator(".example-card .object-photo").evaluateAll(nodes=>nodes.forEach(n=>n.loading="eager"));await page.waitForFunction(()=>Array.from(document.querySelectorAll(".example-card .object-photo")).every(n=>n.complete&&n.naturalWidth>0));
   await page.locator('.example-card[data-object-name="鉛筆"]').click();await page.locator(".object-page").waitFor();if(await page.locator(".object-page .object-photo").count())await page.waitForFunction(()=>document.querySelector(".object-page .object-photo")?.naturalWidth>0);
   await page.goto(url+"#compare");await page.locator(".more-play summary").click();await page.locator(".comparecard").first().waitFor();assert.equal(await page.locator(".comparecard").count(),35);
   const udon=page.locator(".comparecard").filter({hasText:"乾麺とゆで麺"}).locator(".scene").filter({hasText:"ゆで麺のまとまり"}).locator('img.generated-art[src^="./assets/illustrations/noodles.webp?v="]');
   await udon.scrollIntoViewIfNeeded();
   assert.equal(await udon.evaluate(async img=>{await img.decode();return img.naturalWidth}),480);
   await page.goto(url+"#scene/0");await page.locator(".scene-choice[data-scene-index='1']").click();await page.locator("#sceneReveal").click();await page.locator("#sceneAnswer").waitFor();
   assert.ok((await page.locator(".scene-progress").innerText()).includes("3 / 87"));
   await page.goto(url+"#mission");await page.locator(".mission-card").first().waitFor();await page.waitForFunction(()=>Array.from(document.querySelectorAll(".mission-card .generated-art")).every(i=>i.complete&&i.naturalWidth===480&&i.parentElement.classList.contains("art-loaded")));assert.ok((await page.locator(".mission-progress").innerText()).includes("1 / 18"));await page.goto(url+"#mission/shoes");await page.locator("#missionReveal").click();await page.locator("#missionDone").click();await page.locator(".mission-finish").waitFor();assert.ok((await page.locator(".mission-finish").innerText()).includes("2 / 18"));
   await page.goto(url+"#play");
   for(let i=1;i<10;i++){await page.locator(".choice").first().click();await page.locator("#next").click()}
   await page.locator(".result-score").waitFor();
   await page.goto(url+"#record");await page.locator(".recordrow").first().waitFor();assert.ok(await page.locator(".recordrow").count()>=1);
   // Deterministic photo question, separate from the preceding normal ten-question run.
   await page.evaluate(()=>{const t=window.KAZOEKATA_TEST;t.start(1,[t.pools[1].find(q=>q.id==="b0")]);});
   await page.locator('.quiz-picture[data-quiz-ref="鉛筆"] .quiz-illustration').waitFor();
   await page.waitForFunction(()=>document.querySelector(".quiz-illustration")?.naturalWidth===480);
   assert.equal(await page.locator(".quiz-ref-img,.quiz-photo-caption,[data-photo-key],.quizart svg").count(),0);


   assert.equal(await page.locator(".quiz-object-link").count(),0);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"photo quiz overflow "+width);
   await page.screenshot({path:path.join(target,width+"x"+height+"-photo-quiz.png"),fullPage:true});
   const correctIndex=await page.evaluate(()=>{const s=window.KAZOEKATA_TEST.getSession(),q=s.questions[0];return q.choices.indexOf(q.correct)});
   await page.locator('.choice[data-answer="'+correctIndex+'"]').click();await page.locator(".quiz-object-link").click();
   await page.locator(".object-page").waitFor();await showPhoto();await page.locator(".object-page .photo-loaded").waitFor();
   await page.locator(".object-quiz-return").click();await page.locator("#next").waitFor();
   assert.equal(await page.evaluate(()=>window.KAZOEKATA_TEST.getSession().score),1);await page.reload();await page.locator("#next").waitFor();
   assert.equal(await page.evaluate(()=>{const s=window.KAZOEKATA_TEST.getSession();return s.questions[s.index].id==="b0"&&s.chosen===s.questions[s.index].correct&&s.score===1}),true);


   await page.locator("#next").click();await page.locator(".result-score").waitFor();
   // Verify the shortened beginner display and the photo-backed mistake review without changing question data.
   await page.evaluate(()=>{const t=window.KAZOEKATA_TEST;t.start(1,[t.pools[1].find(q=>q.id==="b0")]);});
   await page.locator(".quiz-topic").waitFor();assert.equal(await page.locator(".quiz-topic").innerText(),"えんぴつ");
   assert.ok(await page.locator(".quiz-ask").isVisible());
   const wrongIndex=await page.evaluate(()=>{const s=window.KAZOEKATA_TEST.getSession(),q=s.questions[0];return q.choices.findIndex(a=>a!==q.correct)});
   await page.locator('.choice[data-answer="'+wrongIndex+'"]').click();await page.locator(".quiz-answer-reading").waitFor();
   assert.ok((await page.locator(".quiz-answer-reading").innerText()).includes("いっぽん"));
   await page.locator("#next").click();await page.locator(".mistake-photo-card").waitFor();
   assert.ok(await page.locator(".mistake-photo-card").evaluate(el=>el.getBoundingClientRect().height>=48));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"review card overflow "+width);
   await page.screenshot({path:path.join(target,width+"x"+height+"-photo-review.png"),fullPage:true});
   const completedReview=await page.evaluate(()=>({record:localStorage.getItem("kazoekata-record-v1"),review:localStorage.getItem("kazoekata-review-v1")}));
   await page.reload();await page.locator(".mistake-photo-card").waitFor();
   assert.equal(await page.locator(".result-score").innerText(),"0 / 1","completed result restores offline");
   assert.deepEqual(await page.evaluate(()=>window.KAZOEKATA_TEST.getSummary().wrong.map(q=>q.id)),["b0"]);
   await page.locator(".mistake-photo-card").scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>document.querySelector(".mistake-photo-card .generated-art")?.naturalWidth>0);
   await page.locator(".mistake-photo-card").click();await page.locator(".object-page").waitFor();assert.equal(await page.locator(".breadcrumb").getAttribute("href"),"#result");
   await page.reload();await page.locator(".object-page").waitFor();
   assert.equal(await page.locator(".breadcrumb").getAttribute("href"),"#result","photo detail retains its review return after reload");
   await page.locator(".breadcrumb").click();await page.locator("#retryWrong").waitFor();assert.equal(await page.evaluate(()=>window.KAZOEKATA_TEST.getSummary().wrong.length),1);
   assert.deepEqual(await page.evaluate(()=>({record:localStorage.getItem("kazoekata-record-v1"),review:localStorage.getItem("kazoekata-review-v1")})),completedReview,"opening saved results does not record another attempt");
   await page.locator("#retryWrong").click();await page.locator(".quiz-topic").waitFor();assert.equal(await page.locator(".quiz-topic").innerText(),"えんぴつ");
   // A repeated miss stays one pending question, ready for the persistent review entry points.
   const retryMiss=await page.evaluate(()=>{const s=window.KAZOEKATA_TEST.getSession(),q=s.questions[s.index];return q.choices.findIndex(a=>a!==q.correct)});
   await page.locator('.choice[data-answer="'+retryMiss+'"]').click();await page.locator("#next").click();await page.locator(".result-score").waitFor();
   const pendingReview=await page.evaluate(()=>window.KAZOEKATA_TEST.getReview());
   assert.equal(pendingReview.pending[1].filter(id=>id==="b0").length,1);
   for(const route of ["home","quiz","record"]){
    await page.goto(url+"#"+route);if(route==="home")await page.locator(".more-play summary").click();const reviewLink=page.locator('.review-link[href="#review"]').first();await reviewLink.waitFor();
    assert.ok(await reviewLink.evaluate(el=>el.getBoundingClientRect().height>=48),"review entry target "+route+" "+width);
    await reviewLink.click();await page.locator(".review-menu").waitFor();assert.ok(page.url().endsWith("#review"));
   }
   await page.reload();await page.locator(".review-menu").waitFor();
   assert.deepEqual(await page.evaluate(()=>window.KAZOEKATA_TEST.getReview()),pendingReview,"pending review survives offline navigation and reload");
   assert.equal(await page.locator(".review-level-card").count(),3);
   assert.ok((await page.locator(".review-total").innerText()).includes(String(pendingReview.total)));
   const reviewBoxes=await page.locator("[data-review-start]").evaluateAll(nodes=>nodes.map(n=>({w:n.getBoundingClientRect().width,h:n.getBoundingClientRect().height})));
   assert.equal(reviewBoxes.length,3);assert.ok(reviewBoxes.every(b=>b.w>=47.5&&b.h>=47.5),"saved review touch targets "+width);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"saved review overflow "+width);
   await page.screenshot({path:path.join(target,width+"x"+height+"-saved-review.png"),fullPage:true});
   // Study cards explain saved misses without changing any learning record or starting a quiz.
   const beforeStudy=await learningSnapshot(page);
   await page.locator('.review-notebook-link[href="#review/1"]').click();await page.locator(".review-study-card").waitFor();
   assert.equal(await page.locator(".review-study-card").getAttribute("data-review-question"),pendingReview.pending[1][0]);
   if(pendingReview.pending[1].length>1){
    await page.locator(".review-study-next").click();await page.locator('.review-study-card[data-review-question="'+pendingReview.pending[1][1]+'"]').waitFor();
    await page.locator(".review-study-prev").click();await page.locator('.review-study-card[data-review-question="'+pendingReview.pending[1][0]+'"]').waitFor();
   }
   await page.goto(url+"#review/1/b0");await page.locator('.review-study-card[data-review-question="b0"]').waitFor();
   assert.ok((await page.locator(".review-study-answer").innerText()).includes("いっぽん"),"study card shows the answer immediately");
   assert.equal(await page.locator(".choice").count(),0,"study card is not an unanswered quiz");
   assert.ok((await page.locator(".review-study-note").innerText()).includes("細く長い物"));
   await page.waitForFunction(()=>document.querySelector(".review-study .quizart .quiz-illustration")?.naturalWidth>0);
   const studyBoxes=await page.locator(".review-study-object,.review-study-counter,.review-study-lab,a.review-study-prev[href],a.review-study-next[href]").evaluateAll(nodes=>nodes.map(n=>({w:n.getBoundingClientRect().width,h:n.getBoundingClientRect().height})));
   assert.ok(studyBoxes.length>=3&&studyBoxes.every(b=>b.w>=47.5&&b.h>=47.5),"study card targets "+width);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"study card overflow "+width);
   await page.screenshot({path:path.join(target,width+"x"+height+"-review-study.png"),fullPage:true});
   await page.reload();await page.locator('.review-study-card[data-review-question="b0"]').waitFor();
   for(const [link,content] of [[".review-study-object",".object-page"],[".review-study-counter",".detail"],[".review-study-lab",".reading-lab"]]){
    await page.locator(link).click();await page.locator(content).waitFor();
    assert.equal(await page.locator(".review-study-return").getAttribute("href"),"#review/1/b0","related page returns to its exact study card");
    await page.reload();await page.locator(content).waitFor();
    assert.equal(await page.locator(".review-study-return").getAttribute("href"),"#review/1/b0","related return survives offline reload");
    assert.ok(await page.locator(".review-study-return").evaluate(el=>el.getBoundingClientRect().height>=48),"study return target "+link+" "+width);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"study related page overflow "+link+" "+width);
    if(link===".review-study-lab"){
     assert.deepEqual(await page.evaluate(()=>window.KAZOEKATA_TEST.getLab()),{label:"本",number:1});
     await page.locator('.lab-number[data-lab-number="6"]').click();
     assert.equal(await page.locator('.lab-number[data-lab-number="6"]').getAttribute("aria-pressed"),"true");
     assert.equal(await page.locator(".lab-reading").innerText(),"ろっぽん","lab number selection is not reset by rendering its study route");
     await page.locator('.reading-lab .quizactions a[href^="#entry/'+encodeURIComponent("本")+'"]').click();await page.locator(".detail").waitFor();
    }else if(link===".review-study-object"){
     await page.locator('.object-counter-card[href^="#entry/'+encodeURIComponent("本")+'"]').click();await page.locator(".detail").waitFor();
    }else{
     await page.locator('.example-card[data-object-name="鉛筆"]').click();await page.locator(".object-page").waitFor();
    }
    assert.equal(await page.locator(".review-study-return").getAttribute("href"),"#review/1/b0","secondary related links keep the original study card "+link);
    await page.locator(".review-study-return").click();await page.locator('.review-study-card[data-review-question="b0"]').waitFor();
   }
   assert.deepEqual(await learningSnapshot(page),beforeStudy,"studying and following related pages never changes stored or active learning data");
   await page.goto(url+"#review");await page.locator(".review-menu").waitFor();
   // The earlier random ten-question run can leave ten other misses: finish at most two batches.
   for(let batch=0;batch<2;batch++){
    const pending=await page.evaluate(()=>window.KAZOEKATA_TEST.getReview().pending[1]);if(!pending.length)break;
    await page.locator('[data-review-start="1"]').click();await page.locator(".choice").first().waitFor();
    const reviewIds=await page.evaluate(()=>window.KAZOEKATA_TEST.getSession().questions.map(q=>q.id));
    assert.ok(reviewIds.length>=1&&reviewIds.length<=10&&reviewIds.every(id=>pending.includes(id)),"review uses pending questions in bounded batches");
    assert.equal(await page.evaluate(()=>window.KAZOEKATA_TEST.getSession().retry),true);
    if(batch===0){
     const answer=await page.evaluate(()=>{const s=window.KAZOEKATA_TEST.getSession(),q=s.questions[s.index];return q.choices.indexOf(q.correct)});
     await page.locator('.choice[data-answer="'+answer+'"]').click();await page.locator("#next").waitFor();
     const paused=await page.evaluate(()=>({session:localStorage.getItem("kazoekata-session-v2"),review:localStorage.getItem("kazoekata-review-v1")}));
     assert.deepEqual(await page.evaluate(()=>window.KAZOEKATA_TEST.getReview().pending[1]),pending,"partial quiz does not clear pending questions");
     await page.locator("#quit").click();await page.locator('.review-link[href="#review"]').click();await page.locator(".review-menu").waitFor();
     assert.ok(await page.locator("[data-review-start]").evaluateAll(nodes=>nodes.every(n=>n.disabled)),"pending quiz prevents review replacement");
     const activeStudy=await learningSnapshot(page);
     await page.locator('.review-notebook-link[href="#review/1"]').click();await page.locator(".review-study-card").waitFor();
     assert.ok(await page.locator('[data-review-start="1"]').isDisabled(),"ongoing quiz still allows study without replacement");
     await page.reload();await page.locator(".review-study-card").waitFor();
     assert.deepEqual(await learningSnapshot(page),activeStudy,"study reload preserves the ongoing quiz and latest result");
     await page.goto(url+"#review");await page.locator(".review-menu").waitFor();
     await page.locator('.review-latest[href="#result"]').click();await page.locator(".mistake-photo-card").waitFor();
     assert.equal(await page.locator("#retryWrong").isDisabled(),true,"saved result cannot replace an ongoing quiz");
     await page.reload();await page.locator(".result-score").waitFor();assert.equal(await page.locator("#retryWrong").isDisabled(),true);
     assert.deepEqual(await page.evaluate(()=>({session:localStorage.getItem("kazoekata-session-v2"),review:localStorage.getItem("kazoekata-review-v1")})),paused,"viewing previous results leaves the active quiz and review data untouched");
     assert.deepEqual(await page.evaluate(()=>window.KAZOEKATA_TEST.getSession().questions.map(q=>q.id)),reviewIds,"active quiz is restored alongside the saved result");
     await page.goto(url+"#review");await page.locator('.resume-strip a[href="#play"]').click();await page.locator("#next").waitFor();
    }
    while(await page.evaluate(()=>!!window.KAZOEKATA_TEST.getSession())){
     const answer=await page.evaluate(()=>{const s=window.KAZOEKATA_TEST.getSession(),q=s.questions[s.index];return s.chosen===null?q.choices.indexOf(q.correct):null});
     if(answer!==null)await page.locator('.choice[data-answer="'+answer+'"]').click();
     await page.locator("#next").click();
    }
    await page.locator(".result-score").waitFor();
    assert.ok(await page.evaluate(ids=>ids.every(id=>!window.KAZOEKATA_TEST.getReview().pending[1].includes(id)),reviewIds),"completed correct answers leave the pending list");
    await page.goto(url+"#review");await page.locator(".review-menu").waitFor();
   }
   await page.reload();await page.locator(".review-menu").waitFor();
   const reviewed=await page.evaluate(()=>window.KAZOEKATA_TEST.getReview());
   assert.equal(reviewed.pending[1].length,0,"all level-one pending questions are cleared after successful review");
   assert.ok(!reviewed.pending[1].includes("b0"),"pencil question stays cleared after reload");
   assert.deepEqual(reviewed.pending[2],pendingReview.pending[2]);assert.deepEqual(reviewed.pending[3],pendingReview.pending[3]);
   assert.equal(await page.locator('[data-review-start="1"]').isDisabled(),true);assert.ok(await page.locator(".review-latest").isVisible());
   await page.goto(url+"#review/1/b0");await page.locator(".review-study-empty").waitFor();
   assert.equal(await page.locator(".review-study-card").count(),0,"a resolved question is not shown as a pending study card");
   await page.evaluate(()=>{const t=window.KAZOEKATA_TEST;t.start(2,[t.pools[2].find(q=>q.id==="r0")]);});
   await page.locator(".question").waitFor();assert.equal(await page.locator(".quiz-ref-img").count(),0);
   await page.goto(url+"#sample");await page.locator(".sample-sheet").first().waitFor();assert.equal(await page.locator(".sample-sheet").count(),3);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"sample overflow "+width);
   if(width===1440){await page.emulateMedia({media:"print"});assert.equal(await page.locator(".sample-toolbar").isVisible(),false);const pdf=await page.pdf({path:path.join(target,"learning-pack-sample.pdf"),preferCSSPageSize:true,printBackground:true});assert.equal((pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)||[]).length,3,"A4 sample page count");await page.emulateMedia({media:"screen"})}
   await context.close();console.log("PASS "+width+"x"+height+" offline and layout");
  }}));
  // An isolated browser profile supplies older misses, a different latest result, and more than ten cards.
  const studyContext=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:"block"});
  try{
   const study=await studyContext.newPage();study.on("pageerror",e=>errors.push(e.message));
   await study.goto(url+"#review");await study.locator(".review-menu").waitFor();
   const olderIds=await study.evaluate(()=>{
    const t=window.KAZOEKATA_TEST,ids=t.pools[1].slice(0,12).map(q=>q.id),latest=t.pools[3].find(q=>q.id==="a36");
    localStorage.setItem("kazoekata-review-v1",JSON.stringify({version:1,pending:{1:ids,2:["r0","r23"],3:["a36"]},latest:{level:3,questions:[{id:latest.id,answer:latest.choices.find(a=>a!==latest.correct)}],date:new Date().toISOString(),retry:false}}));
    return ids;
   });
   await study.reload();await study.locator(".review-menu").waitFor();
   const baseline=await learningSnapshot(study);assert.deepEqual(baseline.summary.wrong.map(q=>q.id),["a36"]);
   assert.equal(baseline.storage["kazoekata-seen-v1"],undefined,"fixture starts without any seen-counter record");
   await study.locator('.review-notebook-link[href="#review/1"]').click();await study.locator('.review-study-card[data-review-question="'+olderIds[0]+'"]').waitFor();
   for(const id of olderIds.slice(1)){
    await study.locator(".review-study-next").click();await study.locator('.review-study-card[data-review-question="'+id+'"]').waitFor();
   }
   assert.equal(await study.locator(".review-study-next").count(),0,"the twelfth card is reachable without starting a new quiz");
   await study.locator(".review-study-prev").click();await study.locator('.review-study-card[data-review-question="'+olderIds[10]+'"]').waitFor();
   await study.goto(url+"#review/1/b0");await study.locator(".review-study-counter").click();await study.locator(".detail").waitFor();
   await study.reload();await study.locator('.review-study-return[href="#review/1/b0"]').click();await study.locator('.review-study-card[data-review-question="b0"]').waitFor();
   assert.deepEqual(await learningSnapshot(study),baseline,"an older card and its dictionary do not change seen counters or the newer result");
   await study.goto(url+"#review/2/r23");await study.locator('.review-study-card[data-review-question="r23"]').waitFor();
   assert.equal(await study.locator(".review-study-reading").innerText(),"とお");
   assert.equal(await study.locator(".quiz-ref-img").count(),0,"reading study cards do not imply a photographed quantity");
   await study.locator(".review-study-lab").click();await study.locator(".reading-lab").waitFor();
   assert.deepEqual(await study.evaluate(()=>window.KAZOEKATA_TEST.getLab()),{label:"つ",number:10});
   assert.equal(await study.locator(".lab-written").innerText(),"10","ten with the general counter has no つ suffix");
   assert.equal(await study.locator(".lab-reading").innerText(),"とお");
   await study.reload();await study.locator(".reading-lab").waitFor();
   assert.equal(await study.locator(".lab-written").innerText(),"10");
   await study.locator('.lab-number[data-lab-number="6"]').click();assert.equal(await study.locator(".lab-reading").innerText(),"むっつ");
   await study.locator('.lab-counter[data-lab-label="本"]').click();
   assert.deepEqual(await study.evaluate(()=>window.KAZOEKATA_TEST.getLab()),{label:"本",number:6},"both selections remain editable on a study-linked lab route");
   assert.equal(await study.locator(".lab-reading").innerText(),"ろっぽん");
   await study.locator('.review-study-return[href="#review/2/r23"]').click();await study.locator('.review-study-card[data-review-question="r23"]').waitFor();
   await study.goto(url+"#review/3/a36");await study.locator('.review-study-card[data-review-question="a36"]').waitFor();
   assert.equal(await study.locator(".review-study-reading").innerText(),"ついたち","advanced reading questions retain their reading answer");
   assert.equal(await study.locator(".review-study-counter,.review-study-lab,.quiz-ref-img").count(),0,"date reading is not treated as a counter or an unrelated lab exercise");
   for(const route of ["review/2/b0","review/1/missing","review/1/%E0%A4"]){
    await study.goto(url+"#"+route);await study.locator(".review-study-empty").waitFor();
    assert.equal(await study.locator(".review-study-card").count(),0,"invalid study route "+route);
   }
   assert.deepEqual(await learningSnapshot(study),baseline,"all study routes remain read-only, including invalid links");
   console.log("PASS study cards beyond ten, reading targets, and read-only navigation");
  }finally{await studyContext.close()}
  // Short practice is tested separately from the existing ten-question and review paths.
  for(const width of [320,1440]){
   const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:"block"});
   try{
    const p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));
    await p.goto(url+"#quiz");
    await p.locator(".short-practice").waitFor();
    assert.equal(await p.locator(".short-practice-button").count(),6);
    assert.equal(await p.locator(".level-action").count(),3);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"short practice overflow "+width);
    assert.ok(await p.locator(".short-practice-button").evaluateAll(nodes=>nodes.every(n=>n.getBoundingClientRect().height>=48)),"large short practice targets");
    await p.locator('.short-practice-button[data-start="1"][data-count="3"]').click();
    await p.locator(".choice").first().waitFor();
    assert.equal(await p.evaluate(()=>window.KAZOEKATA_TEST.getSession().questions.length),3);
    const wrong=await p.evaluate(()=>{const q=window.KAZOEKATA_TEST.getSession().questions[0];return {id:q.id,index:q.choices.findIndex(a=>a!==q.correct)}});
    await p.locator('.choice[data-answer="'+wrong.index+'"]').click();
    await p.locator("#next").waitFor();
    const paused=await p.evaluate(()=>localStorage.getItem("kazoekata-session-v2"));
    await p.locator("#quit").click();
    await p.locator(".short-practice").waitFor();
    p.once("dialog",d=>d.dismiss());
    await p.locator('.short-practice-button[data-start="2"][data-count="5"]').click();
    assert.equal(await p.evaluate(()=>localStorage.getItem("kazoekata-session-v2")),paused,"cancelled replacement preserves short session");
    await p.reload();
    await p.locator('.resume-strip a[href="#play"]').click();
    await p.locator("#next").waitFor();
    while(await p.evaluate(()=>!!window.KAZOEKATA_TEST.getSession())){
     const answer=await p.evaluate(()=>{const s=window.KAZOEKATA_TEST.getSession(),q=s.questions[s.index];return s.chosen===null?q.choices.indexOf(q.correct):null});
     if(answer!==null)await p.locator('.choice[data-answer="'+answer+'"]').click();
     await p.locator("#next").click();
    }
    await p.locator(".result-score").waitFor();assert.equal(await p.locator(".result-score").innerText(),"2 / 3");
    assert.ok(await p.evaluate(id=>window.KAZOEKATA_TEST.getReview().pending[1].includes(id),wrong.id));
    await p.locator('.result-actions button[data-start="1"][data-count="3"]').waitFor();
    await p.goto(url+"#quiz");
    await p.locator('.short-practice-button[data-start="2"][data-count="5"]').click();
    await p.locator(".choice").first().waitFor();
    assert.equal(await p.evaluate(()=>window.KAZOEKATA_TEST.getSession().questions.length),5);
    console.log("PASS short practice start, resume, review and layout "+width);
   }finally{await context.close()}
  }
  // Counter-focused review: real pending IDs, read-only preview, resume, and completion.
  for(const width of [320,1440]){
   const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:"block"});
   try{
    const p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));
    await p.goto(url+"#review");
    await p.evaluate(()=>localStorage.setItem("kazoekata-review-v1",JSON.stringify({version:1,pending:{1:["b0","b17","b1"],2:["r0","r2"],3:["a36"]},latest:null})));
    await p.reload();
    await p.locator(".focus-review").waitFor();
    assert.equal(await p.locator(".focus-card").count(),4);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"focus review overflow "+width);
    assert.ok(await p.locator(".focus-start").evaluateAll(nodes=>nodes.every(n=>n.getBoundingClientRect().height>=48)));
    const card=p.locator('.focus-card[data-focus-card="1-本"]');
    const before=await learningSnapshot(p);
    await card.locator(".focus-study-link").click();await p.locator('.review-study-card[data-review-question="b0"]').waitFor();
    await p.goto(url+"#review");await p.locator(".focus-review").waitFor();
    assert.deepEqual(await learningSnapshot(p),before,"focus study link is read-only");
    await card.locator(".focus-start").click();await p.locator(".choice").first().waitFor();
    assert.deepEqual(await p.evaluate(()=>window.KAZOEKATA_TEST.getSession().questions.map(q=>q.id)),["b0","b17"]);
    const answer=()=>p.evaluate(()=>{const s=window.KAZOEKATA_TEST.getSession(),q=s.questions[s.index];return q.choices.indexOf(q.correct)});
    await p.locator('.choice[data-answer="'+await answer()+'"]').click();await p.locator("#next").click();
    await p.locator(".choice").first().waitFor();await p.locator("#quit").click();
    await p.goto(url+"#review");await p.locator(".focus-review").waitFor();
    assert.ok(await p.locator(".focus-start").evaluateAll(nodes=>nodes.every(n=>n.disabled)));
    await p.reload();await p.locator('.resume-strip a[href="#play"]').click();await p.locator(".choice").first().waitFor();
    assert.equal(await p.evaluate(()=>window.KAZOEKATA_TEST.getSession().index),1);
    await p.locator('.choice[data-answer="'+await answer()+'"]').click();await p.locator("#next").click();
    await p.locator(".result-score").waitFor();assert.equal(await p.locator(".result-score").innerText(),"2 / 2");
    await p.goto(url+"#review");await p.locator(".focus-review").waitFor();
    assert.equal(await card.count(),0);
    assert.deepEqual(await p.evaluate(()=>window.KAZOEKATA_TEST.getReview().pending),{1:["b1"],2:["r0","r2"],3:["a36"]});
    console.log("PASS counter focus review grouping, resume and layout "+width);
   }finally{await context.close()}
  }
  // Added learning activities are verified at both narrow and desktop widths.
  for(const width of [320,1440]){
   const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:"block"});
   try{
    const p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));
    await p.goto(url+"#reading");await p.locator("#labPredict").click();
    assert.equal(await p.locator(".lab-reading").count(),0);assert.equal(await p.locator(".lab-strip").count(),0);
    await p.locator("#labReveal").click();assert.equal(await p.locator(".lab-reading").innerText(),"いっぽん");
    assert.ok(await p.locator(".lab-slow").isVisible());
    await p.locator('.lab-number[data-lab-number="3"]').click();assert.equal(await p.locator(".lab-reading").count(),0);
    await p.locator("#labReveal").click();assert.equal(await p.locator(".lab-reading").innerText(),"さんぼん");
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"lab prediction overflow "+width);
    await p.goto(url+"#compare-game");await p.locator(".game-theme-card").first().waitFor();assert.equal(await p.locator(".game-theme-card").count(),35);
    await p.locator('a[href="#compare-game/1"]').click();await p.locator(".game-choice").first().waitFor();
    for(let j=0;j<2;j++){
     const i=await p.evaluate(()=>{const t=window.KAZOEKATA_TEST,g=t.getGame().state;return g.options.indexOf(t.comparisons[g.theme].scenes[g.index].label)});
     await p.locator('.game-choice[data-game-choice="'+i+'"]').click();await p.locator(".game-feedback").waitFor();
     assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"game overflow "+width);
     await p.locator("#gameNext").click();
    }
    assert.equal(await p.locator(".game-result").innerText(),"2 / 2 もん");
    await p.goto(url+"#compare-game/6");await p.locator(".game-choice").first().waitFor();
    const chooseLabel=async label=>{const index=await p.evaluate(label=>window.KAZOEKATA_TEST.getGame().state.options.indexOf(label),label);assert.ok(index>=0);await p.locator('.game-choice[data-game-choice="'+index+'"]').click();await p.locator(".game-feedback").waitFor();};
    await chooseLabel("枚");await p.locator("#gameNext").click();await chooseLabel("双");assert.ok((await p.locator(".game-feedback").innerText()).includes("その かぞえかたも つかえるよ"));await p.locator("#gameNext").click();await chooseLabel("組");await p.locator("#gameNext").click();assert.equal(await p.locator(".game-result").innerText(),"3 / 3 もん");
    await p.goto(url+"#compare-game/34");await p.locator(".game-choice").first().waitFor();await chooseLabel("把");assert.ok(await p.locator(".game-right").count()>=2);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"expanded game overflow "+width);

    await p.goto(url+"#mission");await p.locator(".mission-card").first().waitFor();assert.equal(await p.locator(".mission-card").count(),18);
    await p.locator('a[href="#mission/notebook"]').click();await p.locator("#missionReveal").click();await p.locator("#missionDone").click();
    await p.goto(url+"#mission");await p.locator("#missionFilter").click();assert.equal(await p.locator(".mission-card").count(),17);
    await p.goto(url+"#record");await p.locator(".learning-dashboard").waitFor();assert.ok((await p.locator(".learning-dashboard").innerText()).includes("ばめんクイズ 6 / 87"));
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"learning dashboard overflow "+width);
    await p.reload();assert.ok((await p.locator(".learning-dashboard").innerText()).includes("ばめんクイズ 6 / 87"));
    console.log("PASS phases 57–60 reading, game, missions and records "+width);
   }finally{await context.close()}
  }
  // Phase 61–62: visual gallery and worksheet, including PDF page count.
  for(const width of [320,1440]){
   const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:"block"});
   try{
    const p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));
    await p.goto(url+"#book");await p.locator("#galleryToggle").waitFor();
    assert.ok(await p.locator(".visual-gallery").count()>0);
    await p.locator("#search").fill("えんぴつ");
    const card=p.locator('.object-search-results .example-card[data-object-name="鉛筆"]');await card.waitFor();
    assert.ok(await card.locator(".object-thumb").evaluate(n=>n.getBoundingClientRect().height>=90));
    await p.locator("#galleryToggle").click();assert.equal(await p.locator(".visual-gallery").count(),0);
    assert.equal(await p.locator("#search").inputValue(),"えんぴつ");await p.locator("#galleryToggle").click();
    await card.waitFor();assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await p.goto(url+"#worksheet");await p.locator(".worksheet-sheet").first().waitFor();
    assert.equal(await p.locator(".worksheet-sheet").count(),2);
    const before=await learningSnapshot(p);
    const ids=[];
    for(let band=0;band<3;band++){
     await p.locator('[data-worksheet-band="'+band+'"]').click();
     assert.equal(await p.locator(".worksheet-question").count(),6);
     assert.equal(await p.locator(".worksheet-answer").count(),6);
     ids.push(...await p.locator(".worksheet-question").evaluateAll(nodes=>nodes.map(n=>n.dataset.missionId)));
     assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"worksheet overflow "+width);
     if(width===1440){
      await p.locator("#worksheetMono").click();await p.locator(".worksheet-mono").waitFor();
      await p.emulateMedia({media:"print"});assert.equal(await p.locator(".worksheet-toolbar").isVisible(),false);
      const pdf=await p.pdf({path:path.join(target,"worksheet-"+band+"-mono.pdf"),preferCSSPageSize:true,printBackground:true});
      assert.equal((pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)||[]).length,2,"worksheet monochrome page count "+band);
      await p.emulateMedia({media:"screen"});await p.locator("#worksheetMono").click();
      await p.emulateMedia({media:"print"});
      const color=await p.pdf({path:path.join(target,"worksheet-"+band+"-color.pdf"),preferCSSPageSize:true,printBackground:true});
      assert.equal((color.toString("latin1").match(/\/Type\s*\/Page\b/g)||[]).length,2,"worksheet color page count "+band);
      await p.emulateMedia({media:"screen"});
     }
    }
    assert.equal(new Set(ids).size,18);
    await p.waitForFunction(()=>document.querySelector(".worksheet-qr img")?.naturalWidth>0);
    assert.deepEqual(await learningSnapshot(p),before,"print preview leaves storage untouched");
    console.log("PASS Phase 61–62 gallery, worksheet and records "+width);
   }finally{await context.close()}
  }

  // Comparison games use matched generated pairs; existing photo browsing remains available.
  const pairContext=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
  try{
   const p=await pairContext.newPage();p.on("pageerror",e=>errors.push(e.message));
   for(const [theme,first,second] of [[1,"grapeSingle","grapes"],[2,"banana","bananaBunch"],[4,"shoes","shoe"],[5,"chopstick","chopsticks"]]){
    await p.goto(url+"#compare-game/"+theme);const sel=id=>'.game-prompt .generated-art[src^="./assets/illustrations/'+id+'.webp?v="]';
    await p.locator(sel(first)).waitFor({state:"attached"});
    await p.waitForFunction(id=>document.querySelector('.game-prompt .generated-art')?.naturalWidth===480&&document.querySelector('.game-prompt .generated-art')?.getAttribute("src").includes("/"+id+".webp?v="),first);
    assert.equal(await p.locator(".game-prompt .scene-ref-img").count(),0);
    const answer=await p.evaluate(()=>{const t=window.KAZOEKATA_TEST,g=t.getGame().state;return g.options.indexOf(t.comparisons[g.theme].scenes[g.index].label)});
    await p.locator('.game-choice[data-game-choice="'+answer+'"]').click();await p.locator("#gameNext").click();
    await p.locator(sel(second)).waitFor({state:"attached"});
    await p.waitForFunction(id=>document.querySelector('.game-prompt .generated-art')?.naturalWidth===480&&document.querySelector('.game-prompt .generated-art')?.getAttribute("src").includes("/"+id+".webp?v="),second);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await p.goto(url+"#scene/"+theme);if(theme===5){await p.locator('.scene-focus-art .generated-art[src^="./assets/illustrations/chopstick.webp?v="]').waitFor({state:"attached"});}else await p.locator(".scene-focus-art .generated-art").waitFor({state:"attached"});
   }
   console.log("PASS four matched comparison illustration pairs and retained photo views");
  }finally{await pairContext.close()}
  // 67–68: grouped reading navigation and daily practice with no session replacement.
  for(const width of [320,1440]){
   const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:"block"});
   try{
    const p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));
    await p.goto(url+"#reading");await p.locator(".lab-counter").first().waitFor();
    assert.equal(await p.locator(".lab-counter").count(),8);assert.equal(await p.locator("[data-lab-group]").count(),3);
    await p.locator('[data-lab-group="2"]').click();await p.locator('.lab-counter[data-lab-label="分"]').click();
    await p.locator('.lab-number[data-lab-number="3"]').click();assert.equal(await p.locator(".lab-reading").innerText(),"さんぷん");
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"expanded reading overflow "+width);
    await p.goto(url+"#reading/counter/"+encodeURIComponent("足")+"/3");await p.locator(".lab-alternate button").waitFor();
    assert.equal(await p.locator(".lab-reading").innerText(),"さんそく");
    await p.goto(url+"#home");await p.locator("#dailyStart").waitFor();
    await p.evaluate(()=>localStorage.setItem("kazoekata-review-v1",JSON.stringify({version:1,pending:{1:["b0"],2:["r14","r15","r42","r43"],3:[]},latest:null})));
    await p.reload();await p.locator(".more-play summary").click();await p.locator(".daily-reading").click();await p.locator(".lab-reading").waitFor();assert.equal(await p.locator(".lab-reading").innerText(),"いっちゃく");
    await p.goto(url+"#home");await p.locator("#dailyStart").click();await p.locator(".choice").first().waitFor();
    assert.deepEqual(await p.evaluate(()=>window.KAZOEKATA_TEST.getSession().questions.map(q=>q.id)),["r14","r15","r42"]);
    await p.goto(url+"#home");await p.locator('.daily-action[href="#play"]').waitFor();assert.equal(await p.locator("#dailyStart").count(),0);
    const active=await p.evaluate(()=>localStorage.getItem("kazoekata-session-v2"));await p.reload();await p.locator('.daily-action[href="#play"]').click();await p.locator(".choice").first().waitFor();
    assert.equal(await p.evaluate(()=>localStorage.getItem("kazoekata-session-v2")),active);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"daily practice overflow "+width);
    console.log("PASS Phase 67–68 reading and daily practice "+width);
   }finally{await context.close()}
  }
  // Phase 69–70: derived collection and persisted opt-in presentation.
  for(const width of [320,1440]){
   const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:"block",reducedMotion:"reduce"});
   try{
    const p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));
    await p.goto(url+"#home");await p.locator(".more-play summary").click();await p.locator("#simpleToggle").waitFor();
    await p.evaluate(()=>{const t=window.KAZOEKATA_TEST,c=t.comparisons[1];localStorage.setItem("kazoekata-seen-v1",JSON.stringify(t.data.slice(0,10).map(d=>d.label)));localStorage.setItem("kazoekata-discovery-v1",JSON.stringify([c.name+"::"+c.scenes[0].scene+"::"+c.scenes[0].label]));localStorage.setItem("kazoekata-missions-v1",'["pencil"]');});
    await p.reload();const baseline=await learningSnapshot(p);
    await p.locator(".more-play summary").click();await p.locator('.collection-link[href="#collection"]').click();await p.locator(".collection-page").waitFor();
    assert.equal(await p.locator(".collection-item").count(),10);
    assert.equal(await p.locator(".collection-badge.earned").count(),2);
    await p.locator('[data-collection-tab="scenes"]').click();assert.equal(await p.locator(".collection-item").count(),1);
    await p.locator('[data-collection-tab="game"]').click();assert.equal(await p.locator(".collection-item").count(),0);
    await p.locator('[data-collection-tab="missions"]').click();assert.equal(await p.locator(".collection-item").count(),1);
    assert.deepEqual(await learningSnapshot(p),baseline,"collection browsing is read-only");
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"collection overflow "+width);
    await p.goto(url+"#home");await p.locator(".more-play summary").click();await p.locator("#simpleToggle").click();await p.locator(".simple-home").waitFor();
    assert.equal(await p.locator(".learning-guide").count(),0);
    assert.ok(await p.locator(".simple-main").evaluate(n=>n.getBoundingClientRect().height>=64));
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"simple home overflow "+width);
    await p.reload();await p.locator(".simple-home").waitFor();
    await p.goto(url+"#quiz");await p.locator(".simple-quiz-start").first().waitFor();assert.equal(await p.locator(".simple-quiz-start").count(),3);
    await p.locator('.simple-quiz-start[data-start="1"]').click();await p.locator(".quizbox.simple-quiz").waitFor();
    const paused=await p.evaluate(()=>localStorage.getItem("kazoekata-session-v2"));
    assert.equal(await p.evaluate(()=>window.KAZOEKATA_TEST.getSession().questions.length),3);
    await p.locator("#simpleToggle").click();await p.locator(".quizbox:not(.simple-quiz)").waitFor();
    assert.equal(await p.evaluate(()=>localStorage.getItem("kazoekata-session-v2")),paused);
    await p.locator("#simpleToggle").click();await p.goto(url+"#home");await p.locator('.simple-main[href="#play"]').waitFor();
    await p.goto(url+"#reading/counter/"+encodeURIComponent("本")+"/3");await p.locator(".simple-reading").waitFor();
    assert.equal(await p.locator(".lab-reading").innerText(),"さんぼん");assert.equal(await p.locator(".lab-strip").count(),0);
    await p.locator("#simpleToggle").click();await p.locator(".lab-strip").waitFor();
    assert.equal(await p.evaluate(()=>localStorage.getItem("kazoekata-session-v2")),paused);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"simple reading overflow "+width);
    console.log("PASS Phase 69–70 collection, simple mode and session retention "+width);
   }finally{await context.close()}
  }
  // 71–75: free adult guide, both responsive and printable; no storage changes.
  for(const width of [320,1440]){
   const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:"block"});
   try{
    const p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));
    await p.goto(url+"#about");await p.locator('a[href="#teacher-guide"]').click();
    await p.locator(".teacher-sheet").first().waitFor();
    const before=await learningSnapshot(p);
    assert.equal(await p.locator(".teacher-sheet").count(),2);assert.equal(await p.locator(".teacher-step").count(),6);
    assert.equal(await p.locator(".teacher-week a").count(),7);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"adult guide overflow "+width);
    if(width===1440){await p.emulateMedia({media:"print"});assert.equal(await p.locator(".teacher-toolbar").isVisible(),false);const pdf=await p.pdf({path:path.join(target,"teacher-guide-preview.pdf"),preferCSSPageSize:true,printBackground:true});assert.equal((pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)||[]).length,2,"adult guide print page count");await p.emulateMedia({media:"screen"})}
    assert.deepEqual(await learningSnapshot(p),before,"guide preview is read-only");
    await p.locator('.teacher-actions a[href="#sample"]').click();await p.locator(".teacher-sheet").first().waitFor({state:"detached"});await p.locator(".sample-sheet").first().waitFor();assert.equal(await p.locator(".sample-sheet").count(),3);
    console.log("PASS Phase 72 adult guide and print "+width);
   }finally{await context.close()}
  }
  // Phase 76–77: exact reading routes, ephemeral mini-practice, preserved normal quiz.
  for(const width of [320,1440]){
   const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:"block",reducedMotion:"reduce"});
   try{
    const p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));
    await p.goto(url+"#home");await p.evaluate(()=>{const t=window.KAZOEKATA_TEST;t.start(1,[t.pools[1][0]])});await p.locator(".choice").first().waitFor();
    await p.goto(url+"#entry/"+encodeURIComponent("本"));await p.locator(".entry-reading-actions").waitFor();
    const baseline=await learningSnapshot(p);
    await p.locator('.entry-reading-actions a[href^="#reading/counter/"]').click();await p.locator(".lab-reading").waitFor();
    await p.locator('.lab-number[data-lab-number="3"]').click();await p.locator(".lab-practice-link").click();await p.locator(".lab-practice").waitFor();
    assert.equal(await p.locator(".practice-choice").count(),3);
    for(let i=0;i<3;i++){
     const q=await p.evaluate(()=>{const t=window.KAZOEKATA_TEST,s=t.getLabPractice();return s.questions[s.index]});
     const n=i===1?q.options.find(n=>n!==q.number):q.number;
     await p.locator('[data-practice-answer="'+n+'"]').click();await p.locator(".practice-feedback").waitFor();
     assert.equal(await p.locator(".practice-correct").count(),1);
     assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"mini-practice overflow "+width);
     await p.locator("#practiceNext").click();
    }
    await p.locator(".practice-score").waitFor();assert.equal(await p.locator(".practice-score").innerText(),"2 / 3");
    await p.locator('#practiceRestart').click();await p.locator(".practice-choice").first().waitFor();
    await p.locator(".lab-practice .breadcrumb").click();await p.locator(".lab-reading").waitFor();
    assert.equal(await p.locator(".lab-reading").innerText(),"さんぼん");
    assert.deepEqual(await learningSnapshot(p),baseline,"mini-practice must preserve all saved and active learning");
    console.log("PASS Phase 76–77 counter-specific mini-practice "+width);
   }finally{await context.close()}
  }
  // 78–80: contextual sorting, listening with explicit text fallback and staged hints.
  for(const width of [320,1440]){
   const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:"block",reducedMotion:"reduce"});
   try{
    const p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));
    await p.goto(url+"#classify");await p.locator(".classify-group").first().waitFor();const before=await learningSnapshot(p);
    assert.equal(await p.locator(".classify-group").count(),4);assert.equal(await p.locator(".classify-example").count(),12);
    await p.locator(".classify-start").click();await p.locator(".classify-choice").first().waitFor();
    for(let i=0;i<4;i++){const q=await p.evaluate(()=>{const r=window.KAZOEKATA_TEST.getClassify();return r.questions[r.index]});await p.locator('[data-classify-answer="'+q.group+'"]').click();await p.locator(".classify-feedback").waitFor();await p.locator("#classifyNext").click()}
    assert.equal(await p.locator(".classify-score").innerText(),"4 / 4");
    await p.goto(url+"#reading-practice/"+encodeURIComponent("本")+"/3/listen");await p.locator("#practiceListen").waitFor();assert.equal(await p.locator(".practice-reading").count(),0);
    await p.locator("#practiceShowText").click();await p.locator(".practice-reading").waitFor();
    await p.locator("#practiceHint").click();assert.equal(await p.locator(".practice-eliminated:disabled").count(),1);
    await p.locator("#practiceHint").click();assert.ok((await p.locator(".practice-hint").innerText()).includes("たしかめて"));
    const q=await p.evaluate(()=>{const s=window.KAZOEKATA_TEST.getLabPractice();return s.questions[s.index]});
    const removed=q.options.find(n=>n!==q.number),wrong=q.options.find(n=>n!==q.number&&n!==removed);
    await p.locator('[data-practice-answer="'+wrong+'"]').click();await p.locator(".practice-correction").waitFor();
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"classify/listen overflow "+width);
    await p.locator("#practiceNext").click();assert.equal(await p.locator(".practice-reading").count(),0);assert.equal(await p.locator(".practice-eliminated").count(),0);
    await p.locator(".practice-mode-link").click();await p.locator(".practice-reading").waitFor();
    assert.deepEqual(await learningSnapshot(p),before,"new learning modes are read-only");
    console.log("PASS Phase 78–80 classification, listening and hints "+width);
   }finally{await context.close()}
  }
  // Phase 81–82: media and independent display preferences.
  for(const width of [320,1440]){
   const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:"block",reducedMotion:"reduce"});
   try{
    const p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));
    await p.goto(url+"#object/"+encodeURIComponent("バナナ"));await p.locator(".object-media-switch").waitFor();
    await p.locator(".object-thumb-illustration").waitFor();await p.locator('[data-object-medium="photo"]').click();await p.waitForFunction(()=>document.querySelector(".object-page .object-photo")?.parentElement.classList.contains("photo-loaded"));
    const baseline=await learningSnapshot(p);
    await p.locator('[data-object-medium="art"]').click();await p.locator(".object-thumb-illustration").waitFor();
    assert.equal(await p.locator(".object-page .object-photo").count(),0);await p.waitForFunction(()=>document.querySelector('.object-page .generated-art[src^="./assets/illustrations/banana.webp?v="]')?.naturalWidth===480);
    await p.locator('[data-object-medium="photo"]').click();await p.locator(".object-page .object-photo").waitFor();
    assert.deepEqual(await learningSnapshot(p),baseline,"media switch is read-only");
    await p.route("**/assets/example-photos/*.webp*",route=>route.abort());
    await p.goto(url+"#object/"+encodeURIComponent("魚"));await p.locator('[data-object-medium="photo"]').click();await p.locator(".object-thumb-illustration").waitFor();
    await p.waitForFunction(()=>document.querySelector('.object-page .object-thumb-illustration .generated-art')?.naturalWidth===480);
    assert.ok(await p.locator(".object-thumb-illustration").isVisible());
    await p.goto(url+"#access");await p.locator('[data-access-option="large"]').click();
    await p.locator('[data-access-option="contrast"]').click();await p.locator('[data-access-option="motion"]').click();
    assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).fontSize),"18px");
    assert.equal(await p.evaluate(()=>document.documentElement.getAttribute("data-access-contrast")),"true");
    await p.reload();await p.locator('[data-access-option="large"][aria-pressed="true"]').waitFor();
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"settings overflow "+width);
    await p.goto(url+"#reading-practice/"+encodeURIComponent("本")+"/3/listen");await p.locator(".speech-stop").waitFor();await p.locator(".speech-stop").click();
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"large text listening overflow "+width);
    await p.goto(url+"#home");await p.locator(".more-play summary").click();await p.locator(".access-link").first().waitFor();await p.locator("#skipToContent").focus();await p.keyboard.press("Enter");
    assert.equal(await p.evaluate(()=>document.activeElement.id),"app","keyboard skip focuses content");
    await p.goto(url+"#access");await p.locator("#resetAccess").click();
    assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).fontSize),"16px");
    const after=await learningSnapshot(p);delete after.storage["kazoekata-access-v1"];assert.deepEqual(after,baseline,"settings change only display preference");
    console.log("PASS Phase 81–82 media and accessibility "+width);
   }finally{await context.close()}
  }

  // Phase 83: from a guided course to practice and back; do not overwrite an existing quiz.
  for(const width of [320,1440]){
   const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:"block",reducedMotion:"reduce"});
   try{
    const p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));
    await p.goto(url+"#home");await p.evaluate(()=>{const t=window.KAZOEKATA_TEST;t.start(1,[t.pools[1][0]])});await p.locator(".choice").first().waitFor();
    await p.goto(url+"#home");const before=await learningSnapshot(p);await p.locator(".more-play summary").click();await p.locator(".course-entry").click();await p.locator(".course-card").first().waitFor();
    assert.equal(await p.locator(".course-card").count(),24);
    await p.locator('.course-card[href="#course/'+encodeURIComponent("本")+'"]').click();await p.locator(".course-step").first().waitFor();
    assert.equal(await p.locator(".course-step").count(),3);assert.equal(await p.locator(".course-reading").count(),3);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"course overflow "+width);
    await p.locator(".course-practices .primary").click();await p.locator(".practice-choice").first().waitFor();
    for(let i=0;i<3;i++){const n=await p.evaluate(()=>{const r=window.KAZOEKATA_TEST.getLabPractice();return r.questions[r.index].number});await p.locator('[data-practice-answer="'+n+'"]').click();await p.locator("#practiceNext").click()}
    await p.locator(".practice-actions a").click();await p.locator(".course-step").first().waitFor();
    await p.locator(".course-practices .minor").click();await p.locator("#practiceListen").waitFor();await p.locator(".lab-practice .breadcrumb").click();await p.locator(".course-step").first().waitFor();
    assert.deepEqual(await learningSnapshot(p),before,"guided course must not overwrite learning");
    console.log("PASS Phase 83 guided course "+width);
   }finally{await context.close()}
  }

  // Phase 84: mixed scene comparison, corrective panel and exact missed-only retry.
  for(const width of [320,1440]){
   const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:"block",reducedMotion:"reduce"});
   try{
    const p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));
    await p.goto(url+"#home");await p.evaluate(()=>{const t=window.KAZOEKATA_TEST;t.start(1,[t.pools[1][0]])});await p.locator(".choice").first().waitFor();
    await p.goto(url+"#compare");const before=await learningSnapshot(p);await p.locator(".drill-entry").click();await p.locator(".drill-start").click();await p.locator("[data-drill-choice]").first().waitFor();
    for(let i=0;i<6;i++){const choice=await p.evaluate(i=>{const t=window.KAZOEKATA_TEST,g=t.getDrill(),q=g.questions[g.index],a=t.gameAccepted(q.theme,q.index);return q.options.findIndex(x=>i===1?!a.includes(x):a.includes(x))},i);await p.locator('[data-drill-choice="'+choice+'"]').click();await p.locator(".drill-feedback").waitFor();assert.ok(await p.locator(".drill-context").count()>=2);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"drill overflow "+width);await p.locator("#drillNext").click()}
    assert.ok((await p.locator(".drill-score").innerText()).includes("5 / 6"));await p.locator("#drillRetry").click();await p.locator("[data-drill-choice]").first().waitFor();
    const choice=await p.evaluate(()=>{const t=window.KAZOEKATA_TEST,q=t.getDrill().questions[0];return q.options.findIndex(x=>t.gameAccepted(q.theme,q.index).includes(x))});await p.locator('[data-drill-choice="'+choice+'"]').click();await p.locator("#drillNext").click();assert.ok((await p.locator(".drill-score").innerText()).includes("1 / 1"));assert.deepEqual(await learningSnapshot(p),before,"comparison drill preserves records");
    console.log("PASS Phase 84 mixed comparison and retry "+width);
   }finally{await context.close()}
  }

  // Phase 85: approved photo practice, fallback and unchanged learning storage.
  for(const width of [320,1440]){
   const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:"block",reducedMotion:"reduce"});
   try{
    const p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));
    await p.goto(url+"#home");await p.evaluate(()=>{const t=window.KAZOEKATA_TEST;t.start(1,[t.pools[1][0]])});await p.locator(".choice").first().waitFor();
    await p.goto(url+"#quiz");const before=await learningSnapshot(p);await p.locator(".photo-practice-entry").click();await p.locator(".photo-practice-card").first().waitFor();assert.equal(await p.locator(".photo-practice-card").count(),2);
    await p.locator('.photo-practice-card[href="#photo-practice/everyday"]').click();await p.locator(".quiz-ref-img").waitFor({state:"attached"});await p.waitForFunction(()=>document.querySelector(".quiz-ref-img")?.naturalWidth>0);
    for(let i=0;i<5;i++){const choice=await p.evaluate(i=>{const t=window.KAZOEKATA_TEST,r=t.getPhotoPractice(),item=r.questions[r.index],q=t.pools[item.level].find(x=>x.id===item.id);return item.choices.findIndex(a=>i===1?a!==q.correct:a===q.correct)},i);await p.locator('[data-photo-practice-choice="'+choice+'"]').click();await p.locator(".photo-practice-feedback").waitFor();assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"photo practice overflow "+width);await p.locator("#photoPracticeNext").click()}
    assert.equal(await p.locator(".practice-score").innerText(),"4 / 5");await p.locator("#photoPracticeRetry").click();assert.ok((await p.locator(".game-progress").innerText()).includes("1 / 1"));
    await p.route("**/assets/example-photos/*.webp*",route=>route.abort());await p.goto(url+"#photo-practice/life");await p.locator(".photo-practice-choice").first().waitFor();assert.ok(await p.locator(".photo-practice-prompt .question").isVisible());
    assert.deepEqual(await learningSnapshot(p),before,"photo practice preserves records");
    console.log("PASS Phase 85 photo practice "+width);
   }finally{await context.close()}
  }

  // Phase 86: deterministic speech stub, nonblocking fallback and focus at the next question.
  for(const width of [320,1440]){
   const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:"block",reducedMotion:"reduce"});
   try{
    await context.addInitScript(()=>{window.__audio=[];window.__cancel=0;Object.defineProperty(window,"SpeechSynthesisUtterance",{configurable:true,value:function(text){this.text=text}});Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{cancel(){window.__cancel++},getVoices(){return [{lang:"ja-JP"}]},speak(u){window.__audio.push(u)}}})});
    const p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));p.on("dialog",async d=>{errors.push("unexpected audio dialog");await d.dismiss()});
    await p.goto(url+"#home");await p.evaluate(()=>{const t=window.KAZOEKATA_TEST;t.start(1,t.pools[1].slice(0,3))});await p.locator(".learner-audio .learner-say").click();
    assert.ok((await p.locator("#speechStatus").innerText()).includes("じゅんび"));await p.evaluate(()=>window.__audio.at(-1).onstart());assert.ok((await p.locator("#speechStatus").innerText()).includes("よみあげ中"));
    await p.locator(".learner-audio .lab-slow").click();assert.equal(await p.evaluate(()=>window.__audio.at(-1).rate),.65);
    await p.evaluate(()=>window.__audio.at(-2).onerror({error:"network"}));assert.ok((await p.locator("#speechStatus").innerText()).includes("じゅんび"));
    await p.locator(".learner-audio .speech-stop").click();assert.equal(await p.locator("#speechStatus").innerText(),"とめたよ。");
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"audio controls overflow "+width);
    await p.locator(".choice").first().click();assert.ok((await p.locator(".learner-step").innerText()).includes("たしかめよう"));await p.locator("#next").click();assert.equal(await p.evaluate(()=>document.activeElement.id),"question");
    const before=await learningSnapshot(p);await p.goto(url+"#reading-practice/"+encodeURIComponent("本")+"/3/listen");await p.locator("#practiceListen").click();
    await p.evaluate(()=>window.__audio.at(-1).onerror({error:"voice-unavailable"}));await p.locator(".practice-reading").waitFor();assert.ok((await p.locator("#speechStatus").innerText()).includes("おとを だせない"));
    assert.deepEqual(await learningSnapshot(p),before,"speech failures do not overwrite learning");
    console.log("PASS Phase 86 inline audio, stale events and focus "+width);
   }finally{await context.close()}
  }

  // Phase 87: exact media views and large visual cards.
  for(const width of [320,1440]){
   const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:"block",reducedMotion:"reduce"});
   try{
    const p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));
    await p.goto(url+"#book");const before=await learningSnapshot(p);await p.locator(".atlas-entry").click();await p.locator(".atlas-card").first().waitFor();assert.equal(await p.locator(".atlas-card").count(),24);
    await p.locator("#atlasMore").click();assert.equal(await p.locator(".atlas-card").count(),48);
    for(const kind of ["art","scene","diagram","text"]){await p.locator('.atlas-tab[href="#visual-book/'+kind+'"]').click();await p.locator('.atlas-tab[href="#visual-book/'+kind+'"][aria-current="page"]').waitFor();await p.locator(".atlas-card").first().waitFor();assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"atlas overflow "+kind+" "+width)}
    await p.locator('.atlas-tab[href="#visual-book/art"]').click();await p.locator('.atlas-tab[href="#visual-book/art"][aria-current="page"]').waitFor();assert.equal(await p.locator(".atlas-card").count(),24);while(await p.locator("#atlasMore").count())await p.locator("#atlasMore").click();assert.equal(await p.locator(".atlas-card").count(),322);await p.locator('.atlas-card[data-atlas-name="水"]').click();await p.locator('[data-object-medium="art"]').click();await p.waitForFunction(()=>document.querySelector('.object-page .generated-art[src^="./assets/illustrations/cup.webp?v="]')?.naturalWidth===480);
    assert.deepEqual(await learningSnapshot(p),before,"atlas does not overwrite existing learning");
    console.log("PASS Phase 87 visual atlas "+width);
   }finally{await context.close()}
  }

  // Phase 88: print previews and actual browser PDF page counts.
  for(const width of [320,1440]){
   const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:"block",reducedMotion:"reduce"});
   try{
    const p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));
    await p.goto(url+"#course/"+encodeURIComponent("本"));const before=await learningSnapshot(p);
    await p.locator(".course-print-link a").click();await p.locator(".course-sheet-question").waitFor();
    assert.equal(await p.locator(".course-sheet-problem").count(),6);assert.equal(await p.locator(".course-sheet-answer").count(),6);
    for(const label of ["本","つ","人","分"]){
     await p.goto(url+"#course-sheet/"+encodeURIComponent(label));await p.locator(".course-sheet-question").waitFor();
     assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"course sheet overflow "+width+" "+label);
     if(width===1440){await p.emulateMedia({media:"print"});assert.equal(await p.locator(".course-sheet-toolbar").isVisible(),false);const pdf=await p.pdf({preferCSSPageSize:true,printBackground:true});assert.equal((pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)||[]).length,2,"course sheet two-page "+label);await p.emulateMedia({media:"screen"})}
     await p.locator("#courseSheetAnswers").click();await p.locator("#courseSheetMono").click();assert.equal(await p.locator(".course-sheet").count(),1);
     if(width===1440){await p.emulateMedia({media:"print"});const pdf=await p.pdf({preferCSSPageSize:true,printBackground:true});assert.equal((pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)||[]).length,1,"course sheet one-page mono "+label);await p.emulateMedia({media:"screen"})}
    }
    assert.deepEqual(await learningSnapshot(p),before,"course print does not alter learning");
    console.log("PASS Phase 88 course worksheets and printing "+width);
   }finally{await context.close()}
  }
  const fallbackContext=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
  const fallback=await fallbackContext.newPage();await fallback.route("**/assets/illustrations/*.webp*",route=>route.abort());
  await fallback.goto(url+"#mission/pencil");const legacy=fallback.locator(".mission-hero .art-fallback");await legacy.waitFor();assert.ok(await legacy.isVisible());assert.equal(await fallback.locator(".mission-hero .art-loaded").count(),0);await fallback.route("**/assets/example-photos/*.webp*",route=>route.abort());await fallback.goto(url+"#entry/"+encodeURIComponent("本"));await fallback.locator(".example-card").first().waitFor();assert.equal(await fallback.locator(".example-card").count(),33);await fallback.locator('.example-card[data-object-name="鉛筆"]').click();await fallback.locator(".object-page").waitFor();assert.ok((await fallback.locator(".object-page h1").innerText()).includes("鉛筆"));await fallback.evaluate(()=>{const t=window.KAZOEKATA_TEST;t.start(1,[t.pools[1].find(q=>q.id==="b0")]);});
  await fallback.waitForFunction(()=>document.querySelector(".quiz-illustration")?.hidden===true);
  assert.equal(await fallback.locator(".quizart svg,.quizart img:visible,.quizart .art-fallback").count(),0);assert.equal(await fallback.locator(".quiz-photo-credit").count(),0);assert.equal(await fallback.locator(".quiz-ref-loaded").count(),0);await fallback.locator(".choice").first().click();await fallback.locator("#next").waitFor();
  await fallbackContext.close();
  assert.deepEqual(errors,[],"browser exceptions");
 }finally{if(browser)await browser.close();server.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
