/* Node-only regression checks with a DOM stub; not browser UI tests. */
const fs=require("node:fs"),path=require("node:path");
const source=Object.fromEntries(["data.js","illustrations.js","questions.js","example-photos.js","example-diagrams.js","example-texts.js","app.js"].map(p=>[p,fs.readFileSync(path.join(__dirname,"..",p),"utf8")]));
function makeRuntime(source,store){
 const app={innerHTML:""},quick={innerHTML:""},results={innerHTML:""},notice={hidden:true},button={setAttribute(){},textContent:"",focus(){}},events={};
 const doc={querySelector(s){if(s==="#app")return app;if(s==="#quickObjects")return quick;if(s==="#bookResults")return results;if(s==="#storageNotice")return notice;return button},querySelectorAll(){return []},addEventListener(n,fn){events[n]=fn}};
 const location={hash:"#home"},w={addEventListener(){},scrollTo(){}},localStorage={getItem(k){return store.get(k)??null},setItem(k,v){store.set(k,v)}};
 for(const p of ["data.js","illustrations.js","questions.js","example-photos.js","example-diagrams.js","example-texts.js","app.js"])new Function("window","document","location","localStorage","confirm","alert",source[p])(w,doc,location,localStorage,()=>true,()=>{});
 return {w,app,quick,results,notice,go(hash){location.hash=hash;w.KAZOEKATA_TEST.render()},click(el){events.click({target:{closest:()=>el}})},input(target){events.input({target})}};
}
function runTests(make,check){
 const store=new Map();
 const r=make(store);
 const t=r.w.KAZOEKATA_TEST;
 check(t.data.length===148,"148 entries");
 check(t.comparisons.length===35,"35 comparisons");
 check([1,2,3].map(l=>t.pools[l].length).join(",")==="44,57,62","163 questions");
 for(const label of t.labLabels)check(t.by[label].readings.length===10,"lab readings "+label);
 check(t.labLabels.length===24,"twenty-four lab counters");
 r.go("#home");for(const x of ["book","reading","compare","quiz"])check(r.app.innerHTML.includes('href="#'+x+'"'),"home "+x);
 check(!r.app.innerHTML.includes("learning-guide")&&r.app.innerHTML.includes("count-stage"),"touch before grade");r.go("#adults");check(t.getGuide().grade===""&&r.app.innerHTML.includes("学年から探す"),"guide initial");
 for(let g=1;g<=6;g++){r.click({dataset:{grade:String(g)}});const guide=t.getGuide();check(guide.grade===String(g)&&guide.units.length>0&&r.app.innerHTML.includes(g+"ねんせいに おすすめ"),"grade "+g);check(r.app.innerHTML.includes('href="#book"')&&r.app.innerHTML.includes('href="#quiz"'),"free routes grade "+g)}
 r.click({dataset:{grade:"3"}});r.click({dataset:{guideUnit:"grapes"}});check(t.getGuide().last["3"]==="grapes","remember guide unit");
 r.go("#adults");check(r.app.innerHTML.includes("まえに えらんだ"),"last unit hint");
 const guided=make(store);check(guided.w.KAZOEKATA_TEST.getGuide().grade==="3"&&guided.w.KAZOEKATA_TEST.getGuide().last["3"]==="grapes","restore guide");
 r.click({dataset:{grade:"free"}});check(t.getGuide().grade==="free"&&t.getGuide().units.length===0,"free selection");
 r.click({dataset:{grade:"9"}});check(t.getGuide().grade==="free","invalid grade ignored");
 r.click({dataset:{grade:"1"}});r.click({dataset:{guideUnit:"quiz1",start:"1"}});check(t.getSession().level===1&&t.getGuide().last["1"]==="quiz1","start guide quiz");
 t.start(1);
 check(t.missions.length===18&&new Set(t.missions.map(m=>m.id)).size===18,"mission inventory");
 r.go("#mission");check(r.app.innerHTML.includes("ほんもの さがし")&&r.app.innerHTML.includes("0 / 18"),"mission menu");
 for(const m of t.missions){
  check(t.by[m.label]&&m.task&&m.reason,"mission data "+m.id);r.go("#mission/"+m.id);
  check(r.app.innerHTML.includes("missionReveal")&&!r.app.innerHTML.includes('id="missionAnswer"'),"mission hidden "+m.id);
  const before=t.getMissions().done.length;r.click({id:"missionDone",dataset:{}});check(t.getMissions().done.length===before,"unrevealed mission blocked "+m.id);
  r.click({id:"missionReveal",dataset:{}});check(r.app.innerHTML.includes('id="missionAnswer"')&&r.app.innerHTML.includes(t.by[m.label].readings[0].split("/")[0]),"mission answer "+m.id);
  r.click({id:"missionDone",dataset:{}});check(t.getMissions().done.includes(m.id)&&t.getMissions().done.length===before+1,"mission saved "+m.id);
  r.click({id:"missionDone",dataset:{}});check(t.getMissions().done.length===before+1,"no double count "+m.id);
 }
 check(make(store).w.KAZOEKATA_TEST.getMissions().done.length===18,"mission restore");
 r.go("#mission/constructor");check(r.app.innerHTML.includes("みつからない"),"invalid mission route");
 r.go("#sample");check((r.app.innerHTML.match(/class="sample-sheet"/g)||[]).length===3&&r.app.innerHTML.includes("printSample"),"three page print sample");
 r.go("#record");check(r.app.innerHTML.includes("18 / 18"),"mission record");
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
 check(r.app.innerHTML.includes('data-book-mode="objects"')&&r.quick.innerHTML.includes('class="quick-object-section"'),"browse without keyboard");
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
 pt.start(1,[pq]);photoRuntime.go("#play");check(photoRuntime.app.innerHTML.includes('pencil.webp')&&!photoRuntime.app.innerHTML.includes("画像の 出典"),"pencil starts as illustration");check(photoRuntime.app.innerHTML.includes('data-quiz-ref="鉛筆"')&&!photoRuntime.app.innerHTML.includes('class="minor quiz-object-link"')&&!photoRuntime.app.innerHTML.includes("data-photo-key"),"no photo or link before answer");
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
function runReviewTests(make,check){
 const key="kazoekata-review-v1",date="2026-12-12T00:00:00.000Z",empty={1:[],2:[],3:[]};
 const freshStore=new Map(),fresh=make(freshStore),bank=fresh.w.KAZOEKATA_TEST;
 const question=(level,id)=>bank.pools[level].find(q=>q.id===id);
 const pencil=question(1,"b0"),banana=question(1,"b17"),paper=question(1,"b1"),reading=question(2,"r0");
 const wrong=q=>q.choices.find(a=>a!==q.correct);
 const pending=runtime=>runtime.w.KAZOEKATA_TEST.getReview().pending;
 const finish=(runtime,wrongIds=[])=>{
  const t=runtime.w.KAZOEKATA_TEST;
  while(t.getSession()){
   const s=t.getSession(),q=s.questions[s.index];
   if(s.chosen===null)t.choose(q.choices.indexOf(wrongIds.includes(q.id)?wrong(q):q.correct));
   t.next();
  }
 };
 const complete=(runtime,level,questions,wrongIds=[])=>{runtime.w.KAZOEKATA_TEST.start(level,questions);finish(runtime,wrongIds)};
 const raw=(pendingValue=empty,latest=null)=>({version:1,pending:pendingValue,latest});
 const fromRaw=value=>make(new Map([[key,JSON.stringify(value)]]));
 check(bank.getReview().total===0&&bank.getSummary()===null&&!freshStore.has(key),"new review storage is optional and not written on load");
 fresh.go("#review");check(fresh.app.innerHTML.includes("ふくしゅう"),"empty review route");
 for(const level of [0,4,"1",null,NaN]){bank.startReview(level);check(bank.getSession()===null,"invalid review level ignored "+level)}
 bank.startReview(1);check(bank.getSession()===null,"empty review does not create a quiz");

 // Old records are not migrated or rewritten merely by opening the new app.
 const sessionStore=new Map(),sessionRuntime=make(sessionStore);sessionRuntime.w.KAZOEKATA_TEST.start(1,[pencil]);
 const legacy=new Map([
  ["kazoekata-kana-v1","false"],
  ["kazoekata-record-v1",JSON.stringify([{level:1,score:7,total:10,date,retry:false}],null,2)],
  ["kazoekata-seen-v1",'[ "本", "枚" ]'],
  ["kazoekata-session-v2",sessionStore.get("kazoekata-session-v2")],
  ["kazoekata-discovery-v1","[]"],
  ["kazoekata-guide-v1",'{"grade":"3","last":{"3":"grapes"}}'],
  ["kazoekata-missions-v1",'["pencil"]'],
  ["unrelated-data","keep this value"]
 ]);
 const legacyBefore=JSON.stringify([...legacy]),legacyRuntime=make(legacy);
 for(const route of ["#home","#quiz","#review","#record"])legacyRuntime.go(route);
 check(JSON.stringify([...legacy])===legacyBefore,"loading and browsing preserves every existing storage value byte for byte");
 check(legacyRuntime.w.KAZOEKATA_TEST.getSession()?.questions[0].id===pencil.id&&legacyRuntime.app.innerHTML.includes("7 / 10"),"old session and score still load");
 check(!legacy.has(key)&&legacyRuntime.w.KAZOEKATA_TEST.getReview().total===0,"old scores do not invent missing mistake details");

 const store=new Map(),r=make(store),t=r.w.KAZOEKATA_TEST;
 t.start(1,[pencil,banana,paper]);
 const first=t.getSession().questions[0];t.choose(first.choices.indexOf(wrong(first)));
 check(t.getReview().total===0&&!store.has(key),"answer alone does not commit review state");
 finish(r,[banana.id]);
 check(pending(r)[1].join(",")==="b0,b17"&&t.getReview().total===2,"completed mistakes become review questions");
 check(pencil.correct===banana.correct,"fixture uses separate questions sharing one counter");
 const saved=store.get(key),result=t.getSummary();t.next();
 check(store.get(key)===saved&&JSON.parse(store.get("kazoekata-record-v1")).length===1,"repeated completion cannot duplicate review or score records");
 const reloaded=make(store),rt=reloaded.w.KAZOEKATA_TEST;
 reloaded.go("#result");
 check(rt.getSummary()?.score===1&&rt.getSummary()?.total===3&&rt.getSummary()?.wrong.length===2,"latest result survives a fresh runtime");
 check(rt.getSummary().wrong.every(q=>q.prompt===question(1,q.id).prompt&&q.correct===question(1,q.id).correct&&q.chosen===result.wrong.find(original=>original.id===q.id).chosen),"restored mistakes use canonical questions and selected answers");
 check(reloaded.app.innerHTML.includes('class="mistake-photo-card"'),"restored result keeps photo review cards");
 reloaded.go("#object/"+encodeURIComponent("鉛筆")+"/"+encodeURIComponent("本")+"/review");
 check(reloaded.app.innerHTML.includes('href="#result">← ふくしゅうノートへ'),"restored photo detail can return to the latest notebook");
 for(const route of ["#home","#quiz","#record"]){reloaded.go(route);check(reloaded.app.innerHTML.includes('href="#review"'),"review entry from "+route)}
 complete(reloaded,2,[reading],[reading.id]);
 check(pending(reloaded)[1].length===2&&pending(reloaded)[2].join(",")===reading.id,"other levels keep their own review questions");
 rt.startReview(1);
 check(rt.getSession()?.level===1&&rt.getSession()?.retry===true&&rt.getSession()?.questions.length===2,"saved review starts a same-level retry");
 check(rt.getSession().questions.every(q=>[pencil.id,banana.id].includes(q.id)),"saved review contains only pending questions");
 finish(reloaded,[banana.id]);
 check(pending(reloaded)[1].join(",")===banana.id&&pending(reloaded)[2].join(",")===reading.id,"correct answer removes only its question, retaining same-counter and other-level mistakes");
 complete(reloaded,1,[banana],[banana.id]);
 check(pending(reloaded)[1].length===1&&rt.getReview().total===2,"repeated wrong answers are not duplicated");
 rt.startReview(2);finish(reloaded);
 check(pending(reloaded)[2].length===0&&pending(reloaded)[1].join(",")===banana.id,"correct retry clears only the reviewed level");

 // Opening the previous result and review menu must not replace an unfinished quiz.
 const previousSummary=JSON.stringify(rt.getSummary()),previousSaved=store.get(key);
 rt.start(3);const active=rt.getSession(),activeRaw=store.get("kazoekata-session-v2");
 rt.startReview(1);
 check(rt.getSession()===active&&store.get("kazoekata-session-v2")===activeRaw,"review start preserves an active quiz");
 reloaded.go("#review");reloaded.click({dataset:{reviewStart:"1"}});
 check(rt.getSession()===active,"review click also preserves an active quiz");
 reloaded.click({dataset:{reviewStart:"9"}});check(rt.getSession()===active,"invalid review button does not alter a session");
 reloaded.go("#result");
 check(JSON.stringify(rt.getSummary())===previousSummary&&store.get(key)===previousSaved,"starting another quiz keeps the previous result and pending work");
 const activeQuestion=active.questions[0];rt.choose(activeQuestion.choices.indexOf(wrong(activeQuestion)));
 const paused=make(store),pausedTest=paused.w.KAZOEKATA_TEST;
 check(pausedTest.getSession()?.chosen===wrong(activeQuestion)&&pausedTest.getSession()?.level===3,"active answer resumes alongside persistent review");
 check(JSON.stringify(pausedTest.getSummary())===previousSummary&&store.get(key)===previousSaved,"partial answers do not replace the last completed result");
 finish(paused);
 check(pausedTest.getSummary().level===3&&pending(paused)[3].includes(activeQuestion.id)&&pending(paused)[1].includes(banana.id),"finishing a resumed quiz updates review without losing other levels");

 // The next batch reaches questions beyond the first ten, even after all ten are wrong.
 const ids=bank.pools[1].slice(0,12).map(q=>q.id),queued=fromRaw(raw({1:ids,2:[reading.id],3:[]})),qt=queued.w.KAZOEKATA_TEST;
 queued.go("#review");queued.click({dataset:{reviewStart:"1"}});
 check(qt.getSession()?.questions.length===10&&qt.getSession().questions.every(q=>ids.slice(0,10).includes(q.id)),"review batches use at most ten pending questions");
 finish(queued,ids);
 check(pending(queued)[1].length===12&&new Set(pending(queued)[1]).size===12,"failed batch keeps each pending question once");
 qt.startReview(1);
 check(qt.getSession().questions.some(q=>q.id===ids[10])&&qt.getSession().questions.some(q=>q.id===ids[11]),"unattempted review questions are reached on the next batch");
 check(qt.getSession().questions.every(q=>bank.pools[1].some(p=>p.id===q.id))&&pending(queued)[2].length===1,"review does not mix question levels");

 const validLatest={level:1,questions:[{id:pencil.id,answer:wrong(pencil)}],date,retry:false};
 const dirty=fromRaw(raw({1:[pencil.id,pencil.id,reading.id,"missing",null,17,{},"constructor"],2:"r0",3:["a0"]},{...validLatest,score:99,wrong:[],questions:[{id:pencil.id,answer:wrong(pencil),prompt:"FAKE QUESTION",correct:wrong(pencil),note:"FAKE NOTE"}]}));
 const dirtyTest=dirty.w.KAZOEKATA_TEST;
 check(pending(dirty)[1].join(",")===pencil.id&&pending(dirty)[2].length===0&&pending(dirty)[3].join(",")==="a0","invalid, duplicate and wrong-level pending IDs are ignored");
 check(dirtyTest.getSummary()?.score===0&&dirtyTest.getSummary()?.wrong[0].prompt===pencil.prompt&&dirtyTest.getSummary()?.wrong[0].note===pencil.note,"stored prompt, answer key and score cannot override canonical content");
 for(const bad of [null,[],"invalid",{version:2,pending:{1:[pencil.id]},latest:validLatest},{version:"1",pending:{1:[pencil.id]},latest:validLatest}]){
  const broken=fromRaw(bad).w.KAZOEKATA_TEST;
  check(broken.getReview().total===0&&broken.getSummary()===null,"unrecognized review payload is ignored "+JSON.stringify(bad));
 }
 const badLatest=[
  {...validLatest,level:4},
  {...validLatest,level:"1"},
  {...validLatest,date:"bad date"},
  {...validLatest,date:null},
  {...validLatest,retry:"true"},
  {...validLatest,questions:[]},
  {...validLatest,questions:null},
  {...validLatest,questions:[null]},
  {...validLatest,questions:[{id:"missing",answer:wrong(pencil)}]},
  {...validLatest,questions:[{id:reading.id,answer:wrong(reading)}]},
  {...validLatest,questions:[{id:pencil.id,answer:"not a choice"}]},
  {...validLatest,questions:[{id:pencil.id,answer:wrong(pencil)},{id:pencil.id,answer:pencil.correct}]},
  {...validLatest,questions:bank.pools[1].slice(0,11).map(q=>({id:q.id,answer:q.correct}))}
 ];
 for(const [i,latest] of badLatest.entries()){
  const payload=JSON.stringify(raw({1:[pencil.id],2:[],3:[]},latest)),brokenStore=new Map([[key,payload]]),broken=make(brokenStore).w.KAZOEKATA_TEST;
  check(broken.getSummary()===null&&broken.getReview().total===1,"invalid latest result is isolated from valid pending work "+i);
  check(brokenStore.get(key)===payload,"invalid stored data is not rewritten on load "+i);
 }
 const malformed=make(new Map([[key,"{ broken json"]]));check(malformed.w.KAZOEKATA_TEST.getReview().total===0&&malformed.w.KAZOEKATA_TEST.getSummary()===null,"malformed review JSON does not prevent startup");

 const readBlocked=new Map();readBlocked.get=k=>{if(k===key)throw Error("storage read blocked");return Map.prototype.get.call(readBlocked,k)};
 const noRead=make(readBlocked);check(noRead.notice.hidden===false&&noRead.w.KAZOEKATA_TEST.getReview().total===0,"unavailable storage shows a notice and leaves review usable");
 const writeBlocked=new Map();writeBlocked.set=function(k,v){if(k===key)throw Error("storage full");return Map.prototype.set.call(this,k,v)};
 const noWrite=make(writeBlocked);complete(noWrite,1,[pencil],[pencil.id]);noWrite.go("#result");
 check(noWrite.notice.hidden===false&&!writeBlocked.has(key),"failed review save is reported");
 check(noWrite.w.KAZOEKATA_TEST.getSummary()?.wrong[0].id===pencil.id&&noWrite.w.KAZOEKATA_TEST.getReview().total===1&&noWrite.app.innerHTML.includes("ふくしゅうノート"),"save failure retains the current result and review in memory");
 check(JSON.parse(writeBlocked.get("kazoekata-record-v1")).length===1,"failed new storage does not block existing score recording");

 // Separate tabs share storage but retain independent in-memory snapshots.
 const sharedStore=new Map(),tabA=make(sharedStore),tabB=make(sharedStore);
 complete(tabA,1,[pencil],[pencil.id]);
 complete(tabB,2,[reading],[reading.id]);
 const bothTabs=make(sharedStore);
 check(pending(bothTabs)[1].includes(pencil.id)&&pending(bothTabs)[2].includes(reading.id),"a stale tab retains new review work completed in another level");
 const tabC=make(sharedStore);
 complete(tabA,1,[pencil]);
 complete(tabC,1,[banana],[banana.id]);
 const afterRemoval=make(sharedStore);
 check(!pending(afterRemoval)[1].includes(pencil.id)&&pending(afterRemoval)[1].includes(banana.id)&&pending(afterRemoval)[2].includes(reading.id),"a stale tab cannot revive a question already answered correctly elsewhere");

 // A temporary write failure must preserve both unsaved additions and removals.
 const recoveryStore=new Map([[key,JSON.stringify(raw({1:[pencil.id,paper.id],2:[],3:[]}))]]),beforeFailure=recoveryStore.get(key);
 let reviewWriteFails=true;
 recoveryStore.set=function(k,v){if(k===key&&reviewWriteFails)throw Error("temporarily full");return Map.prototype.set.call(this,k,v)};
 const recovering=make(recoveryStore);
 complete(recovering,2,[reading],[reading.id]);
 complete(recovering,1,[pencil,banana],[banana.id]);
 check(recoveryStore.get(key)===beforeFailure&&recovering.notice.hidden===false,"temporary failures leave the last saved data intact and show a notice");
 check(pending(recovering)[2].includes(reading.id)&&pending(recovering)[1].includes(banana.id)&&!pending(recovering)[1].includes(pencil.id),"successive failed saves keep all current review changes in memory");
 reviewWriteFails=false;
 const advanced=question(3,"a0");complete(recovering,3,[advanced],[advanced.id]);
 const recovered=make(recoveryStore);
 check(pending(recovered)[1].includes(paper.id)&&pending(recovered)[1].includes(banana.id)&&pending(recovered)[2].includes(reading.id)&&pending(recovered)[3].includes(advanced.id),"the next successful completion saves previously unsaved mistakes and untouched pending work");
 check(!pending(recovered)[1].includes(pencil.id),"recovery does not resurrect a correct answer whose earlier save failed");

 paused.go("#record");pausedTest.start(1,[pencil]);paused.click({id:"resetRecord",dataset:{}});
 const reset=make(store).w.KAZOEKATA_TEST;
 check(pausedTest.getReview().total===0&&pausedTest.getSummary()===null&&pausedTest.getSession()===null,"explicit record reset clears current review and quiz");
 check(reset.getReview().total===0&&reset.getSummary()===null&&reset.getSession()===null,"explicit review reset persists after reload");
}
function runReviewStudyTests(make,check){
 const key="kazoekata-review-v1",date="2026-12-12T01:00:00.000Z",bank=make(new Map()).w.KAZOEKATA_TEST;
 const q=(level,id)=>bank.pools[level].find(item=>item.id===id),ids=bank.pools[1].slice(0,12).map(item=>item.id);
 const tags=(html,className,tag="[a-z][a-z0-9-]*")=>[...html.matchAll(new RegExp("<"+tag+"\\b[^>]*>","g"))].map(m=>m[0]).filter(s=>(s.match(/\bclass="([^"]*)"/)?.[1]||"").split(/\s+/).includes(className));
 const href=(html,className)=>tags(html,className,"a")[0]?.match(/\bhref="([^"]*)"/)?.[1];
 const linkText=(html,label)=>[...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].find(m=>m[2].replace(/<[^>]+>/g,"")===label)?.[1].match(/\bhref="([^"]*)"/)?.[1];
 const cardId=html=>tags(html,"review-study-card")[0]?.match(/\bdata-review-question="([^"]*)"/)?.[1];
 const textFor=(html,className)=>{
  const opening=tags(html,className)[0];if(!opening)return "";
  const name=opening.match(/^<([a-z][a-z0-9-]*)/)[1],start=html.indexOf(opening)+opening.length,end=html.indexOf("</"+name+">",start);
  return html.slice(start,end).replace(/<[^>]+>/g,"");
 };
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const latestQuestion=q(3,"a0"),latest={level:3,questions:[{id:latestQuestion.id,answer:latestQuestion.choices.find(a=>a!==latestQuestion.correct)}],date,retry:false};
 const review={version:1,pending:{1:ids,2:["r1","r23","r14"],3:["a0","a25","a36","a37","ext28"]},latest};
 const sessionStore=new Map(),sessionRuntime=make(sessionStore),sessionTest=sessionRuntime.w.KAZOEKATA_TEST;
 sessionTest.start(2,[q(2,"r0"),q(2,"r1")]);
 const first=sessionTest.getSession().questions[0];sessionTest.choose(first.choices.findIndex(a=>a!==first.correct));
 const store=new Map([
  [key,JSON.stringify(review,null,2)],
  ["kazoekata-session-v2",sessionStore.get("kazoekata-session-v2")],
  ["kazoekata-kana-v1","true"],
  ["kazoekata-seen-v1","[]"],
  ["kazoekata-record-v1",JSON.stringify([{level:3,score:0,total:1,date,retry:false}])],
  ["kazoekata-discovery-v1","[]"],
  ["kazoekata-guide-v1",'{"grade":"3","last":{"3":"grapes"}}'],
  ["kazoekata-missions-v1",'["pencil"]'],
  ["unrelated-data","unchanged"]
 ]);
 const before=JSON.stringify([...store]),r=make(store),t=r.w.KAZOEKATA_TEST;
 const summaryBefore=JSON.stringify(t.getSummary()),sessionBefore=JSON.stringify(t.getSession()),pendingBefore=JSON.stringify(t.getReview());
 r.go("#review");
 check([1,2,3].every(level=>tags(r.app.innerHTML,"review-notebook-link","a").some(tag=>tag.includes('href="#review/'+level+'"'))),"saved levels offer a notebook entry");
 const empty=make(new Map());empty.go("#review");check(tags(empty.app.innerHTML,"review-notebook-link").length===0,"empty levels do not offer a notebook");
 r.go("#review/1");check(cardId(r.app.innerHTML)===ids[0],"notebook starts at the first pending question");
 check(tags(r.app.innerHTML,"review-study").length===1&&tags(r.app.innerHTML,"review-study-answer").length===1,"notebook shows its answer immediately");
 check(textFor(r.app.innerHTML,"review-study-answer").includes(q(1,"b0").correct)&&tags(r.app.innerHTML,"review-study-note").length===1&&r.app.innerHTML.includes(escape(q(1,"b0").note)),"notebook shows the canonical answer and explanation");
 check(r.app.innerHTML.includes('data-quiz-ref="鉛筆"')&&!r.app.innerHTML.includes("えらんだ答え"),"older pending photo card does not invent a previous selected answer");
 check(/1\s*\/\s*12/.test(textFor(r.app.innerHTML,"review-study-progress")),"notebook shows position among all pending questions");
 check(tags(r.app.innerHTML,"review-study-prev").length===0&&href(r.app.innerHTML,"review-study-next")==="#review/1/"+ids[1],"first notebook card has only its next neighbor");
 const startTag=r.app.innerHTML.match(/<button\b[^>]*data-review-start="1"[^>]*>/)?.[0];
 check(!!startTag&&/\bdisabled(?:\s|>|=)/.test(startTag),"notebook retry is disabled while a quiz is active");
 r.click({dataset:{reviewStart:"1"}});check(JSON.stringify(t.getSession())===sessionBefore,"notebook retry cannot replace the active quiz");
 for(const [index,id] of ids.entries()){
  r.go("#review/1/"+id);
  check(cardId(r.app.innerHTML)===id,"notebook can open every pending card "+id);
  check(href(r.app.innerHTML,"review-study-prev")===(index?"#review/1/"+ids[index-1]:undefined)&&href(r.app.innerHTML,"review-study-next")===(index+1<ids.length?"#review/1/"+ids[index+1]:undefined),"notebook preserves pending order and endpoints "+id);
 }
 r.go("#review/1/b7");check(!r.app.innerHTML.includes('class="quiz-ref-img"')&&tags(r.app.innerHTML,"review-study-answer").length===1,"a question without an approved photo still has a study card");

 r.go("#review/1/b0");
 const objectURL=href(r.app.innerHTML,"review-study-object"),counterURL=href(r.app.innerHTML,"review-study-counter"),labURL=href(r.app.innerHTML,"review-study-lab");
 check(objectURL==="#object/"+encodeURIComponent("鉛筆")+"/"+encodeURIComponent("本")+"/study/1/b0","photo notebook links to its exact object and origin");
 check(counterURL==="#entry/"+encodeURIComponent("本")+"/study/1/b0"&&labURL==="#reading/study/1/b0","counter notebook links retain the exact question origin");
 for(const route of [objectURL,counterURL,labURL]){
  r.go(route);check(href(r.app.innerHTML,"review-study-return")==="#review/1/b0","notebook destination returns to the exact old pending question "+route);
  r.go(href(r.app.innerHTML,"review-study-return"));check(cardId(r.app.innerHTML)==="b0","return restores the source notebook card "+route);
 }
 // Related destinations must preserve the origin through a second in-context link.
 const unchanged=()=>JSON.stringify([...store])===before&&JSON.stringify(t.getSummary())===summaryBefore&&JSON.stringify(t.getSession())===sessionBefore;
 r.go(labURL);
 const labDictionaryURL=linkText(r.app.innerHTML,"ずかんで くわしく");
 check(labDictionaryURL===counterURL,"study lab keeps the origin on its matching dictionary link");
 r.go(labDictionaryURL);r.go(href(r.app.innerHTML,"review-study-return"));
 check(cardId(r.app.innerHTML)==="b0"&&unchanged(),"lab to dictionary to notebook preserves storage and quiz state");
 r.go(objectURL);
 const objectCounterURL=tags(r.app.innerHTML,"object-counter-card","a").find(tag=>tag.includes('href="#entry/'+encodeURIComponent("本")))?.match(/\bhref="([^"]*)"/)?.[1];
 check(objectCounterURL===counterURL,"study object keeps the origin on its matching counter link");
 r.go(objectCounterURL);r.go(href(r.app.innerHTML,"review-study-return"));
 check(cardId(r.app.innerHTML)==="b0"&&unchanged(),"object to counter to notebook preserves storage and quiz state");
 r.go(counterURL);
 const sourcePhotoURL=tags(r.app.innerHTML,"example-card","a").find(tag=>tag.includes('data-object-name="鉛筆"'))?.match(/\bhref="([^"]*)"/)?.[1];
 check(sourcePhotoURL===objectURL,"study counter keeps the origin on the original question's photo");
 const otherObject=t.by["本"].examples.find(name=>name!=="鉛筆"),otherPhotoURL=tags(r.app.innerHTML,"example-card","a").find(tag=>tag.includes('data-object-name="'+escape(otherObject)+'"'))?.match(/\bhref="([^"]*)"/)?.[1];
 check(otherPhotoURL==="#object/"+encodeURIComponent(otherObject)+"/"+encodeURIComponent("本"),"unrelated dictionary examples keep their ordinary object routes");
 r.go(sourcePhotoURL);r.go(href(r.app.innerHTML,"review-study-return"));
 check(cardId(r.app.innerHTML)==="b0"&&unchanged(),"counter to source photo to notebook preserves storage and quiz state");
 r.go(labURL);r.click({dataset:{labLabel:"匹"},classList:{contains:()=>false}});
 check(linkText(r.app.innerHTML,"ずかんで くわしく")==="#entry/"+encodeURIComponent("匹"),"a different lab counter opens its ordinary dictionary route");
 check(JSON.stringify([...store])===before,"notebook and its dictionary destinations do not mark seen entries or write any storage");

 // Reading targets are explicitly checked against the actual learning content.
 const expectedReading={r14:["着",1],r15:["着",6],r16:["足",1],r17:["足",6],r26:["台",1],r27:["台",6],r28:["頭",1],r29:["頭",6],r30:["羽",2],r31:["羽",4],r32:["軒",1],r33:["軒",6],r34:["機",1],r35:["機",6],r36:["両",1],r37:["切れ",1],r38:["房",1],r39:["皿",2],r40:["回",1],r41:["回",6],r42:["分",1],r43:["分",3],r44:["分",6],r48:["歳",1],r0:["本",1],r1:["本",3],r2:["本",6],r3:["匹",1],r4:["匹",3],r5:["匹",6],r6:["杯",1],r7:["杯",3],r8:["杯",6],r9:["個",1],r10:["個",6],r11:["個",8],r12:["冊",1],r13:["冊",6],r18:["人",1],r19:["人",2],r20:["人",4],r21:["つ",3],r22:["つ",6],r23:["つ",10],r24:["枚",1],r25:["枚",3]};
 for(const [id,[label,number]] of Object.entries(expectedReading)){
  const target=t.reviewReadingTarget(q(2,id));
  check(target?.label===label&&target?.number===number&&t.by[label].readings[number-1].split("/").includes(q(2,id).correct),"reading target matches the canonical answer "+id);
 }
 check(t.reviewReadingTarget(q(1,"b0"))?.label==="本"&&t.reviewReadingTarget(q(1,"b0"))?.number===1,"counter review starts at one unit in the lab");
 check(!t.reviewReadingTarget({...q(2,"r1"),correct:"wrong reading"}),"changed answer cannot silently reuse an incompatible lab target");
 for(const id of ["a25","a36","a37","ext28"])check(!t.reviewReadingTarget(q(3,id)),"ambiguous advanced reading has no guessed lab target "+id);
 for(const id of ["r45","r46","r47","ext13"])check(!t.reviewReadingTarget(q(2,id)),"unsupported reading does not link to an unrelated lab "+id);
 r.go("#review/2/r1");
 check(!r.app.innerHTML.includes('class="quiz-ref-img"')&&r.app.innerHTML.includes("イラストは ものの れい")&&r.app.innerHTML.includes("もんだいに 書いてある かずと よみかた"),"reading notebook uses an illustration with a quantity caveat");
 check(textFor(r.app.innerHTML,"review-study-answer").includes("さんぼん")&&r.app.innerHTML.includes(escape(q(2,"r1").note)),"reading notebook shows the requested reading, not a one-unit substitute");
 r.go(href(r.app.innerHTML,"review-study-lab"));
 check(t.getLab().label==="本"&&t.getLab().number===3&&href(r.app.innerHTML,"review-study-return")==="#review/2/r1","reading lab opens at the exact requested number");
 r.click({dataset:{labNumber:"6"},classList:{contains:()=>false}});
 r.click({dataset:{labLabel:"匹"},classList:{contains:()=>false}});
 check(t.getLab().label==="匹"&&t.getLab().number===6,"lab controls are not reset by rerendering the study route");
 r.go("#reading/study/2/r1");check(t.getLab().label==="匹"&&t.getLab().number===6,"same study URL preserves exploratory lab selection");
 r.go("#review/2/r1");r.go("#reading/study/2/r1");
 check(t.getLab().label==="本"&&t.getLab().number===3,"reentering from the notebook resets to the question's reading");
 const directLab=make(store);directLab.go("#reading/study/2/r1");check(directLab.w.KAZOEKATA_TEST.getLab().label==="本"&&directLab.w.KAZOEKATA_TEST.getLab().number===3,"a fresh runtime opens the deep-linked reading target");
 r.go("#review/2/r23");r.go(href(r.app.innerHTML,"review-study-lab"));
 check(t.getLab().label==="つ"&&t.getLab().number===10&&r.app.innerHTML.includes('class="lab-written">10</p>')&&!r.app.innerHTML.includes('class="lab-written">10つ</p>'),"ten things keeps the special とお reading and written form");
 for(const [level,id] of [[3,"a25"],[3,"a36"],[3,"a37"],[3,"ext28"]]){
  r.go("#review/"+level+"/"+id);check(cardId(r.app.innerHTML)===id&&!href(r.app.innerHTML,"review-study-lab")&&textFor(r.app.innerHTML,"review-study-answer").includes(q(level,id).correct),"unsupported lab target keeps its canonical explanation "+id);
 }

 const badRoutes=["#review/0","#review/4","#review/no-level","#review/1/missing","#review/1/r1","#review/2/b0","#review/1/b37","#review/1/b0/extra","#review/1/%E0%A4%A","#object/"+encodeURIComponent("猫")+"/"+encodeURIComponent("匹")+"/study/1/b0",objectURL+"/extra","#entry/"+encodeURIComponent("匹")+"/study/1/b0",counterURL+"/extra","#reading/study/2/r26","#reading/study/2/r0","#reading/study/1/b0/extra"];
 for(const route of badRoutes){r.go(route);check(tags(r.app.innerHTML,"review-study-empty").length===1&&!cardId(r.app.innerHTML),"invalid study route is handled safely "+route)}
 const latestRef=t.quizPhoto(latestQuestion),oldResultURL="#object/"+encodeURIComponent(latestRef.name)+"/"+encodeURIComponent(latestQuestion.correct)+"/review";
 r.go(oldResultURL);check(r.app.innerHTML.includes('href="#result">← ふくしゅうノートへ'),"existing latest-result photo route still returns to the result");
 r.go("#object/"+encodeURIComponent("鉛筆")+"/"+encodeURIComponent("本")+"/review");check(!r.app.innerHTML.includes('href="#result">← ふくしゅうノートへ'),"older pending work cannot masquerade as the latest-result origin");
 const reloaded=make(store);reloaded.go("#review/1/"+ids[11]);
 check(cardId(reloaded.app.innerHTML)===ids[11]&&href(reloaded.app.innerHTML,"review-study-prev")==="#review/1/"+ids[10],"notebook deep link beyond ten survives reload");
 check(JSON.stringify([...store])===before&&JSON.stringify(t.getSummary())===summaryBefore&&JSON.stringify(t.getSession())===sessionBefore&&JSON.stringify(t.getReview())===pendingBefore,"all study navigation preserves storage, latest result, active quiz and pending order");

 const idleStore=new Map([[key,JSON.stringify(review)]]),idle=make(idleStore),idleTest=idle.w.KAZOEKATA_TEST;
 idle.go("#review/1/b0");
 const idleStart=idle.app.innerHTML.match(/<button\b[^>]*data-review-start="1"[^>]*>/)?.[0];
 check(!!idleStart&&!/\bdisabled(?:\s|>|=)/.test(idleStart),"notebook retry is available without an active quiz");
 idle.click({dataset:{reviewStart:"1"}});check(idleTest.getSession()?.level===1&&idleTest.getSession()?.questions.length===10&&idleTest.getReview().pending[1].length===12,"notebook starts the existing ten-question review without marking any card correct");
 const ordinaryStore=new Map(),ordinary=make(ordinaryStore);ordinary.go("#entry/"+encodeURIComponent("本"));
 check(JSON.parse(ordinaryStore.get("kazoekata-seen-v1")).includes("本"),"ordinary dictionary browsing still records seen counters");
}

function runShortPracticeTests(make,check){
 const store=new Map([["kazoekata-record-v1",JSON.stringify([{level:1,score:7,total:10,date:"2026-12-01T00:00:00Z",retry:false}])],["unrelated",JSON.stringify({keep:true})]]);
 let r=make(store),t=r.w.KAZOEKATA_TEST;
 r.go("#quiz");
 check((r.app.innerHTML.match(/class="minor short-practice-button"/g)||[]).length===6,"three and five buttons for each level");
 check((r.app.innerHTML.match(/class="level level-action"/g)||[]).length===3,"original ten question buttons retained");
 const initial=store.get("kazoekata-record-v1");
 r.click({dataset:{start:"1",count:"3"}});
 check(t.getSession()?.questions.length===3&&!t.getSession().retry,"three question normal session");
 check(new Set(t.getSession().questions.map(q=>q.id)).size===3,"three unique questions");
 check(store.get("kazoekata-record-v1")===initial,"starting does not change scores");
 let q=t.getSession().questions[0];t.choose(q.choices.findIndex(a=>a!==q.correct));
 const missed=q.id,raw=store.get("kazoekata-session-v2");
 const same=t.getSession();r.click({dataset:{start:"1",count:"4"}});
 check(t.getSession()===same&&store.get("kazoekata-session-v2")===raw,"invalid count cannot replace interrupted quiz");
 t.start(1,null,0);check(t.getSession()===same,"invalid direct count ignored");
 r=make(store);t=r.w.KAZOEKATA_TEST;r.go("#play");
 check(t.getSession().questions.length===3&&t.getSession().chosen!==null&&t.getSession().wrong[0].id===missed,"short answered state restores");
 t.next();
 while(t.getSession()){const s=t.getSession(),q=s.questions[s.index];t.choose(q.choices.indexOf(q.correct));t.next()}
 check(t.getSummary().total===3&&t.getSummary().score===2&&!t.getSummary().retry,"short result denominator");
 check(t.getReview().pending[1].includes(missed),"short wrong answer enters review");
 r.go("#result");
 check(r.app.innerHTML.includes("もう3もん やってみる")&&r.app.innerHTML.includes('data-count="3"'),"same length restart");
 r.go("#record");
 check(r.app.innerHTML.includes("7 / 10")&&!r.app.innerHTML.includes("かぞえかた名人 認定！"),"short results do not alter best or certification");
 const log=JSON.parse(store.get("kazoekata-record-v1"));
 check(log[0].score===2&&log[0].total===3&&!log[0].retry&&log[1].score===7,"short result uses existing record format");
 check(store.get("unrelated")===JSON.stringify({keep:true}),"unrelated keys retained");
 r.click({dataset:{start:"2",count:"5"}});check(t.getSession()?.questions.length===5&&t.getSession().level===2,"five question normal session");
 while(t.getSession()){const s=t.getSession(),q=s.questions[s.index];t.choose(q.choices.indexOf(q.correct));t.next()}
 check(t.getSummary().total===5&&t.getSummary().score===5&&!t.getSummary().retry,"five result correct");
 r.go("#record");check(!r.app.innerHTML.includes("かぞえかた名人 認定！"),"perfect short practice is not certification");
 r.click({dataset:{start:"3"}});check(t.getSession()?.questions.length===10,"default ten unchanged");
 r=make(store);t=r.w.KAZOEKATA_TEST;check(t.getSession()?.questions.length===10,"legacy ten session restores");
}

function runFocusReviewTests(make,check){
 const key="kazoekata-review-v1",store=new Map([[key,JSON.stringify({version:1,pending:{1:["b17","b1","b0","b4","b24"],2:["r0","r2","r14","r15","r23"],3:["a36","a8","a27"]},latest:null})],["unrelated","keep"]]);
 let r=make(store),t=r.w.KAZOEKATA_TEST;
 const snapshot=()=>JSON.stringify([...store]);
 const before=snapshot();r.go("#review");
 check(snapshot()===before,"focus menu is read-only");
 const groups=t.focusGroups(),get=(level,label)=>groups.find(g=>g.level===level&&g.label===label);
 check(groups.flatMap(g=>g.questions).length===13,"all pending questions in exactly one focus group");
 check(new Set(groups.flatMap(g=>g.questions.map(q=>g.level+":"+q.id))).size===13,"no duplicate focus membership");
 check(get(1,"本").questions.map(q=>q.id).join(",")==="b17,b0","pending order retained for same counter");
 check(get(1,"枚").questions.map(q=>q.id).join(",")==="b1","different counter separated");
 check(get(2,"本").questions.map(q=>q.id).join(",")==="r0,r2","reading variant grouped independently by level");
 check(get(2,"着").questions.map(q=>q.id).join(",")==="r14,r15","literal validated reading outside lab");
 check(get(2,"つ").questions[0].id==="r23","special ten reading");
 check(get(3,"other-reading").questions[0].id==="a36","non-counter reading is not mislabeled");
 check(get(3,"本").questions[0].id==="a8","advanced level stays separate");
 check(groups[0].questions.length===2,"larger pending groups first");
 check((r.app.innerHTML.match(/class="focus-card"/g)||[]).length===groups.length,"all focus groups reachable");
 check(r.app.innerHTML.includes('href="#review/1/b17"'),"link to pending study card");
 check(r.app.innerHTML.includes("focus-more"),"extra groups are available in expandable section");
 for(const [l,label] of [[0,"本"],[4,"本"],["1","本"],[1,"constructor"],[1,"存在しない"],[3,null]]){t.startFocusReview(l,label);check(t.getSession()===null,"invalid focus start ignored")}
 check(snapshot()===before,"invalid focus starts do not mutate storage");
 r.click({dataset:{focusLevel:"1",focusLabel:"本"}});
 check(t.getSession()?.retry===true&&t.getSession().questions.map(q=>q.id).join(",")==="b17,b0","targeted retry uses only matching pending IDs");
 check(store.get(key)===JSON.parse(before).find(x=>x[0]===key)[1],"starting focus does not clear pending IDs");
 const active=t.getSession(),raw=store.get("kazoekata-session-v2");
 r.go("#review");check(/data-focus-level="1" data-focus-label="本" disabled/.test(r.app.innerHTML),"active quiz disables focus starts");
 r.click({dataset:{focusLevel:"2",focusLabel:"本"}});
 check(t.getSession()===active&&store.get("kazoekata-session-v2")===raw,"focus cannot replace active quiz");
 let q=t.getSession().questions[0];t.choose(q.choices.indexOf(q.correct));t.next();
 r=make(store);t=r.w.KAZOEKATA_TEST;check(t.getSession()?.retry&&t.getSession().index===1&&t.getSession().questions[1].id==="b0","focus session restores through existing storage");
 check(t.getReview().pending[1].includes("b17"),"partial correct answer does not clear pending until completion");
 q=t.getSession().questions[1];t.choose(q.choices.findIndex(x=>x!==q.correct));t.next();
 check(t.getSummary().score===1&&t.getSummary().total===2&&t.getSummary().retry,"focus result uses actual denominator");
 check(t.getReview().pending[1].join(",")==="b1,b4,b24,b0","only attempted correct removed; wrong moved by existing review logic");
 check(t.getReview().pending[2].join(",")==="r0,r2,r14,r15,r23"&&t.getReview().pending[3].join(",")==="a36,a8,a27","other levels untouched");
 r.go("#review");check(t.focusGroups().find(g=>g.level===1&&g.label==="本").questions.length===1,"focus count updates after completion");
 t.startFocusReview(1,"本");q=t.getSession().questions[0];t.choose(q.choices.indexOf(q.correct));t.next();
 check(!t.focusGroups().some(g=>g.level===1&&g.label==="本"),"resolved focus group disappears");
 check(store.get("unrelated")==="keep","unrelated storage untouched");
 const restored=make(store);check(!restored.w.KAZOEKATA_TEST.focusGroups().some(g=>g.level===1&&g.label==="本"),"resolved group stays removed after reload");
 const empty=make(new Map());empty.go("#review");check(!empty.app.innerHTML.includes('class="focus-review"')&&empty.w.KAZOEKATA_TEST.focusGroups().length===0,"empty review has no fabricated focus groups");
}

function runPhases57to60(make,check){
 const records=[{level:1,score:2,total:3,date:"2026-12-12T00:00:00Z",retry:false},{level:1,score:7,total:10,date:"2026-12-11T00:00:00Z",retry:false},{level:2,score:1,total:2,date:"2026-12-10T00:00:00Z",retry:true}];
 const store=new Map([["kazoekata-record-v1",JSON.stringify(records)],["kazoekata-missions-v1",'["pencil","shoes"]'],["unrelated","keep"]]);
 let r=make(store),t=r.w.KAZOEKATA_TEST;
 const original=JSON.stringify([...store]);
 r.go("#reading");
 check(r.app.innerHTML.includes('class="lab-reading">いっぽん'),"57 default lab reading");
 check(r.app.innerHTML.includes("ゆっくり きく")&&r.app.innerHTML.includes("いっぽん。さんぼん。ろっぽん"),"57 slow and sequence audio controls");
 r.click({id:"labPredict",dataset:{}});check(t.getLabPrediction().enabled&&!r.app.innerHTML.includes('class="lab-reading"')&&!r.app.innerHTML.includes('class="lab-strip"'),"57 prediction hides answers");
 r.click({id:"labReveal",dataset:{}});check(r.app.innerHTML.includes('class="lab-reading">いっぽん')&&t.getLabPrediction().revealed,"57 reveal correct reading");
 r.click({dataset:{labNumber:"3"},classList:{contains:()=>false}});check(!t.getLabPrediction().revealed&&!r.app.innerHTML.includes('class="lab-reading"'),"57 new number hides answer again");
 r.click({id:"labReveal",dataset:{}});check(r.app.innerHTML.includes('class="lab-reading">さんぼん'),"57 selected number");
 r.go("#home");r.go("#reading");check(!t.getLabPrediction().enabled,"57 ordinary reading route returns to explore mode");
 check(JSON.stringify([...store])===original,"57 no new storage");
 r.go("#compare-game");check((r.app.innerHTML.match(/class="game-theme-card"/g)||[]).length===35&&t.getGame().total===87,"66 thirty-five themes eighty-seven scenes");
 r.go("#compare-game/1");let g=t.getGame().state;check(g.options.length===2&&g.chosen===null,"58 first game question");
 const correct=t.comparisons[1].scenes[0].label;
 r.click({dataset:{gameChoice:String(g.options.indexOf(correct))}});check(t.getGame().state.score===1&&t.getGame().correct.length===1,"58 actual correct answer recorded");
 r.click({dataset:{gameChoice:String(g.options.indexOf(correct))}});check(t.getGame().state.score===1,"58 repeated tap ignored");
 check(t.getDiscovery().scenes===0&&store.get("kazoekata-record-v1")===JSON.stringify(records),"58 separate from old discovery and quiz data");
 r.click({id:"gameNext",dataset:{}});g=t.getGame().state;check(g.index===1&&g.chosen===null,"58 next question");
 const expected=t.comparisons[1].scenes[1].label;
 r.click({dataset:{gameChoice:String(g.options.findIndex(x=>x!==expected))}});
 check(t.getGame().correct.length===1&&r.app.innerHTML.includes("ほかの かぞえかた"),"58 alternative answer caveat");
 r.click({id:"gameNext",dataset:{}});check(r.app.innerHTML.includes("1 / 2 もん"),"58 final score");
 r.click({id:"gameRestart",dataset:{}});check(t.getGame().state.index===0&&t.getGame().correct.length===1,"58 restart retains historical correct scenes");
 r.go("#compare-game/999");check(t.getGame().state===null&&r.app.innerHTML.includes("みつからない"),"58 invalid theme safe");
 r=make(store);t=r.w.KAZOEKATA_TEST;check(t.getGame().correct.length===1,"58 record restored");
 r.go("#mission");check(t.missions.length===18&&t.getMissions().done.join(",")==="pencil,shoes","59 old IDs retained");
 r.click({id:"missionFilter",dataset:{}});check((r.app.innerHTML.match(/class="mission-card"/g)||[]).length===16&&!r.app.innerHTML.includes('href="#mission/pencil"'),"59 filter unresolved");
 r.go("#mission/notebook");r.click({id:"missionReveal",dataset:{}});r.click({id:"missionDone",dataset:{}});check(t.getMissions().done.includes("notebook"),"59 additional mission saved");
 r.go("#mission");check((r.app.innerHTML.match(/class="mission-card"/g)||[]).length===15,"59 filter reflects completion");
 r.click({id:"missionFilter",dataset:{}});check((r.app.innerHTML.match(/class="mission-card"/g)||[]).length===18,"59 all missions accessible");
 r.go("#sample");check((r.app.innerHTML.match(/class="sample-card"/g)||[]).length===6,"59 existing six print cards unchanged");
 r.go("#record");check(JSON.stringify(t.learningTotals())===JSON.stringify({sessions:3,answered:15,correct:10,short:1,ten:1,retry:1,other:0}),"60 exact saved-record aggregation");
 check(r.app.innerHTML.includes("ばめんクイズ 1 / 87")&&r.app.innerHTML.includes("3 / 18")&&r.app.innerHTML.includes("7 / 10"),"60 separate game and mission progress with preserved ten best");
 check(!r.app.innerHTML.includes("かぞえかた名人 認定！"),"60 certification unchanged");
 check(store.get("unrelated")==="keep","60 unrelated storage unchanged");
 r.click({id:"resetRecord",dataset:{}});check(t.getGame().correct.length===0&&t.learningTotals().sessions===0&&t.getMissions().done.length===0,"60 explicit reset clears new game record too");
 check(make(store).w.KAZOEKATA_TEST.getGame().correct.length===0&&store.get("unrelated")==="keep","60 reset persisted without touching unrelated storage");
}

function runPhase61to63(make,check){
 const store=new Map([["kazoekata-missions-v1",'["pencil","shoes"]'],["unrelated","keep"]]);
 const r=make(store),t=r.w.KAZOEKATA_TEST,original=JSON.stringify([...store]);
 r.go("#book");
 check(t.getGallery()&&r.app.innerHTML.includes('id="galleryToggle"')&&r.quick.innerHTML.includes("visual-gallery"),"61 large gallery by default");
 r.click({id:"galleryToggle",dataset:{}});check(!t.getGallery()&&!r.quick.innerHTML.includes("visual-gallery"),"61 compact gallery");
 r.click({id:"galleryToggle",dataset:{}});check(t.getGallery()&&r.quick.innerHTML.includes("visual-gallery"),"61 larger cards restored");
 check(JSON.stringify([...store])===original,"61 view preference does not touch learning data");
 r.go("#entry/"+encodeURIComponent("本"));check(r.app.innerHTML.includes("visual-gallery")&&r.app.innerHTML.includes("イラスト"),"61 large dictionary example cards and media label");
 const detailBefore=JSON.stringify([...store]);r.click({id:"galleryToggle",dataset:{}});check(!r.app.innerHTML.includes("visual-gallery")&&JSON.stringify([...store])===detailBefore,"61 detail view toggle preserves record");
 r.go("#object/"+encodeURIComponent("鉛筆")+"/"+encodeURIComponent("本"));check(r.app.innerHTML.includes('class="object-page"')&&r.app.innerHTML.includes("pencil.webp"),"61 object detail preserves image");
 r.go("#worksheet");const before=JSON.stringify([...store]);
 check((r.app.innerHTML.match(/class="sample-sheet worksheet-sheet"/g)||[]).length===2,"62 two worksheet pages");
 check((r.app.innerHTML.match(/class="worksheet-question"/g)||[]).length===6&&(r.app.innerHTML.match(/class="worksheet-answer"/g)||[]).length===6,"62 six matching questions and answers");
 const groups=[];
 for(let i=0;i<3;i++){r.click({dataset:{worksheetBand:String(i)}});const s=t.getWorksheet();groups.push(...s.ids);check(s.band===i&&s.ids.length===6&&s.ids.every(id=>r.app.innerHTML.includes('data-mission-id="'+id+'"')),"62 theme "+i);}
 check(new Set(groups).size===18&&groups.every(id=>t.missions.some(m=>m.id===id)),"62 all 18 missions reachable");
 r.click({dataset:{worksheetBand:"9"}});check(t.getWorksheet().band===2,"62 invalid band ignored");
 r.click({id:"worksheetMono",dataset:{}});check(t.getWorksheet().mono&&r.app.innerHTML.includes("worksheet-mono"),"62 monochrome preview");
 r.click({id:"worksheetMono",dataset:{}});check(!t.getWorksheet().mono&&!r.app.innerHTML.includes("worksheet-mono"),"62 return to color");
 check(r.app.innerHTML.includes("data:image/png;base64,")&&r.app.innerHTML.includes("https://manabitane.jp/kazoekata/#mission"),"62 offline QR and visible canonical link");
 check(JSON.stringify([...store])===before,"62 worksheet selections do not alter learning or mission data");
 r.go("#sample");check((r.app.innerHTML.match(/class="sample-sheet"/g)||[]).length===3&&r.app.innerHTML.includes('href="#worksheet"'),"62 original three-page sample retained and linked");
 r.go("#about");check(r.app.innerHTML.includes('href="#worksheet"'),"62 adult entry");
 check(t.getMissions().done.join(",")==="pencil,shoes"&&store.get("unrelated")==="keep","63 prior records preserved");
}

function runArtRefreshTests(make,check){
 const r=make(new Map()),t=r.w.KAZOEKATA_TEST;
 for(const id of ["paper","books","cup","chopsticks"]){const html=r.w.counterArt(id,"例");check(html.includes('assets/illustrations/'+id+'.webp')&&html.includes('art-fallback'),"64 registered illustration and legacy fallback "+id);check(!r.w.counterArt(id,"例",false).includes("generated-art"),"64 prevent misleading generic replacement "+id);}
 r.go("#scene/16");r.click({dataset:{sceneIndex:"0"}});
 check(!r.app.innerHTML.includes('src="./assets/illustrations/paper.webp?v='),"64 white paper is not the newspaper image");
 r.go("#scene/15");r.click({dataset:{sceneIndex:"1"}});
 check(r.app.innerHTML.includes('assets/illustrations/books.webp'),"64 book comparison illustration present");
 for(const id of ["b2","a19"]){const l=id==="b2"?1:3;const q=t.pools[l].find(q=>q.id===id);t.start(l,[q]);r.go("#play");check(!r.app.innerHTML.includes('src="./assets/illustrations/books.webp?v='),"64 do not depict a generic book as the specific quiz object "+id);}
}

function runBatch3ArtTests(make,check){
 const store=new Map(),r=make(store),t=r.w.KAZOEKATA_TEST;
 const pairs=[[1,"grapeSingle","grapes"],[2,"banana","bananaBunch"],[4,"shoes","shoe"]];
 for(const [theme,first,second] of pairs){
  r.go("#compare-game/"+theme);
  check(r.app.innerHTML.includes('src="./assets/illustrations/'+first+'.webp?v=')&&!r.app.innerHTML.includes("イラストの れい")&&!r.app.innerHTML.includes("scene-ref-img"),"64 batch3 first matched illustration "+theme);
  let g=t.getGame().state;const q=t.comparisons[theme].scenes[0];
  r.click({dataset:{gameChoice:String(g.options.indexOf(q.label))}});
  r.click({id:"gameNext",dataset:{}});
  check(r.app.innerHTML.includes('src="./assets/illustrations/'+second+'.webp?v=')&&!r.app.innerHTML.includes("scene-ref-img"),"64 batch3 second matched illustration "+theme);
  r.go("#scene/"+theme);
  check(!r.app.innerHTML.includes("data-photo-key")&&!r.app.innerHTML.includes("scene-ref-img")&&r.app.innerHTML.includes("scene-source-link"),"64 illustrated scene links to dictionary "+theme);
 }
 for(const id of ["grapeSingle","banana","shoe","grapes","bananaBunch","shoes"]){
  check(r.w.counterArt(id,"例").includes("assets/illustrations/"+id+".webp"),"64 batch3 registered "+id);
  check(r.w.counterArt(id,"例").includes("art-fallback"),"64 batch3 offline fallback "+id);
 }
 check(t.getReview().total===0&&t.getSummary()===null,"64 game remains separate from quiz and review");
}

function runBatch4ArtTests(make,check){
 const r=make(new Map()),t=r.w.KAZOEKATA_TEST;
 for(const id of ["fish","fishMarket","fishSlice","chopstick","blocks","house","quiz"]){
  const html=r.w.counterArt(id,"例");check(html.includes("assets/illustrations/"+id+".webp")&&html.includes("art-fallback"),"64 batch4 registered with fallback "+id);
  check(!r.w.counterArt(id,"例",false).includes("generated-art"),"64 batch4 suppress incompatible illustration "+id);
 }
 check(r.w.counterArt("badge","例").includes("badge.webp")&&!r.w.counterArt("badge","例",false).includes("generated-art"),"blank badge replaces photo badge");
 r.go("#scene/32");check(!r.app.innerHTML.includes('src="./assets/illustrations/house.webp?v='),"64 house is not shrine");
 r.go("#scene/23");check(!r.app.innerHTML.includes('src="./assets/illustrations/fishSlice.webp?v='),"64 salmon steak is not sashimi");
 r.go("#entry/"+encodeURIComponent("世帯"));check(!r.app.innerHTML.includes('src="./assets/illustrations/house.webp?v='),"64 household count is not building count");
 for(const id of ["a0","a39"]){t.start(3,[t.pools[3].find(q=>q.id===id)]);r.go("#play");check(!r.app.innerHTML.includes(id==="a0"?'src="./assets/illustrations/fish.webp?v=':'src="./assets/illustrations/house.webp?v='),"64 unrelated quiz illustration not used "+id);}
 r.go("#compare-game/5");
 check(r.app.innerHTML.includes('src="./assets/illustrations/chopstick.webp?v=')&&!r.app.innerHTML.includes("イラストの れい"),"64 single chopstick game image");
 const g=t.getGame().state,q=t.comparisons[5].scenes[0];r.click({dataset:{gameChoice:String(g.options.indexOf(q.label))}});r.click({id:"gameNext",dataset:{}});
 check(r.app.innerHTML.includes('src="./assets/illustrations/chopsticks.webp?v='),"64 paired chopsticks game image");
 r.go("#scene/5");check(r.app.innerHTML.includes("chopstick.webp")&&r.app.innerHTML.includes("chopsticks.webp"),"64 comparison retains both distinct art references");
}

function runPhase66(make,check){
 const key="kazoekata-compare-game-v1",store=new Map([["unrelated","keep"]]);
 let r=make(store),t=r.w.KAZOEKATA_TEST;
 const old=t.comparisons[1],oldId=old.name+"::"+old.scenes[0].scene+"::"+old.scenes[0].label;
 store.set(key,JSON.stringify([oldId]));
 r=make(store);t=r.w.KAZOEKATA_TEST;
 r.go("#compare-game");
 check(t.getGame().total===87&&t.getGame().themes.length===35&&new Set(t.getGame().themes).size===35,"66 all themes unique and all scenes included");
 check((r.app.innerHTML.match(/class="game-theme-card"/g)||[]).length===35&&(r.app.innerHTML.match(/class="game-theme-group"/g)||[]).length===4,"66 grouped theme menu");
 check(t.getGame().correct.length===1&&t.getGame().correct[0]===oldId&&store.get(key)===JSON.stringify([oldId]),"66 old progress preserved without writes");
 for(const theme of t.getGame().themes){
  r.go("#compare-game");r.go("#compare-game/"+theme);
  const c=t.comparisons[theme];
  for(let i=0;i<c.scenes.length;i++){
   const g=t.getGame().state,s=c.scenes[i],accepted=t.gameAccepted(theme,i);
   check(g.theme===theme&&g.index===i&&g.chosen===null&&g.options.includes(s.label),"66 route and canonical choice "+theme+":"+i);
   check(g.options.length>=2&&new Set(g.options).size===g.options.length&&g.options.every(x=>Object.hasOwn(t.by,x)),"66 valid distinct choices "+theme+":"+i);
   check(accepted.every(x=>g.options.includes(x))&&g.options.some(x=>!accepted.includes(x)),"66 every accepted answer offered and at least one distinct distractor "+theme+":"+i);
   r.click({dataset:{gameChoice:String(g.options.indexOf(s.label))}});
   check(t.getGame().state.score===i+1&&r.app.innerHTML.includes("game-right"),"66 primary answer accepted "+theme+":"+i);
   r.click({dataset:{gameChoice:String(g.options.indexOf(s.label))}});
   check(t.getGame().state.score===i+1,"66 repeated tap not scored "+theme+":"+i);
   r.click({id:"gameNext",dataset:{}});
  }
  check(r.app.innerHTML.includes(c.scenes.length+" / "+c.scenes.length+" もん"),"66 final result "+theme);
 }
 check(t.getGame().correct.length===87&&new Set(JSON.parse(store.get(key))).size===87,"66 all unique scene IDs saved");
 check(!store.has("kazoekata-record-v1")&&!store.has("kazoekata-review-v1")&&!store.has("kazoekata-discovery-v1")&&store.get("unrelated")==="keep","66 quiz, review, discovery and unrelated records unchanged");
 r=make(store);t=r.w.KAZOEKATA_TEST;
 check(t.getGame().correct.length===87,"66 expanded progress persists after reload");
 const altStore=new Map(),rr=make(altStore),tt=rr.w.KAZOEKATA_TEST;
 for(const [theme,index,label] of [[0,0,"尾"],[0,1,"匹"],[6,1,"双"],[6,2,"組"],[11,2,"本"],[17,1,"隻"],[18,0,"名"],[18,1,"人"],[19,0,"羽"],[20,1,"匹"],[21,1,"着"],[27,1,"室"],[31,0,"岳"],[33,2,"体"],[34,0,"把"]]){
  rr.go("#compare-game");rr.go("#compare-game/"+theme);
  for(let i=0;i<index;i++){const g=tt.getGame().state;rr.click({dataset:{gameChoice:String(g.options.indexOf(tt.comparisons[theme].scenes[i].label))}});rr.click({id:"gameNext",dataset:{}});}
  const g=tt.getGame().state,score=g.score;rr.click({dataset:{gameChoice:String(g.options.indexOf(label))}});
  check(tt.getGame().state.score===score+1&&rr.app.innerHTML.includes("その かぞえかたも つかえるよ"),"66 documented alternative accepted "+theme+":"+index+" "+label);
 }
 rr.go("#compare-game");rr.go("#compare-game/18");const g=tt.getGame().state,score=g.score;rr.click({dataset:{gameChoice:String(g.options.findIndex(x=>!tt.gameAccepted(18,0).includes(x)))}});
 check(tt.getGame().state.score===score&&rr.app.innerHTML.includes("ほかの かぞえかた"),"66 unrelated distractor not counted but neutral explanation");
 rr.go("#record");check(rr.app.innerHTML.includes(" / 87"),"66 dashboard denominator updated");
 rr.go("#compare-game/35");check(tt.getGame().state===null&&rr.app.innerHTML.includes("みつからない"),"66 invalid theme safe");
}

function runPhases67to68(make,check){
 const key="kazoekata-review-v1",date=new Date(2026,11,12,12),record={level:1,score:2,total:3,date:date.toISOString(),retry:false};
 const store=new Map([[key,JSON.stringify({version:1,pending:{1:["b0"],2:["r14","r15","r42","r43"],3:[]},latest:null})],["kazoekata-record-v1",JSON.stringify([record])],["unrelated","keep"]]);
 let r=make(store),t=r.w.KAZOEKATA_TEST;
 const baseline=JSON.stringify([...store]);
 check(t.labLabels.length===24&&new Set(t.labLabels).size===24&&t.labGroups.every(g=>g.labels.length===8),"67 grouped inventory");
 r.go("#reading");check((r.app.innerHTML.match(/data-lab-group="/g)||[]).length===3&&(r.app.innerHTML.match(/class="lab-counter"/g)||[]).length===8,"67 three groups, one displayed");
 for(const [i,g] of t.labGroups.entries()){
  r.click({dataset:{labGroup:String(i)}});
  check(t.getLabGroup()===i&&g.labels.includes(t.getLab().label)&&(r.app.innerHTML.match(/class="lab-counter"/g)||[]).length===8,"67 group switch "+i);
 }
 r.click({dataset:{labGroup:"99"}});check(t.getLabGroup()===2,"67 invalid group ignored");
 for(const label of t.labLabels)for(let n=1;n<=10;n++){
  r.go("#reading/counter/"+encodeURIComponent(label)+"/"+n);
  const expected=t.by[label].readings[n-1].split("/")[0];
  check(t.getLab().label===label&&t.getLab().number===n&&r.app.innerHTML.includes('class="lab-reading">'+expected)&&t.labGroups[t.getLabGroup()].labels.includes(label),"67 exact route and reading "+label+":"+n);
 }
 r.go("#reading/counter/"+encodeURIComponent("足")+"/3");
 check(r.app.innerHTML.includes('data-say="さんぞく"'),"67 alternate reading audio");
 r.go("#reading/counter/"+encodeURIComponent("つ")+"/10");
 check(r.app.innerHTML.includes('class="lab-written">10</p>')&&!r.app.innerHTML.includes("10つ"),"67 ten things written correctly");
 r.go("#reading/study/2/r14");check(t.getLab().label==="着"&&t.getLab().number===1&&r.app.innerHTML.includes('href="#review/2/r14"'),"67 expanded review deep link");
 r.go("#reading/study/2/r42");check(t.getLab().label==="分"&&t.getLab().number===1,"67 time reading deep link");
 for(const route of ["#reading/counter/missing/1","#reading/counter/本/0","#reading/counter/本/11","#reading/counter/%E0%A4/1","#reading/counter/本/1/extra"]){r.go(route);check(r.app.innerHTML.includes("review-study-empty"),"67 invalid route "+route)}
 check(JSON.stringify([...store])===baseline,"67 reading exploration read-only");
 const plan=t.dailyPlan(date);
 check(plan.level===2&&plan.ids.join(",")==="r14,r15,r42"&&plan.kind==="review"&&plan.count===3&&plan.today===1&&plan.reading.label==="着","68 pending first, exact existing date count");
 r.go("#home");check(r.app.innerHTML.includes('id="dailyStart"')&&r.app.innerHTML.includes('href="#reading/counter/'+encodeURIComponent("着")+'/1"'),"68 home recommendation");
 check(JSON.stringify([...store])===baseline,"68 recommendation read-only");
 r.click({id:"dailyStart",dataset:{}});
 check(t.getSession()?.retry===true&&t.getSession().level===2&&t.getSession().questions.map(q=>q.id).join(",")==="r14,r15,r42","68 up to three real pending questions");
 const paused=store.get("kazoekata-session-v2");r.go("#home");
 check(t.dailyPlan(date).kind==="resume"&&!r.app.innerHTML.includes('id="dailyStart"'),"68 active session must resume");
 r.click({id:"dailyStart",dataset:{}});check(store.get("kazoekata-session-v2")===paused,"68 stale button cannot replace session");
 r=make(store);t=r.w.KAZOEKATA_TEST;check(t.getSession().questions.length===3&&t.dailyPlan(date).kind==="resume","68 resume after reload");
 while(t.getSession()){const s=t.getSession(),q=s.questions[s.index];t.choose(q.choices.indexOf(q.correct));t.next()}
 check(t.getReview().pending[2].join(",")==="r43"&&t.getReview().pending[1].join(",")==="b0","68 only practiced correct questions removed");
 check(store.get("unrelated")==="keep","68 unrelated key retained");
 const newStore=new Map([["kazoekata-guide-v1",'{"grade":"5","last":{}}']]),n=make(newStore),nt=n.w.KAZOEKATA_TEST;
 n.go("#home");const np=nt.dailyPlan(date);
 check(np.kind==="quiz"&&np.level===3&&np.count===3&&np.today===0,"68 grade recommendation without inventing history");
 check(!newStore.has("kazoekata-record-v1"),"68 viewing home does not create records");
 n.click({id:"dailyStart",dataset:{}});check(nt.getSession().level===3&&nt.getSession().questions.length===3&&!nt.getSession().retry,"68 three question ordinary session");
}

function runPhases69to70(make,check){
 const keys={seen:"kazoekata-seen-v1",scene:"kazoekata-discovery-v1",game:"kazoekata-compare-game-v1",mission:"kazoekata-missions-v1",simple:"kazoekata-simple-v1"};
 const store=new Map(),seed=make(store),st=seed.w.KAZOEKATA_TEST,c=st.comparisons[1],sid=i=>c.name+"::"+c.scenes[i].scene+"::"+c.scenes[i].label;
 const seen=st.data.slice(0,10).map(x=>x.label);
 store.set(keys.seen,JSON.stringify([...seen,seen[0],"invalid"]));store.set(keys.scene,JSON.stringify([sid(0),sid(0),"invalid"]));store.set(keys.game,JSON.stringify([sid(1),"invalid"]));store.set(keys.mission,'["pencil","shoes","pencil","invalid"]');store.set("unrelated","keep");
 let r=make(store),t=r.w.KAZOEKATA_TEST;
 const snapshot=()=>JSON.stringify([...store]),before=snapshot();
 check(!t.getSimpleMode(),"70 ordinary display is the default");
 check(t.collectionStats().map(g=>g.count+"/"+g.total).join(",")==="10/148,1/87,1/87,2/18","69 separate exact activity counts");
 check(t.collectionBadges().length===12&&t.collectionBadges().filter(b=>b.earned).length===5,"69 exact threshold badges");
 r.go("#collection");check(r.app.innerHTML.includes("5 / 12")&&(r.app.innerHTML.match(/class="collection-item"/g)||[]).length===10,"69 collected dictionary entries");
 for(const [id,count] of [["scenes",1],["game",1],["missions",2],["book",10]]){
  r.click({dataset:{collectionTab:id}});check(t.getCollectionTab()===id&&(r.app.innerHTML.match(/class="collection-item"/g)||[]).length===count,"69 collection tab "+id);
 }
 r.click({dataset:{collectionTab:"constructor"}});check(t.getCollectionTab()==="book","69 invalid tab ignored");
 r.go("#record");check(r.app.innerHTML.includes('href="#collection"'),"69 record entry");
 r.go("#home");check(r.app.innerHTML.includes('href="#collection"')&&r.app.innerHTML.includes("count-stage"),"69 normal home entry");
 check(snapshot()===before,"69 no new or rewritten storage");
 r.click({id:"simpleToggle",dataset:{}});check(t.getSimpleMode()&&store.get(keys.simple)==="true"&&r.app.innerHTML.includes('class="simple-home"')&&!r.app.innerHTML.includes("learning-guide"),"70 explicit preference and reduced home");
 const baseline=JSON.parse(before);
 check(baseline.every(([k,v])=>store.get(k)===v),"70 enabling mode preserves existing bytes");
 for(const route of ["#book","#reading","#mission","#compare","#quiz","#collection","#record"])check(r.app.innerHTML.includes('href="'+route+'"'),"70 all destinations available "+route);
 r.go("#quiz");check((r.app.innerHTML.match(/class="simple-quiz-start"/g)||[]).length===3&&!r.app.innerHTML.includes("level-action"),"70 three short quiz options");
 r.click({dataset:{start:"1",count:"3"}});check(t.getSession().questions.length===3&&!t.getSession().retry,"70 ordinary short session");
 r.go("#play");const active=store.get("kazoekata-session-v2");
 check(r.app.innerHTML.includes("simple-quiz")&&r.app.innerHTML.includes('id="simpleToggle"'),"70 active quiz presentation");
 r.click({id:"simpleToggle",dataset:{}});check(!t.getSimpleMode()&&store.get("kazoekata-session-v2")===active&&!r.app.innerHTML.includes('class="quizbox simple-quiz"'),"70 switching during play preserves exact session");
 r.click({id:"simpleToggle",dataset:{}});r.go("#quiz");
 check(r.app.innerHTML.includes("resume-strip")&&!r.app.innerHTML.includes("simple-quiz-start"),"70 no replace controls during active simple quiz");
 r.go("#home");check(r.app.innerHTML.includes('href="#play"')&&!r.app.innerHTML.includes('id="dailyStart"'),"70 home prioritizes resume");
 r=make(store);t=r.w.KAZOEKATA_TEST;
 check(t.getSimpleMode()&&store.get("kazoekata-session-v2")===active&&t.getSession().questions.length===3,"70 preference and quiz restored");
 r.go("#reading/counter/"+encodeURIComponent("本")+"/3");
 check(r.app.innerHTML.includes("simple-reading")&&r.app.innerHTML.includes('class="lab-reading">さんぼん')&&!r.app.innerHTML.includes('class="lab-strip"')&&!r.app.innerHTML.includes('class="lab-pattern"')&&r.app.innerHTML.includes('data-start="2" data-count="3"'),"70 simple reading retains current answer and controls");
 r.click({id:"simpleToggle",dataset:{}});check(!t.getSimpleMode()&&r.app.innerHTML.includes('class="lab-strip"')&&r.app.innerHTML.includes('class="lab-pattern"')&&t.getLab().number===3,"70 restore complete lab without changing selection");
 check(store.get("kazoekata-session-v2")===active,"70 lab view switch does not alter session");
 r.go("#home");r.click({id:"simpleToggle",dataset:{}});r.go("#record");r.click({id:"resetRecord",dataset:{}});
 check(t.collectionBadges().every(b=>!b.earned)&&t.collectionStats().every(g=>g.count===0),"69 explicit record reset clears derived badges");
 check(t.getSimpleMode()&&store.get(keys.simple)==="true"&&store.get("unrelated")==="keep","70 explicit learning reset keeps presentation preference");
 const malformed=new Map([[keys.simple,'"true"']]),m=make(malformed);
 check(!m.w.KAZOEKATA_TEST.getSimpleMode()&&malformed.get(keys.simple)==='"true"',"70 malformed preference falls back without rewriting");
}

function runPhase71to75(make,check){
 const store=new Map([["kazoekata-seen-v1",'["本"]'],["kazoekata-missions-v1",'["pencil"]'],["kazoekata-simple-v1","true"],["unrelated","keep"]]);
 const r=make(store),t=r.w.KAZOEKATA_TEST;
 const before=JSON.stringify([...store]);
 r.go("#teacher-guide");
 check(r.app.innerHTML.includes('id="printTeacherGuide"')&&(r.app.innerHTML.match(/class="sample-sheet teacher-sheet"/g)||[]).length===2,"72 two guide print sheets");
 check((r.app.innerHTML.match(/class="teacher-step"/g)||[]).length===6,"72 six lesson steps");
 check(r.app.innerHTML.includes("45分の授業案")&&r.app.innerHTML.includes("シンプル表示")&&r.app.innerHTML.includes("3問練習"),"72 guide reflects recent learning modes");
 for(const route of ["#sample","#worksheet","#book","#reading/counter/"+encodeURIComponent("本")+"/1","#compare-game","#mission","#record","#quiz","#review","#collection"])check(r.app.innerHTML.includes('href="'+route+'"'),"72 guide valid link "+route);
 check(!r.app.innerHTML.includes("note.com")&&!r.app.innerHTML.includes("購入する"),"73 no purchase routes in public guide");
 check(JSON.stringify([...store])===before&&t.getSimpleMode(),"72 guide read-only in simple mode");
 r.go("#about");check(r.app.innerHTML.includes('href="#teacher-guide"'),"72 adult entry");
 r.go("#sample");check((r.app.innerHTML.match(/class="sample-sheet"/g)||[]).length===3&&r.app.innerHTML.includes('href="#teacher-guide"'),"71 existing sample retained and guide linked");
 r.go("#worksheet");check((r.app.innerHTML.match(/class="sample-sheet worksheet-sheet"/g)||[]).length===2,"71 existing worksheet preserved");
 check(JSON.stringify([...store])===before,"74 print and guide navigation never changes existing storage");
}

function runPhases76to77(make,check){
 const store=new Map([["kazoekata-record-v1",JSON.stringify([{level:1,total:3,score:2,date:"2026-12-12T02:00:00.000Z",retry:false}])],["kazoekata-review-v1",JSON.stringify({version:1,pending:{1:["b0"],2:["r1"],3:[]},latest:null})],["unrelated","keep"]]);
 const r=make(store),t=r.w.KAZOEKATA_TEST;
 t.start(1,[t.pools[1][0]]);r.go("#play");
 const before=JSON.stringify([...store]),active=JSON.stringify(t.getSession());
 for(const label of t.labLabels){
  for(let origin=1;origin<=10;origin++){
   const questions=t.practiceQuestions(label,origin),d=t.by[label];
   check(questions.length===3&&new Set(questions.map(q=>q.number)).size===3,"77 three unique numbers "+label+":"+origin);
   check(questions.every(q=>q.reading===d.readings[q.number-1].split("/")[0]&&q.options.length===3&&new Set(q.options).size===3&&q.options.includes(q.number)&&q.options.filter(n=>d.readings[n-1].split("/").includes(q.reading)).length===1),"77 unambiguous dictionary options "+label+":"+origin);
  }
  const route="#reading-practice/"+encodeURIComponent(label)+"/3";
  r.go(route);const p=t.getLabPractice();
  check(p.label===label&&p.origin===3&&p.index===0&&r.app.innerHTML.includes('href="#reading/counter/'+encodeURIComponent(label)+'/3"'),"76 correct practice route "+label);
  r.click({id:"practiceNext",dataset:{}});check(t.getLabPractice().index===0,"77 cannot skip unanswered "+label);
  r.click({dataset:{practiceAnswer:"99"}});check(t.getLabPractice().chosen===null,"77 invalid choice ignored "+label);
  for(let i=0;i<3;i++){
   const state=t.getLabPractice(),q=state.questions[i];
   const n=i===1?q.options.find(n=>n!==q.number):q.number;
   r.click({dataset:{practiceAnswer:String(n)}});
   check(t.getLabPractice().chosen===n&&r.app.innerHTML.includes("practice-feedback")&&r.app.innerHTML.includes("practice-correct"),"77 feedback "+label+":"+i);
   const score=t.getLabPractice().score;
   r.click({dataset:{practiceAnswer:String(q.number)}});
   check(t.getLabPractice().score===score&&t.getLabPractice().chosen===n,"77 no double answer "+label+":"+i);
   r.click({id:"practiceNext",dataset:{}});
  }
  check(t.getLabPractice().score===2&&r.app.innerHTML.includes('class="practice-score">2 / 3'),"77 exact final score "+label);
  r.click({id:"practiceRestart",dataset:{}});check(t.getLabPractice().index===0&&t.getLabPractice().score===0,"77 restart "+label);
  r.go("#reading/counter/"+encodeURIComponent(label)+"/3");check(t.getLabPractice()===null&&r.app.innerHTML.includes('href="#reading-practice/'+encodeURIComponent(label)+'/3"'),"76 back to selected lab "+label);
 }
 for(const route of ["#reading-practice/missing/1","#reading-practice/本/0","#reading-practice/本/11","#reading-practice/%E0%A4/1","#reading-practice/本/1/extra"]){r.go(route);check(!t.getLabPractice()&&r.app.innerHTML.includes("みつからない"),"77 invalid route "+route)}
 check(JSON.stringify([...store])===before&&JSON.stringify(t.getSession())===active,"77 all mini practices leave old storage and active session untouched");
 r.go("#entry/"+encodeURIComponent("本"));check(r.app.innerHTML.includes('class="entry-reading-actions"')&&r.app.innerHTML.includes('href="#reading/counter/'+encodeURIComponent("本")+'/1"')&&r.app.innerHTML.includes('href="#reading-practice/'+encodeURIComponent("本")+'/1"'),"76 dictionary entry links");
 r.go("#entry/"+encodeURIComponent("本")+"/study/1/b0");check(!r.app.innerHTML.includes("entry-reading-actions"),"76 review origin remains isolated");
 r.go("#reading/study/2/r1");check(!r.app.innerHTML.includes("lab-practice-link"),"76 no distracting link on review-linked route");
 const restored=make(store);check(restored.w.KAZOEKATA_TEST.getLabPractice()===null&&JSON.stringify(restored.w.KAZOEKATA_TEST.getSession())===active,"77 mini-practice is not persisted");
}

function runPhases78to80(make,check){
 const store=new Map([["kazoekata-record-v1",JSON.stringify([{level:1,total:3,score:2,date:"2026-12-12T02:00:00.000Z",retry:false}])],["kazoekata-review-v1",JSON.stringify({version:1,pending:{1:["b0"],2:["r1"],3:[]},latest:null})],["unrelated","keep"]]);
 const r=make(store),t=r.w.KAZOEKATA_TEST;t.start(1,[t.pools[1][0]]);r.go("#play");
 const before=JSON.stringify([...store]),active=JSON.stringify(t.getSession());
 r.go("#home");check(r.app.innerHTML.includes('href="#classify"'),"78 home entry");
 r.go("#classify");check((r.app.innerHTML.match(/class="classify-group"/g)||[]).length===4&&(r.app.innerHTML.match(/class="classify-example"/g)||[]).length===12,"78 four groups and twelve contextual examples");
 for(const e of t.classifyExamples)check(t.by[e.label]?.examples.includes(e.object)&&e.context.length>0,"78 existing dictionary example "+e.id);
 for(let j=0;j<5;j++){
  const q=t.classifyQuestions();check(q.length===4&&new Set(q.map(x=>x.group)).size===4,"78 one question per group "+j);
 }
 r.go("#classify/play");
 r.click({id:"classifyNext",dataset:{}});check(t.getClassify().index===0,"78 no skip");
 r.click({dataset:{classifyAnswer:"missing"}});check(t.getClassify().chosen===null,"78 invalid choice");
 for(let i=0;i<4;i++){
  const q=t.getClassify().questions[i],answer=i===1?["shape","group","living","container"].find(x=>x!==q.group):q.group;
  r.click({dataset:{classifyAnswer:answer}});check(t.getClassify().chosen===answer&&r.app.innerHTML.includes("classify-feedback"),"78 classification feedback "+i);
  const score=t.getClassify().score;r.click({dataset:{classifyAnswer:q.group}});check(t.getClassify().score===score,"78 no duplicate score "+i);
  r.click({id:"classifyNext",dataset:{}});
 }
 check(t.getClassify().score===3&&r.app.innerHTML.includes('class="classify-score practice-score">3 / 4'),"78 exact score");
 r.click({id:"classifyRestart",dataset:{}});check(t.getClassify().score===0&&t.getClassify().index===0,"78 restart");
 r.go("#classify/unknown");check(!t.getClassify()&&r.app.innerHTML.includes("みつからない"),"78 invalid route");
 for(const label of t.labLabels){
  r.go("#reading/counter/"+encodeURIComponent(label)+"/3");check(r.app.innerHTML.includes('href="#reading-practice/'+encodeURIComponent(label)+'/3/listen"'),"79 lab link "+label);
  r.go("#reading-practice/"+encodeURIComponent(label)+"/3/listen");
  let p=t.getLabPractice(),q=p.questions[0];
  check(p.listen&&!p.showText&&!r.app.innerHTML.includes('class="practice-reading"')&&r.app.innerHTML.includes('id="practiceListen"'),"79 listening begins with hidden text "+label);
  r.click({id:"practiceListen",dataset:{}});check(t.getLabPractice().showText&&t.getLabPractice().audioError&&r.app.innerHTML.includes('class="practice-reading">'+q.reading),"79 unsupported audio reveals text "+label);
  r.click({id:"practiceHint",dataset:{}});p=t.getLabPractice();check(p.hint===1&&r.app.innerHTML.includes("practice-eliminated"),"80 first hint narrows choices "+label);
  const removed=q.options.find(n=>n!==q.number);
  r.click({dataset:{practiceAnswer:String(removed)}});check(t.getLabPractice().chosen===null,"80 eliminated choice cannot submit "+label);
  r.click({id:"practiceHint",dataset:{}});check(t.getLabPractice().hint===2&&r.app.innerHTML.includes("たしかめて えらぼう"),"80 second hint gives reading example "+label);
  r.click({id:"practiceHint",dataset:{}});check(t.getLabPractice().hint===2,"80 hints bounded "+label);
  r.click({dataset:{practiceAnswer:String(q.options.find(n=>n!==q.number&&n!==removed))}});
  check(t.getLabPractice().score===0&&r.app.innerHTML.includes("practice-correction")&&r.app.innerHTML.includes("の よみかた"),"80 wrong choice comparison "+label);
  r.click({id:"practiceNext",dataset:{}});p=t.getLabPractice();check(p.index===1&&p.hint===0&&!p.showText&&!p.audioError&&!r.app.innerHTML.includes('class="practice-reading"'),"79-80 new question clears hints and text "+label);
  r.click({id:"practiceShowText",dataset:{}});check(t.getLabPractice().showText&&r.app.innerHTML.includes('class="practice-reading">'),"79 manual text fallback "+label);
  r.go("#reading-practice/"+encodeURIComponent(label)+"/3");check(!t.getLabPractice().listen&&t.getLabPractice().index===0&&r.app.innerHTML.includes('class="practice-reading"'),"79 text mode still available "+label);
 }
 r.go("#reading-practice/本/3/listen/extra");check(!t.getLabPractice(),"79 rejects extra route");
 check(JSON.stringify([...store])===before&&JSON.stringify(t.getSession())===active,"78-80 all activities read-only and active quiz preserved");
}

function runPhase81to82(make,check){
 {
  const r=make(new Map()),t=r.w.KAZOEKATA_TEST;
  for(const [label,id] of Object.entries({"皿":"curry","切れ":"cakeSlice","玉":"cabbage","瓶":"jamJar","本":"pencil","枚":"paper"})){r.go("#entry/"+encodeURIComponent(label));check(r.app.innerHTML.split("こんな")[0].includes("/"+id+".webp"),"counter heading "+label)}
  for(const [name,id] of Object.entries({...r.w.COUNTER_CARD_ART,...r.w.SUPPORT_ART})){for(const label of t.objects.get(name)){r.go("#entry/"+encodeURIComponent(label));check(r.app.innerHTML.includes("/"+id+".webp"),"counted card "+label+name)}}
 }
 const store=new Map([["kazoekata-record-v1",JSON.stringify([{level:1,total:3,score:2,date:"2026-12-12T02:00:00.000Z",retry:false}])],["kazoekata-review-v1",JSON.stringify({version:1,pending:{1:["b0"],2:["r1"],3:[]},latest:null})],["unrelated","keep"]]);
 const r=make(store),t=r.w.KAZOEKATA_TEST;t.start(1,[t.pools[1][0]]);r.go("#play");
 const before=JSON.stringify([...store]),active=JSON.stringify(t.getSession());
 check(Object.keys(t.objectIllustrationInfo).length===322,"81/87 322 exact-object alternatives");
 for(const [name,info] of Object.entries(t.objectIllustrationInfo)){
  check(t.objects.has(name)&&r.w.counterArt(info.id,name).includes("assets/illustrations/"+info.id+".webp"),"81 existing object and registered art "+name);
  r.go("#object/"+encodeURIComponent(name));
  check(t.getObjectMedia()==="art"&&r.app.innerHTML.includes(info.id+".webp")&&r.app.innerHTML.includes(info.note)&&!/(生成イラスト|採点)/.test(r.app.innerHTML),"81 exact generated illustration alternative "+name);
  if(t.photos[name]){
   check(!r.app.innerHTML.includes('class="object-photo"'),"art first");r.click({dataset:{objectMedium:"photo"}});check(r.app.innerHTML.includes('class="object-photo"')&&r.app.innerHTML.includes("object-photo-alternate"),"81 photos selectable with alternate "+name);
   r.click({dataset:{objectMedium:"art"}});
   check(t.getObjectMedia()==="art"&&!r.app.innerHTML.includes('class="object-photo"')&&r.app.innerHTML.includes(info.note),"81 explicit art choice "+name);
   r.click({dataset:{objectMedium:"photo"}});
   check(t.getObjectMedia()==="photo"&&r.app.innerHTML.includes('class="object-photo"'),"81 restore source image "+name);
  }
  r.go("#book");check(t.getObjectMedia()==="art","81 route departure resets display "+name);
 }
 r.go("#object/"+encodeURIComponent("図鑑"));check(r.app.innerHTML.includes("zukan.webp")&&!r.app.innerHTML.includes("books.webp"),"81 do not reuse generic book for encyclopedia");
 r.go("#object/"+encodeURIComponent("バナナ"));check(r.app.innerHTML.includes("房から分けたバナナ1本の例"),"81 context-specific banana example");
 check(JSON.stringify([...store])===before&&JSON.stringify(t.getSession())===active,"81 media browsing is read-only");
 r.go("#home");check(r.app.innerHTML.includes('href="#access"'),"82 settings reachable");
 r.go("#access");check(Object.values(t.getAccess()).every(v=>!v)&&(r.app.innerHTML.match(/class="access-option"/g)||[]).length===3,"82 default independent settings");
 const key="kazoekata-access-v1";
 for(const field of ["large","contrast","motion"]){r.click({dataset:{accessOption:field}});check(t.getAccess()[field]&&JSON.parse(store.get(key))[field],"82 explicit setting "+field)}
 const retained=make(store);check(Object.values(retained.w.KAZOEKATA_TEST.getAccess()).every(Boolean),"82 settings restored");
 r.click({dataset:{accessOption:"bad"}});check(Object.keys(t.getAccess()).length===3,"82 invalid option ignored");
 r.go("#play");r.click({dataset:{accessOption:"large"}});check(t.getAccess().large,"82 stale settings control ignored");
 r.go("#reading/counter/"+encodeURIComponent("本")+"/3");check(r.app.innerHTML.includes('data-stop-speech="true"'),"82 reading stop button");
 r.go("#reading-practice/"+encodeURIComponent("本")+"/3/listen");check(r.app.innerHTML.includes('data-stop-speech="true"'),"82 listening stop button");r.click({dataset:{stopSpeech:"true"}});
 check(JSON.stringify(t.getSession())===active&&JSON.parse(before).every(([k,v])=>store.get(k)===v),"82 settings and speech controls preserve old records");
 r.go("#access");r.click({id:"resetAccess",dataset:{}});check(Object.values(t.getAccess()).every(v=>!v)&&JSON.parse(before).every(([k,v])=>store.get(k)===v),"82 reset display only");
 const malformed=make(new Map([[key,'{"large":"true","contrast":1,"motion":true}']]));check(JSON.stringify(malformed.w.KAZOEKATA_TEST.getAccess())==='{"large":false,"contrast":false,"motion":true}',"82 strict preference parsing");
}

function runPhase83(make,check){
 const store=new Map([["kazoekata-record-v1",JSON.stringify([{level:1,total:3,score:2,date:"2026-12-12T02:00:00.000Z",retry:false}])],["unrelated","keep"]]);
 const r=make(store),t=r.w.KAZOEKATA_TEST;t.start(1,[t.pools[1][0]]);r.go("#play");
 const before=JSON.stringify([...store]),active=JSON.stringify(t.getSession());
 r.go("#home");check(r.app.innerHTML.includes('href="#course"'),"83 home course entry");
 r.go("#course");check((r.app.innerHTML.match(/class="course-card"/g)||[]).length===24,"83 all courses");
 for(const label of t.labLabels){
  const encoded=encodeURIComponent(label),route="#course/"+encoded;
  r.go(route);check((r.app.innerHTML.match(/class="course-step"/g)||[]).length===3,"83 three steps "+label);
  check((r.app.innerHTML.match(/class="course-reading readcard"/g)||[]).length===3,"83 three reading examples "+label);
  check(t.by[label].examples.slice(0,3).every(name=>r.app.innerHTML.includes('data-object-name="'+name+'"')),"83 existing examples "+label);
  for(const mode of ["","/listen"]){
   r.go("#reading-practice/"+encoded+"/1"+mode+"/course");check(t.getLabPractice()?.course&&t.getLabPractice().listen===!!mode&&r.app.innerHTML.includes('href="'+route+'"'),"83 contextual return "+label+mode);
   for(let i=0;i<3;i++){const p=t.getLabPractice();r.click({dataset:{practiceAnswer:String(p.questions[i].number)}});r.click({id:"practiceNext",dataset:{}})}
   check(t.getLabPractice().score===3&&r.app.innerHTML.includes('href="'+route+'">コースに もどる'),"83 result returns to course "+label+mode);
   r.go(route);check(!t.getLabPractice(),"83 reset ephemeral exercise "+label+mode);
  }
 }
 r.go("#course/unknown");check(r.app.innerHTML.includes("みつからない"),"83 invalid course");
 r.go("#course/本/extra");check(r.app.innerHTML.includes("みつからない"),"83 extra segment");
 r.go("#reading-practice/本/1/course/listen");check(!t.getLabPractice(),"83 invalid suffix order");
 r.go("#reading-practice/本/1/");check(!t.getLabPractice(),"83 trailing segment");
 check(JSON.stringify([...store])===before&&JSON.stringify(t.getSession())===active,"83 courses preserve previous and interrupted records");
}


function runPhase84(make,check){
 const store=new Map([["kazoekata-record-v1",JSON.stringify([{level:1,total:3,score:2,date:"2026-12-12T02:00:00.000Z",retry:false}])],["unrelated","keep"]]);
 const r=make(store),t=r.w.KAZOEKATA_TEST;t.start(1,[t.pools[1][0]]);r.go("#play");
 const before=JSON.stringify([...store]),active=JSON.stringify(t.getSession());
 r.go("#compare");check(r.app.innerHTML.includes('href="#compare-drill"'),"84 compare entry");
 r.go("#compare-game");check(r.app.innerHTML.includes('href="#compare-drill"'),"84 game entry");
 r.go("#compare-drill");check(t.drillThemes.length===8&&(r.app.innerHTML.match(/class="drill-theme"/g)||[]).length===8,"84 all eight themes");
 for(let j=0;j<10;j++){const qs=t.drillQuestions();check(qs.length===6&&new Set(qs.map(q=>q.theme)).size===6,"84 six distinct themes");for(const q of qs)check(q.options.includes(t.comparisons[q.theme].scenes[q.index].label)&&new Set(q.options).size===q.options.length&&q.options.some(x=>!t.gameAccepted(q.theme,q.index).includes(x)),"84 valid options")}
 for(const theme of t.drillThemes)for(let index=0;index<t.comparisons[theme].scenes.length;index++){
  const q=t.drillQuestions([{theme,index}])[0];check(q.theme===theme&&q.index===index&&q.options.includes(t.comparisons[theme].scenes[index].label),"84 every source scene");
 }
 r.go("#compare-drill/play");r.click({id:"drillNext",dataset:{}});check(t.getDrill().index===0,"84 no skip");
 r.click({dataset:{drillChoice:"999"}});check(t.getDrill().chosen===null,"84 invalid choice");
 const wrongs=[];
 for(let i=0;i<6;i++){const g=t.getDrill(),q=g.questions[i],accepted=t.gameAccepted(q.theme,q.index);
  const wrong=i===1||i===4,choice=q.options.findIndex(x=>wrong?!accepted.includes(x):accepted.includes(x));
  if(wrong)wrongs.push({theme:q.theme,index:q.index});
  r.click({dataset:{drillChoice:String(choice)}});check(t.getDrill().chosen===q.options[choice]&&r.app.innerHTML.includes("drill-feedback"),"84 chosen feedback "+i);
  check((r.app.innerHTML.match(/class="drill-context/g)||[]).length===t.comparisons[q.theme].scenes.length,"84 side-by-side examples "+i);
  const score=t.getDrill().score;r.click({dataset:{drillChoice:String(q.options.findIndex(x=>accepted.includes(x)))}});check(t.getDrill().score===score,"84 no duplicate answer");
  r.click({id:"drillNext",dataset:{}});
 }
 check(t.getDrill().score===4&&JSON.stringify(t.getDrill().misses)===JSON.stringify(wrongs)&&r.app.innerHTML.includes('id="drillRetry"'),"84 missed-only retry");
 r.click({id:"drillRetry",dataset:{}});check(t.getDrill().retry&&t.getDrill().questions.length===2&&t.getDrill().questions.every(q=>wrongs.some(x=>x.theme===q.theme&&x.index===q.index)),"84 exact mistakes");
 for(let i=0;i<2;i++){const q=t.getDrill().questions[i];r.click({dataset:{drillChoice:String(q.options.findIndex(x=>t.gameAccepted(q.theme,q.index).includes(x)))}});r.click({id:"drillNext",dataset:{}})}
 check(t.getDrill().score===2&&!r.app.innerHTML.includes('id="drillRetry"'),"84 retry success");
 r.click({id:"drillNew",dataset:{}});check(!t.getDrill().retry&&t.getDrill().questions.length===6,"84 new round");
 r.go("#compare-drill/extra");check(!t.getDrill()&&r.app.innerHTML.includes("みつからない"),"84 invalid route");
 r.go("#compare-drill/play");r.go("#home");check(!t.getDrill(),"84 ephemeral state");
 check(JSON.stringify([...store])===before&&JSON.stringify(t.getSession())===active,"84 drill preserves learning and interrupted quiz");
}


function runPhase85(make,check){
 const store=new Map([["kazoekata-record-v1",JSON.stringify([{level:1,total:3,score:2,date:"2026-12-12T02:00:00.000Z",retry:false}])],["unrelated","keep"]]);
 const r=make(store),t=r.w.KAZOEKATA_TEST;t.start(1,[t.pools[1][0]]);r.go("#play");
 const before=JSON.stringify([...store]),active=JSON.stringify(t.getSession());
 r.go("#quiz");check(r.app.innerHTML.includes('href="#photo-practice"'),"85 quiz entry");
 r.go("#photo-practice");check((r.app.innerHTML.match(/class="photo-practice-card"/g)||[]).length===2,"85 two modes");
 const allIds=[];
 for(const [group,g] of Object.entries(t.photoPracticeGroups)){
  check(g.ids.length===12,"85 twelve questions "+group);
  for(const id of g.ids){allIds.push(id);const ref=t.practicePhoto(id),q=t.pools.flat().find(x=>x?.id===id);check(ref?.p.kind==="photo"&&ref.p.visualReview==="passed"&&ref.p.verification==="commons-api-and-reviewed-source"&&(!ref.p.additionalRightsReview||ref.p.additionalRightsReview.status==="passed")&&t.objects.get(ref.name).includes(q.correct),"85 reviewed photo mapping "+id)}
  for(let n=0;n<5;n++){const qs=t.photoPracticeItems(group);check(qs.length===5&&new Set(qs.map(x=>x.id)).size===5&&qs.every(x=>g.ids.includes(x.id)),"85 sampled questions "+group)}
  r.go("#photo-practice/"+group);r.click({id:"photoPracticeNext",dataset:{}});check(t.getPhotoPractice().index===0,"85 no skip");
  r.click({dataset:{photoPracticeChoice:"999"}});check(t.getPhotoPractice().chosen===null,"85 invalid choice");
  const misses=[];
  for(let i=0;i<5;i++){const p=t.getPhotoPractice(),item=p.questions[i],q=t.pools[item.level].find(x=>x.id===item.id),wrong=i===1||i===3,choice=item.choices.findIndex(a=>wrong?a!==q.correct:a===q.correct);
   check(r.app.innerHTML.includes("data-quiz-ref")&&r.app.innerHTML.includes('data-stop-speech="true"'),"85 photo and audio controls "+item.id);
   if(wrong)misses.push(item.id);
   r.click({dataset:{photoPracticeChoice:String(choice)}});check(r.app.innerHTML.includes("photo-practice-feedback")&&r.app.innerHTML.includes("quiz-answer-reading"),"85 corrective explanation "+item.id);
   const score=t.getPhotoPractice().score;r.click({dataset:{photoPracticeChoice:String(item.choices.indexOf(q.correct))}});check(t.getPhotoPractice().score===score,"85 duplicate answer ignored");
   r.click({id:"photoPracticeNext",dataset:{}});
  }
  check(t.getPhotoPractice().score===3&&JSON.stringify(t.getPhotoPractice().misses)===JSON.stringify(misses),"85 exact misses");
  r.click({id:"photoPracticeRetry",dataset:{}});check(t.getPhotoPractice().retry&&t.getPhotoPractice().questions.length===2&&t.getPhotoPractice().questions.every(x=>misses.includes(x.id)),"85 exact retry");
  r.go("#photo-practice");check(!t.getPhotoPractice(),"85 clear ephemeral state");
 }
 check(new Set(allIds).size===24,"85 twenty-four unique prompts");
 check(!t.practicePhoto("b10")&&!t.practicePhoto("a19"),"85 withheld or nonallowlisted examples excluded");
 const blocked=t.practicePhoto("b0");blocked.p.additionalRightsReview={status:"pending"};check(!t.practicePhoto("b0")&&!t.photoPracticeItems("everyday",["b0"]).length,"85 blocked on rights change");delete blocked.p.additionalRightsReview;
 r.go("#photo-practice/constructor");check(!t.getPhotoPractice()&&r.app.innerHTML.includes("みつからない"),"85 bad route");
 r.go("#photo-practice/life/extra");check(!t.getPhotoPractice(),"85 extra route");
 check(JSON.stringify([...store])===before&&JSON.stringify(t.getSession())===active,"85 preserves existing learning data");
}


function runPhase86(make,check){
 const store=new Map([["unrelated","keep"]]),r=make(store),t=r.w.KAZOEKATA_TEST;
 const say=(str,slow=false)=>r.click({dataset:{say:str,slow:String(slow)}});
 const stop=()=>r.click({dataset:{stopSpeech:"true"}});
 t.start(1,t.pools[1].slice(0,3));r.go("#play");const before=JSON.stringify([...store]),active=JSON.stringify(t.getSession());
 check(r.app.innerHTML.includes('id="speechStatus"')&&r.app.innerHTML.includes("もんだいを きく")&&r.app.innerHTML.includes("ゆっくり きく")&&r.app.innerHTML.includes("こたえを えらぼう"),"86 standard quiz scaffold");
 say("えんぴつ");check(t.getSpeechStatus().includes("おとを だせない"),"86 unavailable speech nonblocking");
 let utterances=[],cancels=0;
 r.w.SpeechSynthesisUtterance=function(str){this.text=str};
 r.w.speechSynthesis={cancel(){cancels++},getVoices(){return [{lang:"en-US"},{lang:"ja-JP"}]},speak(u){utterances.push(u)}};
 say("えんぴつ");let u=utterances.at(-1);check(u.lang==="ja-JP"&&u.rate===.85&&u.voice.lang==="ja-JP","86 standard Japanese voice");
 u.onstart();check(t.getSpeechStatus().includes("よみあげ中"),"86 started");
 say("えんぴつ",true);const slow=utterances.at(-1);check(slow.rate===.65&&cancels>0,"86 slow replaces previous");
 u.onerror({error:"network"});check(t.getSpeechStatus().includes("じゅんび"),"86 stale error ignored");
 slow.onstart();slow.onend();check(t.getSpeechStatus().includes("よみおわった"),"86 finished");
 say("えんぴつ");u=utterances.at(-1);u.onerror({error:"voice-unavailable"});check(t.getSpeechStatus().includes("おとを だせない"),"86 asynchronous error inline");
 say("えんぴつ");u=utterances.at(-1);stop();u.onend();check(t.getSpeechStatus()==="とめたよ。","86 stop invalidates events");
 say("えんぴつ");u=utterances.at(-1);r.go("#quiz");u.onerror({error:"network"});check(t.getSpeechStatus()==="","86 route cancels audio");
 r.go("#reading-practice/"+encodeURIComponent("本")+"/3/listen");r.click({id:"practiceListenSlow",dataset:{}});u=utterances.at(-1);check(u.rate===.65&&!t.getLabPractice().showText,"86 listening begins hidden");
 u.onerror({error:"audio-busy"});check(t.getLabPractice().audioError&&t.getLabPractice().showText&&r.app.innerHTML.includes('class="practice-reading"')&&t.getSpeechStatus().includes("おとを だせない"),"86 async listening fallback reveals text");
 r.go("#reading");u.onstart();check(t.getSpeechStatus()==="","86 stale listening event ignored");
 r.go("#photo-practice/everyday");check(r.app.innerHTML.includes("もんだいを きく")&&r.app.innerHTML.includes("こたえを えらぼう"),"86 photo scaffold");
 r.go("#compare-drill/play");check(r.app.innerHTML.includes("もんだいを きく")&&r.app.innerHTML.includes("こたえを えらぼう"),"86 comparison scaffold");
 r.go("#play");check(JSON.stringify([...store])===before&&JSON.stringify(t.getSession())===active,"86 audio and practice preserve existing learning");
 const q=t.getSession().questions[0];say("えんぴつ");u=utterances.at(-1);r.click({dataset:{answer:String(q.choices.indexOf(q.correct))}});u.onend();
 check(t.getSpeechStatus()===""&&r.app.innerHTML.includes("こたえを たしかめよう")&&r.app.innerHTML.includes("こたえを きく"),"86 answer cancels prompt and changes instruction");
 r.click({id:"next",dataset:{}});check(t.getSession().index===1&&r.app.innerHTML.includes('id="question" tabindex="-1"'),"86 next question focus target");
 t.start(2,[t.pools[2].find(q=>q.view==="reading")]);r.go("#play");check(!r.app.innerHTML.includes("もんだいを きく")&&!r.app.innerHTML.includes("こたえを きく"),"86 no answer audio before reading question response");
}


function runPhase87(make,check){
 const store=new Map([["unrelated","keep"]]),r=make(store),t=r.w.KAZOEKATA_TEST;
 t.start(1,t.pools[1].slice(0,3));r.go("#play");const before=JSON.stringify([...store]),active=JSON.stringify(t.getSession());
 r.go("#book");check(r.app.innerHTML.includes('href="#visual-book"'),"87 visual dictionary entry");
 const counts={photo:192,art:322,scene:15,diagram:100,text:45};
 for(const [kind,count] of Object.entries(counts)){
  r.go("#visual-book/"+kind);const names=t.atlasItems(kind);check(names.length===count&&new Set(names).size===count,"87 exact media count "+kind);
  check((r.app.innerHTML.match(/data-atlas-name=/g)||[]).length===Math.min(24,count)&&r.app.innerHTML.includes('aria-current="page"'),"87 first page "+kind);
  if(count>24){r.click({id:"atlasMore",dataset:{}});check((r.app.innerHTML.match(/data-atlas-name=/g)||[]).length===Math.min(48,count),"87 pagination "+kind)}
  for(const name of names){check(t.objects.has(name),"87 existing dictionary object "+name);if(kind==="photo"||kind==="scene")check(t.atlasPhoto(name)?.kind===kind&&t.atlasPhoto(name).visualReview==="passed","87 approved media "+name)}
 }
 r.go("#visual-book/art");for(let offset=24;offset<counts.art;offset+=24)r.click({id:"atlasMore",dataset:{}});check(r.app.innerHTML.includes('data-atlas-name="水"')&&r.app.innerHTML.includes("cup.webp"),"87 matching water illustration");
 check(r.app.innerHTML.includes('data-atlas-name="本"')&&!r.app.innerHTML.includes("object-672c.webp"),"87 pending book photograph not shown in atlas art");
 r.go("#object/"+encodeURIComponent("水"));check(r.app.innerHTML.includes("cup.webp")&&r.app.innerHTML.includes("量をはかったものではないよ"),"87 water explanation");
 const p=t.atlasPhoto("水");p.additionalRightsReview={status:"pending"};check(!t.atlasPhoto("水")&&!t.atlasItems("photo").includes("水"),"87 rights regression excluded");delete p.additionalRightsReview;
 r.go("#visual-book/constructor");check(r.app.innerHTML.includes("みつからない"),"87 invalid route");
 r.go("#visual-book/photo/extra");check(r.app.innerHTML.includes("みつからない"),"87 extra route");
 r.go("#home");check(t.getAtlasLimit()===24,"87 pagination resets");
 check(JSON.stringify([...store])===before&&JSON.stringify(t.getSession())===active,"87 atlas preserves previous learning");
}


function runPhase88(make,check){
 const store=new Map([["unrelated","keep"]]),r=make(store),t=r.w.KAZOEKATA_TEST;
 t.start(1,t.pools[1].slice(0,3));r.go("#play");const before=JSON.stringify([...store]),active=JSON.stringify(t.getSession());
 r.go("#sample");check(r.app.innerHTML.includes('href="#course-sheet"'),"88 sample link");
 r.go("#teacher-guide");check(r.app.innerHTML.includes('href="#course-sheet"'),"88 teacher link");
 r.go("#course-sheet");check((r.app.innerHTML.match(/course-card course-sheet-card/g)||[]).length===24,"88 twenty-four printable courses");
 for(const label of t.labLabels){
  const enc=encodeURIComponent(label),route="#course-sheet/"+enc,rows=t.courseSheetRows(label);
  check(rows.length===6&&new Set(rows.map(x=>x.n)).size===6,"88 six distinct reading tasks "+label);
  for(const row of rows)check(row.n>=1&&row.n<=10&&row.readings.join("/")===t.by[label].readings[row.n-1].split("/").map(x=>x.trim()).filter(Boolean).join("/"),"88 existing answer bank "+label+row.n);
  r.go("#course/"+enc);check(r.app.innerHTML.includes('href="'+route+'"'),"88 link from exact course "+label);
  r.go(route);check((r.app.innerHTML.match(/class="course-sheet-problem"/g)||[]).length===6&&(r.app.innerHTML.match(/class="course-sheet-answer"/g)||[]).length===6,"88 two-page preview "+label);
  check(r.app.innerHTML.includes('href="#course/'+enc+'"')&&r.app.innerHTML.includes('href="#reading-practice/'+enc+'/1/course"'),"88 return and practice "+label);
  r.click({id:"courseSheetAnswers",dataset:{}});check(!t.getCourseSheet().answers&&!r.app.innerHTML.includes('class="sample-sheet course-sheet course-sheet-answers"')&&r.app.innerHTML.includes("1 / 1"),"88 pupil-only copy "+label);
  r.click({id:"courseSheetMono",dataset:{}});check(t.getCourseSheet().mono&&r.app.innerHTML.includes("course-sheet-mono"),"88 monochrome "+label);
  r.click({id:"courseSheetAnswers",dataset:{}});check(t.getCourseSheet().answers&&r.app.innerHTML.includes("2 / 2"),"88 restore answer sheet "+label);
 }
 check(t.courseSheetRows("つ").some(x=>x.n===10&&x.written==="10"),"88 ten special notation");
 check(t.courseSheetRows("人").some(x=>x.n===1&&x.readings.includes("ひとり")),"88 irregular reading");
 r.go("#course-sheet/unknown");check(r.app.innerHTML.includes("みつからない")&&!t.courseSheetRows("unknown").length,"88 invalid label");
 r.go("#course-sheet/本/extra");check(r.app.innerHTML.includes("みつからない"),"88 extra route");
 r.go("#home");check(!t.getCourseSheet().mono&&t.getCourseSheet().answers,"88 options reset");
 check(JSON.stringify([...store])===before&&JSON.stringify(t.getSession())===active,"88 preview is read-only");
}

function checkIllustratedQuestions(make,check){
 const r=make(new Map()),t=r.w.KAZOEKATA_TEST;
 const expected={a0:"medaka",b2:"notebook",a19:"zukan",a12:"trainSet",b11:"railcar",b22:"kanji"};
 const all=t.pools.flat(),map=r.w.QUIZ_ART;
 check(new Set(all.map(q=>q.id)).size===163&&Object.keys(map).length===163,"exactly 163 distinct quiz ids");
 for(const level of [1,2,3])for(const q of t.pools[level]){
  t.start(level,[q]);r.go("#play");const html=r.app.innerHTML;
  check(Object.hasOwn(map,q.id)&&html.includes('src="./assets/illustrations/'+map[q.id]+'.webp?v='),"illustration "+q.id);
  check((html.match(/class="quiz-illustration"/g)||[]).length===1&&!/data-photo-key|quiz-ref-img|画像の 出典|art-fallback|<svg|object-photo/.test(html),"one generated image, no alternate "+q.id);
  if(expected[q.id])check(map[q.id]===expected[q.id],"precise mapping "+q.id);
  check(!html.includes("quiz-object-link"),"no early answer link");
  t.choose(0);check(r.app.innerHTML.includes("quiz-object-link")===!!t.quizObject(q),"link after answer "+q.id);
 }
 for(let i=0;i<t.comparisons.length;i++){
  r.go("#scene/"+i);check(t.sceneArt[i].length===t.comparisons[i].scenes.length&&!/data-photo-key|scene-ref-img/.test(r.app.innerHTML),"scene art "+i);
  check(t.sceneArt[i].every(id=>r.w.hasGeneratedArt(id)),"generated illustrations for every scene "+i);
 }
 for(const key of ["dog","car"])check(!r.w.counterArt(key,key,false).includes("<rect")&&!r.w.counterArt(key,key,false).includes("<path"),"no unrelated blocks "+key);
}
function runTouchTests(make,check){
 const key="kazoekata-touch-v1",store=new Map(),state=()=>JSON.parse(store.get(key));
 let r=make(store);
 const hit=dataset=>r.click({dataset}),shown=str=>r.app.innerHTML.includes(str);
 r.go("#home");
 hit({countItem:"2"});hit({countItem:"2"});hit({countDo:"move"});
 check(state().step==="touch"&&state().order.join()==="2"&&shown("いっこ"),"count each apple once, no early move");
 r=make(store);r.go("#home");check(shown("✓ 1")&&shown("いっこ"),"restore touch progress");
 const t=r.w.KAZOEKATA_TEST;t.start(1,[t.pools[1][0]]);
 const saved=store.get("kazoekata-session-v2");
 r.go("#home");hit({countDo:"again"});
 check(saved&&shown('href="#play"')&&state().order.length===0,"quiz can resume alongside counting");
 r.go("#compare");hit({flipItem:"0"});check(shown("ひとつぶ"),"one grape reading");
 hit({flipItem:"1"});check(shown("ひとふさ"),"one bunch reading");
 r.go("#home");
 const sizes=[3,3,4,5,6,10];
 for(let seed=1;seed<=1000;seed++){
   let v=seed;
   const size=sizes[(seed-1)%sizes.length],answer=size===4?2:size;
   const order=Array.from({length:size},(_,i)=>i);
   for(let j=size-1;j>0;j--){
     v=(Math.imul(v,1664525)+1013904223)>>>0;
     const i=v%(j+1);[order[i],order[j]]=[order[j],order[i]];
   }
   for(const i of order){hit({countItem:String(i)});hit({countItem:String(i)})}
   if(state().order.join()!==order.join()||!shown('data-count-do="move"'))throw Error("tap order seed "+seed);
   hit({countDo:"move"});
   if(seed<=6){
    const sound=["さんこ","さんぼん","にぜん","ごつぶ","ろっぽん","じゅういっこ"][seed-1];
    check(shown("<rt>"+sound+"</rt>"),"answer reading "+sound);
    r.click({id:"kanaToggle",dataset:{}});check(!shown("<rt>"),"hide readings "+sound);r.click({id:"kanaToggle",dataset:{}});
   }
   hit({countGuess:String(answer+1)});
   if(size===4&&shown('class="count-mark"'))throw Error("pairs must not show stick numbers");
   if(!shown("count-hint")||state().step!=="guess")throw Error("hint seed "+seed);
   if(size===4&&(r.app.innerHTML.match(/class="count-pair"/g)||[]).length!==2)throw Error("two pairs");
   hit({countGuess:String(answer)});
   if(state().step!=="done"||!shown('data-count-do="next"')||(size===4&&!shown("にぜん")))throw Error("answer seed "+seed);
   hit({countDo:"next"});
   if(state().round!==seed%sizes.length||state().order.length)throw Error("advance seed "+seed);
 }
 check(true,"1,000 seeded counting rounds");
 check(store.get("kazoekata-session-v2")===saved,"counting never edits a quiz");
 const demo=make(new Map());demo.go("#quiz");
 demo.click({dataset:{flipItem:"0"}});
 check(demo.app.innerHTML.includes("つながった ほうは？")&&!demo.w.KAZOEKATA_TEST.getSession(),"quiz example provides a hint without scoring");
 demo.click({dataset:{flipItem:"1"}});
 check(demo.app.innerHTML.includes("そう！ ひとふさ！"),"quiz example allows another try");
 demo.go("#compare");check(!demo.app.innerHTML.includes("count-read"),"fruit examples keep separate state");
 const bad=make(new Map([[key,JSON.stringify({round:2,order:[0,0],step:"touch"})]]));
 bad.go("#home");check(bad.app.innerHTML.includes("りんごを タッチ！"),"recover invalid saved count");
}
let count=0;const check=(ok,message)=>{if(!ok)throw Error("TEST "+message);count++},make=store=>makeRuntime(source,store);
runTests(make,check);runReviewTests(make,check);runReviewStudyTests(make,check);runShortPracticeTests(make,check);runFocusReviewTests(make,check);runPhases57to60(make,check);runPhase61to63(make,check);runArtRefreshTests(make,check);runBatch3ArtTests(make,check);runBatch4ArtTests(make,check);runPhase66(make,check);runPhases67to68(make,check);runPhases69to70(make,check);runPhase71to75(make,check);runPhases76to77(make,check);runPhases78to80(make,check);runPhase81to82(make,check);runPhase83(make,check);runPhase84(make,check);runPhase85(make,check);runPhase86(make,check);runPhase87(make,check);runPhase88(make,check);checkIllustratedQuestions(make,check);runTouchTests(make,check);console.log(count+" regression checks passed");
