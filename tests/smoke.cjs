/* Node-only regression checks with a DOM stub; not browser UI tests. */
const fs=require("node:fs"),path=require("node:path");
const source=Object.fromEntries(["data.js","illustrations.js","questions.js","example-photos.js","example-diagrams.js","example-texts.js","app.js"].map(p=>[p,fs.readFileSync(path.join(__dirname,"..",p),"utf8")]));
function makeRuntime(source,store){
 const app={innerHTML:""},results={innerHTML:""},button={setAttribute(){},textContent:"",focus(){}},events={};
 const doc={querySelector(s){if(s==="#app")return app;if(s==="#bookResults")return results;return button},querySelectorAll(){return []},addEventListener(n,fn){events[n]=fn}};
 const location={hash:"#home"},w={addEventListener(){},scrollTo(){}},localStorage={getItem(k){return store.get(k)??null},setItem(k,v){store.set(k,v)}};
 for(const p of ["data.js","illustrations.js","questions.js","example-photos.js","example-diagrams.js","example-texts.js","app.js"])new Function("window","document","location","localStorage","confirm","alert",source[p])(w,doc,location,localStorage,()=>true,()=>{});
 return {w,app,results,go(hash){location.hash=hash;w.KAZOEKATA_TEST.render()},click(el){events.click({target:{closest:()=>el}})},input(target){events.input({target})}};
}
function runTests(make,check){
 const store=new Map();
 const r=make(store);
 const t=r.w.KAZOEKATA_TEST;
 check(t.data.length===148,"148 entries");
 check(t.comparisons.length===35,"35 comparisons");
 check([1,2,3].map(l=>t.pools[l].length).join(",")==="44,57,62","163 questions");
 for(const label of t.labLabels)check(t.by[label].readings.length===10,"lab readings "+label);
 check(t.labLabels.length===8,"eight lab counters");
 r.go("#home");for(const x of ["book","reading","compare","quiz"])check(r.app.innerHTML.includes('href="#'+x+'"'),"home "+x);
 check(t.getGuide().grade===""&&r.app.innerHTML.includes("なんねんせい？"),"guide initial");
 for(let g=1;g<=6;g++){r.click({dataset:{grade:String(g)}});const guide=t.getGuide();check(guide.grade===String(g)&&guide.units.length>0&&r.app.innerHTML.includes(g+"ねんせいに おすすめ"),"grade "+g);check(r.app.innerHTML.includes('href="#book"')&&r.app.innerHTML.includes('href="#quiz"'),"free routes grade "+g)}
 r.click({dataset:{grade:"3"}});r.click({dataset:{guideUnit:"grapes"}});check(t.getGuide().last["3"]==="grapes","remember guide unit");
 r.go("#home");check(r.app.innerHTML.includes("まえに えらんだ"),"last unit hint");
 const guided=make(store);check(guided.w.KAZOEKATA_TEST.getGuide().grade==="3"&&guided.w.KAZOEKATA_TEST.getGuide().last["3"]==="grapes","restore guide");
 r.click({dataset:{grade:"free"}});check(t.getGuide().grade==="free"&&t.getGuide().units.length===0,"free selection");
 r.click({dataset:{grade:"9"}});check(t.getGuide().grade==="free","invalid grade ignored");
 r.click({dataset:{grade:"1"}});r.click({dataset:{guideUnit:"quiz1",start:"1"}});check(t.getSession().level===1&&t.getGuide().last["1"]==="quiz1","start guide quiz");
 t.start(1);
 check(t.missions.length===12&&new Set(t.missions.map(m=>m.id)).size===12,"mission inventory");
 r.go("#mission");check(r.app.innerHTML.includes("ほんもの さがし")&&r.app.innerHTML.includes("0 / 12"),"mission menu");
 for(const m of t.missions){
  check(t.by[m.label]&&m.task&&m.reason,"mission data "+m.id);r.go("#mission/"+m.id);
  check(r.app.innerHTML.includes("missionReveal")&&!r.app.innerHTML.includes('id="missionAnswer"'),"mission hidden "+m.id);
  const before=t.getMissions().done.length;r.click({id:"missionDone",dataset:{}});check(t.getMissions().done.length===before,"unrevealed mission blocked "+m.id);
  r.click({id:"missionReveal",dataset:{}});check(r.app.innerHTML.includes('id="missionAnswer"')&&r.app.innerHTML.includes(t.by[m.label].readings[0].split("/")[0]),"mission answer "+m.id);
  r.click({id:"missionDone",dataset:{}});check(t.getMissions().done.includes(m.id)&&t.getMissions().done.length===before+1,"mission saved "+m.id);
  r.click({id:"missionDone",dataset:{}});check(t.getMissions().done.length===before+1,"no double count "+m.id);
 }
 check(make(store).w.KAZOEKATA_TEST.getMissions().done.length===12,"mission restore");
 r.go("#mission/constructor");check(r.app.innerHTML.includes("みつからない"),"invalid mission route");
 r.go("#sample");check((r.app.innerHTML.match(/class="sample-sheet"/g)||[]).length===3&&r.app.innerHTML.includes("printSample"),"three page print sample");
 r.go("#record");check(r.app.innerHTML.includes("12 / 12"),"mission record");
 r.click({id:"resetRecord",dataset:{}});check(t.getMissions().done.length===0&&make(store).w.KAZOEKATA_TEST.getMissions().done.length===0,"mission reset");
 r.go("#reading");check(r.app.innerHTML.includes("いっぽん"),"reading initial");
 r.click({dataset:{labNumber:"3"},classList:{contains:()=>false}});check(r.app.innerHTML.includes("さんぼん")&&t.getLab().number===3,"reading 3");
 r.click({dataset:{labLabel:"匹"},classList:{contains:()=>false}});check(t.getLab().label==="匹"&&r.app.innerHTML.includes(t.by["匹"].readings[2].split("/")[0]),"reading counter change");
 check(t.objects.size===475,"unique object inventory");
 for(const d of t.data){r.go("#entry/"+encodeURIComponent(d.label));check(r.app.innerHTML.includes("readinggrid"),"entry "+d.label);check((r.app.innerHTML.match(/class="example-card"/g)||[]).length===d.examples.length,"all example cards "+d.label)}
 for(const [name,labels] of t.objects){r.go("#object/"+encodeURIComponent(name)+"/"+encodeURIComponent(labels[0]));check(r.app.innerHTML.includes('class="object-page"')&&r.app.innerHTML.includes('href="#entry/'+encodeURIComponent(labels[0])+'"'),"object route "+name)}
 for(const [name,d] of Object.entries(r.w.EXAMPLE_DIAGRAMS)){const labels=t.objects.get(name);check(!!labels,"diagram target "+name);r.go("#entry/"+encodeURIComponent(labels[0]));check(r.app.innerHTML.includes("まなびの図"),"diagram card "+name);r.go("#object/"+encodeURIComponent(name)+"/"+encodeURIComponent(labels[0]));check(r.app.innerHTML.includes("diagram-visual")&&r.app.innerHTML.includes("diagram-note")&&!r.app.innerHTML.includes('class="object-photo"'),"diagram detail "+name)}
 for(const [name,d] of Object.entries(r.w.EXAMPLE_TEXTS)){const labels=t.objects.get(name);check(!!labels,"text target "+name);r.go("#entry/"+encodeURIComponent(labels[0]));check(r.app.innerHTML.includes("ことばの例"),"text card "+name);r.go("#object/"+encodeURIComponent(name)+"/"+encodeURIComponent(labels[0]));check(r.app.innerHTML.includes("text-example-visual")&&r.app.innerHTML.includes("text-example-note")&&!r.app.innerHTML.includes('class="object-photo"'),"text detail "+name)}
 r.go("#object/unknown");check(r.app.innerHTML.includes("みつからない"),"unknown object safe");
 r.go("#photo-credits");check(r.app.innerHTML.includes("出典・利用条件"),"credits route");
 r.go("#book");check(r.results.innerHTML.includes("148 / 148"),"book list");
 check(r.app.innerHTML.includes('data-book-mode="objects"')&&r.results.innerHTML.includes('class="quick-object-section"'),"browse without keyboard");
 r.click({dataset:{bookMode:"objects"}});check((r.results.innerHTML.match(/data-object-name=/g)||[]).length===24&&r.results.innerHTML.includes("475 / 475"),"first 24 unique objects");
 r.click({id:"moreObjects",dataset:{}});check((r.results.innerHTML.match(/data-object-name=/g)||[]).length===48,"more objects");
 r.click({dataset:{filter:"生き物・人"}});check(r.results.innerHTML.includes('data-object-name="猫"')&&!r.results.innerHTML.includes('data-object-name="鉛筆"'),"object category");
 r.click({dataset:{filter:"すべて"}});r.input({id:"search",value:"くるま"});check(r.results.innerHTML.includes('data-object-name="自動車"')&&!r.results.innerHTML.includes('class="bookgrid"'),"object alias and mode");
 r.input({id:"search",value:"りんご"});check(r.results.innerHTML.includes('class="object-card-counters"')&&r.results.innerHTML.includes(">個</span>"),"counter preview");
 r.click({dataset:{bookMode:"counters"}});check(!r.results.innerHTML.includes("object-search-results")&&r.results.innerHTML.includes('class="bookgrid"'),"counter-only mode");
 r.click({dataset:{bookMode:"all"}});r.input({id:"search",value:""});
 r.input({id:"search",value:"えんぴつ"});check(r.results.innerHTML.includes("本"),"search hiragana");
 check(r.results.innerHTML.includes('class="object-search-results"')&&r.results.innerHTML.includes('data-object-name="鉛筆"'),"direct object search");
 check(r.results.innerHTML.indexOf('data-object-name="鉛筆"')<r.results.innerHTML.indexOf('class="bookgrid"'),"object results precede counter results");
 r.input({id:"search",value:"エンピツ"});check(r.results.innerHTML.includes('data-object-name="鉛筆"'),"katakana object search");
 r.input({id:"search",value:"りんご"});check((r.results.innerHTML.match(/data-object-name="りんご"/g)||[]).length===1,"deduplicate shared object");
 r.input({id:"search",value:"和室の広さ"});check(r.results.innerHTML.includes('data-object-name="和室の広さ"')&&r.results.innerHTML.includes("まなびの図"),"diagram search");
 r.input({id:"search",value:"短歌"});check(r.results.innerHTML.includes('data-object-name="短歌"')&&r.results.innerHTML.includes("ことばの例"),"text example search");
 r.input({id:"search",value:"zzzznotfound"});check(!r.results.innerHTML.includes("object-search-results")&&r.results.innerHTML.includes("見つからなかった"),"empty search result");
 r.input({id:"search",value:""});check(!r.results.innerHTML.includes("object-search-results")&&r.results.innerHTML.includes("148 / 148"),"clear restores all counters");
 r.go("#compare");check(r.app.innerHTML.includes("魚の数え方"),"compare");
 let reviewedSceneCount=0;for(const [theme,list] of Object.entries(t.scenePhotoRefs)){check(list.length===t.comparisons[theme].scenes.length,"scene ref shape "+theme);for(const name of list.filter(Boolean)){check(t.photos[name]?.visualReview==="passed"&&t.objects.has(name),"approved scene ref "+name);reviewedSceneCount++;}}
 check(reviewedSceneCount===18,"reviewed scene count");
 r.go("#object/"+encodeURIComponent("魚")+"/"+encodeURIComponent("匹"));check(r.app.innerHTML.includes('class="object-related-scenes"')&&r.app.innerHTML.includes('#scene/0/from/'+encodeURIComponent("魚")+'/'+encodeURIComponent("匹")),"object scene entry");
 r.go("#scene/0/from/"+encodeURIComponent("魚")+"/"+encodeURIComponent("匹"));check(r.app.innerHTML.includes('href="#object/'+encodeURIComponent("魚")+'/'+encodeURIComponent("匹")+'"')&&r.app.innerHTML.includes('data-scene-ref="魚"'),"related scene return and reference");
 r.go("#scene/0/from/"+encodeURIComponent("猫")+"/");check(r.app.innerHTML.includes("みつからない"),"invalid related scene origin");
 r.go("#scene/0");check(r.app.innerHTML.includes("sceneReveal")&&!r.app.innerHTML.includes('id="sceneAnswer"'),"guess before reveal");
 r.click({id:"sceneReveal",dataset:{}});check(r.app.innerHTML.includes("いっぴき")&&t.getDiscovery().scenes===1,"reveal fish");
 r.click({id:"sceneReveal",dataset:{}});check(t.getDiscovery().scenes===1,"no duplicate discovery");
 for(let ti=0;ti<t.comparisons.length;ti++){
  r.go("#scene/"+ti);const c=t.comparisons[ti];
  for(let i=0;i<c.scenes.length;i++){
   r.click({dataset:{sceneIndex:String(i)}});check(t.getDiscovery().revealed===false,"hidden scene "+ti+"/"+i);
   r.click({id:"sceneReveal",dataset:{}});check(t.getDiscovery().revealed&&r.app.innerHTML.includes('id="sceneAnswer"')&&r.app.innerHTML.includes(t.by[c.scenes[i].label].readings[0].split("/")[0]),"revealed scene "+ti+"/"+i);
  }
 }
 check(t.getDiscovery().scenes===87&&t.getDiscovery().themes===35,"all scenes and themes");
 const restored=make(store);check(restored.w.KAZOEKATA_TEST.getDiscovery().scenes===87,"restore discoveries");
 r.go("#scene/bad");check(r.app.innerHTML.includes("みつからない"),"invalid scene path");
 r.go("#record");check(r.app.innerHTML.includes("87 / 87"),"discovery record");
 r.click({id:"resetRecord",dataset:{}});check(t.getDiscovery().scenes===0,"reset discoveries");
 check(make(store).w.KAZOEKATA_TEST.getDiscovery().scenes===0,"reset persisted");
 const allQuizQuestions=t.pools.flat();check(Object.keys(t.quizPhotoRefs).length===66,"quiz photo map count");
 for(const [id,name] of Object.entries(t.quizPhotoRefs)){
  const q=allQuizQuestions.find(q=>q.id===id);check(q?.view==="counter"&&t.objects.get(name).includes(q.correct)&&t.quizPhoto(q)?.p.visualReview==="passed","validated quiz photo "+id);
 }
 for(const q of t.pools[2])check(!t.quizPhoto(q),"no misleading quantities on reading quiz "+q.id);
 const photoRuntime=make(new Map()),pt=photoRuntime.w.KAZOEKATA_TEST,pq=pt.pools[1].find(q=>q.id==="b0");
 pt.start(1,[pq]);photoRuntime.go("#play");check(photoRuntime.app.innerHTML.includes('data-quiz-ref="鉛筆"')&&photoRuntime.app.innerHTML.includes("画像の 出典")&&!photoRuntime.app.innerHTML.includes('class="minor quiz-object-link"'),"photo shown with credit before answer");
 pt.choose(pt.getSession().questions[0].choices.indexOf(pq.correct));check(photoRuntime.app.innerHTML.includes('class="minor quiz-object-link"')&&pt.getSession().score===1,"photo feedback link");
 photoRuntime.go("#object/"+encodeURIComponent("鉛筆")+"/"+encodeURIComponent("本"));check(photoRuntime.app.innerHTML.includes('class="minor object-quiz-return"'),"return from object to quiz");
 photoRuntime.go("#play");check(pt.getSession().chosen===pq.correct&&photoRuntime.app.innerHTML.includes('id="next"'),"preserve answered state");
 check(Object.keys(t.beginnerTopics).length===44&&t.pools[1].every(q=>t.beginnerTopics[q.id]),"all beginner prompts covered");
 check(photoRuntime.app.innerHTML.includes('class="quiz-answer-reading"')&&photoRuntime.app.innerHTML.includes("いっぽん"),"large first reading");
 pt.next();photoRuntime.go("#result");
 pt.start(1,[pq]);photoRuntime.go("#play");check(photoRuntime.app.innerHTML.includes('class="quiz-topic">えんぴつ')&&photoRuntime.app.innerHTML.includes("なんて かぞえる？"),"short beginner prompt");
 pt.choose(pt.getSession().questions[0].choices.findIndex(a=>a!==pq.correct));pt.next();photoRuntime.go("#result");check(photoRuntime.app.innerHTML.includes('class="mistake-photo-card"')&&photoRuntime.app.innerHTML.includes("/review"),"photo review card");
 photoRuntime.go("#object/"+encodeURIComponent("鉛筆")+"/"+encodeURIComponent("本")+"/review");check(photoRuntime.app.innerHTML.includes('href="#result">← ふくしゅうノートへ'),"review return");
 photoRuntime.go("#result");check(pt.getSummary().wrong.length===1&&photoRuntime.app.innerHTML.includes('id="retryWrong"'),"review state preserved");
 photoRuntime.go("#object/"+encodeURIComponent("猫")+"/"+encodeURIComponent("匹")+"/review");check(!photoRuntime.app.innerHTML.includes('href="#result">← ふくしゅうノートへ'),"invalid review origin ignored");
 r.go("#quiz");check(r.app.innerHTML.includes("level-action"),"level cards");
 t.start(1);r.go("#play");
 let q=t.getSession().questions[0];t.choose(q.choices.findIndex(a=>a!==q.correct));check(t.getSession().wrong.length===1,"wrong answer");
 let after=make(store),at=after.w.KAZOEKATA_TEST;after.go("#play");check(at.getSession()?.chosen===t.getSession().chosen&&at.getSession().wrong.length===1,"restore answered question");
 at.next();after.go("#play");check(at.getSession().index===1&&at.getSession().chosen===null,"advance");
 after.click({id:"quit",dataset:{}});after.go("#quiz");check(after.app.innerHTML.includes("つづきから"),"pause resume");
 let again=make(store),bt=again.w.KAZOEKATA_TEST;again.go("#play");check(bt.getSession().index===1&&bt.getSession().score===0,"restore paused");
 while(bt.getSession()){let s=bt.getSession(),x=s.questions[s.index];bt.choose(x.choices.indexOf(x.correct));bt.next()}
 again.go("#result");check(bt.getSummary().score===9&&bt.getSummary().wrong.length===1&&again.app.innerHTML.includes("ふくしゅうノート"),"finish and review");
 again.click({id:"retryWrong",dataset:{}});check(bt.getSession().questions.length===1&&bt.getSession().retry,"retry wrong");let x=bt.getSession().questions[0];bt.choose(x.choices.indexOf(x.correct));bt.next();check(bt.getSummary().score===1,"retry score");
 for(const l of [2,3]){bt.start(l);again.go("#play");while(bt.getSession()){let s=bt.getSession(),x=s.questions[s.index];bt.choose(x.choices.indexOf(x.correct));bt.next()}check(bt.getSummary().score===10,"perfect level "+l)}
 check(bt.restoreSession({level:1,questions:[{id:"missing",choices:[]}],index:0,chosen:null,answers:[]})===null,"invalid persisted state");
 const loaded=make(store);loaded.go("#record");check(loaded.app.innerHTML.includes("10 / 10"),"old record view");
}
let count=0;runTests(store=>makeRuntime(source,store),(ok,message)=>{if(!ok)throw Error("TEST "+message);count++});console.log(count+" regression checks passed");
