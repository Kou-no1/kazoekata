/* Browser QA for the actual public artifact, separate from full development-media QA.
 * TEST_SITE_ROOT=_site node tests/production-browser.cjs
 * No source, learning data, or production server is modified by this runner.
 */
const {chromium}=require("playwright");
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const repo=path.join(__dirname,".."),site=path.resolve(repo,process.env.TEST_SITE_ROOT||"dist");
const screenshots=path.join(repo,"test-results","production");
assert.ok(fs.existsSync(path.join(site,"index.html")),"Build the public artifact before running production browser QA: "+site);
fs.mkdirSync(screenshots,{recursive:true});
const catalog=JSON.parse(fs.readFileSync(path.join(repo,"assets/example-photos/catalog.json"),"utf8")).items;
const registered=catalog.filter(i=>i.status==="registered");
const allowed=registered.filter(i=>i.photo.visualReview==="passed"&&i.photo.verification==="commons-api-and-reviewed-source"&&(!i.photo.additionalRightsReview||i.photo.additionalRightsReview.status==="passed"));
const withheld=registered.filter(i=>!allowed.includes(i));
const generated=JSON.parse(fs.readFileSync(path.join(repo,"assets/illustrations/registry.json"),"utf8")).assets.filter(x=>x.status==="approved").map(x=>x.generated);
const fixture={};new Function("window",fs.readFileSync(path.join(repo,"questions.js"),"utf8"))(fixture);
const pencil=fixture.QUESTION_POOLS[1].find(q=>q.id==="b0");
assert.ok(pencil,"The compatibility fixture must use an existing question");
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp",".json":"application/json",".webmanifest":"application/manifest+json"};
const scope="/kazoekata/";
const server=http.createServer((req,res)=>{
 let pathname;try{pathname=decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname)}catch{res.writeHead(400).end();return}
 if(!pathname.startsWith(scope)){res.writeHead(404).end();return}
 const file=path.resolve(site,pathname.slice(scope.length)||"index.html");
 if(!file.startsWith(site+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return}
 res.setHeader("Content-Type",mime[path.extname(file)]||"application/octet-stream");
 res.setHeader("Cache-Control","no-store");fs.createReadStream(file).pipe(res);
});
const savedLearning=page=>page.evaluate(()=>Object.fromEntries(["kazoekata-record-v1","kazoekata-session-v2","kazoekata-review-v1"].map(k=>[k,localStorage.getItem(k)])));
const fit=async(page,label)=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"horizontal overflow: "+label);
const touch=async(page,selector,label)=>{
 const boxes=await page.locator(selector).evaluateAll(nodes=>nodes.map(n=>({w:n.getBoundingClientRect().width,h:n.getBoundingClientRect().height})));
 assert.ok(boxes.length&&boxes.every(b=>b.w>=47.5&&b.h>=47.5),"touch targets: "+label);
};
async function controlWorker(page){
 await page.waitForFunction(async()=>{const reg=await navigator.serviceWorker.getRegistration();return !!navigator.serviceWorker.controller||reg?.active?.state==="activated"},undefined,{timeout:60000});
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller||(!document.querySelector("#pwaUpdate").hidden&&document.querySelector("#pwaUpdate").textContent==="ページを開き直す"));
 if(!await page.evaluate(()=>!!navigator.serviceWorker.controller)){
  await page.evaluate(()=>{document.querySelector(".pwa-panel").open=true;if(!navigator.serviceWorker.controller)document.querySelector("#pwaUpdate").click()});
 }
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,undefined,{timeout:60000});
}
(async()=>{
 let browser;
 try{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const origin="http://127.0.0.1:"+server.address().port,url=origin+scope;
  // The server serves only the published tree: hidden UI alone cannot satisfy this check.
  for(let start=0;start<withheld.length;start+=12){
   const results=await Promise.all(withheld.slice(start,start+12).map(async item=>({name:item.name,status:(await fetch(url+item.photo.path)).status})));
   for(const result of results)assert.equal(result.status,404,"withheld image remains publicly retrievable: "+result.name);
  }
  console.log("PASS "+withheld.length+" withheld image paths return HTTP 404");
  browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH}:{})});
  const errors=[];
  // v2.6.1-compatible fixtures test actual browser storage, without claiming physical-device or old-worker QA.
  const legacy={
   "kazoekata-record-v1":JSON.stringify([{level:1,score:7,total:10,date:"2026-12-08T00:00:00.000Z",retry:false}],null,2),
   "kazoekata-seen-v1":'[ "本", "枚" ]',
   "kazoekata-session-v2":JSON.stringify({level:1,questions:[{id:pencil.id,choices:pencil.choices}],index:0,chosen:null,answers:[],retry:false}),
   "kazoekata-kana-v1":"false","kazoekata-discovery-v1":"[]",
   "kazoekata-guide-v1":'{"grade":"3","last":{"3":"grapes"}}',
   "kazoekata-missions-v1":'["pencil"]',"unrelated-data":"preserve this unrelated value"
  };
  const legacyContext=await browser.newContext({viewport:{width:390,height:844},storageState:{cookies:[],origins:[{origin,localStorage:Object.entries(legacy).map(([name,value])=>({name,value}))}]}});
  const legacyPage=await legacyContext.newPage();legacyPage.on("pageerror",e=>errors.push(e.message));
  for(const [route,selector] of [["home",".count-piece"],["quiz",".resume-strip"],["review",".review-menu"],["record",".recordrow"]]){
   await legacyPage.goto(url+"#"+route);await legacyPage.locator(selector).first().waitFor();
  }
  assert.ok((await legacyPage.locator(".recordrow").innerText()).includes("7 / 10"),"legacy score is visible");
  assert.equal(await legacyPage.evaluate(()=>window.KAZOEKATA_TEST.getSession().questions[0].id),"b0","legacy interrupted quiz restores");
  assert.equal(await legacyPage.evaluate(()=>localStorage.getItem("kazoekata-review-v1")),null,"old scores must not invent mistake details");
  assert.deepEqual(await legacyPage.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),Object.keys(legacy)),legacy,"opening the public release must preserve every legacy storage value byte for byte");
  await controlWorker(legacyPage);await legacyContext.setOffline(true);await legacyPage.reload();await legacyPage.locator(".recordrow").waitFor();
  assert.deepEqual(await legacyPage.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),Object.keys(legacy)),legacy,"offline reload preserves existing records and interrupted quiz");
  await legacyContext.close();console.log("PASS legacy score, interrupted quiz, preferences and unrelated storage retained");
  const viewports=[[320,568],[375,667],[390,844],[768,1024],[1024,768],[1440,900],[844,390]];
  const workers=Math.min(3,Math.max(1,Number(process.env.QA_WORKERS)||1));
  await Promise.all(Array.from({length:workers},async()=>{while(viewports.length){
   const [width,height]=viewports.shift();
   const context=await browser.newContext({viewport:{width,height},reducedMotion:"reduce",hasTouch:width<=768});
   const page=await context.newPage();page.on("pageerror",e=>errors.push(width+": "+e.message));
   await page.goto(url+"#home");await page.locator(".count-piece").first().waitFor();await controlWorker(page);
   await fit(page,width+" home");await touch(page,".count-piece",width+" home");
   assert.deepEqual(await page.evaluate(()=>Object.keys(window.EXAMPLE_PHOTOS)),allowed.map(i=>i.name),"runtime media must match the independently filtered source catalog");
   assert.equal(await page.evaluate(()=>window.COUNTERS.length),148);
   assert.equal(await page.evaluate(()=>window.KAZOEKATA_TEST.objects.size),475);
   await page.goto(url+"#book");await page.locator("#search").fill("えんぴつ");
   const direct=page.locator('.object-search-results .example-card[data-object-name="鉛筆"]');await direct.waitFor();assert.equal(await direct.count(),1);
   await touch(page,'.object-search-results .example-card',width+" search");await fit(page,width+" search");
   await direct.click();await page.locator(".object-thumb-illustration").waitFor();await page.locator('[data-object-medium="photo"]').click();
   await page.waitForFunction(()=>document.querySelector(".object-page .object-photo")?.naturalWidth>0);
   await page.locator(".breadcrumb").click();assert.equal(await page.locator("#search").inputValue(),"えんぴつ");
   // Both an additional-rights hold and an incomplete original-source check remain navigable without their images.
   for(const name of ["本","家","映画","通話","重箱","銃"]){
    if(name!=="銃")assert.ok(withheld.some(i=>i.name===name),"fallback fixture must be a withheld photo: "+name);
    await page.goto(url+"#object/"+encodeURIComponent(name));await page.locator(".object-page").waitFor();
    assert.equal(await page.locator(".object-page .object-photo").count(),0,"withheld photo rendered: "+name);
    if(name==="家"){assert.equal(await page.locator(".object-media-switch").count(),0);await page.locator(".object-thumb-illustration").waitFor()}else if(name==="本"){assert.equal(await page.locator(".object-media-switch").count(),0);
     await page.locator('.object-page .generated-art[src^="./assets/illustrations/books.webp?v="]').waitFor({state:"attached"});
     await page.waitForFunction(()=>document.querySelector(".object-page .generated-art")?.naturalWidth===480);
     assert.ok((await page.locator(".object-page").innerText()).includes("ひらいた本1冊の例"));
    }else if(name==="映画"||name==="通話"||name==="重箱"){
     const id=name==="映画"?"movie":name==="通話"?"phoneCall":"jubako";
     assert.equal(await page.locator(".object-media-switch").count(),0);
     await page.locator(`.object-page .generated-art[src^="./assets/illustrations/${id}.webp?v="]`).waitFor();
    }else assert.ok(await page.locator(".object-hero[data-name-only] h1").isVisible(),"fallback remains visible: "+name);
    assert.ok(await page.locator(".object-counter-card").count()>0,"counter learning remains available: "+name);
    await fit(page,width+" fallback "+name);
   }
   await context.setOffline(true);await page.reload();await page.locator(".object-page").waitFor();
   for(const [name,selector] of [["和室の広さ",".diagram-tatami"],["短歌",".text-example-layout-poem"]]){
    await page.goto(url+"#object/"+encodeURIComponent(name));await page.locator(selector).waitFor();await fit(page,width+" offline "+name);
   }
   if(width===1440){
    const decoded=await page.evaluate(async assets=>Promise.all(assets.map(asset=>new Promise(resolve=>{
     const image=new Image(),timer=setTimeout(()=>resolve({name:asset.name,ok:false,reason:"timeout"}),10000);
     image.onload=()=>{clearTimeout(timer);resolve({name:asset.name,ok:image.naturalWidth===asset.width&&image.naturalHeight===asset.height})};
     image.onerror=()=>{clearTimeout(timer);resolve({name:asset.name,ok:false,reason:"decode failed"})};image.src=new URL(asset.path+"?v="+asset.sha256.slice(0,12),location.href).href;
    }))),allowed.map(i=>({name:i.name,...i.photo})));
    assert.equal(decoded.length,allowed.length);assert.deepEqual(decoded.filter(x=>!x.ok),[],"all public photos must decode from the offline worker cache");
    console.log("PASS "+decoded.length+" public images decode offline");
    const artDecoded=await page.evaluate(async paths=>Promise.all(paths.map(path=>new Promise(resolve=>{
     const img=new Image(),timer=setTimeout(()=>resolve({path,ok:false}),10000);img.onload=()=>{clearTimeout(timer);resolve({path,ok:img.naturalWidth===480&&img.naturalHeight===480})};img.onerror=()=>{clearTimeout(timer);resolve({path,ok:false})};img.src=new URL(path,location.href).href;
    }))),generated.map(x=>x.webPath+"?v="+require("node:crypto").createHash("sha256").update(fs.readFileSync(path.join(repo,x.webPath))).digest("hex").slice(0,12)));
    assert.deepEqual(artDecoded.filter(x=>!x.ok),[],"all registered generated illustrations decode offline");
    console.log("PASS "+artDecoded.length+" generated illustrations decode offline");
   }
   await page.goto(url+"#worksheet");await page.locator(".worksheet-sheet").first().waitFor();
   assert.equal(await page.locator(".worksheet-sheet").count(),2);
   assert.equal(await page.locator(".worksheet-question").count(),6);
   await page.waitForFunction(()=>document.querySelector(".worksheet-qr img")?.naturalWidth>0);
   await page.locator('[data-worksheet-band="2"]').click();await page.locator("#worksheetMono").click();
   assert.equal(await page.locator(".worksheet-mono").count(),1);await fit(page,width+" offline worksheet");
   const printRecords=await savedLearning(page);await page.reload();await page.locator(".worksheet-sheet").first().waitFor();
   assert.deepEqual(await savedLearning(page),printRecords,"offline print preview leaves learning data untouched");
   await page.goto(url+"#compare-game/6");await page.locator(".game-choice").first().waitFor();
   const gameSelect=async label=>{const index=await page.evaluate(label=>window.KAZOEKATA_TEST.getGame().state.options.indexOf(label),label);assert.ok(index>=0);await page.locator('.game-choice[data-game-choice="'+index+'"]').click();await page.locator(".game-feedback").waitFor();};
   await gameSelect("枚");await page.locator("#gameNext").click();await gameSelect("双");
   assert.ok((await page.locator(".game-feedback").innerText()).includes("その かぞえかたも つかえるよ"));await fit(page,width+" offline alternative answer");
   await page.reload();await page.locator(".game-choice").first().waitFor();
   assert.equal(await page.evaluate(()=>window.KAZOEKATA_TEST.getGame().correct.length),2,"offline game progress survives reload");
   assert.equal(await page.evaluate(()=>window.KAZOEKATA_TEST.getGame().total),87);
   const labRecords=await savedLearning(page);await page.goto(url+"#reading/counter/"+encodeURIComponent("分")+"/3");await page.locator(".lab-reading").waitFor();assert.equal(await page.locator(".lab-reading").innerText(),"さんぷん");
   await fit(page,width+" offline expanded reading");assert.deepEqual(await savedLearning(page),labRecords,"reading route leaves saved learning untouched");
   await page.goto(url+"#home");await page.locator(".count-stage").waitFor();await fit(page,width+" offline daily recommendation");
   const collectionBefore=await savedLearning(page);await page.goto(url+"#collection");await page.locator(".collection-page").waitFor();
   await page.locator('[data-collection-tab="game"]').click();assert.ok(await page.locator(".collection-item").count()>0);await fit(page,width+" offline collection");
   assert.deepEqual(await savedLearning(page),collectionBefore,"offline collection is read-only");
   await page.goto(url+"#home");await page.locator(".more-play summary").click();await page.locator("#simpleToggle").click();await page.locator(".simple-home").waitFor();await fit(page,width+" offline simple home");
   await page.reload();await page.locator(".simple-home").waitFor();await page.locator(".more-play summary").click();await page.locator("#simpleToggle").click();await page.locator(".count-stage").waitFor();
   assert.deepEqual(await savedLearning(page),collectionBefore,"offline mode switch preserves learning records");
   const guideRecords=await savedLearning(page);await page.goto(url+"#teacher-guide");await page.locator(".teacher-sheet").first().waitFor();
   assert.equal(await page.locator(".teacher-sheet").count(),2);await fit(page,width+" offline teacher guide");
   assert.deepEqual(await savedLearning(page),guideRecords,"offline adult guide leaves records untouched");
   const miniRecords=await savedLearning(page);await page.goto(url+"#reading-practice/"+encodeURIComponent("分")+"/3");await page.locator(".practice-choice").first().waitFor();
   const mini=await page.evaluate(()=>{const p=window.KAZOEKATA_TEST.getLabPractice();return p.questions[p.index].number});
   await page.locator('[data-practice-answer="'+mini+'"]').click();await page.locator(".practice-feedback").waitFor();await fit(page,width+" offline mini-practice");
   assert.deepEqual(await savedLearning(page),miniRecords,"offline mini-practice is read-only");
   const scaffoldRecords=await savedLearning(page);await page.goto(url+"#classify/play");await page.locator(".classify-choice").first().waitFor();
   const cAnswer=await page.evaluate(()=>window.KAZOEKATA_TEST.getClassify().questions[0].group);await page.locator('[data-classify-answer="'+cAnswer+'"]').click();await page.locator(".classify-feedback").waitFor();await fit(page,width+" offline classification");
   await page.goto(url+"#reading-practice/"+encodeURIComponent("本")+"/3/listen");await page.locator("#practiceShowText").click();await page.locator(".practice-reading").waitFor();await page.locator("#practiceHint").click();assert.equal(await page.locator(".practice-eliminated:disabled").count(),1);await fit(page,width+" offline listening fallback and hint");
   assert.deepEqual(await savedLearning(page),scaffoldRecords,"offline new activities leave records untouched");
   const courseRecords=await savedLearning(page);await page.goto(url+"#course/"+encodeURIComponent("本"));await page.locator(".course-step").first().waitFor();await fit(page,width+" offline course");await page.locator(".course-practices .primary").click();await page.locator(".practice-choice").first().waitFor();await page.locator(".lab-practice .breadcrumb").click();await page.locator(".course-step").first().waitFor();assert.deepEqual(await savedLearning(page),courseRecords,"offline course preserves records");
   const drillRecords=await savedLearning(page);await page.goto(url+"#compare-drill/play");await page.locator(".drill-choice").first().click();await page.locator(".drill-feedback").waitFor();await fit(page,width+" offline comparison drill");assert.deepEqual(await savedLearning(page),drillRecords,"offline comparison drill leaves records untouched");
   const photoPracticeRecords=await savedLearning(page);await page.goto(url+"#photo-practice/everyday");await page.locator(".photo-practice-choice").first().waitFor();await page.waitForFunction(()=>document.querySelector(".quiz-ref-img")?.naturalWidth>0);await page.locator(".photo-practice-choice").first().click();await page.locator(".photo-practice-feedback").waitFor();await fit(page,width+" offline photo practice");assert.deepEqual(await savedLearning(page),photoPracticeRecords,"offline photo practice leaves records untouched");
   const learnerRecords=await savedLearning(page);await page.goto(url+"#photo-practice/everyday");await page.locator(".photo-practice-prompt .learner-say").click();await page.locator(".photo-practice-prompt .speech-stop").click();assert.equal(await page.locator("#speechStatus").innerText(),"とめたよ。");await fit(page,width+" offline learner controls");assert.deepEqual(await savedLearning(page),learnerRecords,"offline learner audio preserves records");
   const atlasRecords=await savedLearning(page);await page.goto(url+"#visual-book/photo");await page.locator(".atlas-card").first().waitFor();assert.equal(await page.locator(".atlas-card").count(),24);assert.equal(await page.evaluate(()=>window.KAZOEKATA_TEST.atlasItems("photo").length),192);await page.locator('.atlas-tab[href="#visual-book/art"]').click();await page.locator('.atlas-tab[href="#visual-book/art"][aria-current="page"]').waitFor();assert.equal(await page.locator(".atlas-card").count(),24);await fit(page,width+" offline visual atlas");assert.deepEqual(await savedLearning(page),atlasRecords,"offline visual atlas preserves records");
   const courseSheetRecords=await savedLearning(page);await page.goto(url+"#course-sheet/"+encodeURIComponent("本"));await page.locator(".course-sheet-question").waitFor();assert.equal(await page.locator(".course-sheet-problem").count(),6);assert.equal(await page.locator(".course-sheet-answer").count(),6);await page.locator("#courseSheetAnswers").click();await page.locator("#courseSheetMono").click();assert.equal(await page.locator(".course-sheet").count(),1);await fit(page,width+" offline course sheet");assert.deepEqual(await savedLearning(page),courseSheetRecords,"offline course sheet preserves records");
   const mediaRecords=await savedLearning(page);await page.goto(url+"#object/"+encodeURIComponent("ブドウの実"));await page.locator('[data-object-medium="art"]').click();await page.waitForFunction(()=>document.querySelector('.object-page .generated-art[src^="./assets/illustrations/grapeSingle.webp?v="]')?.naturalWidth===480);await fit(page,width+" offline illustration alternative");
   await page.goto(url+"#access");await page.locator('[data-access-option="contrast"]').click();await page.reload();await page.locator('[data-access-option="contrast"][aria-pressed="true"]').waitFor();await fit(page,width+" offline display settings");await page.locator("#resetAccess").click();
   assert.deepEqual(await savedLearning(page),mediaRecords,"offline media and display settings preserve records");
   // Deterministic single-question attempts isolate persistence and do not depend on random quiz selection.
   await page.evaluate(()=>{const t=window.KAZOEKATA_TEST;t.start(1,[t.pools[1].find(q=>q.id==="b0")])});
   await page.locator(".choice").first().waitFor();await touch(page,".choice",width+" quiz");
   const wrong=await page.evaluate(()=>{const q=window.KAZOEKATA_TEST.getSession().questions[0];return q.choices.findIndex(a=>a!==q.correct)});
   await page.locator('.choice[data-answer="'+wrong+'"]').click();await page.locator("#next").click();await page.locator(".mistake-photo-card").waitFor();
   assert.deepEqual(await page.evaluate(()=>window.KAZOEKATA_TEST.getReview().pending[1]),["b0"]);
   const afterAttempt=await savedLearning(page);await page.reload();await page.locator(".mistake-photo-card").waitFor();
   assert.deepEqual(await savedLearning(page),afterAttempt,"restoring results must not duplicate an attempt");
   await page.goto(url+"#review/1/b0");await page.locator(".review-study-card").waitFor();
   assert.ok((await page.locator(".review-study-answer").innerText()).includes("いっぽん"));
   await touch(page,".review-study-object,.review-study-counter,.review-study-lab",width+" study");await fit(page,width+" study");
   await page.locator(".review-study-lab").click();await page.locator(".reading-lab").waitFor();
   assert.deepEqual(await page.evaluate(()=>window.KAZOEKATA_TEST.getLab()),{label:"本",number:1});
   await page.reload();await page.locator('.review-study-return[href="#review/1/b0"]').click();await page.locator(".review-study-card").waitFor();
   assert.deepEqual(await savedLearning(page),afterAttempt,"read-only study and related pages preserve learning data");
   await page.screenshot({path:path.join(screenshots,width+"x"+height+"-review.png"),fullPage:true});
   await page.goto(url+"#review");await page.locator('[data-review-start="1"]').click();await page.locator(".choice").first().waitFor();
   const correct=await page.evaluate(()=>{const q=window.KAZOEKATA_TEST.getSession().questions[0];return q.choices.indexOf(q.correct)});
   await page.locator('.choice[data-answer="'+correct+'"]').click();await page.locator("#next").click();await page.locator(".result-score").waitFor();
   await page.reload();await page.locator(".result-score").waitFor();
   assert.deepEqual(await page.evaluate(()=>window.KAZOEKATA_TEST.getReview().pending[1]),[],"successful completed review clears the saved miss");
   await fit(page,width+" completed review");await context.close();console.log("PASS public artifact "+width+"x"+height);
  }}));
  assert.deepEqual(errors,[],"public artifact JavaScript errors");
  console.log("PASS production browser QA: 7 viewports, storage compatibility, fallback, review and offline media");
 }catch(error){console.error(error);process.exitCode=1}
 finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve))}
})();
