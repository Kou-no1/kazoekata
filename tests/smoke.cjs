/* Node-only regression checks with a DOM stub; not browser UI tests. */
const fs=require("node:fs"),path=require("node:path");
const source=Object.fromEntries(["data.js","illustrations.js","questions.js","app.js"].map(p=>[p,fs.readFileSync(path.join(__dirname,"..",p),"utf8")]));
function makeRuntime(source,store){
 const app={innerHTML:""},results={innerHTML:""},button={setAttribute(){},textContent:"",focus(){}},events={};
 const doc={querySelector(s){if(s==="#app")return app;if(s==="#bookResults")return results;return button},querySelectorAll(){return []},addEventListener(n,fn){events[n]=fn}};
 const location={hash:"#home"},w={addEventListener(){},scrollTo(){}},localStorage={getItem(k){return store.get(k)??null},setItem(k,v){store.set(k,v)}};
 for(const p of ["data.js","illustrations.js","questions.js","app.js"])new Function("window","document","location","localStorage","confirm","alert",source[p])(w,doc,location,localStorage,()=>true,()=>{});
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
 r.go("#reading");check(r.app.innerHTML.includes("いっぽん"),"reading initial");
 r.click({dataset:{labNumber:"3"},classList:{contains:()=>false}});check(r.app.innerHTML.includes("さんぼん")&&t.getLab().number===3,"reading 3");
 r.click({dataset:{labLabel:"匹"},classList:{contains:()=>false}});check(t.getLab().label==="匹"&&r.app.innerHTML.includes(t.by["匹"].readings[2].split("/")[0]),"reading counter change");
 for(const d of t.data){r.go("#entry/"+encodeURIComponent(d.label));check(r.app.innerHTML.includes("readinggrid"),"entry "+d.label)}
 r.go("#book");check(r.results.innerHTML.includes("148 / 148"),"book list");
 r.input({id:"search",value:"えんぴつ"});check(r.results.innerHTML.includes("本"),"search hiragana");
 r.go("#compare");check(r.app.innerHTML.includes("魚の数え方"),"compare");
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
