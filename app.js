/* かぞえかた名人 — original static learning app. */
(() => {
"use strict";
// Older classroom browsers lack Object.hasOwn.
if(!Object.hasOwn)Object.defineProperty(Object,"hasOwn",{value:(object,key)=>Object.prototype.hasOwnProperty.call(object,key),configurable:true,writable:true});
const D=window.COUNTERS, comparisons=window.COMPARISONS,pools=window.QUESTION_POOLS;
const by=Object.assign(Object.create(null),Object.fromEntries(D.map((d,i)=>[d.label,{...d,id:i+1}])));
const cats=["すべて",...new Set(D.map(d=>d.category))];
const levels=[null,
  {name:"やさしい",kana:"やさしい",title:"なんて かぞえる？",desc:"えを みて えらぼう。",art:"apple"},
  {name:"ふつう",kana:"ふつう",title:"なんて よむ？",desc:"いっぽん、さんぼん、つぎは？",art:"pencil"},
  {name:"むずかしい",kana:"むずかしい",title:"どこが ちがう？",desc:"かたちが かわると、かぞえかたは？",art:"fish"}
];
const app=document.querySelector("#app");
const esc=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const hira=x=>String(x).normalize("NFKC").toLowerCase().replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60)).replace(/[\s・]/g,"");
function storageWarning(){const el=document.querySelector("#storageNotice");if(el)el.hidden=false}
function load(key,def){let raw;try{raw=localStorage.getItem(key)}catch{storageWarning();return def}try{return JSON.parse(raw)??def}catch{return def}}
function save(key,val){try{localStorage.setItem(key,JSON.stringify(val));return true}catch{storageWarning();return false}}
let kana=load("kazoekata-kana-v1",true),records=load("kazoekata-record-v1",[]),seen=load("kazoekata-seen-v1",[]);
kana=typeof kana==="boolean"?kana:true;
records=Array.isArray(records)?records.filter(r=>r&&[1,2,3].includes(r.level)&&Number.isInteger(r.total)&&r.total>=1&&r.total<=10&&Number.isInteger(r.score)&&r.score>=0&&r.score<=r.total&&typeof r.date==="string"&&Number.isFinite(Date.parse(r.date))).slice(0,100):[];
seen=Array.isArray(seen)?[...new Set(seen.filter(label=>typeof label==="string"&&Object.hasOwn(by,label)))]:[];
// Independent presentation preference. Learning data and recognition are never changed by this switch.
// Phase 82: preferences are separate from learner records.
const ACCESS_KEY="kazoekata-access-v1";
const accessFields=[["large","文字を 大きく","文字や 見出しを 約12.5%大きくする"],["contrast","コントラストを 強く","背景と 文字・わくの ちがいを はっきりさせる"],["motion","動きを へらす","画面の アニメーションと スクロールの 動きを へらす"]];
const cleanAccess=value=>Object.fromEntries(accessFields.map(([key])=>[key,value?.[key]===true]));
let access=cleanAccess(load(ACCESS_KEY,{}));
function applyAccess(){for(const [key] of accessFields)document.documentElement?.setAttribute("data-access-"+key,String(access[key]))}
function accessPage(){
 return '<section class="access-page"><a class="breadcrumb" href="#home">← ホームへ</a><h1>みやすさ・つかいやすさ</h1><p>じぶんに あう 画面を えらべるよ。きろくや こたえは かわらないよ。</p><div class="access-options">'+accessFields.map(([key,title,note])=>'<button type="button" class="access-option" data-access-option="'+key+'" aria-pressed="'+access[key]+'"><span><strong>'+esc(title)+'</strong><small>'+esc(note)+'</small></span><b>'+(access[key]?'✓ ON':'OFF')+'</b></button>').join("")+'</div><button type="button" class="minor" id="resetAccess">3つの 設定を もとに もどす</button><p class="small muted">端末の 文字拡大・動きを へらす 設定も つかえるよ。シンプル表示・よみがなは それぞれの ボタンから えらんでね。印刷の 文字サイズは かわらないよ。</p><a class="primary" href="#reading">よみかたラボで ためす →</a></section>';
}
function setAccess(key){
 if(location.hash!=="#access"||!accessFields.some(x=>x[0]===key))return;
 access={...access,[key]:!access[key]};save(ACCESS_KEY,access);render(false);document.querySelector('[data-access-option="'+key+'"]')?.focus({preventScroll:true});
}
const SIMPLE_KEY="kazoekata-simple-v1";
let simpleMode=load(SIMPLE_KEY,false)===true,collectionTab="book";
const SESSION_KEY="kazoekata-session-v2";
const REVIEW_KEY="kazoekata-review-v1";
let review=restoreReview(load(REVIEW_KEY,null));
const unsavedReview=new Map();
let filter="すべて",search="",bookMode="all",objectLimit=24,visualGallery=true,session=restoreSession(load(SESSION_KEY,null)),summary=reviewSummary(review.latest);
const labGroups=[{"name":"よくつかう かぞえかた","labels":["本","匹","杯","人","つ","個","枚","冊"]},{"name":"もの・生きもの","labels":["着","足","台","頭","羽","軒","機","両"]},{"name":"食べもの・じかん","labels":["切れ","房","皿","回","分","歳","粒","束"]}].map(group=>({...group,labels:group.labels.filter(label=>by[label]?.readings.length===10&&!by[label].rareReadings)}));
const labLabels=labGroups.flatMap(group=>group.labels);
const labLink=(label,number=1)=>"#reading/counter/"+encodeURIComponent(label)+"/"+number;
const labPracticeLink=(label,number=1,listen=false)=>"#reading-practice/"+encodeURIComponent(label)+"/"+number+(listen?"/listen":"");
let labLabel=labLabels[0],labNumber=1,labRoute="",labPredict=false,labAnswerShown=false,labGroup=0;
const SCENE_KEY="kazoekata-discovery-v1";
const sceneId=(t,i)=>comparisons[t].name+"::"+comparisons[t].scenes[i].scene+"::"+comparisons[t].scenes[i].label;
const sceneIds=new Set(comparisons.flatMap((c,t)=>c.scenes.map((_,i)=>sceneId(t,i))));
const storedDiscovery=load(SCENE_KEY,[]);
let discovered=new Set(Array.isArray(storedDiscovery)?storedDiscovery.filter(id=>sceneIds.has(id)):[]);
let currentTheme=-1,currentScene=0,sceneRevealed=false;
const themeCount=()=>comparisons.filter((c,t)=>c.scenes.every((_,i)=>discovered.has(sceneId(t,i)))).length;
const sceneLink=t=>"#scene/"+t;
function enterScene(theme){
 if(!Number.isInteger(theme)||theme<0||theme>=comparisons.length)return false;
 if(currentTheme!==theme){currentTheme=theme;currentScene=0;sceneRevealed=false}
 return true;
}
function revealScene(){
 if(currentTheme<0||!comparisons[currentTheme]?.scenes[currentScene]||sceneRevealed)return;
 sceneRevealed=true;discovered.add(sceneId(currentTheme,currentScene));save(SCENE_KEY,[...discovered]);
}
function compareProgress(){return '<p class="scene-progress">みつけた ばめん <b>'+discovered.size+' / '+sceneIds.size+'</b> ・ ぜんぶ見たテーマ <b>'+themeCount()+' / '+comparisons.length+'</b></p>'}
function scenePage(theme,origin=null){
 if(!enterScene(theme))return '<h1>ばめんが みつからないよ</h1><a class="primary" href="#compare">テーマを えらびなおす</a>';
 const c=comparisons[currentTheme],s=c.scenes[currentScene],d=by[s.label];
 const opened=c.scenes.filter((_,i)=>discovered.has(sceneId(currentTheme,i))).length;
 const name=sceneObject(currentTheme,currentScene);
 const referenceNote=name?'<div class="scene-reference-note"><a class="minor scene-source-link" href="'+objectLink(name)+'">この ものを ずかんで みる →</a></div>':"";
 const back=origin?objectLink(origin.name,origin.from):"#compare";
 const backLabel=origin?"← ものの ずかんへ":"← テーマを えらぶ";
 const nextScene=c.scenes.findIndex((_,i)=>!discovered.has(sceneId(currentTheme,i)));
 const nextTheme=comparisons.findIndex((x,t)=>!x.scenes.every((_,i)=>discovered.has(sceneId(t,i))));
 const show=sceneRevealed?'<div class="scene-answer" id="sceneAnswer" tabindex="-1"><p class="small">この ばめんの かぞえかたの れい</p><div class="scene-reading"><strong>1'+counter(s.label)+'</strong><span>'+esc(d.readings[0].split("/")[0])+'</span></div><div class="quick">'+speechButton(d.readings[0].split("/")[0])+'<a class="minor" href="'+jump(s.label)+'">ずかんで しらべる</a></div><p class="scene-explain">'+esc(c.note)+'</p><p class="small muted">べつの かぞえかたが できる ばあいも あるよ。</p></div>':'<div class="scene-answer scene-guess"><p>どんな かぞえかたに なるかな？</p><button class="primary scene-reveal" id="sceneReveal">こたえの れいを みる →</button></div>';
 const continuation=sceneRevealed?(nextScene>=0?'<button class="primary scene-next" data-scene-index="'+nextScene+'">まだ見ていない ばめんへ →</button>':nextTheme>=0?'<a class="primary scene-next" href="'+sceneLink(nextTheme)+'">べつの テーマへ →</a>':'<a class="primary scene-next" href="#record">はっけんの きろくを みる →</a>'):'';
 return '<a class="breadcrumb" href="'+back+'">'+backLabel+'</a><section class="scene-lab"><h1>ばめんチェンジ</h1><div class="scene-theme"><h2>'+esc(c.name)+'</h2><span>'+opened+' / '+c.scenes.length+' ばめん 発見</span></div><h2 class="scene-subtitle">どの えに する？</h2><div class="scene-choice-grid" aria-label="ばめんをえらぶ">'+c.scenes.map((item,i)=>'<button class="scene-choice" data-scene-index="'+i+'" aria-pressed="'+(i===currentScene)+'">'+sceneVisual(currentTheme,i)+'<span>'+esc(item.scene)+'</span>'+(discovered.has(sceneId(currentTheme,i))?'<small class="scene-done">✓ はっけん済み</small>':'<small>まだ見ていない</small>')+'</button>').join("")+'</div><h2 class="scene-subtitle">なんて かぞえる？</h2><div class="scene-focus"><div class="scene-focus-art">'+sceneVisual(currentTheme,currentScene,true)+'<p>'+esc(s.scene)+'</p></div>'+show+'</div>'+referenceNote+'<div class="scene-navigation">'+continuation+'<a class="minor" href="#compare">ほかの テーマを えらぶ</a></div>'+compareProgress()+'<aside class="callout"><strong>おうちや 学校で さがそう</strong><p>ほんものの ものを 見つけたら、どんな かぞえかたに なるか、おうちの人や 友だちと 話してみよう。こたえが 一つだけとは かぎらないよ。</p></aside></section>';
}
function restoreSession(raw){
  if(!raw||![1,2,3].includes(raw.level)||!Array.isArray(raw.questions)||raw.questions.length<1||raw.questions.length>10||!Number.isInteger(raw.index)||raw.index<0||raw.index>=raw.questions.length||!Array.isArray(raw.answers)||raw.answers.length!==raw.index+(raw.chosen===null?0:1))return null;
  const bank=new Map(pools[raw.level].map(q=>[q.id,q]));
  const questions=raw.questions.map(item=>{
    const q=bank.get(item?.id);
    if(!q||!Array.isArray(item.choices)||item.choices.length!==q.choices.length||new Set(item.choices).size!==q.choices.length||!item.choices.every(a=>q.choices.includes(a)))return null;
    return {...q,choices:item.choices};
  });
  if(questions.some(q=>!q)||new Set(questions.map(q=>q.id)).size!==questions.length||raw.answers.some((a,i)=>!questions[i]?.choices.includes(a))||(raw.chosen!==null&&raw.chosen!==raw.answers[raw.index]))return null;
  const wrong=raw.answers.flatMap((a,i)=>a===questions[i].correct?[]:[{...questions[i],chosen:a}]);
  return {level:raw.level,questions,index:raw.index,score:raw.answers.length-wrong.length,chosen:raw.chosen,wrong,retry:raw.retry===true,answers:raw.answers};
}
function persistSession(){
  save(SESSION_KEY,session?{level:session.level,questions:session.questions.map(q=>({id:q.id,choices:q.choices})),index:session.index,chosen:session.chosen,answers:session.answers,retry:session.retry}:null);
}
// Additive storage: existing records and interrupted-quiz formats are not migrated.
function restoreReview(raw){
 const result={version:1,pending:{1:[],2:[],3:[]},latest:null};
 if(!raw||raw.version!==1)return result;
 for(const level of [1,2,3]){
  const bank=new Set(pools[level].map(q=>q.id)),ids=raw.pending?.[level];
  if(Array.isArray(ids))result.pending[level]=[...new Set(ids.filter(id=>typeof id==="string"&&bank.has(id)))];
 }
 const latest=raw.latest;
 if(!latest||![1,2,3].includes(latest.level)||typeof latest.retry!=="boolean"||typeof latest.date!=="string"||!Number.isFinite(Date.parse(latest.date))||!Array.isArray(latest.questions)||latest.questions.length<1||latest.questions.length>10)return result;
 const bank=new Map(pools[latest.level].map(q=>[q.id,q]));
 if(latest.questions.some(item=>!item||typeof item.id!=="string"||!bank.get(item.id)?.choices.includes(item.answer))||new Set(latest.questions.map(item=>item.id)).size!==latest.questions.length)return result;
 result.latest={level:latest.level,questions:latest.questions.map(item=>({id:item.id,answer:item.answer})),date:latest.date,retry:latest.retry};
 return result;
}
function reviewSummary(latest){
 if(!latest)return null;
 const bank=new Map(pools[latest.level].map(q=>[q.id,q]));
 const wrong=latest.questions.flatMap(item=>{const q=bank.get(item.id);return item.answer===q.correct?[]:[{...q,chosen:item.answer}]});
 return {level:latest.level,score:latest.questions.length-wrong.length,total:latest.questions.length,wrong,retry:latest.retry,date:latest.date};
}
function finishReview(s,date){
 // Read the newest saved list so an older tab cannot overwrite another tab's work.
 // Keep failed writes as per-question changes and replay them on the next completion.
 s.questions.forEach((q,i)=>{const key=s.level+":"+q.id;unsavedReview.delete(key);unsavedReview.set(key,{level:s.level,id:q.id,wrong:s.answers[i]!==q.correct})});
 review=restoreReview(load(REVIEW_KEY,review));
 for(const change of unsavedReview.values()){
  const pending=new Set(review.pending[change.level]);
  pending.delete(change.id);if(change.wrong)pending.add(change.id);
  review.pending[change.level]=[...pending];
 }
 review.latest={level:s.level,questions:s.questions.map((q,i)=>({id:q.id,answer:s.answers[i]})),date,retry:s.retry};
 summary=reviewSummary(review.latest);
 if(save(REVIEW_KEY,review))unsavedReview.clear();
}
function reviewCount(){return [1,2,3].reduce((n,level)=>n+review.pending[level].length,0)}
function startReview(level){
 if(![1,2,3].includes(level))return;
 if(session){goto("#play");return}
 const bank=new Map(pools[level].map(q=>[q.id,q]));
 const questions=review.pending[level].slice(0,10).map(id=>bank.get(id));
 if(questions.length)start(level,questions);
}
function reviewLink(){
 const total=reviewCount();
 return total||summary?'<a class="review-link" href="#review"><span><strong>ふくしゅう</strong><small>'+(total?'もういちど れんしゅうする もんだい '+total+'もん':'さいきんの けっかを みなおす')+'</small></span><b aria-hidden="true">→</b></a>':"";
}
// Focus review uses actual unresolved questions, never inferred ability or score history.
const FOCUS_OTHER="other-reading";
function focusLabel(q){
 if(q.view==="counter"&&Object.hasOwn(by,q.correct))return q.correct;
 if(q.view!=="reading")return FOCUS_OTHER;
 const ref=reviewReadingTarget(q);
 if(ref)return ref.label;
 const match=q.prompt.match(/^「(10|[1-9])([^」]+)」の読み方はどれ？$/);
 if(match&&Object.hasOwn(by,match[2])&&by[match[2]].readings[Number(match[1])-1]?.split("/").includes(q.correct))return match[2];
 return FOCUS_OTHER;
}
function focusGroups(){
 const groups=[];
 for(const level of [1,2,3]){
  const bank=new Map(pools[level].map(q=>[q.id,q])), map=new Map();
  for(const id of review.pending[level]){
   const q=bank.get(id);if(!q)continue;
   const label=focusLabel(q);
   if(!map.has(label))map.set(label,{level,label,questions:[]});
   map.get(label).questions.push(q);
  }
  groups.push(...map.values());
 }
 return groups.sort((x,y)=>y.questions.length-x.questions.length||x.level-y.level);
}
function startFocusReview(level,label){
 if(![1,2,3].includes(level)||typeof label!=="string")return;
 const group=focusGroups().find(g=>g.level===level&&g.label===label);
 if(!group)return;
 if(session){goto("#play");return}
 start(level,group.questions.slice(0,5));
}
function focusReviewSection(){
 const groups=focusGroups();
 if(!groups.length)return "";
 function card(g){
  const d=g.label===FOCUS_OTHER?null:by[g.label];
  return '<article class="focus-card" data-focus-card="'+g.level+'-'+esc(g.label)+'"><div class="focus-card-head">'+(d?counterPicture(d):'<div class="focus-reading-symbol" aria-hidden="true">あ</div>')+'<div><h3>'+(d?counter(d.label):'そのほかの よみかた')+'</h3><p class="small">'+rub(levels[g.level].name,levels[g.level].kana)+'</p><p class="focus-count">のこり <b>'+g.questions.length+'</b> もん</p></div></div><a class="minor focus-study-link" href="'+studyLink(g.level,g.questions[0].id)+'">こたえを みなおす →</a><button type="button" class="primary focus-start" data-focus-level="'+g.level+'" data-focus-label="'+esc(g.label)+'" '+(session?'disabled':'')+'>'+Math.min(5,g.questions.length)+'もん れんしゅう</button></article>';
 }
 const rest=groups.slice(6);
 return '<section class="focus-review" aria-label="かぞえかたごとの ふくしゅう"><h2>かぞえかたで れんしゅう</h2><p class="pageintro">まだ みなおす もんだいを、かぞえかたごとに えらべるよ。</p><div class="focus-grid">'+groups.slice(0,6).map(card).join("")+'</div>'+(rest.length?'<details class="focus-more"><summary>ほかの かぞえかた（'+rest.length+' グループ）</summary><div class="focus-grid">'+rest.map(card).join("")+'</div></details>':'')+'<p class="small muted">のこりは いまの ふくしゅうリストの 数だよ。できる・できないを 決めるものでは ないよ。さいごまで れんしゅうすると、正解した もんだいが リストから はずれるよ。</p></section>';
}
function reviewMenu(){
 const total=reviewCount();
 return '<section class="review-menu"><div class="eyebrow">もういちど ためそう</div><h1>ふくしゅう</h1><p class="pageintro">まちがえた もんだいを、レベルごとに 10もんまで れんしゅうできるよ。</p>'+resumeLink()+(session?'<p class="review-pause-note">とちゅうの クイズが あるよ。「つづきから」で さいごまで やってみよう。</p>':'')+'<p class="review-total">れんしゅうする もんだい <strong>'+total+'</strong> もん</p>'+focusReviewSection()+(total?'':'<div class="empty review-empty">いま ふくしゅうする もんだいは ないよ。<br>クイズで まちがえた もんだいが、ここに あつまるよ。</div>')+'<div class="review-levels">'+[1,2,3].map(level=>{const count=review.pending[level].length;return '<article class="review-level-card"><h2>'+rub(levels[level].name,levels[level].kana)+'</h2><p>'+esc(levels[level].title)+'</p><p class="review-level-count"><strong>'+count+'</strong> もん</p><button class="primary" data-review-start="'+level+'" '+(!count||session?'disabled':'')+'>'+(!count?'いまは もんだいなし':Math.min(10,count)+'もん れんしゅうする')+'</button>'+(count?'<a class="minor review-notebook-link" href="'+studyLink(level)+'">もんだいを みなおす →</a>':'')+'</article>'}).join("")+'</div><p class="small muted">さいごまで 解き終えると、正解した もんだいが リストから はずれるよ。まちがえた もんだいは、また れんしゅうできるよ。</p>'+(summary?'<a class="minor review-latest" href="#result">さいきんの けっか・ふくしゅうノートを みる →</a>':'')+'<p class="small muted review-storage-note">ふくしゅうの記録は、このブラウザに保存されます。次に開いたときも続けられます。</p><a class="minor" href="#quiz">クイズを えらぶ →</a></section>';
}
// Study cards are read-only views of the saved question IDs, independent of the latest result.
function studyLink(level,id=""){return "#review/"+level+(id?"/"+encodeURIComponent(id):"")}
function studyContext(level,id){
 if(!["1","2","3"].includes(String(level)))return null;
 level=Number(level);
 const bank=new Map(pools[level].map(q=>[q.id,q]));
 const questions=review.pending[level].map(key=>bank.get(key)).filter(Boolean);
 const index=id===undefined?0:questions.findIndex(q=>q.id===id);
 return questions[index]?{level,questions,index,q:questions[index]}:null;
}
function studyMissing(){return '<section class="review-study-empty"><h1>みなおしカードが みつからないよ</h1><p>この もんだいは、いまの ふくしゅうリストに ないよ。レベルを えらびなおしてね。</p><a class="primary" href="#review">ふくしゅうへ もどる →</a></section>'}
const reviewReadingRefs=Object.fromEntries([
 ["本",[["r0",1],["r1",3],["r2",6]]],["匹",[["r3",1],["r4",3],["r5",6]]],
 ["杯",[["r6",1],["r7",3],["r8",6]]],["個",[["r9",1],["r10",6],["r11",8]]],
 ["冊",[["r12",1],["r13",6]]],["人",[["r18",1],["r19",2],["r20",4]]],
 ["つ",[["r21",3],["r22",6],["r23",10]]],["枚",[["r24",1],["r25",3]]],
 ["着",[["r14",1],["r15",6]]],["足",[["r16",1],["r17",6]]],["台",[["r26",1],["r27",6]]],["頭",[["r28",1],["r29",6]]],["羽",[["r30",2],["r31",4]]],["軒",[["r32",1],["r33",6]]],["機",[["r34",1],["r35",6]]],["両",[["r36",1]]],["切れ",[["r37",1]]],["房",[["r38",1]]],["皿",[["r39",2]]],["回",[["r40",1],["r41",6]]],["分",[["r42",1],["r43",3],["r44",6]]],["歳",[["r48",1]]]
].flatMap(([label,items])=>items.map(([id,number])=>[id,{label,number}])));
function reviewReadingTarget(q){
 if(q?.view==="counter"&&labLabels.includes(q.correct))return {label:q.correct,number:1};
 if(q?.view!=="reading"||!Object.hasOwn(reviewReadingRefs,q.id))return null;
 const ref=reviewReadingRefs[q.id];
 return labLabels.includes(ref.label)&&by[ref.label].readings[ref.number-1]?.split("/").includes(q.correct)?{...ref}:null;
}
function studyCounterLabel(q){return q.view==="counter"&&Object.hasOwn(by,q.correct)?q.correct:reviewReadingTarget(q)?.label||null}
function studySuffix(s){return "/study/"+s.level+"/"+encodeURIComponent(s.q.id)}
function studyCounterLink(label,s){return jump(label)+(s&&studyCounterLabel(s.q)===label?studySuffix(s):"")}
function studyObjectLink(name,label,s){return objectLink(name,label)+(s&&quizPhoto(s.q)?.name===name&&s.q.correct===label?studySuffix(s):"")}
function studyBrowseNote(s){return s?'<p class="small muted review-study-context-note">ほかの ものや 数え方を えらぶと、ふつうの ずかんへ すすむよ。もとの もんだいへは「みなおしカードへ」で もどろう。</p>':""}
function reviewStudy(hash){
 const parts=hash.split("/");let s=null;
 try{if((parts.length===2||parts.length===3)&&/^[123]$/.test(parts[1]))s=studyContext(parts[1],parts.length===3?decodeURIComponent(parts[2]):undefined)}catch{}
 if(!s)return studyMissing();
 const q=s.q,ref=quizPhoto(q),label=studyCounterLabel(q),lab=reviewReadingTarget(q);
 const suffix=studySuffix(s),say=q.view==="reading"?q.correct:by[q.correct]?.readings[0]?.split("/")[0]||q.correct;
 const answer=q.view==="counter"?quizAnswerReading(q):'<p class="review-study-reading">'+esc(q.correct)+'</p>';
 const links=(ref?'<a class="minor review-study-object" href="'+objectLink(ref.name,q.correct)+suffix+'">この ものを みる →</a>':'')+(label?'<a class="minor review-study-counter" href="'+jump(label)+suffix+'">ずかんで かぞえかたを みる →</a>':'')+(lab?'<a class="minor review-study-lab" href="#reading'+suffix+'">かずを かえて よみかたを くらべる →</a>':'');
 return '<section class="review-study"><a class="breadcrumb" href="#review">← ふくしゅうの レベルへ</a><h1>みなおしカード</h1><p class="pageintro">こたえと かぞえかたを たしかめてから、れんしゅうしてみよう。</p>'+resumeLink()+'<article class="review-study-card" data-review-question="'+esc(q.id)+'"><div class="review-study-progress"><span>'+rub(levels[s.level].name,levels[s.level].kana)+'</span><span>'+(s.index+1)+' / '+s.questions.length+' まい</span></div>'+quizVisual(q)+(q.view==="reading"?'<p class="small muted">イラストは ものの れいだよ。もんだいに 書いてある かずと よみかたを たしかめよう。</p>':'')+'<div class="question review-study-question">'+quizQuestion(q,s.level)+'</div><section class="review-study-answer"><h2>こたえと かぞえかた</h2>'+answer+'<div class="review-study-speech">'+speechButton(say)+'</div><p class="review-study-note">'+esc(q.note)+'</p></section><div class="review-study-links">'+links+'</div></article><nav class="review-study-nav" aria-label="みなおしカードの いどう">'+(s.index>0?'<a class="minor review-study-prev" href="'+studyLink(s.level,s.questions[s.index-1].id)+'">← まえの カード</a>':'<span></span>')+(s.index+1<s.questions.length?'<a class="primary review-study-next" href="'+studyLink(s.level,s.questions[s.index+1].id)+'">つぎの カード →</a>':'<a class="minor" href="#review">レベルへ もどる →</a>')+'</nav><div class="review-study-practice"><p class="small muted">カードを 見るだけでは、ふくしゅうリストから はずれないよ。れんしゅうで 正解すると はずれるよ。</p>'+(session?'<p>とちゅうの クイズは「つづきから」で さいごまで やってみよう。</p>':'')+'<button class="primary" data-review-start="'+s.level+'" '+(session?'disabled':'')+'>このレベルを れんしゅう（'+Math.min(10,s.questions.length)+'もん）</button><p class="small muted">リストの はじめから、10もんまで れんしゅうするよ。</p></div></section>';
}
const houseArtLabels=new Set(["家","住宅","軒","一つずつの家・店","家・マンション"]);
// Avoid reusing a label's old art key for a different concrete object.
// The heading may need a more specific example than the original line drawing.
const counterImages=Object.freeze({
 ...window.HEADING_ART,
 "台":"bicycle","基":"tower","名":"person","体":"statue","粒":"beans",
 "着":"shirt","隻":"ship","棟":"building","字":"kanji","束":"bouquet",
 "組":"dishSet","対":"pairedVases","群れ":"birdFlock","皿":"curry","切れ":"cakeSlice",
 "玉":"cabbage","瓶":"jamJar","串":"dango","合":"sakeMeasure","俵":"riceBale",
 "食":"schoolLunch","領":"formalKimono","両":"railcar","編成":"trainFormation","戸":"homeDoor",
 "室":"classroom","社":"company","話":"pictureBook","作":"movie","巻":"mangaVolumes",
 "首":"waka","句":"haiku","幅":"hangingScroll","歳":"birthdayCake","世帯":"family",
 "泊":"guestRoom","柱":"ihai","挺":"scissorsPair","折":"sweetsGift","蓋":"sedgeHat",
 "葉":"postalCard","服":"singleDose","筋":"chimneySmoke","条":"sunbeam","重ね":"jubako",
 "躯":"sculptedBust","尊":"buddhaFigure","戸前":"earthenStorehouse","宇":"buddhistHall","振り":"katana",
 "腰":"waistSword","梱":"packedParcel","掛け":"necktie","揃い":"clothesSet","橋":"archedBridge",
 "流れ":"nobori","旒":"festivalBanner","間":"tatamiRoom","部屋":"bedroom","把":"vegetableBunch",
 "峰":"mountainPeak","岳":"highMountain","品":"platedDish","人前":"mealOne","通話":"phoneCall"
});
function counterPicture(d){
 if(d.label==="門")return '<div class="art counter-name">門</div>';
 if(!Object.hasOwn(counterImages,d.label))return art(d.art,d.examples[0]);
 const id=counterImages[d.label];
 return art(id||d.art,catalogSceneNames.get(id)||illustrationNames.get(id)||d.label,!!id);
}
const art=(k,l="",allowGenerated=true)=>'<div class="art">'+window.counterArt(k,l,allowGenerated&&(k!=="house"||houseArtLabels.has(l)))+'</div>';
const reading=label=>by[label]?.kana||label;
const rub=(word,yomi)=>kana&&word!==yomi?'<ruby>'+esc(word)+'<rt>'+esc(yomi)+'</rt></ruby>':esc(word);
const displayLabel=label=>by[label]?.displayLabel||label;
const counter=label=>rub(displayLabel(label),reading(label));

 // Phase 86: explicit audio status, no blocking dialog, and stale-event protection.
 let speechEpoch=0,speechMessage="",activeUtterance=null;
 function speechStatus(message){
  speechMessage=message;const node=document.querySelector("#speechStatus");if(node)node.textContent=message;
 }
 function stopSpeech(message=""){
  speechEpoch++;activeUtterance=null;
  try{window.speechSynthesis?.cancel()}catch{}
  speechStatus(message);
 }
 function speech(str,rate=.85,onError=null){
  stopSpeech();
  const synth=window.speechSynthesis,Utterance=window.SpeechSynthesisUtterance,epoch=speechEpoch;
  const unavailable=()=>speechStatus("おとを だせないよ。もじで たしかめよう。");
  if(!synth||typeof Utterance!=="function"){unavailable();return false}
  try{
   const u=new Utterance(str);activeUtterance=u;u.lang="ja-JP";u.rate=rate===.65?.65:.85;
   const voices=synth.getVoices?.()||[],v=voices.find(x=>x.lang?.toLowerCase()==="ja-jp")||voices.find(x=>/^ja(?:-|$)/i.test(x.lang||""));
   if(v)u.voice=v;
   const current=()=>epoch===speechEpoch&&activeUtterance===u;
   u.onstart=()=>{if(current())speechStatus("よみあげ中…")};
   u.onend=()=>{if(current()){activeUtterance=null;speechStatus("よみおわったよ。")}};
   u.onerror=e=>{if(!current())return;activeUtterance=null;if(["canceled","interrupted"].includes(e?.error)){speechStatus("とめたよ。");return}unavailable();onError?.()};
   speechStatus("おとを じゅんびしているよ。");synth.speak(u);return true;
  }catch{activeUtterance=null;unavailable();return false}
 }
 const speechButton=str=>'<button type="button" class="minor" data-say="'+esc(str)+'">▶ よむ</button>';
 const stopSpeechButton=()=>'<button type="button" class="minor speech-stop" data-stop-speech="true">とめる</button>';
 function learnerAudio(str,kind="prompt"){
  const title=kind==="answer"?"こたえを きく":"もんだいを きく";
  return '<div class="learner-audio" aria-label="'+title+'"><button type="button" class="minor learner-say" data-say="'+esc(str)+'">▶ '+title+'</button><button type="button" class="minor lab-slow" data-say="'+esc(str)+'" data-slow="true">ゆっくり きく</button>'+stopSpeechButton()+'</div>';
 }
 const learnerStep=answered=>'<p class="learner-step" aria-label="'+(answered?"ステップ 2：こたえを たしかめよう":"ステップ 1：こたえを えらぼう")+'"><b>'+(answered?"2":"1")+'</b> '+(answered?"こたえを たしかめよう":"こたえを えらぼう")+'</p>';

const jump=label=>"#entry/"+encodeURIComponent(label);
const exampleKana=Object.fromEntries(("鉛筆:えんぴつ,紙:かみ,折り紙:おりがみ,写真:しゃしん,皿:さら,切手:きって,葉:は,本:ほん,教科書:きょうかしょ,図鑑:ずかん,雑誌:ざっし,絵本:えほん,猫:ねこ,犬:いぬ,金魚:きんぎょ,牛:うし,馬:うま,子ども:こども,先生:せんせい,友達:ともだち,家族:かぞく,自転車:じてんしゃ,自動車:じどうしゃ,冷蔵庫:れいぞうこ,箱:はこ,卵:たまご,消しゴム:けしごむ,石けん:せっけん,石:いし,積み木:つみき,花束:はなたば,新聞紙:しんぶんし,薪:まき,線香:せんこう,手袋:てぶくろ,椅子:いす,机:つくえ,鏡:かがみ,豆腐:とうふ,包丁:ほうちょう,花:はな,車輪:しゃりん,鳥:とり,魚:さかな,エビ:えび,人形:にんぎょう,仏像:ぶつぞう,苗:なえ,植木:うえき,草花:くさばな,水:みず,牛乳:ぎゅうにゅう,お茶:おちゃ,ご飯:ごはん,箸:はし,刺身:さしみ,切り身:きりみ,魚の切り身:さかなのきりみ,米粒:こめつぶ,豆:まめ,種:たね,食パン:しょくぱん,缶詰:かんづめ,瓶入り牛乳:びんいりぎゅうにゅう,水滴:すいてき,目薬:めぐすり,団子:だんご,米:こめ,米俵:こめだわら,給食:きゅうしょく,弁当:べんとう,上着:うわぎ,制服:せいふく,靴:くつ,靴下:くつした,草履:ぞうり,着物:きもの,反物:たんもの,電車の車両:でんしゃのしゃりょう,貨車:かしゃ,客車:きゃくしゃ,飛行機:ひこうき,客船:きゃくせん,貨物船:かもつせん,小舟:こぶね,列車:れっしゃ,家:いえ,店:みせ,住宅:じゅうたく,校舎:こうしゃ,倉庫:そうこ,教室:きょうしつ,客室:きゃくしつ,会議室:かいぎしつ,学校:がっこう,小学校:しょうがっこう,中学校:ちゅうがっこう,会社:かいしゃ,神社:じんじゃ,場所:ばしょ,手紙:てがみ,文書:ぶんしょ,文字:もじ,漢字:かんじ,問題:もんだい,質問:しつもん,課題:かだい,歌:うた,音楽:おんがく,楽曲:がっきょく,物語:ものがたり,映画:えいが,小説:しょうせつ,作品:さくひん,絵画:かいが,新聞:しんぶん,配布資料:はいふしりょう,漫画の巻:まんがのかん,巻物:まきもの,短歌:たんか,和歌:わか,俳句:はいく,川柳:せんりゅう,掛け軸:かけじく,錠剤:じょうざい,相談:そうだん,実験:じっけん,練習:れんしゅう,試合:しあい,順番:じゅんばん,年齢:ねんれい,代金:だいきん,時間:じかん,日付:ひづけ,期間:きかん,旅行:りょこう,宿泊:しゅくはく,動物:どうぶつ,砂糖の粒:さとうのつぶ,バナナ:ばなな,ゾウ:ぞう,スズメ:すずめ,ニワトリ:にわとり,アリ:あり,カブトムシ:かぶとむし,カエル:かえる,ブドウ:ぶどう,ウサギ:うさぎ,スイカ:すいか,参加者:さんかしゃ,お客様:おきゃくさま,手こぎ舟:てこぎぶね,布団セット:ふとんせっと,箱入り菓子:はこいりがし,袋入り菓子:ふくろいりがし,ハンカチ:はんかち,花の種類:はなのしゅるい,観覧車:かんらんしゃ,信号機:しんごうき,記念碑:きねんひ,風力発電機:ふうりょくはつでんき,団子:だんご,焼き鳥:やきとり,串揚げ:くしあげ,上着:うわぎ,建物の階:たてもののかい,階数:かいすう,文章の行:ぶんしょうのぎょう,本の章:ほんのしょう,事件:じけん,用件:ようけん,名簿の人数:めいぼのにんずう,予約客:よやくきゃく,貯金:ちょきん,飲料:いんりょう,薬:くすり,米袋:こめぶくろ,小麦粉:こむぎこ,袋入り野菜:ふくろいりやさい,瓶入り飲料:びんいりいんりょう,瓶入り調味料:びんいりちょうみりょう,缶入りジュース:かんいりじゅーす,缶入り茶:かんいりちゃ,配膳された食事:はいぜんされたしょくじ,米の粒:こめのつぶ,食パン:しょくぱん,切った食パン:きったしょくぱん,魚の群れ:さかなのむれ,鳥の群れ:とりのむれ,羊の群れ:ひつじのむれ,恐竜の骨格標本:きょうりゅうのこっかくひょうほん,人体模型:じんたいもけい,野菜の苗:やさいのなえ,箱入り鉛筆:はこいりえんぴつ,段ボール:だんぼーる,花瓶の対:かびんのつい,対の置物:ついのおきもの,左右の像:さゆうのぞう,一対の屏風:いっついのびょうぶ,碁盤:ごばん,蚊帳:かや,幕:まく,弁当:べんとう,保存食:ほぞんしょく,着物用の布:きものようのぬの,連結した電車:れんけつしたでんしゃ,集合住宅の住戸:しゅうごうじゅうたくのじゅうこ,修理箇所:しゅうりかしょ,公園の場所:こうえんのばしょ,詩の行:しのぎょう,ノートの行:のーとのぎょう,演題:えんだい,展示品:てんじひん,商品:しょうひん,申込書:もうしこみしょ,全集:ぜんしゅう,文章の章:ぶんしょうのしょう,掛け物:かけもの,問い合わせ:といあわせ,予定:よてい,訪問:ほうもん,機会:きかい,角度:かくど,温度:おんど,番号:ばんごう,席順:せきじゅん,記録:きろく,日数:にっすう,月の名前:つきのなまえ,誕生月:たんじょうづき,年数:ねんすう,学年:がくねん,勉強時間:べんきょうじかん,睡眠時間:すいみんじかん,移動時間:いどうじかん,生後の月数:せいごのつきすう,家庭:かてい,独立して暮らす世帯:どくりつしてくらすせたい,動物の種類:どうぶつのしゅるい,商品の種類:しょうひんのしゅるい").split(",").map(x=>x.split(":")));
Object.assign(exampleKana,window.EXTRA_EXAMPLE_KANA||{});
const exRub=x=>exampleKana[x]?rub(x,exampleKana[x]):esc(x);
// Every example gets its own card, even where a truthful photograph is not yet registered.
const objectCounters=new Map();
for(const d of D)for(const name of d.examples){if(!objectCounters.has(name))objectCounters.set(name,[]);objectCounters.get(name).push(d.label)}
const photoMap=window.EXAMPLE_PHOTOS||{};
const photoOf=name=>Object.hasOwn(photoMap,name)?photoMap[name]:null;
const diagramMap=window.EXAMPLE_DIAGRAMS||{};
const diagramOf=name=>Object.hasOwn(diagramMap,name)?diagramMap[name]:null;
const textMap=window.EXAMPLE_TEXTS||{};
const textOf=name=>Object.hasOwn(textMap,name)?textMap[name]:null;
const objectLink=(name,from="")=>"#object/"+encodeURIComponent(name)+(from?"/"+encodeURIComponent(from):"");
// Curated, visually checked references. Missing or unapproved photos retain the existing illustration.
const scenePhotoRefs={"0":["魚",null,"魚の切り身"],"1":["ブドウの実","ブドウ"],"2":["バナナ",null],"4":["靴",null],"6":[null,"手袋","手袋"],"7":["電車の車両","連結した電車"],"10":["皿",null],"14":[null,"花","花束"],"15":["紙",null],"17":["大型の船","小舟"],"29":[null,"騎手が乗った馬"],"30":["飛行機",null]};
const extraObjectThemes={"魚":[23],"魚の切り身":[23],"刺身":[0,23],"刺身用の魚のかたまり":[23],"マグロの柵":[23],"靴下":[4],"列車":[7],"馬":[29],"騎馬":[29],"航空便":[30],"定期便":[30],"本":[15],"花":[14],"花束":[14]};
const scenePhoto=(t,i)=>{const name=scenePhotoRefs[t]?.[i],p=name?photoOf(name):null;return p?.visualReview==="passed"?{name,p}:null;};
// Audited by theme and scene. null keeps the original drawing when no matching image exists.
const sceneArt=[
 ["fish","fishMarket","fishSlice"],["grapeSingle","grapes"],["banana","bananaBunch"],
 ["riceGrain","rice","riceBowl"],["shoes","shoe"],["chopstick","chopsticks"],["oneGlove","glove","glove"],
 ["railcar","trainSet"],["building","house","homeDoor"],["school","school","classroom"],
 ["emptyPlate","curry"],["cup","sodaBottle","can"],["bread","breadSlice"],["tofu","tofuSlice"],
 ["flower","flower","bouquet"],["paper","books"],["newspaperSheet","newspaper"],["ship","boat"],
 ["person","badge"],["rabbit","bird"],["liveSquid","squidMarket"],["uniform","shirt"],
 ["painting","drawingSheet","hangingScroll"],["fishMarket","fishBlock","sashimi"],["dishes","mealOne","curry"],
 ["medicine","sachet","pill"],["paper","postalCard","postalCard"],["livingRoom","tatamiRoom","tatami"],["singleNori","nori"],
 ["horse","rider"],["plane","flight"],["mountain","mountain","mountain"],["shrine","temple","temple"],
 ["statue","statue","statue"],["dryNoodleBundle","dryNoodles","noodles"]
];
const catalogSceneNames=new Map(Object.entries(window.CATALOG_ILLUSTRATIONS).map(([name,info])=>[info.id,name]));
function sceneObject(t,i){
 const named=scenePhotoRefs[t]?.[i];
 return named||catalogSceneNames.get(sceneArt[t]?.[i])||illustrationNames.get(sceneArt[t]?.[i])||"";
}
function sceneVisual(t,i){
 const scene=comparisons[t]?.scenes[i];if(!scene)return "";
 const id=sceneArt[t][i],name=sceneObject(t,i);
 return '<div class="scene-reference" data-scene-ref="'+esc(name)+'">'+art(id||scene.art,scene.scene,!!id)+'</div>';
}
function objectThemes(name){
 const direct=Object.entries(scenePhotoRefs).filter(([,list])=>list.includes(name)).map(([t])=>Number(t));
 return [...new Set([...direct,...(Object.hasOwn(extraObjectThemes,name)?extraObjectThemes[name]:[])])];
}
const relatedSceneLink=(t,name,from)=>sceneLink(t)+"/from/"+encodeURIComponent(name)+"/"+encodeURIComponent(from||"");
function objectSceneSection(name,from){
 const themes=objectThemes(name);if(!themes.length)return "";
 return '<section class="object-related-scenes"><h2>ばめんを くらべよう</h2><p class="small muted">かたちや まとまりが かわると？</p><div class="object-scene-grid">'+themes.map(t=>'<a class="object-scene-link" href="'+relatedSceneLink(t,name,from)+'"><strong>'+esc(comparisons[t].name)+'</strong><span class="object-scene-counters">'+comparisons[t].scenes.map(s=>'<span>'+counter(s.label)+'</span>').join("")+'</span><small>くらべて みる →</small></a>').join("")+'</div></section>';
}
function sceneFromHash(hash){
 const parts=hash.split("/"),t=/^[0-9]+$/.test(parts[1]||"")?Number(parts[1]):-1;
 if(parts.length===2)return scenePage(t);
 if(parts.length!==5||parts[2]!=="from")return scenePage(-1);
 try{const name=decodeURIComponent(parts[3]),from=decodeURIComponent(parts[4]||"");const labels=objectCounters.get(name);if(!labels||!objectThemes(name).includes(t)||(from&&!labels.includes(from)))return scenePage(-1);return scenePage(t,{name,from});}catch{return scenePage(-1);}
}
// Phase 81: approved, exact-object examples. Photo licensing remains independent.
const objectIllustrationInfo=new Map([["鉛筆",{"id":"pencil","note":"緑のえんぴつ1本の例"}],["りんご",{"id":"apple","note":"葉のついた赤いりんご1個の例"}],["紙",{"id":"paper","note":"白い紙1枚の例"}],["本",{"id":"books","note":"ひらいた本1冊の例"}],["箸",{"id":"chopsticks","note":"おはし2本で1膳の例"}],["家",{"id":"house","note":"赤い屋根の家1軒の例"}],["住宅",{"id":"house","note":"赤い屋根の家1軒の例"}],["積み木",{"id":"blocks","note":"形と色が違う積み木3個の例"}],["バナナ",{"id":"banana","note":"房から分けたバナナ1本の例"}],["ブドウ",{"id":"grapes","note":"葉のついたぶどう1房の例"}],["ブドウの実",{"id":"grapeSingle","note":"ぶどうの実1粒の例"}],["靴",{"id":"shoes","note":"左右そろった青いくつ1足の例"}],["魚",{"id":"fish","note":"水中を泳ぐ魚1匹の例"}],["魚の切り身",{"id":"fishSlice","note":"皮つきのサケの切り身1切れの例"}],["水",{"id":"cup","note":"透明なコップに入った水の例。量をはかったものではないよ"}],["猫",{"id":"cat","note":"すわった 茶色と 白の ねこ"}],["犬",{"id":"dog","note":"座った茶色と白の犬1匹の例"}],["自動車",{"id":"car","note":"赤い自動車1台の例"}],["花",{"id":"flower","note":"ピンクのチューリップ1本の例"}]]);
for(const [name,info] of Object.entries({
 "ゾウ": {
  "id": "elephant",
  "note": "4本の あしが 見える はいいろの ゾウ"
 },
 "スズメ": {
  "id": "bird",
  "note": "茶色い すずめ"
 },
 "飛行機": {
  "id": "plane",
  "note": "旅客機1機"
 },
 "電車の車両": {
  "id": "railcar",
  "note": "うんてんせきの ない 電車の 車両"
 },
 "カレー": {
  "id": "curry",
  "note": "皿に盛ったカレー1皿"
 },
 "ケーキ": {
  "id": "cakeSlice",
  "note": "いちごの ケーキを ひときれ"
 },
 "花束": {
  "id": "bouquet",
  "note": "ひもで束ねた花束1つ"
 },
 "ティーカップ": {
  "id": "teaSet",
  "note": "うけざらに のった ティーカップ"
 },
 "三味線": {
  "id": "shamisen",
  "note": "げんが 3ぼん、糸まきが 3ぼん ある 三味線"
 },
 "折り紙": {
  "id": "origami",
  "note": "赤い おりがみ 1まい"
 },
 "ノート": {
  "id": "notebook",
  "note": "うすい 緑色の ひょうしを リングで とじた ノート"
 },
 "自転車": {
  "id": "bicycle",
  "note": "自転車1台"
 },
 "制服": {
  "id": "uniform",
  "note": "赤い リボンの ついた 制服"
 },
 "豆": {
  "id": "beans",
  "note": "豆が数粒"
 },
 "テレビ": {
  "id": "television",
  "note": "居間の薄型テレビ1台"
 },
 "カブトムシ": {
  "id": "beetle",
  "note": "カブトムシ1匹"
 },
 "キリン": {
  "id": "giraffe",
  "note": "キリン1頭"
 },
 "ペンギン": {
  "id": "penguin",
  "note": "ペンギン1羽"
 },
 "ボール": {
  "id": "ball",
  "note": "ボール1個"
 },
 "缶入りジュース": {
  "id": "can",
  "note": "缶ジュース1缶"
 },
 "箱入り菓子": {
  "id": "box",
  "note": "クッキーの 絵の ついた 箱"
 },
 "米袋": {
  "id": "bag",
  "note": "お米が 入った ふくろ"
 },
 "給食": {
  "id": "schoolLunch",
  "note": "パンと 牛乳と おかずが のった 給食の トレー"
 },
 "一人分の食事": {
  "id": "mealOne",
  "note": "ごはんと しるものと おかずが そろった ひとりぶんの 食事"
 },
 "メダカ": {
  "id": "medaka",
  "note": "おなかの うしろに 長い しりびれが ある オレンジ色の メダカ"
 },
 "ウサギ": {
  "id": "rabbit",
  "note": "ウサギ1羽"
 },
 "手袋": {
  "id": "glove",
  "note": "左右そろった手袋"
 },
 "貨物船": {
  "id": "ship",
  "note": "荷物を積んだ大きな貨物船"
 },
 "小舟": {
  "id": "boat",
  "note": "手こぎの小舟"
 },
 "マンション": {
  "id": "building",
  "note": "マンション1棟"
 },
 "集合住宅の住戸": {
  "id": "homeDoor",
  "note": "マンションの玄関ドア1つ"
 },
 "学校": {
  "id": "school",
  "note": "校舎と校庭"
 },
 "教室": {
  "id": "classroom",
  "note": "机の並んだ教室"
 },
 "図鑑": {
  "id": "zukan",
  "note": "キリンと ゾウの 絵が ある 図鑑"
 },
 "絵画": {
  "id": "painting",
  "note": "額に入った風景画1点"
 },
 "掛け軸": {
  "id": "hangingScroll",
  "note": "掛け軸1幅"
 },
 "食パン": {
  "id": "bread",
  "note": "切る まえの 食パンの れい。重さを はかった ものでは ないよ"
 },
 "切った食パン": {
  "id": "breadSlice",
  "note": "うすく切った食パン1枚"
 },
 "豆腐": {
  "id": "tofu",
  "note": "豆腐1丁"
 },
 "皿": {
  "id": "emptyPlate",
  "note": "何ものっていない皿1枚"
 },
 "水滴": {
  "id": "drop",
  "note": "水のしずく1滴"
 },
 "風力発電機": {
  "id": "tower",
  "note": "はねが 3まいの 風車"
 },
 "椅子": {
  "id": "chair",
  "note": "木の いす"
 },
 "苗": {
  "id": "plant",
  "note": "根もとが1つの苗1株"
 },
 "テント": {
  "id": "tent",
  "note": "張ったテント1張り"
 },
 "病院のベッド": {
  "id": "hospitalBed",
  "note": "病院のベッド1床"
 },
 "騎手が乗った馬": {
  "id": "rider",
  "note": "騎手が乗った馬"
 },
 "山": {
  "id": "mountain",
  "note": "山1座"
 },
 "寺院": {
  "id": "temple",
  "note": "寺の本堂"
 },
 "目刺し": {
  "id": "driedFish",
  "note": "イワシ 3びきの 目の ところに くしを とおした めざし"
 },
 "仏像": {
  "id": "statue",
  "note": "木で できた 仏像"
 }
})) objectIllustrationInfo.set(name,info);
// Additional dictionary entries are independent of quiz and scene navigation.
const catalogArt={
 ...window.CATALOG_ILLUSTRATIONS,
 "店": {
  "id": "store",
  "note": "赤と 黄色の ひさしが ある 店"
 },
 "釣鐘": {
  "id": "bell",
  "note": "上に つり手が ついた 大きな かね"
 },
 "海苔": {
  "id": "nori",
  "note": "しかくい 板のりを 重ねた ところ"
 },
 "畳": {
  "id": "tatami",
  "note": "青い ふちの たたみ"
 },
 "碁盤": {
  "id": "goBoard",
  "note": "白と 黒の 石を おいた ごばん"
 },
 "たらこ": {
  "id": "roe",
  "note": "左右が つながった ピンク色の たらこ"
 },
 "錠剤": {
  "id": "pill",
  "note": "まるくて 白い じょうざい"
 },
 "飲み薬": {
  "id": "medicine",
  "note": "飲み薬と コップの 水"
 },
 "粉薬": {
  "id": "sachet",
  "note": "小さな ふくろに 入った こなぐすり"
 },
 "シャツ": {
  "id": "shirt",
  "note": "半そでの 白い シャツ"
 },
 "病床": {
  "id": "hospitalBed",
  "note": "さくが ついた 病院の ベッド"
 },
 "校舎": {
  "id": "school",
  "note": "校庭から 見た 学校の たてもの"
 },
 "米": {
  "id": "rice",
  "note": "はかる カップに 入れた お米"
 },
 "電話機": {
  "id": "telephone",
  "note": "水色の 受話器が ついた 電話機"
 },
 "連結した電車": {
  "id": "trainSet",
  "note": "6両を つないだ 電車"
 }
};
for(const [name,info] of Object.entries(catalogArt))objectIllustrationInfo.set(name,info);
const objectIllustrations=new Map([...objectIllustrationInfo].map(([name,m])=>[name,m.id]));
const illustrationNames=new Map();
for(const [name,id] of objectIllustrations)if(!Object.hasOwn(catalogArt,name)&&!illustrationNames.has(id))illustrationNames.set(id,name);
let objectMediaRoute="",objectMediaChoice="art";
const photoURL=p=>p.path+"?v="+p.sha256.slice(0,12);
const artFirst=names=>[...names].sort((a,b)=>Number(objectIllustrations.has(b))-Number(objectIllustrations.has(a)));
const textOnlyCards=new Set(["遺体","銃","大砲","弾丸","紙巻きたばこ","喫煙","たばこの箱","たばこの外箱"]);
const nameOnly=name=>textOnlyCards.has(name)||(!objectIllustrations.has(name)&&!diagramOf(name)&&!textOf(name)&&!photoOf(name));
function illustrationThumb(name,large=false){
 return '<span class="object-thumb object-thumb-illustration'+(large?' object-thumb-large':'')+'"><span class="object-art">'+art(objectIllustrations.get(name),name)+'</span></span>';
}
function exampleThumb(name,large=false,preferArt=true){
 const p=photoOf(name),fallback=objectIllustrations.get(name);
 if(preferArt&&fallback)return illustrationThumb(name,large);
 if(p)return '<span class="object-thumb'+(large?' object-thumb-large':'')+(fallback?' object-photo-has-alternate':'')+'">'+(fallback?'<span class="object-photo-alternate"><span class="object-art">'+art(fallback,name)+'</span></span>':'<span class="object-photo-empty" aria-hidden="true">画像なし</span>')+'<img class="object-photo" src="./'+esc(photoURL(p))+'" alt="" width="56" height="56" loading="'+(large?'eager':'lazy')+'" decoding="async"></span>';
 if(diagramOf(name)&&window.exampleDiagram)return '<span class="object-thumb object-thumb-diagram'+(large?' object-thumb-large':'')+'">'+window.exampleDiagram(name,large)+'</span>';
 if(textOf(name)&&window.exampleText)return '<span class="object-thumb object-thumb-text'+(large?' object-thumb-large':'')+'">'+window.exampleText(name,large)+'</span>';
 if(fallback)return illustrationThumb(name,large);
 return "";
}
function objectMediaSwitch(name,showArt){
 if(!photoOf(name)||!objectIllustrations.has(name))return "";
 return '<div class="object-media-switch" aria-label="画像の みかた"><button type="button" class="minor" data-object-medium="photo" aria-pressed="'+(!showArt)+'">ほんもの</button><button type="button" class="minor" data-object-medium="art" aria-pressed="'+showArt+'">イラスト</button></div>';
}
function selectObjectMedium(value,focus=value){
 if(!["photo","art"].includes(value))return;
 const parts=location.hash.slice(1).split("/");if(parts[0]!=="object")return;
 let name;try{name=decodeURIComponent(parts[1])}catch{return}
 if(!photoOf(name)||!objectIllustrations.has(name)||!objectCounters.has(name))return;
 objectMediaChoice=value;render(false);document.querySelector('[data-object-medium="'+focus+'"]')?.focus({preventScroll:true});
}
function galleryToggle(){return '<button type="button" class="minor gallery-toggle" id="galleryToggle" aria-pressed="'+visualGallery+'">'+(visualGallery?'✓ 大きな カード（小さくする）':'大きな カードで みる')+'</button>'}
const galleryClass=()=>visualGallery?' visual-gallery':'';
// Keep the full teaching diagram or text on the object page. Only the
// counter detail cards show the illustrated quantity with its original unit.
const countedExamples={
 "布団セット":["beddingSet",2],"上下の洋服":["clothesSet",2],"包み菓子":["candy",2],
 "刺身用の魚のかたまり":["fishBlock",2],"マグロの柵":["fishBlock",2],
 "光":["sunbeam",2],"花火":["fireworks",2],"茶":["greenTea",1],
 "和本":["bookCase",1],"帙に収めた書物":["bookCase",1],
 "料理の種類":["dishes",1],"おかず":["dishes",1],"料理の量":["mealOne",2],
 "店舗":["store",3],"商店":["store",2],"飲食店":["restaurant",2],
 "電話の会話":["phoneCall",2],"通話の回数":["phoneCall",3],
 "手紙":["letter",1],"短歌":["waka",1],"和歌":["waka",1],"俳句":["haiku",1],
 "漫画の一コマ":["film",1],"便箋":["paper",1],"新聞":["newspaper",2]
};
const wideCards=new Set(["参加者","家族","子ども","友達","予約客","うどん玉","中華麺","ゆで麺"]);
function countedExample(name,detail=false){
 // Keep the original diagram or text when its quantities differ from the card.
 if(detail&&["漫画の一コマ","劇団","帙に収めた書物","包み菓子","料理の種類"].includes(name))return "";
 const exact=window.COUNTER_CARD_ART[name]||window.SUPPORT_ART[name];
 const spec=exact?[exact,1]:countedExamples[name];
 if(!spec)return "";
 const [id,copies]=spec;
 if(detail)return '<div class="support-picture">'+art(id,name).repeat(copies)+'</div>';
 const amount=(diagramOf(name)||textOf(name)).short;
 return '<span class="object-thumb counted-example" role="img" aria-label="'+esc(name+' '+amount)+'"><span class="counted-pictures'+(wideCards.has(name)?" counted-wide":"")+'" aria-hidden="true">'+art(id,name).repeat(copies)+'</span><span class="counted-amount">'+esc(amount)+'</span></span>';
}
function exampleCard(name,from,showCounters=false,study=null){
 const p=photoOf(name),fallback=objectIllustrations.has(name);
 const plain=nameOnly(name);
 return '<a class="example-card"'+(plain?' data-name-only="true"':'')+' href="'+studyObjectLink(name,from,study)+'" data-object-name="'+esc(name)+'" aria-label="'+esc(name+'の数え方を見る')+'">'+(plain?'':(from&&!showCounters&&countedExample(name))||exampleThumb(name))+'<span class="example-name">'+exRub(name)+(plain||fallback?'':p?.kind==="scene"?'<small class="example-kind">'+((name==="はがき"||p.sceneType==="document"||p.sceneType==="scan"||p.sceneType==="cultural-object"||p.sceneType==="cultural-building")?"資料例":"場面例")+'</small>':p?.kind==="photo"?'<span class="example-kind">'+'写真'+'</span>':!p&&diagramOf(name)?'<span class="example-kind">まなびの図</span>':!p&&textOf(name)?'<span class="example-kind">ことばの例</span>':!p&&fallback?'<span class="example-kind">イラスト</span>':'')+(showCounters?'<span class="object-card-counters">'+(objectCounters.get(name)||[]).slice(0,3).map(label=>'<span>'+esc(displayLabel(label))+'</span>').join("")+((objectCounters.get(name)||[]).length>3?'<span class="object-counter-more">ほか '+((objectCounters.get(name)||[]).length-3)+'</span>':"")+'</span>':"")+'</span></a>';
}
function photoCredit(p){
 const license=p.licenseUrl?'<a href="'+esc(p.licenseUrl)+'" target="_blank" rel="noopener noreferrer">'+esc(p.license)+'</a>':esc(p.license);
 return '<small class="photo-credit">画像：'+esc(p.author)+' ／ '+license+' ／ <a href="'+esc(p.source)+'" target="_blank" rel="noopener noreferrer">出典・原本</a>（'+(p.cropBox?"トリミング・":"")+'縮小・WebP変換）</small>';
}
function objectPage(hash){
 let name="",from="",origin="",study=null;const parts=hash.split("/");
 try{name=decodeURIComponent(parts[1]||"");from=decodeURIComponent(parts[2]||"");origin=parts.length===4?parts[3]:"";}catch{}
 if(parts[3]==="study"){
  try{if(parts.length===6&&/^[123]$/.test(parts[4]))study=studyContext(parts[4],decodeURIComponent(parts[5]))}catch{}
  if(!study||quizPhoto(study.q)?.name!==name||study.q.correct!==from)return studyMissing();
 }
 const labels=objectCounters.get(name);if(!labels)return '<h1>ものが みつからないよ</h1><a class="primary" href="#book">ずかんへ</a>';
 const originalPhoto=photoOf(name),illustration=objectIllustrationInfo.get(name),showArt=!!illustration&&(!originalPhoto||objectMediaChoice==="art"),p=showArt?null:originalPhoto;
 const fromReview=origin==="review"&&summary?.wrong?.some(q=>quizPhoto(q)?.name===name&&q.correct===from);
 const back=study?studyLink(study.level,study.q.id):fromReview?"#result":labels.includes(from)?jump(from):"#book";
 const diagram=!p&&!showArt?diagramOf(name):null;
 const textExample=!p&&!diagram&&!showArt?textOf(name):null;
 const textNote=textExample?'<p class="small muted text-example-note">'+esc(textExample.note)+'</p>':"";
 const diagramNote=diagram?'<p class="small muted diagram-note">'+esc(diagram.note)+'</p>':"";
 const quantityExamples=new Map([["食パン","しゃしんは 食パンの れいだよ。1斤の りょうを はかった ものでは ないよ。"],["小麦粉","しゃしんは ふくろと 小麦粉の れいだよ。おもさを はかった ものでは ないよ。"],["米袋","しゃしんは 米ぶくろの れいだよ。中身の りょうや おもさは、しゃしんだけでは わからないよ。"],["米俵","しゃしんは 米俵の れいだよ。1俵の おもさを はかった ものでは ないよ。"],["麺料理","しゃしんは 麺料理の れいだよ。1人前の りょうは、お店や 料理によって かわるよ。"]]);
 const quantityNote=p&&quantityExamples.has(name)?'<p class="small muted photo-quantity-note">'+esc(quantityExamples.get(name))+'</p>':"";
 const safety=name==="紙巻きたばこ"?'<p class="small muted">たばこは健康を害するものだよ。数え方を知るための資料で、使うことをすすめるものではないよ。</p>':name==="錠剤"?'<p class="small muted">薬は、おうちの人や先生などの大人に確認してから使おうね。これは数え方の資料だよ。</p>':name==="刀剣"?'<p class="small muted">博物館などの展示で見られる歴史資料の例だよ。危ないので実物にさわらないでね。</p>':"";
 return '<a class="breadcrumb'+(study?" review-study-return":"")+'" href="'+back+'">'+(study?"← みなおしカードへ":fromReview?"← ふくしゅうノートへ":"← もとの ずかんへ")+'</a>'+studyBrowseNote(study)+(session?'<a class="minor object-quiz-return" href="#play">クイズに もどる →</a>':"")+'<article class="object-page"><div class="object-hero"'+(!p&&!diagram&&!textExample&&!illustration?' data-name-only="true"':'')+'>'+exampleThumb(name,true,showArt)+'<div><h1>'+exRub(name)+'</h1>'+((diagram||textExample)?countedExample(name,true):"")+objectMediaSwitch(name,showArt)+'<p>'+(p?(p.kind==="scene"?(name==="はがき"?"むかしの はがきの 資料だよ。":p.sceneType==="scan"?"ほんものを スキャンした 資料だよ。":p.sceneType==="document"?"むかしの ものの 資料だよ。":p.sceneType==="cultural-object"||p.sceneType==="cultural-building"?"文化や 歴史を 学ぶための 資料だよ。":"この画像は 場面の れいだよ。"):"ほんものの 写真だよ。"):(diagram?"これは まなびの図（れい）だよ。写真では ないよ。":textExample?"これは このずかんのために 作った ことばの例だよ。":illustration?esc(illustration.note):"下の 数え方を 見てみよう。"))+'</p>'+(illustration&&originalPhoto&&!showArt?'<p class="small muted object-media-note">写真・資料が 読みこめない ときは、イラストの 例を 表示するよ。</p>':'')+(p?.kind==="scene"?'<p class="small muted">'+esc(p.review)+'</p>':'')+safety+quantityNote+diagramNote+textNote+(name==="人体模型"&&p?'<p class="small muted">これは からだの つくりを 学ぶための 模型だよ。ほんものの 人の からだでは ないよ。</p>':"")+speechButton(exampleKana[name]||name)+'</div></div><h2>どんな かぞえかたが あるかな？</h2><div class="object-counters">'+labels.map(label=>'<a class="object-counter-card" href="'+studyCounterLink(label,study)+'"><strong>'+counter(label)+'</strong><span>'+esc(by[label].readings[0].split("/")[0])+'</span><small>くわしく みる →</small></a>').join("")+'</div><p class="small muted">かたちや ばめんによって、数え方が かわることも あるよ。</p>'+objectSceneSection(name,labels.includes(from)?from:"")+(p?photoCredit(p):"")+'</article>';
}
function photoCredits(){
 const photos=Object.entries(photoMap);
 return '<article class="about"><h1>写真の 出典・利用条件</h1><p>写真は出典と利用条件を記録したローカル素材を使用しています。生成イラストは写真と区別します。画像の個数は問題の採点根拠にしません。</p><p>登録済み写真・場面例：'+photos.length+' / '+objectCounters.size+' 種類</p><p>オリジナルのまなびの図：'+Object.keys(diagramMap).filter(name=>!photoOf(name)).length+' 種類（写真とは別集計）</p><p>オリジナルのことばの例：'+Object.keys(textMap).filter(name=>!photoOf(name)&&!diagramOf(name)).length+' 種類（写真とは別集計）</p>'+photos.map(([name,p])=>'<section class="photo-credit-row"><strong>'+esc(name)+'</strong>'+photoCredit(p)+'</section>').join("")+'<a class="minor" href="#about">このアプリについて</a></article>';
}

function shuffle(arr){const out=[...arr];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
const best=l=>Math.max(0,...records.filter(r=>r.level===l&&r.total===10&&!r.retry).map(r=>r.score));
const answerLabel=(q,a)=>q.view==="reading"?esc(a):counter(a);
function compareCard(c){const t=comparisons.indexOf(c);return '<article class="comparecard"><h2>'+esc(c.name)+'</h2><div class="scenes">'+c.scenes.map((s,i)=>'<a class="scene" href="'+jump(s.label)+'">'+sceneVisual(t,i)+'<span>'+esc(s.scene)+'</span><b>1'+counter(s.label)+'</b></a>').join("")+'</div>'+(c.scenes.some((_,i)=>scenePhoto(t,i)&&!sceneArt[t][i])?'<p class="small muted scene-image-caption">写真・資料は ものの れい。 <a href="#photo-credits">出典</a></p>':"")+'<p>'+esc(c.note)+'</p>'+(t>=0?'<a class="minor scene-card-link" href="'+sceneLink(t)+'">ばめんを かえて ためす →</a>':'')+'</article>'}
function resumeLink(){
  return session?'<aside class="resume-strip"><div><strong>クイズのつづきがあるよ！</strong><span>'+rub(levels[session.level].name,levels[session.level].kana)+'・'+(session.index+1)+' / '+session.questions.length+' 問</span></div><a class="primary" href="#play">つづきから →</a></aside>':'';
}
// v2.5: developmental recommendations, not official school-grade assignments.
const GUIDE_KEY="kazoekata-guide-v1";
const GRADES=["1","2","3","4","5","6","free"];
const guideUnits=[
 {id:"everyday",title:"みぢかな もの",goal:"えんぴつなどの かぞえかたを しろう。",art:"pencil",route:jump("本")},
 {id:"sound",title:"よみかたの へんか",goal:"いっぽん・さんぼん・ろっぽんを くらべよう。",art:"pencil",route:"#reading"},
 {id:"grapes",title:"かたちで かわる",goal:"ぶどうの つぶと ふさを くらべよう。",art:comparisons[1].scenes[0].art,route:"#scene/1"},
 {id:"chopsticks",title:"ひとつと ひとくみ",goal:"おはしは なんて かぞえる？",art:comparisons[5].scenes[1].art,route:"#scene/5"},
 {id:"buildings",title:"なにを かぞえる？",goal:"いえ・たてもの・すまいの ちがいを みつけよう。",art:comparisons[8].scenes[0].art,route:"#scene/8"},
 {id:"variety",title:"いろいろな つかいわけ",goal:"にほんごの おもしろい かぞえかたを さがそう。",art:"books",route:"#compare"},
 {id:"quiz1",title:"きほんを れんしゅう",goal:"みぢかな ものの 10もんに ちょうせん。",art:"apple",level:1},
 {id:"quiz2",title:"よみかたクイズ",goal:"かずで かわる よみかたの 10もん。",art:"pencil",level:2},
 {id:"quiz3",title:"つかいわけクイズ",goal:"ばめんで かわる かぞえかたの 10もん。",art:"fish",level:3},
 {id:"realworld",title:"ほんもの さがし",goal:"みつけて、声に 出して、つかってみよう。",art:"books",route:"#mission"}
];
const bandFor=grade=>grade==="1"||grade==="2"?0:grade==="3"||grade==="4"?1:grade==="5"||grade==="6"?2:-1;
const guideIds=[["everyday","sound","quiz1","realworld"],["grapes","chopsticks","sound","quiz2","realworld"],["buildings","variety","quiz3","realworld"]];
const unitsFor=grade=>(guideIds[bandFor(grade)]||[]).map(id=>guideUnits.find(u=>u.id===id));
const savedGuide=load(GUIDE_KEY,{});
let grade=GRADES.includes(savedGuide?.grade)?savedGuide.grade:"";
let lastUnitByGrade=Object.fromEntries(GRADES.filter(g=>unitsFor(g).some(u=>u.id===savedGuide?.last?.[g])).map(g=>[g,savedGuide.last[g]]));
function storeGuide(){save(GUIDE_KEY,{grade,last:lastUnitByGrade})}
function setGrade(value){if(!GRADES.includes(value))return;grade=value;storeGuide()}
function rememberGuideUnit(id){if(unitsFor(grade).some(u=>u.id===id)){lastUnitByGrade[grade]=id;storeGuide()}}
function guideCard(u){
 const attrs=' class="guide-unit" data-guide-unit="'+u.id+'"';
 const content=art(u.art,u.title)+'<span class="guide-unit-copy"><strong>'+esc(u.title)+'</strong><span>'+esc(u.goal)+'</span>'+(lastUnitByGrade[grade]===u.id?'<small class="guide-last">✓ まえに えらんだ</small>':'')+'<b class="guide-go">'+(u.level?'10もん はじめる':'ためしてみる')+' →</b></span>';
 return u.level?'<button type="button"'+attrs+' data-start="'+u.level+'">'+content+'</button>':'<a'+attrs+' href="'+u.route+'">'+content+'</a>';
}
function learningGuide(){
 const units=unitsFor(grade),g=grade&&grade!=="free"?grade+"ねんせい":"";
 return '<section class="learning-guide" aria-labelledby="guideTitle"><div class="guide-heading"><h2 id="guideTitle">学年から探す</h2><p>学年に合わせたおすすめを表示します。</p></div><div class="grade-grid" aria-label="がくねんを えらぶ">'+GRADES.filter(g=>g!=="free").map(g=>'<button type="button" class="grade-button" data-grade="'+g+'" aria-pressed="'+(grade===g)+'"><b>'+g+'</b><span>ねんせい</span></button>').join("")+'</div><button type="button" class="minor grade-free" data-grade="free" aria-pressed="'+(grade==="free")+'">がくねんを えらばず まなぶ</button>'+(units.length?'<section class="guide-recommend"><h3>'+g+'に おすすめ</h3><p class="small">まなびかたの めやすだよ。すきな ところから はじめても いいよ。</p><div class="guide-unit-grid">'+units.map(guideCard).join("")+'</div></section>':'')+'<p class="guide-note">がくねんは いつでも かえられるよ。きろくは きえないよ。</p></section>';
}

// Real-world transfer: self-reported activities, not an automatic assessment.
const MISSION_KEY="kazoekata-missions-v1";
const missionImages={
 train:"trainFormation",flowers:"bouquet",rice:"riceGrain",notebook:"notebook",
 television:"television",jacket:"jacket","empty-plate":"emptyPlate","snack-bag":"snackBag"
};
const MISSIONS=[
 {id:"pencil",band:0,title:"えんぴつを さがそう",object:"えんぴつ",label:"本",task:"えんぴつを 1つ みつけて、なんて かぞえるか いってみよう。",reason:"ほそくて ながい ものを 数えるときに「本」を つかうよ。"},
 {id:"apple",band:0,title:"まるい ものを さがそう",object:"りんご",label:"個",task:"りんごや ボールなどを 1つ みつけて、数え方を いってみよう。",reason:"一つずつ数えられるものには「個」を つかうことが あるよ。"},
 {id:"paper",band:0,title:"かみを さがそう",object:"かみ",label:"枚",task:"うすい かみを 1つ みつけて、数え方を いってみよう。",reason:"うすくて たいらな ものには「枚」を つかうよ。"},
 {id:"book",band:0,title:"ほんを さがそう",object:"ほん",label:"冊",task:"本を 1つ みつけて、数え方を いってみよう。",reason:"かみが とじられた 本は「冊」で 数えるよ。"},
 {id:"shoes",band:1,title:"くつを そろえよう",object:"くつ",label:"足",task:"左右の くつを そろえよう。ひとくみは なんて 数える？",reason:"左右が そろった くつは「足」で 数えるよ。",scene:4},
 {id:"chopsticks",band:1,title:"おはしを そろえよう",object:"おはし",label:"膳",task:"おはしを 2本 そろえよう。食事に つかう ひとくみは なんて 数える？",reason:"食事に つかう 2本一組の はしは「膳」とも 数えるよ。",scene:5},
 {id:"cup",band:1,title:"のみものを みつけよう",object:"コップの のみもの",label:"杯",task:"コップに 入った のみものを 見て、コップ一つ分の 量を なんて 数えるか いってみよう。",reason:"うつわに 入った のみものの 量を「杯」で 数えることが あるよ。",scene:11},
 {id:"grapes",band:1,title:"ぶどうの まとまり",object:"ぶどう",label:"房",task:"ぶどうの 実が たくさん つながった まとまりを、実物や 図鑑で 見てみよう。なんて 数える？",reason:"実を 一つずつ 数えるときは「粒」、まとまりは「房」とも 数えるよ。",scene:1},
 {id:"train",band:2,title:"れっしゃの まとまり",object:"れっしゃ",label:"編成",task:"電車の 写真や 図鑑を 見よう。車両が つながった 列車全体は なんて 数える？",reason:"車両一つずつなら「両」、連結した 列車全体なら「編成」と 数えることが あるよ。",scene:7},
 {id:"building",band:2,title:"たてものを 数えよう",object:"たてもの",label:"棟",task:"窓から 見える 建物や 写真を 見て、建物そのものを どう 数えるか 考えよう。",reason:"建物そのものは「棟」で 数えることが あるよ。家や 店には「軒」も つかうよ。",scene:8},
 {id:"flowers",band:2,title:"はなの まとまり",object:"はなたば",label:"束",task:"花を まとめた 花束を 実物や 図鑑で 見て、まとまりの 数え方を 考えよう。",reason:"まとめた 花は「束」、茎の ついた 花は「本」、咲いた 花には「輪」も つかうよ。",scene:14},
 {id:"rice",band:2,title:"おこめの ちがい",object:"こめつぶ",label:"粒",task:"お米の 写真や 図鑑を 見て、一つずつの 実を なんて 数えるか 考えよう。",reason:"小さな 一つずつの 米は「粒」で 数えるよ。量を はかるなら「合」も つかうよ。",scene:3},
 {id:"notebook",band:0,title:"ノートを さがそう",object:"ノート",label:"冊",task:"かみが とじられた ノートを みつけよう。なんて 数える？",reason:"ノートや 本は「冊」で 数えるよ。",scene:15},
 {id:"television",band:0,title:"テレビを さがそう",object:"テレビ",label:"台",task:"テレビを 見つけよう。うごかさず、ものの 数え方を いってみよう。",reason:"テレビなどの きかいは「台」で 数えるよ。"},
 {id:"jacket",band:1,title:"うわぎを さがそう",object:"うわぎ",label:"着",task:"うわぎを ひとつ みつけよう。ふくの 数え方を いってみよう。",reason:"上着などの ふくは「着」で 数えることが あるよ。"},
 {id:"empty-plate",band:1,title:"からの おさら",object:"おさら",label:"枚",task:"空の おさらを 見よう。おさら そのものは なんて 数える？",reason:"空の おさらは「枚」、料理の もりつけは「皿」と 数えることが あるよ。",scene:10},
 {id:"snack-bag",band:2,title:"ふくろの おかし",object:"ふくろいりの おかし",label:"袋",task:"ふくろに 入った おかしを 見よう。ふくろを ひとまとまりとして なんて 数える？",reason:"ふくろに 入った ものを「袋」で 数えることが あるよ。"},
 {id:"one-flower",band:2,title:"さいた はなを みよう",object:"はな",label:"輪",task:"さいた はなを 実物や 図鑑で 見よう。花の ひらいた 部分を なんて 数える？",reason:"さいた はなを「輪」と 数えることが あるよ。花を とらなくても いいよ。",scene:14}
].map(m=>({...m,art:missionImages[m.id]||by[m.label].art}));
const missionBy=Object.fromEntries(MISSIONS.map(m=>[m.id,m]));
const storedMissions=load(MISSION_KEY,[]);
let missionDone=new Set(Array.isArray(storedMissions)?storedMissions.filter(id=>Object.hasOwn(missionBy,id)):[]);
let activeMission="",missionRevealed=false,missionOnlyPending=false;
function missionProgress(){return '<p class="mission-progress"><b>'+missionDone.size+' / '+MISSIONS.length+'</b> ミッション できたよ</p>'}
function missionMenu(){
 const band=bandFor(grade);
 const visible=MISSIONS.filter(m=>!missionOnlyPending||!missionDone.has(m.id));
 const bands=[0,1,2].filter(b=>visible.some(m=>m.band===b)).sort((a,b)=>(b===band)-(a===band)||a-b);
 return '<section class="mission-menu"><h1>ほんもの さがし</h1><p class="pageintro">みぢかな ものを さがそう</p>'+missionProgress()+'<p class="small muted">あぶない ものには さわらないでね。</p><button class="minor mission-filter" id="missionFilter" aria-pressed="'+missionOnlyPending+'">'+(missionOnlyPending?'✓ まだの ミッションだけ':'まだの ミッションだけ みる')+'</button>'+(!visible.length?'<p class="empty">ぜんぶ できたね！ すべての ミッションも みられるよ。</p>':'')+bands.map(b=>'<section class="mission-band"><h2>'+["みぢかな もの","かたちと まとまり","ばめんと つかいわけ"][b]+(band===b?' <small>おすすめ</small>':'')+'</h2><div class="mission-grid">'+visible.filter(m=>m.band===b).map(m=>'<a class="mission-card" href="#mission/'+m.id+'">'+art(m.art,m.object)+'<span><strong>'+esc(m.title)+'</strong><small>'+esc(m.object)+'</small><b>'+(missionDone.has(m.id)?'✓ できたよ':'さがしてみる →')+'</b></span></a>').join("")+'</div></section>').join("")+'<a class="minor" href="#home">ホームへ</a></section>';
}
function missionPage(id){
 const m=Object.hasOwn(missionBy,id)?missionBy[id]:null;
 if(!m)return '<h1>ミッションが みつからないよ</h1><a class="primary" href="#mission">ミッションを えらぶ</a>';
 if(activeMission!==id){activeMission=id;missionRevealed=false}
 const d=by[m.label],done=missionDone.has(id),next=MISSIONS.find(x=>x.band===m.band&&!missionDone.has(x.id)&&x.id!==id)||MISSIONS.find(x=>!missionDone.has(x.id)&&x.id!==id);
 const body=missionRevealed?'<div class="mission-answer" id="missionAnswer" tabindex="-1"><p>かぞえかたの れい</p><strong class="mission-reading">1'+counter(m.label)+'　'+esc(d.readings[0].split("/")[0])+'</strong><p>'+esc(m.reason)+'</p><div class="quick">'+speechButton(d.readings[0].split("/")[0])+'<a class="minor" href="'+jump(m.label)+'">ずかんで みる</a>'+(m.scene===undefined?'':'<a class="minor" href="#scene/'+m.scene+'">ばめんも くらべる</a>')+'</div></div><button class="primary mission-primary" id="missionDone">'+(done?'✓ できたよ（きろく済み）':'じぶんで いえた！')+'</button>':'<button class="primary mission-primary" id="missionReveal">かぞえかたを たしかめる →</button>';
 return '<a class="breadcrumb" href="#mission">← ミッションを えらぶ</a><section class="mission-detail"><h1>'+esc(m.title)+'</h1><div class="mission-hero">'+art(m.art,m.object)+'<div><h2>みつけたら いってみよう</h2><p>'+esc(m.task)+'</p><p class="small">えを みても いいよ。</p></div></div><h2>2. たしかめて もう一度 いってみる</h2>'+body+(done?'<div class="mission-finish" role="status">✓ じぶんで できたと きろくしたよ。'+missionProgress()+(next?'<a class="primary" href="#mission/'+next.id+'">つぎの ミッション →</a>':'<a class="primary" href="#record">きろくを みる →</a>')+'</div>':'')+'<p class="small muted">これは じぶんで つける 記録だよ。ほかの いいかたも あるよ。</p></section>';
}
function recordMission(){
 if(!missionRevealed||!Object.hasOwn(missionBy,activeMission))return;
 missionDone.add(activeMission);save(MISSION_KEY,[...missionDone]);
}
// Phase 62: selection and print settings are ephemeral and do not affect learner records.
const WORKSHEET_BANDS=["みぢかな もの","かたちと まとまり","ばめんと つかいわけ"];
const WORKSHEET_URL="https://manabitane.jp/kazoekata/#mission";
const WORKSHEET_QR="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAXIAAAFyAQAAAADAX2ykAAACl0lEQVR4nO2bwW3cMBBF30QEfKQ62FKkDlJSkJK2A7EUFxBAOi5A4edASqt1bG8MrBcSMHOwLesdPjAgOX84MvGVSD++hIPzzjvvvPPOO/8RbzUCJDOzntlIZgbT8q5/oh7nH8UjSaKTJI2N6MZGkjJ0yiyPCzLsTb/zn0eov6cWujMotdi1phYTGDT5SXqc/2a+G8H6KQDTy7/maff6nb+J8ObZiDkotSCm2ejOz9Xj/GP5Jb9RwARK/Ysg/gkl00ywXcV70+/8nSjFU41aX938WN55fXVEvqzfTUGVThcrRVattG7P4L3pd/5OVPNztUYjaIgZiFqtUS6cr9+j8cv+HFeHe83q2Ahoyv98fz4kv/pfo5hgCNmII0ptA925NbpXe5Ye5x/Lb/yRQBhxpKa7JBkEOeg5epz/Hj5KZhbQMAUgZoDZrKcRqQXrn6rH+Yfy3WsoDWf7pYtdO9ELtv61U/3OfxCrP8oolVO2EenniFI7QjcAMC/7+N70O/95lLxZSWMcsVJkRYAplFsFI642eG/6nb8TWuPGBDdaDuFGxQ67Pzown9rZ9Pt0MdLpYtbHjAZqu2N7k7RT/c5/FNvLe7btjtqwguWm39fvAXk2aSRuO1n1fcylXen9yUPyS32lOYgpZDEZKgVzKbcC1o34/nxkXgO1oDI7SWZtI2mcra7kyefrDs1f5yc1TGbSa4BkAZgCpFO+5b9bj/MP5uv8JHX+ytrZgKtJgnpE71S/83f4ZQe2HspUrPUxl3Hobadyr/qd/z++mKTfLQCzFWvk5+9h+XfmJ5dLwu4catmcTsKeo8f5x/Jvv19Y5jfWgmp5dP97SP6d+UnqVynDWlrJ+1dH5U33mU34993OO++88847/wD+L2igu85sHdFRAAAAAElFTkSuQmCC";
let worksheetBand=0,worksheetMono=false;
function worksheetPage(){
 const items=MISSIONS.filter(m=>m.band===worksheetBand),title=WORKSHEET_BANDS[worksheetBand];
 return '<div class="sample-toolbar worksheet-toolbar"><a class="breadcrumb" href="#sample">← 無料見本へ</a><h1>えらべる 学習ワーク</h1><p>家庭・授業用のA4・2ページ。テーマごとに6問、答えの例付き。見本と同じく無料で使えます。</p><div class="worksheet-options" aria-label="テーマ">'+WORKSHEET_BANDS.map((name,i)=>'<button type="button" class="minor" data-worksheet-band="'+i+'" aria-pressed="'+(i===worksheetBand)+'">'+esc(name)+'</button>').join("")+'</div><div class="quick"><button type="button" class="minor" id="worksheetMono" aria-pressed="'+worksheetMono+'">'+(worksheetMono?'✓ 白黒 モード':'白黒印刷向けにする')+'</button><button type="button" class="primary" id="printWorksheet">A4ワークを 印刷する</button></div><p class="small muted">印刷の設定はA4・倍率100%を目安に。実物がないときは図鑑やイラストで取り組めます。</p></div><div class="print-sample worksheet-print'+(worksheetMono?' worksheet-mono':'')+'"><section class="sample-sheet worksheet-sheet"><header><small>まなびたね｜かぞえかた名人　1 / 2</small><h2>'+esc(title)+'：ほんもの さがし</h2><p>見つけた ものの かぞえかたを 書いて、声に 出そう。</p><p class="worksheet-name">なまえ：　　　　　　　　　　ひづけ：　　　　　　</p></header><div class="worksheet-questions">'+items.map((m,i)=>'<article class="worksheet-question" data-mission-id="'+esc(m.id)+'"><div class="worksheet-number">'+(i+1)+'</div><div><h3>'+esc(m.title)+'</h3><p>'+esc(m.task)+'</p><div class="worksheet-write">こたえ：1（　　　　　）　□ 声に出せた</div></div></article>').join("")+'</div><p class="sample-tip">あぶない ものを さわらないでね。図鑑や 写真で ためしても いいよ。</p></section><section class="sample-sheet worksheet-sheet"><header><small>まなびたね｜かぞえかた名人　2 / 2</small><h2>答えの例・使い方</h2><p>数え方は一つだけとは限りません。理由を話してみましょう。</p></header><div class="worksheet-answers">'+items.map((m,i)=>'<article class="worksheet-answer"><strong>'+(i+1)+'. '+esc(m.object)+'：1'+counter(m.label)+'（'+esc(by[m.label].readings[0].split("/")[0])+'）</strong><p>'+esc(m.reason)+'</p></article>').join("")+'</div><div class="worksheet-qr"><img src="'+WORKSHEET_QR+'" alt="ほんものさがしを開くQRコード" width="90" height="90"><div><strong>アプリで もういちど ためそう</strong><p>QRコードから「ほんものさがし」を開けます。</p><a href="'+WORKSHEET_URL+'">'+WORKSHEET_URL+'</a></div></div><p class="small">家庭・授業向け無料教材。記入欄の内容はアプリに送信されません。児童の自己申告は理解度の自動判定ではありません。</p></section></div>';
}
function samplePage(){
 const sample=["pencil","apple","paper","book","shoes","chopsticks"].map(id=>missionBy[id]);
 return '<div class="sample-toolbar"><a class="breadcrumb" href="#about">← 保護者・先生向け案内</a><h1>学習パック 無料見本</h1><p>家庭・授業で試せるA4・3ページの見本です。全30ページの商品本編ではありません。印刷時はA4・倍率100%を目安にしてください。購入・登録は不要です。</p><button class="primary" id="printSample">A4の見本を印刷する</button><a class="minor worksheet-entry" href="#worksheet">テーマを えらべる 無料ワーク →</a><a class="minor worksheet-entry" href="#teacher-guide">先生・保護者向けの使い方 →</a>'+courseSheetEntry()+'</div><div class="print-sample"><section class="sample-sheet"><header><small>まなびたね 学習パックシリーズ｜無料見本 1 / 3</small><h2>かぞえかた カード</h2><p>ものを見て、数え方を声に出そう。</p></header><div class="sample-card-grid">'+sample.map(m=>'<article class="sample-card">'+art(m.art,m.object)+'<div><b>'+esc(m.object)+'</b><strong>1'+counter(m.label)+'</strong><span>'+esc(by[m.label].readings[0].split("/")[0])+'</span></div></article>').join("")+'</div><p class="sample-tip">アプリの「ずかん」「よみかたラボ」で、2から10までの読み方も調べよう。</p></section><section class="sample-sheet"><header><small>まなびたね 学習パックシリーズ｜無料見本 2 / 3</small><h2>ほんもの さがし ワーク</h2><p>見つけたものを数えよう。実物がなければ絵や図鑑でOK。</p></header><div class="sample-work">'+sample.map((m,i)=>'<article class="sample-work-row"><span class="sample-number">'+(i+1)+'</span><div>'+esc(m.task)+'<div class="sample-write">こたえ：　1（　　　　　　　）　　□ 声に出せた</div></div></article>').join("")+'</div><p class="sample-tip">アプリの「ほんもの さがし」で答えの例を確認し、自分でできた記録をつけよう。</p></section><section class="sample-sheet"><header><small>まなびたね 学習パックシリーズ｜無料見本 3 / 3</small><h2>答えの例・使い方</h2><p>違う数え方もあり得ます。理由を話してみましょう。</p></header><div class="sample-answers">'+sample.map((m,i)=>'<article><strong>'+(i+1)+'. 1'+counter(m.label)+'（'+esc(by[m.label].readings[0].split("/")[0])+'）</strong><p>'+esc(m.reason)+'</p></article>').join("")+'</div><div class="sample-adult"><h3>保護者・先生へ</h3><p>① 絵カードで予想 → ② 実物を探す → ③ 理由を聞く → ④ アプリで比べる。児童の記録は自己申告で、理解度を自動判定するものではありません。</p><p>関連ページ：<a href="#reading">読み方ラボ</a> ／ <a href="#compare">場面比較</a> ／ <a href="#mission">ほんものさがし</a></p><p class="small">© まなびたね　家庭・授業で使用できる無料見本。商品版は販売前の確認段階です。</p></div></section></div>';
}

// Phase 68: a short recommendation based on existing records, never a new progress tracker.
const localDay=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join("-");
function dailyPlan(now=new Date()){
 const levelOrder=[1,2,3].sort((a,b)=>review.pending[b].length-review.pending[a].length||a-b);
 const pending=levelOrder.find(l=>review.pending[l].length>0),band=bandFor(grade),recommended=band<0?1:band+1;
 const level=pending||recommended,ids=pending?review.pending[level].slice(0,3):[];
 const focus=ids.length?reviewReadingTarget(pools[level].find(q=>q.id===ids[0])):null;
 const labels=labGroups[band<0?0:band].labels,day=now.getDate()-1;
 const reading=focus||{label:labels[day%labels.length],number:[1,3,6,8][day%4]};
 return {level,ids,kind:session?"resume":ids.length?"review":"quiz",count:session?session.questions.length:ids.length||3,reading,today:records.filter(r=>localDay(new Date(r.date))===localDay(now)).length};
}
function startDaily(){
 if(session){goto("#play");return}
 const p=dailyPlan(),items=p.ids.map(id=>pools[p.level].find(q=>q.id===id)).filter(Boolean);
 if(items.length)start(p.level,items);else start(p.level,null,3);
}
// Phase 69: achievements are a read-only view of actual, already stored activity.
function collectionStats(){
 return [
 {id:"book",title:"ずかん",unit:"しゅるい",count:seen.length,total:D.length,steps:[1,10,D.length],route:"#book",note:"ずかんで 見た 数え方"},
 {id:"scenes",title:"ばめんの はっけん",unit:"ばめん",count:discovered.size,total:sceneIds.size,steps:[1,15,sceneIds.size],route:"#compare",note:"こたえの 例を 見た 場面"},
 {id:"game",title:"ばめんクイズ",unit:"ばめん",count:gameCorrect.size,total:gameIds.size,steps:[1,15,gameIds.size],route:"#compare-game",note:"正解した ことの ある 場面"},
 {id:"missions",title:"ほんもの さがし",unit:"こ",count:missionDone.size,total:MISSIONS.length,steps:[1,6,MISSIONS.length],route:"#mission",note:"じぶんで できたと きろくした ミッション"}
 ];
}
function collectionBadges(){
 return collectionStats().flatMap(g=>g.steps.map((threshold,i)=>({id:g.id+"-"+threshold,group:g.id,title:g.title,threshold,unit:g.unit,earned:g.count>=threshold,remaining:Math.max(0,threshold-g.count),stage:i+1})));
}
function collectionLink(){
 const badges=collectionBadges(),earned=badges.filter(b=>b.earned).length;
 return '<a class="collection-link" href="#collection"><span class="collection-mark" aria-hidden="true">☆</span><span><strong>はっけん コレクション</strong><small>バッジ '+earned+' / '+badges.length+'　みつけた ものを みよう →</small></span></a>';
}
function collectionItems(g){
 if(g.id==="book")return D.filter(d=>seen.includes(d.label)).map(d=>'<a class="collection-item" href="'+jump(d.label)+'"><strong>'+counter(d.label)+'</strong><span>'+esc(d.examples[0])+'</span></a>');
 if(g.id==="missions")return MISSIONS.filter(m=>missionDone.has(m.id)).map(m=>'<a class="collection-item" href="#mission/'+m.id+'"><strong>'+esc(m.title)+'</strong><span>✓ じぶんで できた</span></a>');
 const set=g.id==="game"?gameCorrect:discovered;
 return comparisons.flatMap((c,t)=>{const found=c.scenes.filter((s,i)=>set.has(sceneId(t,i)));return found.length?['<a class="collection-item" href="'+(g.id==="game"?"#compare-game/"+t:sceneLink(t))+'"><strong>'+esc(c.name)+'</strong><span>'+found.length+' / '+c.scenes.length+' ばめん</span><small>'+found.map(s=>esc(s.scene)).join("・")+'</small></a>']:[]});
}
function collectionPage(){
 const groups=collectionStats(),g=groups.find(x=>x.id===collectionTab)||groups[0],items=collectionItems(g),badges=collectionBadges(),earned=badges.filter(b=>b.earned).length;
 return '<section class="collection-page"><a class="breadcrumb" href="#record">← 学習の きろく</a><h1>はっけん コレクション</h1><p class="pageintro">いままでの はっけんや ちょうせんを あつめよう。</p><p class="collection-total">バッジ <b>'+earned+' / '+badges.length+'</b></p><div class="collection-tabs" aria-label="コレクションの しゅるい">'+groups.map(x=>'<button type="button" class="minor" data-collection-tab="'+x.id+'" aria-pressed="'+(g.id===x.id)+'"><strong>'+esc(x.title)+'</strong><span>'+x.count+' / '+x.total+'</span></button>').join("")+'</div><section class="collection-detail"><h2>'+esc(g.title)+'</h2><p>'+esc(g.note)+'：<b>'+g.count+' / '+g.total+'</b></p><div class="progress" role="progressbar" aria-label="'+esc(g.title)+'" aria-valuemin="0" aria-valuemax="'+g.total+'" aria-valuenow="'+g.count+'"><div style="width:'+(100*g.count/g.total)+'%"></div></div><div class="collection-badges">'+badges.filter(b=>b.group===g.id).map(b=>'<article class="collection-badge'+(b.earned?' earned':'')+'" data-badge-id="'+b.id+'"><span class="badge-medallion" aria-hidden="true">'+(b.earned?'★':'☆')+'</span><strong>'+b.threshold+' '+esc(b.unit)+'</strong><span>'+(b.earned?'✓ バッジを みつけた！':'あと '+b.remaining+' '+esc(b.unit))+'</span></article>').join("")+'</div><a class="primary collection-continue" href="'+g.route+'">まなびに いく →</a><h2>あつめた もの</h2>'+(items.length?'<div class="collection-items">'+items.join("")+'</div>':'<p class="empty">まだ あつめた ものは ないよ。すきな ところから はじめよう。</p>')+'</section><p class="small muted">バッジは この端末に のこっている きろくから 表示するよ。見た こと・正解した こと・自己申告は べつべつの きろくだよ。りかいどや 成績を 自動で 決める ものでは ないよ。</p></section>';
}
// Phase 70: optional reduced-information presentation, with all regular routes still available.
function modeSwitch(){
 return '<div class="mode-switch"><button type="button" class="minor" id="simpleToggle" aria-pressed="'+simpleMode+'">'+(simpleMode?'もとに もどす':'すっきり みる')+'</button><a class="minor access-link" href="#access">もじ・いろ・うごき</a></div>';
}
function simpleQuizMenu(){
 return '<section class="simple-quiz-menu">'+(session?'<h1>クイズ</h1>'+resumeLink():tryPair(true)+'<div class="simple-quiz-options">'+[1,2,3].map(l=>'<button type="button" class="simple-quiz-start" data-start="'+l+'" data-count="3">'+art(levels[l].art,levels[l].title)+'<span><strong>'+rub(levels[l].name,levels[l].kana)+'</strong><small>'+esc(levels[l].title)+'</small><b>3もん →</b></span></button>').join("")+'</div>')+reviewLink()+photoPracticeEntry()+modeSwitch()+'<a class="minor" href="#home">ホームへ</a></section>';
}

/* Phase 78: contextual ways to think, not an exhaustive taxonomy of counters. */
const classifyGroups=Object.freeze([{"id":"shape","name":"かたち","hint":"長さ・平たさ・とじた形に 注目","items":[["本","鉛筆","細く 長い 形を 一つずつ"],["枚","紙","うすく 平たい 形を 一つずつ"],["冊","本","紙が とじてある 形を 一つずつ"]]},{"id":"group","name":"まとまり","hint":"いくつかを 一つの まとまりに","items":[["足","靴","左右 そろった 一組"],["膳","箸","食事用に そろえた 二本"],["房","ブドウ","実が つながった 一つの まとまり"]]},{"id":"living","name":"生きもの","hint":"動物や 鳥の しゅるいに 注目","items":[["匹","猫","小さな 動物を 数える"],["羽","スズメ","鳥を 数える"],["頭","ゾウ","大きな 動物を 数える"]]},{"id":"container","name":"いれもの・量","hint":"いれものに 入った 一まとまり","items":[["杯","水","コップに 入れた 一杯分"],["皿","カレー","皿に 盛りつけた 一皿分"],["箱","箱入り菓子","箱に 入った ひとまとまり"]]}]);
const classifyExamples=classifyGroups.flatMap(g=>g.items.map(([label,object,context],i)=>({id:g.id+"-"+i,group:g.id,label,object,context})));
let classifyRound=null;
function classifyQuestions(){return shuffle(classifyGroups.map(g=>shuffle(classifyExamples.filter(e=>e.group===g.id))[0]))}
function classifyMenu(){
 classifyRound=null;
 return '<section class="classify-page"><a class="breadcrumb" href="#home">← ホームへ</a><h1>かぞえかたの きまりを みつけよう</h1><p class="pageintro">にている ところは どこ？</p><a class="primary classify-start" href="#classify/play">4もん チャレンジ →</a><div class="classify-groups">'+classifyGroups.map(g=>'<section class="classify-group"><h2>'+esc(g.name)+'</h2><p>'+esc(g.hint)+'</p><div class="classify-examples">'+classifyExamples.filter(e=>e.group===g.id).map(e=>'<a class="classify-example" href="'+objectLink(e.object,e.label)+'">'+exampleThumb(e.object)+'<span><strong>'+exRub(e.object)+'：1'+counter(e.label)+'</strong><small>'+esc(e.context)+'</small></span></a>').join("")+'</div></section>').join("")+'</div><p class="small muted">ほかの 分け方も あるよ。</p></section>';
}
function classifyPage(hash){
 if(hash==="classify")return classifyMenu();
 if(hash!=="classify/play"){classifyRound=null;return '<h1>れんしゅうが みつからないよ</h1><a class="primary" href="#classify">きまりを みる</a>'}
 if(!classifyRound)classifyRound={questions:classifyQuestions(),index:0,chosen:null,score:0};
 const r=classifyRound,top='<section class="classify-page"><a class="breadcrumb" href="#classify">← きまりを みる</a><h1>どこが にている？</h1><p class="small muted">この 4もんは きろくに のこらないよ。</p>';
 if(r.index>=r.questions.length)return top+'<div class="practice-finish"><h2>4もん できたね！</h2><p class="classify-score practice-score">'+r.score+' / 4</p></div><div class="practice-actions"><button class="primary" id="classifyRestart">もういちど</button><a class="minor" href="#classify">きまりを みなおす</a></div></section>';
 const q=r.questions[r.index],answered=r.chosen!==null,g=classifyGroups.find(g=>g.id===q.group);
 return top+'<p class="practice-progress">'+(r.index+1)+' / 4 もん</p><div class="classify-prompt">'+exampleThumb(q.object,true)+(photoOf(q.object)&&!objectIllustrations.has(q.object)?photoCredit(photoOf(q.object)):'')+'<h2>'+exRub(q.object)+'：1'+counter(q.label)+'</h2><p>'+esc(q.context)+'</p></div><div class="classify-choices">'+classifyGroups.map(x=>'<button type="button" class="classify-choice'+(answered&&x.id===q.group?' practice-correct':'')+(answered&&r.chosen===x.id&&x.id!==q.group?' practice-selected':'')+'" data-classify-answer="'+x.id+'" '+(answered?'disabled':'')+'>'+esc(x.name)+(answered&&x.id===q.group?' <small>○ この みかた</small>':answered&&r.chosen===x.id?' <small>えらんだ こたえ</small>':'')+'</button>').join("")+'</div>'+(answered?'<div class="classify-feedback practice-feedback" role="status" tabindex="-1"><strong>'+(r.chosen===q.group?'○ その みかただね！':'ここでは 「'+esc(g.name)+'」に 注目したよ。')+'</strong><p>'+esc(g.hint)+'</p><p>'+esc(q.context)+'</p><a class="minor" href="'+jump(q.label)+'">ずかんで くわしく</a></div><button type="button" class="primary practice-next" id="classifyNext">'+(r.index===3?'けっかを みる':'つぎの もんだい →')+'</button>':'')+'</section>';
}
function classifyActive(){return classifyRound&&location.hash==="#classify/play"}
function chooseClassify(id){
 const r=classifyRound;if(!classifyActive()||r.chosen!==null||!r.questions[r.index]||!classifyGroups.some(g=>g.id===id))return;
 r.chosen=id;if(r.questions[r.index].group===id)r.score++;
 render(false);document.querySelector(".classify-feedback")?.focus({preventScroll:true});
}
function nextClassify(){
 if(!classifyActive()||classifyRound.chosen===null||classifyRound.index>=classifyRound.questions.length)return;
 classifyRound.index++;classifyRound.chosen=null;render(false);document.querySelector(classifyRound.index<4?".classify-choice":"#classifyRestart")?.focus({preventScroll:true});
}

 // Phase 83: a short, reusable course built from the existing dictionary and reading bank.
 const courseLink=label=>"#course/"+encodeURIComponent(label);
 function coursePage(hash){
  const parts=hash.split("/");
  if(parts.length===1)return '<section class="course-page"><a class="breadcrumb" href="#home">← ホームへ</a><h1>ひとつずつ まなぶ コース</h1><p class="pageintro">ものを みる・よむ・3もん ためす。すきな かぞえかたから はじめよう。</p>'+labGroups.map(group=>'<section class="course-group"><h2>'+esc(group.name)+'</h2><div class="course-grid">'+group.labels.map(label=>'<a class="course-card" href="'+courseLink(label)+'">'+counterPicture(by[label])+'<strong>'+counter(label)+'</strong><small>'+exRub(by[label].examples[0])+'</small></a>').join("")+'</div></section>').join("")+'<p class="small muted">コースは 学習の めやすだよ。できたことの 認定や 点数の 保存は しないよ。</p></section>';
  let label;try{if(parts.length===2)label=decodeURIComponent(parts[1])}catch{}
  if(!labLabels.includes(label))return '<section class="course-page"><h1>コースが みつからないよ</h1><a class="primary" href="#course">コースを えらびなおす →</a></section>';
  const d=by[label],names=d.examples.slice(0,3),mission=MISSIONS.find(m=>m.label===label),readings=[1,3,6].map(n=>'<button type="button" class="course-reading readcard" data-say="'+esc(d.readings[n-1].split("/")[0])+'"><b>'+practiceWritten(label,n)+'</b><span>'+esc(d.readings[n-1].split("/")[0])+'</span></button>').join("");
  const missionLink=mission?'<a class="minor" href="#mission/'+mission.id+'">'+esc(mission.title)+' →</a>':'<a class="minor" href="#mission">ほかの ほんもの さがし →</a>';
  return '<section class="course-page"><a class="breadcrumb" href="#course">← コースを えらぶ</a><h1>'+counter(label)+'の コース</h1><p class="pageintro">じぶんの ペースで 3つの ステップを ためそう。</p><section class="course-step"><h2><span>1</span> どんな もの？</h2><p>'+esc(d.description)+'</p><div class="course-examples visual-gallery example-photo-grid">'+artFirst(names).map(name=>exampleCard(name,label)).join("")+'</div><p class="small muted">写真や 図は ものの れいだよ。写っている 数を こたえる 問題では ないよ。</p><a class="minor" href="'+jump(label)+'">ずかんで もっと みる →</a></section><section class="course-step"><h2><span>2</span> よみかたを きこう</h2><p>ボタンを おして、声に 出してみよう。</p><div class="course-readings">'+readings+'</div>'+stopSpeechButton()+' <a class="minor" href="'+labLink(label)+'">1〜10の よみかた →</a></section><section class="course-step"><h2><span>3</span> 3もん ためそう</h2><p>もじ・おと、どちらからでも いいよ。れんしゅうの 点数は 保存しないよ。</p><div class="course-practices"><a class="primary" href="'+labPracticeLink(label,1,false)+'/course">もじで 3もん →</a><a class="minor" href="'+labPracticeLink(label,1,true)+'/course">きいて 3もん →</a></div></section><aside class="callout"><strong>おまけ：くらしで ためそう</strong><p>みぢかな ものや 図鑑で、この かぞえかたが つかえる れいを さがしてみよう。</p>'+missionLink+'</aside><div class="course-print-link"><a class="minor" href="'+courseSheetLink(label)+'">この コースの A4ワーク →</a></div><a class="minor" href="#course">べつの コースを えらぶ →</a></section>';
 }
 
 // Phase 88: deterministic print activities using the existing reading bank.
 const courseSheetLink=label=>"#course-sheet/"+encodeURIComponent(label);
 let sheetRoute="",sheetMono=false,sheetAnswers=true;
 function courseSheetRows(label){
  if(!labLabels.includes(label))return [];
  const nums=[...new Set([...(labPatterns[label]||[1,3,6]),1,2,3,4,6,8,10])].slice(0,6).sort((a,b)=>a-b);
  return nums.map(n=>({n,written:String(n)+(label==="つ"&&n===10?"":displayLabel(label)),readings:by[label].readings[n-1].split("/").map(x=>x.trim()).filter(Boolean)}));
 }
 function courseSheetEntry(){return '<a class="minor course-sheet-entry" href="#course-sheet">コース別 A4無料ワーク →</a>'}
 function courseSheetPage(hash){
  if(sheetRoute!==hash){sheetRoute=hash;sheetMono=false;sheetAnswers=true}
  if(hash==="course-sheet")return '<section class="course-page"><a class="breadcrumb" href="#sample">← 無料見本へ</a><h1>コース別 学習ワーク</h1><p class="pageintro">24種類。1つずつ 選んで、よみかた・ものさがしを 紙でも ためそう。問題だけ、または 答えつきで 印刷できるよ。</p>'+labGroups.map(group=>'<section class="course-group"><h2>'+esc(group.name)+'</h2><div class="course-grid">'+group.labels.map(label=>'<a class="course-card course-sheet-card" href="'+courseSheetLink(label)+'"><strong>'+counter(label)+'</strong><small>6つの よみかた</small><span>ワークを みる →</span></a>').join("")+'</div></section>').join("")+'<p class="small muted">家庭・学校向けの 無料教材。入力や 登録は いらないよ。</p></section>';
  const parts=hash.split("/");let label;try{if(parts.length===2)label=decodeURIComponent(parts[1])}catch{}
  if(!labLabels.includes(label))return '<h1>ワークが みつからないよ</h1><a class="primary" href="#course-sheet">えらびなおす →</a>';
  const d=by[label],rows=courseSheetRows(label),nPages=sheetAnswers?2:1,course=courseLink(label),name=displayLabel(label),m=MISSIONS.find(x=>x.label===label),mission=m?'<a class="minor" href="#mission/'+m.id+'">ほんものさがしで ためす →</a>':'<a class="minor" href="#mission">ほんものさがしへ →</a>';
  const promptExamples=d.examples.slice(0,3).map(exRub).join("・");
  const answerPage=sheetAnswers?'<section class="sample-sheet course-sheet course-sheet-answers"><header><small>まなびたね｜かぞえかた名人　2 / 2</small><h2>'+esc(name)+'の よみかた：答えの例</h2><p>読み方には地域・場面による別の形もあります。答えを一つに決めつけず、理由を確かめましょう。</p></header><div class="course-sheet-reading-grid">'+rows.map((row,i)=>'<article class="course-sheet-answer" data-sheet-number="'+row.n+'"><strong>'+(i+1)+'. '+esc(row.written)+'</strong><p>'+row.readings.map(esc).join(" ／ ")+'</p></article>').join("")+'</div><section class="course-sheet-transfer"><h3>ものさがし・理由の例</h3><p>'+promptExamples+'</p><p>'+esc(d.description)+'</p><p>同じものでも、形・まとまり・場面によって別の数え方が自然な場合があります。児童が何を一つと考えたか聞きましょう。</p></section><section class="course-sheet-teacher"><h3>家庭・授業での使い方</h3><p>① アプリで例を見て、声に出す。② 問題ページに書く、または口頭で答える。③ 実物や図鑑で確かめる。④ アプリで3問練習。</p><p>得点だけで理解度を判定せず、必要な支援や次に試すことを記録しましょう。</p></section><p class="sample-tip">アプリ：<a href="https://manabitane.jp/kazoekata/">https://manabitane.jp/kazoekata/</a>（v3.0以降の「ひとつずつ まなぶ コース」から「'+esc(name)+'」を選択）</p><p class="small">家庭・授業向け無料教材。紙の記入内容はアプリに送信されません。</p></section>':"";
  return '<div class="sample-toolbar course-sheet-toolbar"><a class="breadcrumb" href="'+course+'">← '+esc(name)+'の コースへ</a><h1>'+counter(label)+'の A4学習ワーク</h1><p>よみかた6問と、ものさがし。A4・'+nPages+'ページ。印刷時はA4・倍率100%を目安にしてください。</p><div class="course-sheet-controls"><button class="minor" type="button" id="courseSheetAnswers" aria-pressed="'+sheetAnswers+'">'+(sheetAnswers?"✓ 答えつき（2ページ）":"問題だけ（1ページ）")+'</button><button class="minor" type="button" id="courseSheetMono" aria-pressed="'+sheetMono+'">'+(sheetMono?"✓ 白黒 モード":"白黒印刷向けにする")+'</button><button class="primary" type="button" id="printCourseSheet">A4ワークを 印刷する</button></div><div class="quick"><a class="minor" href="#course-sheet">ほかの ワークを えらぶ</a><a class="minor" href="'+labPracticeLink(label,1,false)+'/course">アプリで 3もん れんしゅう</a>'+mission+'</div></div><div class="print-sample course-sheet-print'+(sheetMono?' course-sheet-mono':'')+'"><section class="sample-sheet course-sheet course-sheet-question"><header><small>まなびたね｜かぞえかた名人　1 / '+nPages+'</small><h2>'+esc(name)+'の よみかた ワーク</h2><p>こえに だして、ひらがなで かこう。かくのが むずかしいときは、こえで こたえても いいよ。</p><p class="worksheet-name">なまえ：　　　　　　　　　ひづけ：　　　　　　</p></header><h3>1. なんて よむかな？</h3><div class="course-sheet-reading-grid">'+rows.map((row,i)=>'<article class="course-sheet-problem" data-sheet-number="'+row.n+'"><span class="course-sheet-number">'+(i+1)+'</span><strong>'+esc(row.written)+'</strong><div class="course-sheet-write" aria-label="こたえの らん"></div></article>').join("")+'</div><section class="course-sheet-transfer"><h3>2. ものを さがそう</h3><p>たとえば：'+promptExamples+'</p><p>「'+esc(name)+'」を つかえる ものを ひとつ さがそう。みつからない ときは ずかんで さがしても いいよ。</p><div class="course-sheet-find">みつけた もの：</div><div class="course-sheet-find">どうして その かぞえかたに したかな？</div></section><p class="sample-tip">□ こえに だせた　□ りゆうを はなせた　□ もういちど ためしたい</p><p class="small">あぶない ものを さわらないでね。まなびたね / manabitane.jp</p></section>'+answerPage+'</div>';
 }
 function courseSheetActive(){const parts=location.hash.slice(1).split("/");if(parts.length!==2||parts[0]!=="course-sheet")return false;try{return labLabels.includes(decodeURIComponent(parts[1]))}catch{return false}}

function courseEntry(){return '<a class="course-entry collection-link" href="#course"><span class="collection-mark" aria-hidden="true">→</span><span><strong>ひとつずつ まなぶ コース</strong><small>24種類・みる → よむ → 3もん</small></span></a>'}

// Keep physical items and tap order separate. No quiz score or mastery is inferred.
const countRounds = [
  {item:"りんご", art:"apple", symbol:"🍎", unit:"個", size:3, mission:"apple"},
  {item:"えんぴつ", art:"pencil", symbol:"✏️", unit:"本", size:3, mission:"pencil"},
  {item:"おはし", art:"chopstick", symbol:"╱", unit:"本", size:4, mission:"chopsticks", pair:true},
  {item:"ぶどう", art:"grapeSingle", symbol:"🟣", unit:"粒", size:5, mission:"grapes"},
  {item:"バナナ", art:"banana", symbol:"🍌", unit:"本", size:6},
  {item:"りんご", art:"apple", symbol:"🍎", unit:"個", size:10, mission:"apple"}
];
const COUNT_KEY="kazoekata-touch-v1";
function freshCount(round=0){return {round,order:[],step:"touch",hint:false}}
function restoreCount(raw){
  if(!Number.isInteger(raw?.round)||!countRounds[raw.round])return freshCount();
  const {round,order,step,hint}=raw, {size}=countRounds[round];
  if(!Array.isArray(order)||order.some(i=>!Number.isInteger(i)||i<0||i>=size)||
    new Set(order).size!==order.length||!["touch","guess","done"].includes(step)||
    (step!=="touch"&&order.length!==size))return freshCount();
  return {round,order,step,hint:step==="guess"&&hint===true};
}
let touch=restoreCount(load(COUNT_KEY,null));
function quantity(n,unit){
  return {text:n+displayLabel(unit),sound:by[unit].readings[n-1].split("/")[0]};
}
function countResult(){
  const {round,order,step,hint}=touch, r=countRounds[round], n=order.length;
  const paired=r.pair&&step!=="touch", total=paired?r.size/2:r.size, unit=paired?"膳":r.unit;
  if(step==="guess"){
    const choices=[total-1,total,total+1];
    const first=(round*2+2)%3;
    return '<div class="count-answers">'+choices.slice(first).concat(choices.slice(0,first)).map(v=>
      '<button class="minor" data-count-guess="'+v+'">'+rub(v+displayLabel(unit),v===11?"じゅういっこ":quantity(v,unit).sound)+'</button>').join("")+'</div>'+
      (hint?'<p class="count-hint">'+(paired?'ふたつで ひとくみ':'しるしを かぞえてね')+'</p>':'');
  }
  if(!n)return '';
  const q=quantity(paired?total:n,unit);
  let result='<div class="count-read"><b>'+q.text+'</b> '+q.sound+'<button class="minor" data-say="'+q.sound+'">🔊 きく</button></div>';
  if(n<r.size)return result;
  if(step==="touch")return result+'<button class="primary count-cta" data-count-do="move">'+(r.pair?'ふたつずつ そろえる':'ならべかえる')+' →</button>';
  const link=r.mission?'#mission/'+r.mission:'#mission';
  return result+'<div class="count-actions"><button class="primary count-cta" data-count-do="next">つぎは '+countRounds[(round+1)%countRounds.length].item+' →</button>'+
    '<a class="minor" href="'+link+'">ほんもので ためす</a></div>';
}
function countStage(){
  const {round,order,step,hint}=touch,r=countRounds[round], n=order.length;
  const moved=step!=="touch", paired=r.pair&&moved;
  const title=step==="done"?(paired?'2本ずつで 2ぜん！':'かずは おなじ！'):moved?(paired?'なんぜん できた？':'いくつに なった？'):
    !n?r.item+'を タッチ！':n<r.size?r.item:r.item+'を かぞえたよ！';
  const cards=Array.from({length:r.size},(_,i)=>{
    const pos=order.indexOf(i),marked=!paired&&pos>=0&&(!moved||step==="done"||hint);
    const label=r.item+' '+(i+1)+(marked?'、'+(pos+1)+'ばんめに かぞえた':'');
    const face='<span class="count-face" aria-hidden="true"><span class="count-symbol">'+r.symbol+'</span>'+art(r.art,r.item)+'</span>';
    const mark=marked?'<span class="count-mark">✓ '+(pos+1)+'</span>':'';
    return '<button type="button" class="count-piece'+(marked?' taken':'')+'" data-count-item="'+i+'" aria-label="'+label+'" aria-pressed="'+(pos>=0)+'"'+(moved?' disabled':'')+'>'+face+mark+'</button>';
  });
  let board=cards.join('');
  if(paired)board=[0,2].map((i,j)=>'<div class="count-pair">'+cards.slice(i,i+2).join('')+((hint||step==="done")?'<b>'+(j+1)+'ぜん</b>':'')+'</div>').join('');
  return '<section class="count-stage" aria-labelledby="countTitle"><div class="count-head"><h1 id="countTitle">'+title+'</h1>'+
    (n?'<button class="minor" data-count-do="again">↺ もう１回</button>':'')+'</div>'+
    '<div class="count-field size-'+r.size+(moved?' moved':'')+(paired?' paired':'')+(!n?' inviting':'')+'">'+board+'</div>'+
    '<div class="count-feedback" role="status" aria-atomic="true">'+countResult()+'</div></section>';
}
function countAction(ds){
  if(!document.querySelector(".count-stage"))return;
  const r=countRounds[touch.round], n=touch.order.length;
  let focus="";
  if(ds.countItem!==undefined){
    const i=Number(ds.countItem);
    if(!/^\d$/.test(ds.countItem)||touch.step!=="touch"||!Number.isInteger(i)||i<0||i>=r.size||touch.order.includes(i))return;
    touch.order.push(i);
    focus=n+1===r.size?'[data-count-do="move"]':'[data-count-item="'+i+'"]';
  }else if(ds.countDo==="move"&&n===r.size&&touch.step==="touch"){
    touch.step="guess";focus="[data-count-guess]";
  }else if(ds.countGuess!==undefined&&touch.step==="guess"){
    const target=r.pair?r.size/2:r.size;
    if(+ds.countGuess===target){touch.step="done";touch.hint=false;focus='[data-count-do="next"]'}
    else {touch.hint=true;focus='[data-count-guess="'+Number(ds.countGuess)+'"]'}
  }else if(ds.countDo==="again")touch=freshCount(touch.round);
  else if(ds.countDo==="next"&&touch.step==="done")touch=freshCount((touch.round+1)%countRounds.length);
  else return;
  save(COUNT_KEY,touch);
  render(false);
  document.querySelector(focus||"[data-count-item]")?.focus?.({preventScroll:true});
}
function home(){
  const plan=dailyPlan(), pending=plan.kind==="review";
  const resume=session?'<a class="primary daily-action simple-main continue-quiz" href="#play">クイズの つづきから →</a>':'';
  const quick=session?'':'<button class="minor simple-main" id="dailyStart">'+(pending?'ふくしゅう':'きょうの 3もん')+'</button>';
  const more='<details class="more-play"><summary>もっと あそぶ</summary><div class="count-links">'+
    '<a href="#book">ずかん</a><a href="#compare">くらべる</a><a href="#quiz">クイズ</a><a href="#reading">よみかた</a>'+
    '<a class="daily-reading" href="'+labLink(plan.reading.label,plan.reading.number)+'">きょうの よみかた</a>'+
    '<a href="#mission">ほんもの さがし</a><a href="#record">きろく</a>'+
    (simpleMode?'':'<a href="#classify/play">なかまわけ</a><a href="#classify">きまりを みる</a><a class="course-entry" href="#course">コース</a>')+
    '<a class="collection-link" href="#collection">あつめた もの</a></div>'+reviewLink()+modeSwitch()+'</details>';
  return '<div class="'+(simpleMode?'simple-home':'touch-home')+'">'+resume+countStage()+
    '<div class="count-more">'+quick+'<a class="minor" href="#reading">よみかたを きく</a></div>'+more+'</div>';
}
function forAdults(){
  return '<section><a class="breadcrumb" href="#home">← ホームへ</a><h1>おとなの方へ</h1>'+learningGuide()+
    '<div class="count-links"><a href="#book">数え方ずかん</a><a href="#quiz">クイズ</a><a href="#teacher-guide">授業での使い方</a><a href="#sample">印刷教材</a><a href="#about">使い方・出典</a></div>'+
    '<h2>絵と写真について</h2><p>生成イラストや写真は、ものの形や場面を伝えるための例です。画像に写っている数や量は採点の対象にしていません。</p><p>絵を一つずつ数えたあと、並べ方やまとまりを変えて試せます。数えた順番と続きはこの端末に保存します。クイズの点数には入りません。</p></section>';
}
function labReadingButtons(readingText){return speechButton(readingText)+'<button class="minor lab-slow" data-say="'+esc(readingText)+'" data-slow="true">ゆっくり きく</button><button type="button" class="minor speech-stop" data-stop-speech="true">とめる</button>'}
const labPatterns=Object.freeze({"本":[1,3,6],"匹":[1,3,6],"杯":[1,3,6],"人":[1,2,4],"つ":[1,6,10],"個":[1,6,8],"冊":[1,6,8],"着":[1,6,8],"足":[1,3,8],"頭":[1,6,8],"羽":[1,3,10],"軒":[1,6,8],"機":[1,6,8],"切れ":[1,2,6],"房":[1,2,3],"皿":[1,2,3],"回":[1,6,8],"分":[1,3,6],"歳":[1,8,10],"粒":[1,2,3],"束":[1,2,3]});
function labPatternPanel(d){
 const nums=labPatterns[d.label];if(!nums)return "";
 const reads=nums.map(n=>d.readings[n-1].split("/")[0]);
 return '<section class="lab-pattern"><h3>おとの へんかを きこう</h3><div class="lab-pattern-grid">'+nums.map((n,i)=>'<button class="minor" data-say="'+esc(reads[i])+'"><b>'+n+(d.label==="つ"&&n===10?"":counter(d.label))+'</b><span>'+esc(reads[i])+'</span></button>').join("")+'</div><button class="primary" data-say="'+esc(reads.join("。"))+'">3つ つづけて きく</button><p class="small muted">ここに ある よみかたの れいを くらべよう。</p></section>';
}
function labCounterPicker(){
 return '<div class="lab-group-buttons" aria-label="かぞえかたの グループ">'+labGroups.map((g,i)=>'<button type="button" class="minor" data-lab-group="'+i+'" aria-pressed="'+(labGroup===i)+'">'+esc(g.name)+'<small>'+g.labels.length+' しゅるい</small></button>').join("")+'</div><div class="lab-counter-grid" aria-label="かぞえかた">'+labGroups[labGroup].labels.map(label=>'<button class="lab-counter" data-lab-label="'+esc(label)+'" aria-pressed="'+(labLabel===label)+'">'+counterPicture(by[label])+'<span>'+counter(label)+'</span><small>'+esc(by[label].examples[0])+'</small></button>').join("")+'</div>';
}
// Phase 76–77: counter-specific, ephemeral three-question self-check.
// Uses only readings in the existing dictionary. Never changes normal quiz or review state.
let labPractice=null;
function parseLabPractice(hash){
 const parts=hash.split("/");
 const suffix=parts.slice(3).join("/");
 if(!["","listen","course","listen/course"].includes(suffix)||parts[0]!=="reading-practice"||!/^(?:[1-9]|10)$/.test(parts[2])||(parts.length!==3+(suffix?suffix.split("/").length:0)))return null;
 try{const label=decodeURIComponent(parts[1]);return labLabels.includes(label)?{label,origin:Number(parts[2]),listen:suffix.startsWith("listen"),course:suffix.endsWith("course")}:null}catch{return null}
}
function practiceWritten(label,n){return n+(label==="つ"&&n===10?"":counter(label))}
function practiceQuestions(label,origin){
 const d=by[label];if(!labLabels.includes(label)||!Number.isInteger(origin)||origin<1||origin>10)return [];
 const all=Array.from({length:10},(_,i)=>i+1),readings=n=>d.readings[n-1].split("/");
 const unique=all.filter(n=>all.every(m=>m===n||!readings(m).includes(readings(n)[0])));
 const preferred=[origin,...(labPatterns[label]||[1,3,6]),...shuffle(unique)];
 const chosen=[...new Set(preferred.filter(n=>unique.includes(n)))].slice(0,3);
 return shuffle(chosen).map(number=>{
  const distractors=shuffle(all.filter(n=>n!==number&&!readings(n).includes(readings(number)[0]))).slice(0,2);
  return {number,reading:readings(number)[0],options:shuffle([number,...distractors])};
 });
}

function labPracticePage(hash){
 const target=parseLabPractice(hash);
 if(!target){labPractice=null;return '<h1>れんしゅうが みつからないよ</h1><a class="primary" href="#reading">よみかたラボへ</a>'}
 if(!labPractice||labPractice.route!==hash){
  const questions=practiceQuestions(target.label,target.origin);
  if(questions.length!==3){labPractice=null;return '<h1>この れんしゅうは まだ じゅんび中</h1><a class="primary" href="'+labLink(target.label,target.origin)+'">よみかたラボへ</a>'}
  labPractice={...target,route:hash,questions,index:0,chosen:null,score:0,hint:0,showText:false,audioError:false};
 }
 const p=labPractice,back=p.course?courseLink(p.label):labLink(p.label,p.origin),backText=p.course?"コース":"よみかたラボ",otherMode=labPracticeLink(p.label,p.origin,!p.listen)+(p.course?"/course":"");
 const top='<section class="lab-practice"><a class="breadcrumb" href="'+back+'">← '+backText+'へ</a><h1>'+counter(p.label)+'の '+(p.listen?'ききとり':'よみかた')+' 3もん</h1><p class="small muted">この れんしゅうの けっかは きろくに のこらないよ。とちゅうの クイズも そのままだよ。</p>';
 const modeLink='<p class="small"><a class="minor practice-mode-link" href="'+otherMode+'">'+(p.listen?'もじを よむ 3もん':'おとを きく 3もん')+'（はじめから）→</a></p>';
 if(p.index>=p.questions.length)return top+'<div class="practice-finish" role="status"><h2>3もん できたね！</h2><p class="practice-score">'+p.score+' / 3</p><p>ヒントを みた あとに えらんだ こたえも ふくむよ。もういちど ためしても いいね。</p></div><div class="practice-actions"><button type="button" class="primary" id="practiceRestart">もういちど</button><a class="minor" href="'+back+'">'+backText+'に もどる</a></div>'+modeLink+'</section>';
 const q=p.questions[p.index],answered=p.chosen!==null,correct=p.chosen===q.number,removed=q.options.find(n=>n!==q.number);
 const show=p.showText||answered||!p.listen||p.hint>=2;
 const audio='<div class="practice-audio"><button type="button" class="primary" id="practiceListen">🔊 きく</button><button type="button" class="minor" id="practiceListenSlow">ゆっくり きく</button><button type="button" class="minor speech-stop" data-stop-speech="true">とめる</button></div>';
 const prompt=p.listen?'<h2>きいて、かずを えらぼう</h2>'+audio+(show?'<p class="practice-reading">'+esc(q.reading)+'</p>':'<p class="practice-hidden">おとを きいてね</p><button type="button" class="minor" id="practiceShowText">もじで たしかめる</button>')+(p.audioError?'<p class="small" role="status">音声を 再生できないときは、文字で たしかめよう。</p>':''):'<h2>なんと かいてある？</h2><p class="practice-reading">'+esc(q.reading)+'</p>'+labReadingButtons(q.reading);
 const hint=answered?'':p.hint===0?'<button type="button" class="minor" id="practiceHint">ヒントを みる</button>':p.hint===1?'<p class="practice-hint" role="status">えらぶ こたえを 2つに へらしたよ。</p><button type="button" class="minor" id="practiceHint">つぎの ヒント</button>':'<p class="practice-hint" role="status">'+practiceWritten(p.label,q.number)+' は '+esc(q.reading)+' と よむよ。たしかめて えらぼう。</p>';
 const correction=answered&&!correct?'<div class="practice-correction"><strong>えらんだ '+practiceWritten(p.label,p.chosen)+' の よみかた</strong><p>'+esc(by[p.label].readings[p.chosen-1].split("/")[0])+' '+speechButton(by[p.label].readings[p.chosen-1].split("/")[0])+'</p><strong>こたえの '+practiceWritten(p.label,q.number)+' の よみかた</strong><p>'+esc(q.reading)+' '+speechButton(q.reading)+'</p></div>':'';
 const choices=q.options.map(n=>{
  const eliminated=!answered&&p.hint>=1&&n===removed;
  const cls=answered&&n===q.number?' practice-correct':answered&&n===p.chosen&&!correct?' practice-selected':eliminated?' practice-eliminated':'';
  const mark=answered&&n===q.number?'○ こたえ':answered&&n===p.chosen?'えらんだ こたえ':eliminated?'ヒントで けした':'';
  return '<button type="button" class="practice-choice'+cls+'" data-practice-answer="'+n+'" '+(answered||eliminated?'disabled':'')+'>'+practiceWritten(p.label,n)+(mark?'<span>'+mark+'</span>':'')+'</button>';
 }).join("");
 const feedback=answered?'<div class="practice-feedback" role="status" tabindex="-1"><strong>'+(correct?'○ せいかい！':'こたえは '+practiceWritten(p.label,q.number)+' だよ。')+'</strong><p>'+practiceWritten(p.label,q.number)+' ＝ '+esc(q.reading)+'</p>'+(by[p.label].readings[q.number-1].includes("/")?'<p class="small">ほかの よみかた：'+by[p.label].readings[q.number-1].split("/").slice(1).map(esc).join("・")+'</p>':'')+correction+'</div><button type="button" class="primary practice-next" id="practiceNext">'+(p.index===2?'けっかを みる':'つぎの もんだい →')+'</button>':'';
 return top+'<p class="practice-progress">'+(p.index+1)+' / 3 もん</p><div class="practice-prompt">'+prompt+'</div><div class="practice-choices" aria-label="かずを えらぶ">'+choices+'</div><div class="practice-hint-area">'+hint+'</div>'+feedback+modeLink+'</section>';
}
function activeLabPractice(){return labPractice&&labPractice.route===location.hash.slice(1)}
function answerLabPractice(n){
 const p=labPractice;if(!activeLabPractice()||p.chosen!==null||!p.questions[p.index]?.options.includes(n))return;
 if(p.hint>=1&&n===p.questions[p.index].options.find(x=>x!==p.questions[p.index].number))return;
 p.chosen=n;if(n===p.questions[p.index].number)p.score++;
 render(false);document.querySelector(".practice-feedback")?.focus({preventScroll:true});
}
function nextLabPractice(){
 if(!activeLabPractice()||labPractice.chosen===null||labPractice.index>=labPractice.questions.length)return;
 labPractice.index++;labPractice.chosen=null;labPractice.hint=0;labPractice.showText=false;labPractice.audioError=false;render(false);document.querySelector(labPractice.index<3?(labPractice.listen?"#practiceListen":".practice-choice"):"#practiceRestart")?.focus({preventScroll:true});
}
function practiceHint(){
 if(!activeLabPractice()||labPractice.chosen!==null||labPractice.index>=3||labPractice.hint>=2)return;
 labPractice.hint++;render(false);document.querySelector(labPractice.hint===1?"#practiceHint":".practice-choice:not([disabled])")?.focus({preventScroll:true});
}
function practiceListen(rate){
 const p=labPractice;if(!activeLabPractice()||!p.listen||!p.questions[p.index])return;
 const index=p.index,failed=()=>{if(!activeLabPractice()||labPractice!==p||p.index!==index)return;p.audioError=true;p.showText=true;render(false);speechStatus("おとを だせないよ。もじで たしかめよう。");document.querySelector("#practiceListen")?.focus({preventScroll:true})};
 if(!speech(p.questions[index].reading,rate,failed))failed()
}
function readingLab(hash="reading"){
  let study=null,target=null;
  if(hash!=="reading"){
   const parts=hash.split("/");
   try{
    if(parts.length===4&&parts[1]==="study"&&/^[123]$/.test(parts[2])){study=studyContext(parts[2],decodeURIComponent(parts[3]));target=study?reviewReadingTarget(study.q):null}
    else if(parts.length===4&&parts[1]==="counter"&&/^(?:[1-9]|10)$/.test(parts[3])){const label=decodeURIComponent(parts[2]);if(labLabels.includes(label))target={label,number:Number(parts[3])}}
   }catch{}
   if(!target)return studyMissing();
  }
  if(target&&labRoute!==hash){labLabel=target.label;labNumber=target.number;labGroup=labGroups.findIndex(g=>g.labels.includes(labLabel))}
  if(labRoute!==hash){labPredict=false;labAnswerShown=false}
  labRoute=hash;
  const d=by[labLabel],readingText=d.readings[labNumber-1].split("/"),hidden=labPredict&&!labAnswerShown;
  const written=labNumber+(labLabel==="つ"&&labNumber===10?"":displayLabel(labLabel));
  return '<a class="breadcrumb'+(study?" review-study-return":"")+'" href="'+(study?studyLink(study.level,study.q.id):"#home")+'">'+(study?"← みなおしカードへ":"← ホームへ")+'</a>'+studyBrowseNote(study)+'<section class="reading-lab'+(simpleMode?' simple-reading':'')+'"><h1>すうじを おしてね</h1><div class="lab-number-grid" aria-label="かず">'+Array.from({length:10},(_,i)=>'<button class="lab-number" data-lab-number="'+(i+1)+'" aria-pressed="'+(labNumber===i+1)+'">'+(i+1)+'</button>').join("")+'</div><div class="lab-predict-tools"><button class="minor" id="labPredict" aria-pressed="'+labPredict+'">'+(labPredict?'✓ よそうモード ON':'よそうしてから たしかめる')+'</button><span class="small muted"></span></div><section class="lab-result" aria-live="polite"><div>'+counterPicture(d)+'<span class="small">イラストは ものの れいだよ</span></div><div><p class="lab-written">'+esc(written)+'</p>'+(hidden?'<p>なんて よむかな？</p><button class="primary" id="labReveal">よみかたを たしかめる</button>':'<p class="lab-reading">'+esc(readingText[0])+'</p>'+(readingText.length>1?'<div class="lab-alternate"><p class="small">ほかの よみかた：</p>'+readingText.slice(1).map(y=>'<button class="minor" data-say="'+esc(y)+'">▶ '+esc(y)+'</button>').join("")+'</div>':'')+'<div class="lab-audio-actions">'+labReadingButtons(readingText[0])+'</div>')+'</div></section><h2>ほかの かぞえかた</h2>'+labCounterPicker()+modeSwitch()+(simpleMode?'':hidden?'<p class="small muted">よみかたを たしかめると、ほかの かずとも くらべられるよ。</p>':'<h2>よみかたを くらべる</h2><div class="lab-strip">'+d.readings.map((v,i)=>'<button class="lab-read" data-lab-number="'+(i+1)+'" aria-pressed="'+(labNumber===i+1)+'"><b>'+(i+1)+'</b><span>'+esc(v.split("/")[0])+'</span></button>').join("")+'</div>'+labPatternPanel(d))+'<p class="small muted">ほかの よみかたも あるよ。</p><div class="quizactions">'+(!study?'<a class="primary lab-practice-link" href="'+labPracticeLink(labLabel,labNumber)+'">この かぞえかたを 3もん ためす →</a><a class="minor lab-listen-link" href="'+labPracticeLink(labLabel,labNumber,true)+'">おとを きく 3もん →</a>':'')+'<a class="minor" href="'+studyCounterLink(labLabel,study)+'">ずかんで くわしく</a><button class="primary" data-start="2" data-count="'+(simpleMode?3:10)+'">よみかたクイズ '+(simpleMode?3:10)+'もん →</button></div></section>';
}
// Everyday search aliases supplement, not replace, dictionary headwords.
const objectAliases={"自動車":["くるま","車"],"自転車":["じてんしゃ","チャリ"],"飛行機":["ひこうき"],"猫":["ねこ","ネコ"],"犬":["いぬ","イヌ"],"消しゴム":["けしごむ"],"傘":["かさ"],"椅子":["いす","イス"],"机":["つくえ","デスク"],"列車":["れっしゃ","電車","でんしゃ"],"卵":["たまご","玉子"],"ご飯":["ごはん","御飯"],"米":["おこめ","お米"],"お金":["おかね","お金"],"牛乳":["ぎゅうにゅう","ミルク"],"靴":["くつ","クツ"],"本":["ほん","書籍"]};
const quickObjects=["りんご","鉛筆","猫","犬","自動車","花","魚","本"];
const objectSearchKeys=name=>[name,exampleKana[name]||"",...(objectAliases[name]||[])].map(hira);
const searchTokens=term=>String(term).trim().split(/\s+/u).map(hira).filter(Boolean);
function matches(d,term){const hay=[d.label,d.displayLabel||d.label,d.kana,d.category,d.description,...(d.aliases||[]),...d.readings,...d.examples].map(hira).concat(d.examples.flatMap(objectSearchKeys));return searchTokens(term).every(t=>hay.some(x=>x.includes(t)))}
const bookModes=[["all","まとめて"],["objects","ものから"],["counters","数え方から"]];

 // Phase 87: visual-first dictionary, based only on already released media and exact illustration matches.
 const atlasPhotoHashes=Object.freeze({"りんご":"e970e60817b7f8fe3c2ac6974c4b97c1c0ea3c80099c8b3dcf77a95f4c8efc87","石":"fde64ce4b416be232c9b2708ac0c4b38a57e45abbd050c549989b50aa0880ffe","積み木":"8b5b8e68638b2b3152b52c555405ce29ef75f428ec79411144e93b58a61d54a1","みかん":"6b8566b3b6edcd053dce99b2263609490868acd19eea42352295b2e8af196439","卵":"0adea392b684dd8fd786199c724aa34c4553a0d3239f518343bd17b49cab1c3e","消しゴム":"0389d51569824459b9c063542bb0828ec9235d6c44f4f382c910cbc01e345ddf","ボール":"5b2516e5cefab5f48d245f92a05ae47d6d44418a7f2ccfc654bb193901e50f2f","石けん":"5976223db3da932f79dca212a820d0a432d0e5db162600ccc002fb4c8f995f88","さいころ":"10128fcddc7f1115011d5cecbbf8aedfe77d4723621138408668fa54ff59a600","鉛筆":"c9de5e3175da8e8897c5c01e445c943cd88936013e15e2c8002289bb1c727375","ペン":"e1d54d6a31b4c504672ff5db410fecb41fbb33bbb3c567131b3c09f058eefd05","傘":"506d96cb89edb752532267e27d577040b9ea23aeffbf2bfa975bb8a7e2bc3ba0","木":"17721a39f2e88ff29dc05d82eaed8f75ee38cf128a3d53865beafaf9d42caf1e","バナナ":"3dd873547d1a6cb032da2dab82f6aec028f48670f59b8d1f6113c79d337f716f","きゅうり":"1a1ae1cea9518b65ffb67ac1002964c793102295bfb7c5d5edf688d94655e9a3","ストロー":"3f1b5776228c84c54ef9b1b404d8cfbc6866c6f362f35f3179736d931c764444","瓶入り飲料":"e875502f80e8ec037fb5c66bb7b969674f36e0190569c0e497f5302dbf24491c","カセットテープ":"bf7e4e79c81d47d69a9d7ffa57910de072c2bd97ed5f861893f7190564eebdfc","ギター":"abf703dfe0054a4b8466e5bf7aa8ab01109ca70a5761fbb9b342b35f7dbcbd32","煙":"f1fd0e11686444734320ccde847afe15729312a1b6ace04eac6ebcc201ea8a37","ズボン":"8a889f3ebe1504160be98f55f320f99bb299f3720f463e683b0005f6e1618647","タオル":"a7eeff0b840e88c2a4a68f4e1b36d35eab7c160e9e6a4c95b5af34fe3e325daf","電話回線":"33ed74d9be9da755e187c681006b3cdb746e4ba47a4d1c4b19a96e24d8797c32","刀剣":"6bd8ad5a0b9d16ea39bd000f418393871f97fd8d6a15e9df6f42b7f653a91b5c","トンネル":"558ae1f53f7fbe9a94075aa2ed8ba0c28c548a50d00e98f51231cc127b02a734","バイオリン":"50a3d64b6415c24e19500c4062a0a761d4b8660bb8735895b47afbad6fb42e75","はさみ":"f1c313d4b84c50ccfe4d6ca5d856b58b8d9200b081b75fdd8c918810de8a8d9c","橋":"c6ee9623f0310a2daa5aeea16317f2d05d28a3a50a88306c29ab97e27bcfbeda","旗":"6696b4cc2f8d2746e7f1f968a5e7fc1311639a04df225e795b6a4008d456bea8","花輪":"9dcf01cbd9a5fd58b0482ab20e41479d0f066e2a40f2c3737e29f1cbee84cae6","ひも":"58d2efd7b3f137ba28aa36c783eed054e881c6456cdf0a39a7ab0894969bcac0","フィルム":"0a6c81c19e52504155b25317721491b859428e9e05066dcd4b1ab3168b336eb8","幕":"4ede1ddfcdacae9f2e17054ae53b25e921bafccd0e4206f423d3635e1c68ff26","ようかん":"f3b9a821201d72818428ccb65d12602ee0d867f3b2945dfe91bc5d49b685bf4b","ちょうちん":"e2f4cac5fb8f763bde5f8959f85131f2e18a1f2a4b31dd0ac68a3154c58411fc","たんす":"c49199179560ba248da83d8efa299730c2005b9864fca5f30fa9485d9ae4c7c8","はがき":"647c9bd8ae4871e0f0347d607455df091aaaf3d91efb5cc07a653b19fa694085","紙巻きたばこ":"981cf49e46e1d117c6bce6e4fd608146122e329e648d18fa4f35846986652071","紙":"95c304d0525365b6d5e637093cc1ae16f15d36ca9dbb3307deff3b1545279e71","折り紙":"64f3c7b872f4c7f9fc0efaffae4fb929c1974127582e54a5f26ef4c5b856b578","皿":"6060a7cb954d2e3031779a3ed37fe163b2fbebde1484d5dcb575ed21f3e67a98","切手":"822d3f7f7da8ba4bfd67b9f5582f88a184604addf3a4e55cb37c454a42aa04a8","葉":"48022a29b42ce82e1d8810a334eaf49f5780e1779823a4c2340bbd440c966dec","ハンカチ":"7fb971d413ac9cae17b730a0d21987ccb4196566db6f07e3d838454988af28da","切った食パン":"ff9681dc05cfca04f9490541313fd462752f401873103a056371b43157e70884","カーテン":"5634c8f1f0cde001a419143a92901edd7c5821f52ccef2e1db8c520c8b78608a","絵画":"a3f835d07360dff70e0a25c2ecff3543b3dc1382ef35690338239070f4231e33","鏡":"b53a39f137923f0c2de434b9d8cd5101fad490280f283fc81ca5737cabc50a2c","笠":"b32aad2b0922259319d140c96854763a7d02b85f16ce821e62da24369d1fffcd","書類":"8b02cb233939bb938821cdeae2070f8e5e582c47ee0b6dd72c3979bca22e82e4","シャツ":"c7caaa76ad2c5b00429f775ef495d88bfca0ced269a56cc75d6de6a14e465fee","すだれ":"a4ee75c878b77cae481e380163d597ce3a018d7807cce9d9b529bebb339d55ca","田んぼ":"9515b96f86eb86f94071f0c1d261072f3268aa10accd8780d0edede837de5a37","畳":"fa4a954279fc032dbebfc20b9c0f42739f1e4e43f569afb3fc375abbb2754784","短冊":"2c57fa6e3c2259fdfa5634de95676061ee9141f129f76162d3ae24eae9d9c573","海苔":"7fcbdca1803074ff8f0905766e52e51c1679a21784bf1fd98b542b540e2924c8","干物":"dd1286e56a0dd652842738730856af63673e5597cd62730b11b786570845e148","布団":"b1ed20a54975ae8459e1899b5c7180fba32d1eb2681b2156f0044788a540653f","ざるそば":"3a3ba0e350f75624e6d8656bb6373cfa8bd31ac6ef3de4eef7fc665419a97d2c","ノート":"707c3b3f1fbd516db7b070f9498bc11a85590ebc1ad834ae609a689ed9ffd47a","自転車":"bc493f64803adc37b0793758f65a755a67c365f65011d9be1e31197f1fee5bb7","自動車":"7b67bb14a0a2f82a9f0c5e9acfae326c52e3e81f04cab58fa3ee05650ff5f0f0","テレビ":"09606bdf45876c706818353a16963d176b9638dfdfc1333ebefeb5e4870a37c6","冷蔵庫":"a5800213630e6bf36d97ce90735d94d104f59162475d03c4bdb7ea483f41050f","ピアノ":"e4aee15909e5eddcb54041f3f8d768de93dabac8fd162d0789a1a2610fa90914","エレベーター":"c38a1c708e8c8dd7355bb0ef7caa01ed3917a6fc9efefce21deae5aa52bbace7","カメラ":"21d6265aa8ac987b74f8bbbcecd114e60c4f74b166b9c4f7fd9f4c4331a4a0dd","そろばん":"21c2c77face12904cd3d9874b63e20faccb591ee865fb5fac6eb72bff37532b7","机":"1764a632ae3bd0b01ced021e65f149cc9e3014a05ed43ee3c0087e3b50ed24dc","電話機":"7e8fa7ac181a50e8ba0c39fe3a62f791027a240f6f33b3b4119c2e45e3d4e551","ベッド":"a033a144f98fbfa5b0868b5b7c270c77cdf3ba487478ea9b2d651a54225861de","段ボール":"6ba1148796ee3ac76525c7c70d770f510c1f7b6c45537465f99841d80c7f7773","袋入り野菜":"bf4711411857939709bb6375a7951e5f3797c4745f2cfde07f74f5d4f5624c5c","ほうれん草":"9b8e2ce11ea65d75c56cdb7c9af933e67d0938549540ed3c68161b7473e7aae6","薪":"cf940515d5dc2d5d9f5a70bf735a72c3b4fa9e0691bd6b2631f5afac8db06630","線香":"d8564618f025a0815098858940b76f45de87c709c08481ebe317265d037ca41a","乾麺":"c754473beff3ea93ecd7a441fffab4898e677ad994e831f50c7638f3b76efee9","手袋":"fba61c7ab6f1f23f22b7a520d9128fa2675914587fc8d33640346f73067bf85c","数珠":"fa4b3b7af6e5dfa3c5e0487f856ceaf4dedf9288eea1c4bc1793a3be91e554ed","洋服":"aca8976e0247a80c401344603244ec52b7f9eaa95f3e0abe2ec5d9fe5014ae0e","対の置物":"547d115699474eaa935fab6fac7b726afd756357aa892e1fb867a4570e2ce141","左右の像":"0b5e45b3cb6fecf7465753a7a1f2fff59d3323b13dccdb16edf7e58ff7335a7a","スツール":"4734c8be22f365bdaa4cbc45d9f9bc7d49a03afdea77d00b858190147421007d","グラウンド":"b97a317c6dfe08449c4af07f6eef778a715b1406264f1c93adc03f0aa682dec4","碁盤":"f202f74b18d35619f5e77c1061005695a8cc60f714bf46ddb409e99feecbd61b","琴":"a5a76ae571728d6679e566b9e87a76c77b945dc3c55d7448eaeb667d3eafce98","将棋盤":"575f99155a568ca120fa775e06e052efd7e7d46ef271f80a3f2a7947b44a2dc9","硯":"32919c903759eeffa31a49cc620fd896306cf27022f4b523f16ded7822f6cd7d","太鼓":"39e6ac4614b9a5443da30a3dc7696a411e4b844b5e92978b3250980b455b9c97","豆腐":"f40d05c890b3fb5d1d0b0b2b67a756a4395f52c78fb892f00cfdf17981c967bc","三味線":"575b048f853bdf42e22a2b6352892fbde03f76fab3b85438f14009ad724dca68","まな板":"c853c1e9237153d31914b398c5352f017617b4f143c231181474df0d34e8cbc9","テント":"370727e976de2ba8b3bcee3f876f4e89f57cd94e8fef898abb13273efca8c969","蚊帳":"5618609ca6b423025d37eaaa00bcebeef8c47b626e92c6da117c7a2f71e03e96","信号機":"eab8eee73bd1c4319eeb77963f9dbc228120fa999395176ce96544ee4d0a202d","風力発電機":"808d21cb5ac5ffbecf85abbc0d4b58ea1440b0afaabc746c2ad3f491aec5c372","飛行機":"82c59217a0b3ff78f4dbf6e62ed0046361af8a7ccb67b845de48d8d84463e7e1","花":"e420f475f097ebfd890839a74abb58d5c95ba491c9d3ab256fd334acfdcf74da","車輪":"100f0d4f2cca214e6d8c535dbc48dd3e021fae4c25879355d1bca10aa7f8a02e","猫":"4c75206c33dd4d5cce975a724b751b3fe2d173c7027d661a040b41cf44b300b3","犬":"65de2b549906e91182f47e0374ed36b57c7d5ab09b16d9c937ccf3826b0bada0","メダカ":"5bdcb8ef43b95ca8110380c4aabd94e38e85af9391519941042afb3d7659a87b","金魚":"7fa0d07a786639f9a0b7d5f991ba0a9a91265dfe49f42f73f348717c0ce702cc","アリ":"4bf73f842684fb8fc27c90860bf6746af8c5d09492fdba8d62402252b32e3434","カブトムシ":"f157508f3c61cb97849a4b52d5e91ef0c5119bfcc1b2f6610300b480944986a5","カエル":"2345080868b2f7a3289d6ecce8b4997e305efa34ede44772bb1b8df12d3dcdbe","ヘビ":"480532e44179a16b02a95b50bdb00e7731fb66d96027b742d326d9db7eaa8176","イカ":"df078dd2f5fe5f88a3827b432ce23b0713304121cc535283394af8e277400207","タコ":"c4e909055cac057737f671e4ccef68addcc46f6b4bb51bacf3b67046562900f5","魚":"431b47e9f588326b9113611f95ee1beecc2d842082f6c9b4d366c345e85648e9","ウサギ":"1f6297b4ac89883885ead300480b47e962ad0f4e68f04f02ae56b38d54213953","馬":"f2f6944441f7e16613f8e8c312e006f36b38434b19bc0920a1f73b26a9e60c3e","カニ":"755fa05f197e3d811a813e383d1c6b99977d7c6203d2385a8df7c94c197b8cc7","ゾウ":"1d9b7e99884ca7a1f360b02800cd3c79a6656b0fac625bd5522d6608e5fdd78e","牛":"b170dd5918a43f5ae5f23be96713d2aa44749fef296dab685a7b2e26900c1677","キリン":"04e27aaa91f8f348a5a94f33573339ce6aa836a761a4ab44c02984e881b285fc","ライオン":"a3c508f4515d679a042038eb2ccb6d01ceb04c4dee5c449df5c9503bb9a5bdea","クジラ":"c1664f5792a689897fc5498c4a9a3b53b9225ae87f8e42485feba1893a319d2b","イルカ":"a78b081c5378bc043679b5dd810037b3c25716e5e96c7be2105acadf457c2326","スズメ":"bc78744c9035a7036a8e2b3e5d1456efc755bf285d31d3f8da7f3b3ad15f6383","ニワトリ":"63219959d131885746ac14cb43e9edcf865e0f2aa3b199c95b348132c41899ff","ハト":"55e78f0bf310cabdac7d2c686232921163aa4a3e2f029269f0e2aa390977d564","フクロウ":"94e8ff11ba88c3144f51702033097a46b9de534f9d4c6196c98aa6f9f3bb9fd8","ペンギン":"21de1af28ce693a5d25b81939a5d81bb11234c28e24508be5a021ef897b08952","エビ":"a4016ecfdd4160e1bc10f29878e88fd3e9b2b5e78eab5834ef7d5a2ee6e89701","鳥の群れ":"93d9b8810f407ea27d4aab6566c20ad9c4d31c0d9dc1a302c9ae2fadee333489","魚の群れ":"f8ae657162cdc8d33b7d8bfc174bd910e40dc6fdc4630caa8fd656edd5ad5c18","羊の群れ":"4777a19e061dbb6f2ad06ecd3963a0acf326435c0efa0592a8e1cd0d9e72d9c0","苗":"3f81411391a34a5ecedb48c38d6c08fccf6112cea4f441c9eb5566e29a423509","野菜の苗":"f736182683b1095b0ccfedb815a2a9ca4b34fc361c7af7d8a787e8cac485ea24","草花":"1928cfb1a10c93f9c165719e4b800eb4de62999682fd7606635e53e2af711fb3","植木":"40e83a41444bdbcb6b42f2e3f5cee8c2abd04153264bc5c3ab3eb26057ec8138","水":"113608cb61389ddd3dddddd3d603e2f56bb0ce845dd695854b3c4e100c875d7c","牛乳":"3b3e824acb241c715adf061b40c6d10b4741dfd331bbc41be22e9a346a03be4e","お茶":"4bbeb25f3aa2ebd54f988be3e6459710c5a960889703ca181c4f13ab2f6b18ba","ジュース":"1661161f60c1b1ab50b657a19b2140d8067b829848260235f599dc9b6b81f3a8","ご飯":"beaec2fdd471f4d8cb6ffecfcfb195c1d3485d607335e0e5abca308f80e42405","ラーメン":"676ac1ee2a612386c47fd66c2dd7f1c6b1a3b21dd08ce715e0c867d706e13853","小舟":"b4c5d95a70c6bbae6724069a1bbfe502273081a2a41ee930a65db0b7139cbaec","カレー":"e068621e76e6ef5a9260d77492df268c0c70a407f989f97be398720bf0a59785","サラダ":"7bd04e2d703604885922d4ac9e12c8f58304734a1ed58b08974cfb8b4ce684bf","盛りつけた料理":"7025981ec3f3ca4e696403f5455634afb69a6abc4e4b4e03c4be3be32c6a97dc","箸":"2d29aa7ee7f564852206d30096dd58b04398704d3f1e605074bb9a71be5ea9fe","配膳された食事":"77a24f3cbb65ddb4ce14fc58c37351173441f24c398ee9b6ce2cb598bc9b2137","ケーキ":"0b538bfe63d2e9ad171844e570870ce8a80a2bad673fbadbb375c8cb76d91d46","刺身":"0f241e668df94523b30fb9a1157c1aaccffede9285be9e00b91839ca0182a288","魚の切り身":"8698ff7ff1e39f5898f6958c9992480fdc7bf3a7638c2a8a4de4cdf677d2d5bd","ハム":"2a05e893fb89031da5adc86668eb86f64ab94527cceb4a6e98228cb4f35b31be","米粒":"88dfccabfac2c0ad68df5ac1da070a44d4f7c2bc95e195602c4218929dcc466a","豆":"c536aa32633fefba154ea84864d52fa4e81d04c14339caf77e4f6aaace8c9fa1","ブドウの実":"b9b4cb99875392f934d8539e5d158c025e5fd4591fc3ea420c79c9f79e2a82dd","砂糖の粒":"6e9df8d9b19d42e4fb65e271a1bc08ee78227d73391479317b34670ca04e4cfb","あめ":"32d01d597a5a6df073d65dd323f7cb190af85e5d68143bcef3ae3f8f62dae9da","種":"e0561f675297ea16fa2565f6dfba9490ecd93b52b68a096279a351f883d2756c","錠剤":"a2f640e1fe857f3eb93c5ceb5ef7b6ced3dd78bbd685eda3cf702c1823f1b259","ブドウ":"b321549da69fb43685b5accbc81389a26dfdae9804efc6e6c42eb6c910fda277","キャベツ":"1d61c09066cfdaf19fface061eb1f8cd842620bc6557839ff4195c3c42639c84","レタス":"1862a11f2b1d3df89cab5af944196f62d5f512e5b047356a61da28280268e6cc","スイカ":"ebe51aee54b97f08ea66f3e4948bb265a5de496fd237e5621395ca5d9106950f","食パン":"2ed68dac17dacc1a6674b011e4edff5ea0a4c3477cfd15b992a6ed8a2117cf5c","ジャム瓶":"3c4de747d55eb99048bc83574707177354e817646a38225dd2b80bb3fcf272c7","瓶入り牛乳":"b47afc9aff2517861f55ff56b08a07be8da6189fc6e3c7461a81927346ab8a7a","水滴":"0bfe074f109312274808eaea747cd32adc1ddf5e52e99858ca8c98bf475399ff","液体のしずく":"979918a837ec97cdb20978854e01ecf3efe25b98856602160933701ac08a33da","団子":"5e4c85d6ab770f066893c5e948005dc55f2a44c79bbd9953ca460c3abaddb620","串揚げ":"edfdb2a4812f96b1a4a29296d456937f4939c8685a54a393c91c501d9fc11e6d","米":"a33d7bc0b598294d86410afe81594b20d53b453c16d54c29453ea4dc916b7e53","弁当":"54f7ce00346688a48baf3cdfe11ea796d7b4d36de3ee97ef6f6802a0a373995a","上着":"fc6bb1a8eebaa2f29041b00586527a82c0f0949759693b379d511aa68e42d91d","靴":"73024e9bd8ae0f4963784134b0c423c16fe6b69b9578f0a4d465cd61ca77c8b5","靴下":"27ce68325bea70f7ce45571cf83b80e10681fa3919490f0882fe5695c5b8b843","スリッパ":"82d62ceb8fdd511e8a675a96ef9ee9238ba45a39a7d974c67bf90075bbf50912","草履":"c61533b635c73b642c90c4b982083fc9f7923eb6c7ae30dfbe334020fecaad1c","履物":"269a8448a7fcd6951959f388797cee0dc6cf42ef57079b8fc4c761d3485c7bec","電車の車両":"3e48d21260294f263c54aaca1caec90eee40cd89f4106678d2891a4f6c2e9809","貨車":"a5eea21388147ec933f29cb0af2ae0bf4900530e21d2d10850752150974dda2a","客車":"3abba04bc9a9c2b29d2d9e2bbe6551d4588a7a26ff2db373d7ce8247b1182bce","ボート":"a83c8688ef07718fa0f9b7783e7b862c6fe8c402a5f5cd688992019d1568489c","手こぎ舟":"e60ee23ca063a718725bdcc735eb45d26fe2e4dfd711aab7755b897202661e31","住宅":"a24dd7cc4a6dbb606502bc222c2f515fef7c29fd07032e56535bf5cd62e795ae","倉庫":"d56fa4bdc3d6b7b0ee70995979f949cd038e11b48ee8e6422f14f2c231c9aa82","集合住宅の住戸":"1c310b38e9bce0e2105b4f9f3c8bef538fcd3e825ebe0a3656a29cc395734c11","会議室":"f05d4c7503fd4dc13bbbdab8dcf69b885929bc047aa8d664e2fb318a6856a403","神社":"316a2d60e43f233d6765f443d8bd005d08434aba3cf91a61ea3875f424907265","茶わん":"ace9937cf23aa136d490e8288c7421105d55e2235474ee2132eed5b935a5b086","汁椀":"15493981a074d9bae0302d7e96a2b1518cdfd892570a4937b2b00ef51248f56e","食事用の膳":"fd86a4cc930df99308f83fe5814cf6d9a6bac230929389923c09632dbb3f80bc","壺":"cb459e30a51dabfeb75816c05f41abaf2f3262b81a699d01f4b423f2d25c5203","山":"505f981ae97849f7ff429582418185e84690f0393e8e3412874127c7fb1447da","滝":"7dce1f890bdbed6ed6911e2ecceda97b25ee8cec7e1f126d3254121871b4a3b2","光の筋":"14406719e96b76b32bdb6f485a8652507cb31647f9a9ca4e3b78e4f5ce7d05af","川の流れ":"0f3615c142c87ed52b8f7d1f8fceb8f41bf71650a156222074a03be7c04cf33c","重ねた布団":"3a0b232bd8af448af2a874a4686e683b9b259d06713fffe3d8e70cfeb1dfe31e","重ねた器":"74f6a8872246e3be66282b262b65bc4b73736c34cf0d567f9a942cde209d8b69","蔵":"271c8c1e4e4d19dc28fe132e934961035b6dafce4fea7b987a2a84171511b95a","土蔵":"c936eb2cf932395d38456e60a071be35c72d992edc106e143a588a8bd1ff89fc","たらこ":"0e390ce31037b7392dc0b9896bb2b5064eef9d7ba784fd19644de6fdcf6dac5a","明太子":"a0f883706e065415f8e61f628cc3d90fed5323905878cd15078e3941b3e13bac","鉄橋":"73d422062d1f635e61185d6d832bfb42f826dd6b7bfba268994d50ad97024ae0","陸橋":"90046494c670ef6daf54b5d7eab1ac66e40fe3fd8c555eb13e2a3bdec1dee755","病床":"3d5c709b8eed940b7f56650eac414448ce17703bb6933d3c7d7bc14ea91031d2","和室":"b8fc2e06b1374ce009322f419b029bb6c9242c67bad7117e0a5d6db69af7a195","薪の束":"cdf6e428df2e8edef03a659e6a0acbe029fc25559397800a740a4385fd354ea8","山の峰":"8d8cb2d0fb484a583f5dd7e518236bb19a28472dd145dba0529e84149f4ef1e6","峰々":"1abd000403ed5bf5edc6b1b96cf5cd60e76fe1f83d32f8e3617b7dd12ab50ef4","山岳":"d522186ad68e04bd6b5a0b6bf070e6f395ddf746c6020202309e476f45dfda73","一人分の食事":"3a9b5b2f2cb776770d4c31f41df5e6d9a800bad851b88d4936b2f1077de6151b"});
 const atlasKinds=Object.freeze([["photo","ほんものの 写真"],["art","イラスト"],["scene","ばめん・資料"],["diagram","まなびの図"],["text","ことばの例"]]);
 let atlasRoute="",atlasLimit=24;
 function atlasPhoto(name){
  const p=photoOf(name);
  return p&&Object.hasOwn(atlasPhotoHashes,name)&&p.sha256===atlasPhotoHashes[name]&&p.visualReview==="passed"&&p.verification==="commons-api-and-reviewed-source"&&(!p.additionalRightsReview||p.additionalRightsReview.status==="passed")?p:null;
 }
 function atlasItems(kind){
  return [...objectCounters.keys()].filter(name=>kind==="photo"||kind==="scene"?atlasPhoto(name)?.kind===kind:kind==="art"?objectIllustrationInfo.has(name):kind==="diagram"?!!diagramOf(name):kind==="text"?!!textOf(name):false);
 }
 function atlasCard(name,kind){
  const img=kind==="art"?illustrationThumb(name,true):kind==="diagram"?'<span class="object-thumb object-thumb-diagram object-thumb-large">'+window.exampleDiagram(name,true)+'</span>':kind==="text"?'<span class="object-thumb object-thumb-text object-thumb-large">'+window.exampleText(name,true)+'</span>':exampleThumb(name,true,false);
  const labels=objectCounters.get(name)||[],tag=atlasKinds.find(x=>x[0]===kind)[1];
  return '<a class="atlas-card" data-atlas-name="'+esc(name)+'" href="'+objectLink(name)+'" aria-label="'+esc(name+'の 数え方を みる')+'">'+img+'<strong>'+exRub(name)+'</strong><small>'+tag+'</small><span class="object-card-counters">'+labels.slice(0,3).map(label=>'<span>'+counter(label)+'</span>').join("")+'</span>'+(labels.length>3?'<small>ほか '+(labels.length-3)+'種類</small>':'')+'</a>';
 }
 function atlasPage(hash){
  const parts=hash.split("/"),kind=parts.length===1?"photo":parts[1];
  if(parts.length>2||!atlasKinds.some(x=>x[0]===kind))return '<h1>ずかんが みつからないよ</h1><a class="primary" href="#visual-book">えで さがす ずかんへ</a>';
  if(atlasRoute!==hash){atlasRoute=hash;atlasLimit=24}
  const items=atlasItems(kind),visible=items.slice(0,atlasLimit);
  const desc=kind==="photo"?"ほんものの 写真から ものを みつけよう。":kind==="art"?"生成イラストの 例だよ。写真とは ちがうよ。":kind==="scene"?"場面や 資料の 画像を みてみよう。":kind==="diagram"?"数え方を 説明するための 図だよ。":"ことばで 数え方の 例を みてみよう。";
  return '<section class="atlas-page"><a class="breadcrumb" href="#book">← 数え方ずかんへ</a><h1>えで さがす ずかん</h1><p class="pageintro">しゃしんや えを えらんで、ものの 数え方を しらべよう。</p><nav class="atlas-tabs" aria-label="教材の しゅるい">'+atlasKinds.map(([id,title])=>'<a class="minor atlas-tab" href="#visual-book/'+id+'" '+(kind===id?'aria-current="page"':'')+'><strong>'+title+'</strong><small>'+atlasItems(id).length+'種類</small></a>').join("")+'</nav><p>'+desc+'</p><p class="small muted">同じ ものが べつの 種類にも あるよ。画像の 数や 量は 採点に つかわないよ。</p><p class="countline" role="status">'+visible.length+' / '+items.length+' 種類</p><div class="atlas-grid">'+visible.map(name=>atlasCard(name,kind)).join("")+'</div>'+(visible.length<items.length?'<button type="button" class="minor atlas-more" id="atlasMore">もっと みる（'+visible.length+' / '+items.length+'）</button>':'')+(!items.length?'<p>この しゅるいは まだ じゅんび中だよ。</p>':'')+'<p class="small muted">'+(kind==="photo"||kind==="scene"?'<a href="#photo-credits">写真・資料の 出典と 利用条件</a>':'')+'</p></section>';
 }
 const atlasEntry=()=>'<a class="minor atlas-entry" href="#visual-book">しゃしん・えから さがす →</a>';

let listOpen=false,bookTop=null;
function rememberBook(){
 const list=document.querySelector(".counter-list");
 if(typeof list?.open==="boolean")listOpen=list.open;
 bookTop=window.scrollY||0;
}
document.addEventListener("toggle",e=>{if(e.target.matches?.(".counter-list"))listOpen=e.target.open},true);
function book(){return '<div class="book-browse"><h1>かぞえかたずかん</h1><div id="quickObjects"></div><div class="filterbar"><label class="search"><span aria-hidden="true">⌕</span><input id="search" type="search" placeholder="れい：ねこ、くるま、本" aria-label="ものの なまえで さがす" value="'+esc(search)+'"></label><button class="minor" id="clearSearch">けす</button></div>'+atlasEntry()+'<div class="book-mode-switch" aria-label="さがしかた">'+bookModes.map(([id,label])=>'<button type="button" class="book-mode" data-book-mode="'+id+'" aria-pressed="'+(bookMode===id)+'">'+label+'</button>').join("")+'</div><div class="filters" aria-label="分類">'+cats.map(c=>'<button class="chip" data-filter="'+esc(c)+'" aria-pressed="'+(filter===c)+'">'+esc(c)+'</button>').join("")+'</div>'+galleryToggle()+'<div id="bookResults"></div><p class="book-bottom-link"><a class="minor book-lab-link" href="#reading">1〜10の よみかたを ためす →</a></p></div>'}
const matchesExample=(x,term)=>{const tokens=searchTokens(term);return tokens.length>0&&tokens.every(t=>objectSearchKeys(x).some(k=>k.includes(t)))};
function matchingObjects(term,includeAll=false){
 const tokens=searchTokens(term);if(!tokens.length&&!includeAll)return [];
 const q=tokens.join(""),rank=name=>{const keys=objectSearchKeys(name);return keys.some(k=>k===q)?0:keys.some(k=>k.startsWith(q))?1:2};
 const list=[...objectCounters].filter(([name,labels])=>(!tokens.length||matchesExample(name,term))&&(filter==="すべて"||labels.some(label=>by[label].category===filter))).map(([name])=>name);
 return artFirst(tokens.length?list.sort((a,b)=>rank(a)-rank(b)):list);
}
function bookResults(){
 const target=document.querySelector("#bookResults");if(!target)return;
 const term=search.trim(),hasTerm=searchTokens(term).length>0,showObjects=bookMode!=="counters",showCounters=bookMode!=="objects";
 const items=showCounters?D.filter(d=>(filter==="すべて"||d.category===filter)&&matches(d,term)):[];
 const objects=showObjects?matchingObjects(term,bookMode==="objects"):[];
 const quickSection=bookMode==="all"&&!hasTerm&&filter==="すべて"?'<section class="quick-object-section" aria-label="みぢかなもの"><h2>どれを かぞえる？</h2><div class="example-photo-grid quick-object-grid'+galleryClass()+'">'+artFirst(quickObjects).map(name=>exampleCard(name,"",false)).join("")+'</div><button type="button" class="minor book-browse-all" data-book-mode="objects">ものを もっと さがす →</button></section>':"";
 const quickTarget=document.querySelector("#quickObjects");
 if(quickTarget.innerHTML!==quickSection)quickTarget.innerHTML=quickSection;
 const visible=objects.slice(0,objectLimit);
 const objectSection=objects.length?'<section class="object-search-results" aria-label="ものの名前の検索結果"><h2>ものから さがす <span class="search-result-number">'+objects.length+'件</span></h2><div class="example-list example-photo-grid'+galleryClass()+'">'+visible.map(name=>exampleCard(name,"",true)).join("")+'</div>'+(visible.length<objects.length?'<button type="button" class="minor book-more" id="moreObjects">もっと みる（'+visible.length+' / '+objects.length+'）</button>':"")+'</section>':"";
 const heading=(hasTerm||quickSection)&&items.length?'<h2 class="counter-search-heading">数え方から さがす <span class="search-result-number">'+items.length+'種類</span></h2>':"";
 // Sort a copy, leaving the original numbering and the dictionary data intact.
 const pictured=d=>Object.hasOwn(counterImages,d.label)?window.hasGeneratedArt(counterImages[d.label]):
  window.hasGeneratedArt(d.art)&&(d.art!=="house"||houseArtLabels.has(d.examples[0]));
 items.sort((a,b)=>Number(pictured(b))-Number(pictured(a)));
 const counters=items.length?'<div class="bookgrid">'+items.map(d=>'<a class="entry" href="'+jump(d.label)+'" aria-label="'+esc(d.label+"（"+d.kana+"）")+'">'+counterPicture(d)+'<div class="entry-body"><span class="index-number">NO. '+String(by[d.label].id).padStart(2,"0")+(seen.includes(d.label)?"　✓":"")+(d.advanced?"　むずかしい":"")+'</span><span class="kanji">'+esc(displayLabel(d.label))+'</span><span class="yomi">'+esc(d.kana)+(d.displayLabel?'（'+esc(d.label.split('（')[1]||''):'')+'</span><span class="examples">'+[...d.examples].sort((x,y)=>Number(matchesExample(y,term))-Number(matchesExample(x,term))).slice(0,3).map(exRub).join("・")+'</span></div></a>').join("")+'</div>':"";
 const status=bookMode==="objects"?'もの '+objects.length+' / '+objectCounters.size+' 種類':(hasTerm&&showObjects?'もの '+objects.length+'件　・　数え方 ':"")+items.length+' / '+D.length+' 種類';
 target.innerHTML='<div class="countline" role="status">'+status+'　・　見た図鑑 '+seen.length+' 種類</div>'+objectSection+(objectSection.includes('class="object-photo"')?'<a class="minor" href="#photo-credits">写真の 出典</a>':'')+(quickSection?'<details class="more-play counter-list"'+(listOpen?' open':'')+'><summary>かぞえかたを ぜんぶ みる</summary>'+counters+'</details>':heading+counters)+(!objects.length&&!items.length?'<div class="empty">見つからなかったよ。別のことばでさがしてね。</div>':"");
}
const plainNums=["いち","に","さん","よん","ご","ろく","なな","はち","きゅう","じゅう"];
function detail(label,study=null){const d=by[label];if(!d)return '<p>この数え方は見つかりませんでした。</p><a class="primary" href="#book">ずかんへ</a>';if(!study&&!seen.includes(label)){seen.push(label);save("kazoekata-seen-v1",seen)}const related=[...new Set(comparisons.filter(c=>c.scenes.some(s=>s.label===label)).flatMap(c=>c.scenes.map(s=>s.label)))].filter(x=>x!==label),id=d.id;return '<a class="breadcrumb'+(study?" review-study-return":"")+'" href="'+(study?studyLink(study.level,study.q.id):"#book")+'">'+(study?"← みなおしカードへ":"← ずかんへ")+'</a>'+studyBrowseNote(study)+(session?'<a class="minor" href="#play">クイズに戻る</a>':'')+'<article class="detail"><div class="detail-head">'+counterPicture(d)+'<div><div class="eyebrow">NO. '+String(id).padStart(2,"0")+' / '+esc(d.category)+'</div><h1>'+esc(d.label)+'</h1><span class="yomi">'+esc(d.kana)+'</span>'+(d.aliases?.length?'<p class="small muted">ほかの 書き方：'+d.aliases.map(esc).join('・')+'</p>':'')+'<p>'+esc(d.description)+'</p>'+speechButton(d.readings[0].split("/")[0])+'</div></div>'+(!study&&labLabels.includes(label)?'<div class="entry-reading-actions"><a class="minor" href="'+labLink(label)+'">1〜10の よみかたを ためす →</a><a class="primary" href="'+labPracticeLink(label)+'">この かぞえかたを 3もん れんしゅう →</a></div>':'')+'<div class="section-head"><h2>こんな物を数えるよ</h2></div><p class="small muted example-hint">えや なまえを おしてね。</p>'+galleryToggle()+'<div class="example-list example-photo-grid'+galleryClass()+'">'+artFirst(d.examples).map(x=>exampleCard(x,label,false,study)).join("")+'</div><h2>'+(d.rareReadings?'よく つかう よみかた':'1から10までの よみかた')+'</h2><p class="small muted">すうじを おして、よみかたを きこう。</p><div class="readinggrid">'+d.readings.map((s,i)=>{const [main,...alt]=s.split("/"),changed=main!==plainNums[i]+d.kana;return '<button class="readcard '+(changed?"changed":"")+'" data-say="'+esc(main)+'" aria-label="'+esc((i+1)+displayLabel(label)+" "+main)+'"><b>'+(i+1)+(label==="つ"&&i===9?"":esc(displayLabel(label)))+'</b><span>'+esc(main)+'</span>'+(changed?'<span class="change-mark">音のへんか</span>':'')+(alt.length?'<span class="alternate">'+alt.map(esc).join(" / ")+'</span>':'')+'</button>'}).join("")+'</div><p class="subtle-note">※ '+(d.rareReadings?'よく つかう よみかたの れいだよ。':'よく つかう よみかただよ。')+'地域・場面によって別の読み方もあります。読み上げは端末の日本語音声に対応している場合に使えます。</p>'+(related.length?'<h2>いっしょにくらべてみよう</h2><div class="related">'+related.map(x=>'<a href="'+jump(x)+'">'+counter(x)+'</a>').join("")+'<a href="#compare">くらべて みる →</a></div>':'')+'<div class="quizactions">'+(id>1?'<a class="minor" href="'+jump(D[id-2].label)+'">← 前</a>':'')+(id<D.length?'<a class="minor" href="'+jump(D[id].label)+'">次 →</a>':'')+'</div></article>'}
// Comparison practice is separate from discovery and the existing quiz record.
const GAME_KEY="kazoekata-compare-game-v1";
const gameGroups=Object.freeze([{"name":"たべもの・生きもの","themes":[0,1,2,3,10,11,12,13,20,23,24,28,34]},{"name":"みぢかな もの・くらし","themes":[4,5,6,14,15,16,21,26]},{"name":"のりもの・まち・人","themes":[7,8,9,17,18,27,30]},{"name":"もっと くわしく","themes":[19,22,25,29,31,32,33]}]);
const gameThemes=Object.freeze(gameGroups.flatMap(g=>g.themes));
// Explicitly reviewed alternative answers; these are not a claim to list every possible Japanese counter.
const gameAlternatives=Object.freeze({"0:0":["尾"],"0:1":["匹"],"6:1":["双"],"6:2":["組"],"11:2":["本"],"17:1":["隻"],"18:0":["名"],"18:1":["人"],"19:0":["羽"],"20:1":["匹"],"21:0":["枚"],"21:1":["着"],"26:0":["葉"],"26:2":["枚"],"27:0":["間"],"27:1":["室"],"31:0":["峰","岳"],"31:2":["座","峰"],"33:0":["躯"],"33:1":["体"],"33:2":["体","躯"],"34:0":["把"],"34:1":["束"]});
const gamePrompts=Object.freeze({"0:0":"生きている 魚の 数え方の れいは？","0:1":"丸ごとの 魚を 数える 言い方の れいは？","6:1":"左右が そろった 手袋の まとまりを 数えるには？","6:2":"左右が そろった 手袋を 数える 言い方は？","8:0":"家や マンションを 建物そのものとして 数えるときは？","8:2":"独立した 住まいを 一つずつ 数えるには？","11:2":"缶に 入った 飲み物を 数える 言い方は？","17:0":"大型の 船に よく つかわれる 数え方は？","18:0":"友達の 人数を 数える 言い方は？","18:1":"受付で 人数を 表す 言い方は？","21:0":"上着などの 服を 数える 言い方は？","21:1":"薄い シャツを 数える 言い方は？","22:0":"絵を 美術の 作品として 数えるには？","22:1":"絵の 作品数ではなく、紙の 数に 注目すると？","25:0":"飲み薬を 一回分の まとまりとして 数える 言い方は？（ことばの 例）","25:1":"粉薬の 包みを 数える 言い方は？（ことばの 例）","25:2":"錠剤の 数を 表す 言い方は？（ことばの 例）","26:1":"郵便物として 送った 数を 表す 言い方は？","26:2":"紙や 写真を 数える 言い方には どんなものが ある？","27:2":"部屋の 数ではなく、畳を もとにした 広さを 表すときは？","29:0":"馬そのものの 数を 表すときは？","29:1":"馬と 騎手を 一組として 数える 言い方は？","30:0":"運航の 回数ではなく、飛行機という 機体を 数えるには？","30:1":"飛行機の 台数ではなく、一回の 運航を 数えるには？","31:0":"山の 数を 表す 言い方の れいは？","31:1":"山頂や 峰に 注目して 数える 言い方は？","31:2":"山岳を 数える 言い方の れいは？","33:2":"仏像を 数える 言い方の れいは？","34:0":"乾麺を まとめた 束を 数える 言い方は？","34:1":"手で 握れる 乾麺の まとまりを 数える 言い方は？"});
function gameAccepted(theme,index){
 const s=comparisons[theme]?.scenes[index];if(!s)return [];
 return [...new Set([s.label,...(gameAlternatives[theme+":"+index]||[])])];
}
// Show both states in the same illustrative style only for reviewed comparison pairs.
// Only matching illustrations replace the original scene drawings.
function gameVisual(t,i){
 const scene=comparisons[t]?.scenes[i],id=sceneArt[t]?.[i];
 if(scene&&id)return '<div class="game-illustration">'+art(id,scene.scene)+'</div>';
 return sceneVisual(t,i);
}
const gameIds=new Set(gameThemes.flatMap(t=>comparisons[t].scenes.map((_,i)=>sceneId(t,i))));
function cleanGameIds(raw){return Array.isArray(raw)?raw.filter(id=>typeof id==="string"&&gameIds.has(id)):[]}
let gameCorrect=new Set(cleanGameIds(load(GAME_KEY,[]))),gameState=null;
function gameOptions(theme,index){
 const accepted=gameAccepted(theme,index),options=[...new Set(comparisons[theme].scenes.map(s=>s.label))];
 if(options.every(label=>accepted.includes(label)))options.push(["秒","円","冊"].find(label=>Object.hasOwn(by,label)&&!options.includes(label)&&!accepted.includes(label)));
 return shuffle(options.filter(Boolean));
}
function gameMenu(){
 const card=t=>{const c=comparisons[t],done=c.scenes.filter((_,i)=>gameCorrect.has(sceneId(t,i))).length;
 return '<a class="game-theme-card" href="#compare-game/'+t+'">'+gameVisual(t,0)+'<strong>'+esc(c.name)+'</strong><span>'+done+' / '+c.scenes.length+' ばめん '+(done===c.scenes.length?'✓':'')+'　ためす →</span></a>'};
 return '<section class="compare-game"><a class="breadcrumb" href="#compare">← くらべる</a><h1>ばめんクイズ</h1><p class="pageintro">えを えらんでね</p><p class="small muted">ふつうの 写真や 生成イラストは ものの れいだよ。画像の 個数を 数える 問題では ないよ。数え方は 一つに 決まらない 場合も あるよ。</p><a class="minor drill-entry" href="#compare-drill">くらべる とっくん（6もん）→</a><p class="small">せいかいしたことのある ばめん '+gameCorrect.size+' / '+gameIds.size+'</p>'+gameGroups.map(group=>'<section class="game-theme-group"><h2>'+esc(group.name)+'</h2><div class="game-theme-grid">'+group.themes.map(card).join("")+'</div></section>').join("")+'</section>';
}
function gamePage(hash){
 if(hash==="compare-game"){gameState=null;return gameMenu()}
 const parts=hash.split("/"),theme=parts.length===2&&/^\d+$/.test(parts[1])?Number(parts[1]):-1;
 if(!gameThemes.includes(theme)){gameState=null;return '<h1>テーマが みつからないよ</h1><a class="primary" href="#compare-game">テーマを えらぶ</a>'}
 if(!gameState||gameState.theme!==theme)gameState={theme,index:0,chosen:null,score:0,options:gameOptions(theme,0)};
 const g=gameState,c=comparisons[theme];
 if(g.index>=c.scenes.length)return '<section class="compare-game"><h1>おつかれさま！</h1><p class="game-result">'+g.score+' / '+c.scenes.length+' もん</p><p>図鑑の かぞえかたの れいを たしかめたね。</p><div class="quick"><button class="primary" id="gameRestart">もういちど</button><a class="minor" href="#compare-game">ほかの テーマ</a><a class="minor" href="#record">きろくを みる</a></div></section>';
 const s=c.scenes[g.index],answered=g.chosen!==null,photo=sceneArt[theme][g.index]?null:scenePhoto(theme,g.index),accepted=gameAccepted(theme,g.index),isRight=label=>accepted.includes(label);
 return '<section class="compare-game"><a class="breadcrumb" href="#compare-game">← テーマを えらぶ</a><h1>'+esc(c.name)+'</h1><p class="game-progress">'+(g.index+1)+' / '+c.scenes.length+' もん</p><div class="game-prompt">'+gameVisual(theme,g.index)+'<h2>'+esc(s.scene)+'</h2><p>'+esc(gamePrompts[theme+":"+g.index]||"ずかんの かぞえかたの れいは どれ？")+'</p>'+(photo?'<p class="small muted">画像は ものの れい。<a href="#photo-credits">出典</a></p>':'')+'</div><div class="game-options">'+g.options.map((label,i)=>'<button class="game-choice'+(answered&&isRight(label)?' game-right':'')+(answered&&g.chosen===label&&!isRight(label)?' game-selected':'')+'" data-game-choice="'+i+'" '+(answered?'disabled':'')+'>'+counter(label)+(answered&&isRight(label)?(label===s.label?'　○ ずかんの れい':'　○ べつの れい'):answered&&g.chosen===label?'　えらんだ こたえ':'')+'</button>').join("")+'</div>'+(answered?'<div class="game-feedback" role="status" tabindex="-1"><strong>'+(g.chosen===s.label?'○ ずかんの れいと おなじ！':isRight(g.chosen)?'○ その かぞえかたも つかえるよ！':'ずかんでは '+counter(s.label)+' と かぞえる れいだよ。')+'</strong><p>'+esc(c.note)+'</p><p class="small muted">ほかの かぞえかたが できる ばあいも あるよ。</p>'+(theme===25?'<p class="small muted">薬は おうちの人や 医師・薬剤師などの 指示に 従おう。これは 数え方の 学習だよ。</p>':'')+speechButton(by[s.label].readings[0].split("/")[0])+'</div><button class="primary" id="gameNext">'+(g.index+1===c.scenes.length?'けっかを みる':'つぎの ばめん →')+'</button>':'')+'</section>';
}
function gameActive(){return gameState&&location.hash==="#compare-game/"+gameState.theme}
function chooseGame(i){
 const g=gameState;
 if(!gameActive()||g.chosen!==null||!Number.isInteger(i)||!g.options[i]||!comparisons[g.theme].scenes[g.index])return;
 g.chosen=g.options[i];
 if(gameAccepted(g.theme,g.index).includes(g.chosen)){
  g.score++;gameCorrect=new Set([...cleanGameIds(load(GAME_KEY,[])),...gameCorrect,sceneId(g.theme,g.index)]);save(GAME_KEY,[...gameCorrect]);
 }
 render(false);document.querySelector(".game-feedback")?.focus({preventScroll:true});
}
function nextGame(){
 if(!gameActive()||gameState.chosen===null||gameState.index>=comparisons[gameState.theme].scenes.length)return;
 gameState.index++;gameState.chosen=null;gameState.options=gameOptions(gameState.theme,gameState.index);render(false);document.querySelector(".game-choice")?.focus({preventScroll:true});
}

 // Phase 84: a short mixed comparison drill, without changing any stored progress.
 const drillThemes=Object.freeze([0,1,2,4,5,7,10,15]);
 let drillRound=null;
 function drillQuestions(items=null){
  const selected=items?.length?shuffle(items):shuffle(drillThemes).slice(0,6).map(theme=>({theme,index:Math.floor(Math.random()*comparisons[theme].scenes.length)}));
  return selected.map(({theme,index})=>({theme,index,options:gameOptions(theme,index)}));
 }
 function makeDrill(items=null){return {questions:drillQuestions(items),index:0,chosen:null,score:0,misses:[],retry:!!items}}
 function drillActive(){return !!drillRound&&location.hash==="#compare-drill/play"}
 function drillPage(hash){
  if(hash==="compare-drill"){drillRound=null;return '<section class="compare-drill"><a class="breadcrumb" href="#compare">← くらべる</a><h1>くらべる とっくん</h1><p class="pageintro">おなじ ものでも、どこに 注目するかで かぞえかたが かわるよ。8つの テーマから 6もんを ためそう。</p><a class="primary drill-start" href="#compare-drill/play">6もん はじめる →</a><div class="drill-themes">'+drillThemes.map(t=>'<article class="drill-theme"><strong>'+esc(comparisons[t].name)+'</strong><span>'+comparisons[t].scenes.map(s=>counter(s.label)).join("・")+'</span></article>').join("")+'</div><p class="small muted">タイマーは ないよ。点数は この れんしゅうの 中だけで、いつもの クイズや きろくは そのままだよ。</p></section>'}
  if(hash!=="compare-drill/play"){drillRound=null;return '<section class="compare-drill"><h1>れんしゅうが みつからないよ</h1><a class="primary" href="#compare-drill">とっくんを えらびなおす</a></section>'}
  if(!drillRound)drillRound=makeDrill();
  const r=drillRound,total=r.questions.length,top='<section class="compare-drill"><a class="breadcrumb" href="#compare-drill">← とっくんへ（はじめから）</a><h1>くらべる とっくん</h1>';
  if(r.index>=total){
   const misses=r.misses.map(({theme,index})=>{const c=comparisons[theme],s=c.scenes[index];return '<li><strong>'+esc(s.scene)+'</strong>：'+counter(s.label)+' <a href="#compare-game/'+theme+'">ばめんクイズで もっと みる →</a></li>'}).join("");
   return top+'<section class="drill-finish" role="status" tabindex="-1"><h2>よく くらべたね！</h2><p class="drill-score game-result">'+r.score+' / '+total+' もん</p>'+(misses?'<h3>もういちど ためす ばめん</h3><ul>'+misses+'</ul>':'<p>ぜんぶ せいかい！ ほかの ばめんも ためしてみよう。</p>')+'</section><div class="drill-actions">'+(misses?'<button class="primary" id="drillRetry">まちがえた '+r.misses.length+'もん だけ →</button>':'')+'<button class="minor" id="drillNew">あたらしい 6もん</button><a class="minor" href="#compare-drill">おわる</a></div></section>';
  }
  const q=r.questions[r.index],c=comparisons[q.theme],s=c.scenes[q.index],accepted=gameAccepted(q.theme,q.index),answered=r.chosen!==null,right=accepted.includes(r.chosen);
  const prompt=gamePrompts[q.theme+":"+q.index]||"この ばめんで、ずかんの かぞえかたの れいは どれ？";
  const choices=q.options.map((label,i)=>'<button type="button" class="game-choice drill-choice'+(answered&&accepted.includes(label)?' game-right':'')+(answered&&r.chosen===label&&!right?' game-selected':'')+'" data-drill-choice="'+i+'" '+(answered?'disabled':'')+'>'+counter(label)+(answered&&accepted.includes(label)?(label===s.label?'　○ れい':'　○ べつの れい'):answered&&r.chosen===label?'　えらんだ こたえ':'')+'</button>').join("");
  const feedback=answered?'<div class="drill-feedback game-feedback" role="status" tabindex="-1"><strong>'+(r.chosen===s.label?'○ せいかい！':right?'○ その かぞえかたも つかえるよ！':'ずかんの れいは '+counter(s.label)+' だよ。')+'</strong><p>'+esc(c.note)+'</p><h3>どこが ちがうかな？</h3><div class="drill-contrast">'+c.scenes.map((item,i)=>'<article class="drill-context'+(i===q.index?' drill-current':'')+'">'+gameVisual(q.theme,i)+'<span>'+esc(item.scene)+'</span><b>1'+(item.label==="つ"?counter("つ"):counter(item.label))+'</b>'+speechButton(by[item.label].readings[0].split("/")[0])+(i===q.index?'<small>いまの もんだい</small>':'')+'</article>').join("")+'</div><p class="small muted">ほかの かぞえかたが できる ばあいも あるよ。</p></div><button class="primary drill-next" id="drillNext">'+(r.index+1===total?'けっかを みる':'つぎの もんだい →')+'</button>':'';
  return top+'<p class="game-progress">'+(r.retry?'もういちど：':'')+(r.index+1)+' / '+total+' もん</p><div class="game-prompt">'+gameVisual(q.theme,q.index)+'<h2 id="drillQuestion" tabindex="-1">'+esc(s.scene)+'</h2><p>'+esc(prompt)+'</p>'+learnerAudio(s.scene+"。"+prompt)+'<p class="small muted">画像は ものの れい。写っている 数を こたえる わけでは ないよ。'+(sceneArt[q.theme][q.index]||!scenePhoto(q.theme,q.index)?'':'<a href="#photo-credits">出典</a>')+'</p></div>'+learnerStep(answered)+'<div class="game-options drill-options">'+choices+'</div>'+feedback+'</section>';
 }
 function chooseDrill(i){
  const r=drillRound,q=r?.questions[r.index];if(!drillActive()||!q||r.chosen!==null||!Number.isInteger(i)||!q.options[i])return;
  r.chosen=q.options[i];if(gameAccepted(q.theme,q.index).includes(r.chosen))r.score++;else r.misses.push({theme:q.theme,index:q.index});
  render(false);document.querySelector(".drill-feedback")?.focus({preventScroll:true});
 }
 function nextDrill(){
  const r=drillRound;if(!drillActive()||r.chosen===null||r.index>=r.questions.length)return;
  r.index++;r.chosen=null;render(false);document.querySelector(r.index>=r.questions.length?".drill-finish":"#drillQuestion")?.focus({preventScroll:true});
 }
 function restartDrill(retry){
  const r=drillRound;if(!drillActive()||r.index<r.questions.length||(retry&&!r.misses.length))return;
  drillRound=makeDrill(retry?r.misses:null);render(false);document.querySelector(".drill-choice")?.focus({preventScroll:true});
 }

let flipItem=null,flipRoute="";
function tryPair(quiz=false){
  const fruit=quiz?"バナナ":"ぶどう";
  const items=quiz?[["banana","いっぽん","本"],["bananaBunch","ひとふさ","房"]]:[["grapeSingle","ひとつぶ","粒"],["grapes","ひとふさ","房"]];
  const current=items[flipItem];
  const title=quiz?'「ひとふさ」は どっち？':'ぶどうを タッチ！';
  const response=!quiz||!current?"":flipItem===0?'つながった ほうは？':'そう！ ひとふさ！';
  return '<section class="flip-demo"><h1>'+title+(quiz?' <button class="minor hear-prompt" data-say="ひとふさは どっち？" aria-label="もんだいを きく">🔊</button>':'')+'</h1><div class="flip-picks">'+
    items.map(([key,name],i)=>'<button class="count-piece" data-flip-item="'+i+'" aria-pressed="'+(flipItem===i)+'" aria-label="'+(i?'つながった ':'ひとつだけの ')+fruit+'">'+art(key,fruit)+'</button>').join("")+
    '</div><div class="count-feedback" role="status">'+(current?'<div class="count-read"><b>1'+current[2]+'</b> '+current[1]+speechButton(current[1])+'</div>'+(response?'<b>'+response+'</b>':''):'')+'</div></section>';
}
function compare(){
 const priority=[0,1,2,4,5,7];
 return tryPair()+'<a class="primary game-entry" href="#compare-game">ばめんクイズで ためす →</a><a class="minor drill-entry" href="#compare-drill">くらべる とっくん（6もん）→</a><section class="scene-start"><h2>ばめんチェンジ</h2><p>ほかの えも ためそう</p><div class="scene-theme-grid">'+priority.map(t=>'<a class="scene-theme-card" href="'+sceneLink(t)+'">'+sceneVisual(t,0)+'<span>'+esc(comparisons[t].name)+'</span><small>'+comparisons[t].scenes.filter((_,i)=>discovered.has(sceneId(t,i))).length+' / '+comparisons[t].scenes.length+' ✓　ためす →</small></a>').join("")+'</div>'+compareProgress()+'</section><details class="more-play"><summary>もっと くらべる</summary><div class="comparegrid">'+comparisons.map(compareCard).join("")+'</div></details>';
}
const PRACTICE_COUNTS=Object.freeze([3,5,10]);
function shortPracticeMenu(){return '<section class="short-practice"><h2>ちょこっと れんしゅう</h2><p class="pageintro">3もん・5もんから えらべるよ。10もんの チャレンジは 上から はじめよう。</p>'+[1,2,3].map(l=>'<div class="short-practice-row"><strong>'+rub(levels[l].name,levels[l].kana)+'</strong><div class="short-practice-buttons">'+[3,5].map(n=>'<button type="button" class="minor short-practice-button" data-start="'+l+'" data-count="'+n+'" aria-label="'+esc(levels[l].kana)+' '+n+'もん">'+n+'もん</button>').join("")+'</div></div>').join("")+'<p class="small muted">10もんで 名人を めざそう。</p></section>'}
function quizMenu(){if(simpleMode)return simpleQuizMenu();return (session?'<h1>クイズ</h1>'+resumeLink():tryPair(true)+'<button class="primary quick-quiz" data-start="1" data-count="3">3もん やってみる →</button>')+reviewLink()+'<div class="levels">'+[1,2,3].map(l=>{const v=levels[l];return '<button class="level level-action" data-start="'+l+'">'+art(v.art,v.title)+'<div class="level-copy"><span class="levelno">'+rub(v.name,v.kana)+'</span><span class="level-title">'+esc(v.title)+'</span><span class="level-desc">'+esc(v.desc)+'</span><small>いちばん よかった きろく '+best(l)+' / 10</small></div><span class="level-cta">10もん はじめる →</span></button>'}).join("")+'</div>'+shortPracticeMenu()+photoPracticeEntry()+modeSwitch()}
function goto(hash){if(location.hash===hash)render();else location.hash=hash}
function start(level,items=null,count=10){if(![1,2,3].includes(level)||(!items&&!PRACTICE_COUNTS.includes(count)))return;const source=items?.length?items:shuffle(pools[level]).slice(0,count);session={level,questions:source.map(q=>({...q,choices:shuffle(q.choices)})),index:0,score:0,chosen:null,wrong:[],retry:!!items,answers:[]};persistSession();goto("#play")}
// Explicit question IDs prevent substituting an image based only on a generic art key.
const quizPhotoRefs={"b0":"鉛筆","b1":"折り紙","b2":"ノート","b3":"自転車","b4":"猫","b5":"ゾウ","b6":"スズメ","b8":"水","b9":"靴","b10":"制服","b11":"電車の車両","b12":"家","b13":"飛行機","b14":"カレー","b15":"ケーキ","b16":"豆","b17":"バナナ","b18":"箸","b23":"テレビ","b24":"カブトムシ","b25":"キリン","b26":"ペンギン","b27":"ボール","b28":"缶入りジュース","b29":"箱入り菓子","b30":"花束","b31":"米袋","b32":"花","ext1":"一人分の食事","a2":"魚の切り身","a4":"ウサギ","a5":"ブドウ","a6":"ブドウの実","a7":"花束","a9":"靴","a10":"箸","a11":"手袋","a13":"貨物船","a14":"小舟","a15":"マンション","a17":"学校","a18":"教室","a19":"図鑑","a21":"絵画","a22":"掛け軸","a27":"切った食パン","a28":"豆腐","a30":"カレー","a31":"皿","a32":"水滴","a33":"風力発電機","a34":"椅子","a38":"苗","a40":"テント","ext15":"三味線","ext19":"病院のベッド","ext20":"騎手が乗った馬","ext21":"山","ext25":"寺院","ext29":"目刺し","ext30":"ティーカップ","ext32":"仏像","b33":"給食","a0":"メダカ","a16":"集合住宅の住戸","a26":"食パン"};
// The beginner display is a presentation layer; canonical problem text and ID stay unchanged.
const beginnerTopics={"b0":"えんぴつ","b1":"おりがみ","b2":"ノート","b3":"じてんしゃ","b4":"ねこ","b5":"ゾウ","b6":"スズメ","b7":"ともだちの にんずう","b8":"コップに はいった みず","b9":"みぎと ひだりが そろった くつ","b10":"せいふく","b11":"でんしゃの しゃりょう","b12":"いえや おみせの かず","b13":"ひこうき","b14":"りょうりを もった おさらの かず","b15":"きりわけた ケーキ","b16":"まめを ひとつずつ","b17":"バナナを ひとつずつ","b18":"ふたつで ひとそろいの はし","b19":"ゆうびんで おくる てがみ","b20":"クイズの もんだいの かず","b21":"おんがくの さくひんの かず","b22":"かかれた かんじの かず","b23":"テレビ","b24":"カブトムシ","b25":"キリン","b26":"ペンギン","b27":"ボールを ひとつずつ","b28":"かんに はいった ジュースを いれものごと","b29":"おかしの はこ ごと","b30":"まとめた はなの ひとそろい","b31":"おこめの ふくろ ごと","b32":"さいている はなを ひとつずつ","b33":"しょくじを ひとりぶんずつ","b34":"じっけんを した かいすう","b35":"たてものの うえと したの かい","b36":"ねんれい","b37":"かいものの だいきん","ext0":"りょうりの しゅるいの かず","ext1":"ひとりが たべる りょう","ext2":"うちあげた はなびの かず","ext3":"えいぎょうしている おみせの かず","ext4":"たたみの かずで あらわす へやの ひろさ","ext5":"でんわで はなした ひとまとまり"};
const beginnerTopic=q=>q?.view==="counter"&&Object.hasOwn(beginnerTopics,q.id)?beginnerTopics[q.id]:null;
function quizQuestion(q,level){
 const topic=level===1?beginnerTopic(q):null;
 return topic&&kana?'<span class="quiz-topic">'+esc(topic)+'</span><span class="quiz-ask">なんて かぞえる？</span>':esc(q.prompt);
}
function quizPromptSpeech(q,level){const topic=level===1?beginnerTopic(q):null;return topic&&kana?topic+"。なんて かぞえる？":q.prompt;}
function quizAnswerReading(q){
 if(q.view!=="counter"||!by[q.correct]?.readings?.[0])return "";
 return '<div class="quiz-answer-reading"><strong>1'+esc(displayLabel(q.correct))+'</strong><span>'+esc(by[q.correct].readings[0].split("/")[0])+'</span></div>';
}
function mistakeReference(q){
 const ref=quizPhoto(q);if(!ref)return "";
 return '<a class="mistake-photo-card" href="'+objectLink(ref.name,q.correct)+'/review">'+exampleThumb(ref.name)+'<span><strong>'+exRub(ref.name)+'</strong><small>ずかんで みる →</small></span></a>';
}
function quizPhoto(q){
 if(q?.view!=="counter"||!Object.hasOwn(quizPhotoRefs,q.id))return null;
 const name=quizPhotoRefs[q.id],p=photoOf(name);
 return p?.visualReview==="passed"&&objectCounters.get(name)?.includes(q.correct)?{name,p}:null;
}
function quizObject(q){
 const name=illustrationNames.get(window.QUIZ_ART[q.id]);
 return name&&objectCounters.has(name)?name:"";
}
function quizVisual(q){
 const path=window.quizImagePath(q.id);
 return '<div class="quizart quiz-picture" data-quiz-ref="'+esc(quizObject(q))+'" data-quiz-art="'+esc(window.QUIZ_ART[q.id]||"")+'">'+
  (path?'<img class="quiz-illustration" src="./'+esc(path)+'" alt="" decoding="async">':'')+'</div>';
}
// Only the dedicated photo activity uses photo sources and credits.
function practicePhotoVisual(q){
 const ref=quizPhoto(q),name=ref?.name,id=objectIllustrations.get(name);
 const fallback=window.counterArt(id||q.art,name||"問題のイラスト",!!id||(!name&&!["b2","a19","a0","a39"].includes(q.id)));
 if(!ref)return '<div class="quizart">'+fallback+'</div>';
 const media='<div class="quiz-photo-fallback">'+fallback+'</div><img class="quiz-ref-img" src="./'+esc(photoURL(ref.p))+'" alt="" decoding="async">';
 const label='<span class="quiz-label-photo">'+(ref.p.kind==="scene"?"資料の れい":"写真の れい")+'</span><span class="quiz-label-fallback">イラスト</span>';
 const credit='<details class="quiz-photo-credit"><summary>画像の 出典</summary>'+photoCredit(ref.p)+'</details>';
 return '<div class="quiz-photo-visual" data-quiz-ref="'+esc(name)+'"><div class="quizart quiz-photo-frame">'+media+'</div><div class="quiz-photo-meta"><p class="quiz-photo-caption">'+label+'<br>数や 量は れいだよ。</p>'+credit+'</div></div>';
}
function quizObjectReview(q){
 const name=quizObject(q);
 return name?'<a class="minor quiz-object-link" href="'+objectLink(name,q.view==="counter"?q.correct:"")+'">この ものを ずかんで みる →</a>':"";
}
 // Phase 85: photo practice uses an explicit reviewed production-subset allowlist.
 const photoPracticeGroups=Object.freeze({"everyday":{"title":"みぢかな もの","ids":["b0","b1","b2","b3","b4","b5","b6","b11","b13","b23","b24","b27"]},"life":{"title":"くらしの ばめん","ids":["b8","b9","b14","b15","b16","b17","b18","b32","a5","a6","a27","a28"]}});
 const photoPracticeAllowed=Object.freeze({"b0":{"name":"鉛筆","path":"assets/example-photos/object-925b-7b46.webp","sha256":"c9de5e3175da8e8897c5c01e445c943cd88936013e15e2c8002289bb1c727375"},"b1":{"name":"折り紙","path":"assets/example-photos/object-6298-308a-7d19.webp","sha256":"64f3c7b872f4c7f9fc0efaffae4fb929c1974127582e54a5f26ef4c5b856b578"},"b2":{"name":"ノート","path":"assets/example-photos/object-30ce-30fc-30c8.webp","sha256":"707c3b3f1fbd516db7b070f9498bc11a85590ebc1ad834ae609a689ed9ffd47a"},"b3":{"name":"自転車","path":"assets/example-photos/object-81ea-8ee2-8eca.webp","sha256":"bc493f64803adc37b0793758f65a755a67c365f65011d9be1e31197f1fee5bb7"},"b4":{"name":"猫","path":"assets/example-photos/object-732b.webp","sha256":"4c75206c33dd4d5cce975a724b751b3fe2d173c7027d661a040b41cf44b300b3"},"b5":{"name":"ゾウ","path":"assets/example-photos/object-30be-30a6.webp","sha256":"1d9b7e99884ca7a1f360b02800cd3c79a6656b0fac625bd5522d6608e5fdd78e"},"b6":{"name":"スズメ","path":"assets/example-photos/object-30b9-30ba-30e1.webp","sha256":"bc78744c9035a7036a8e2b3e5d1456efc755bf285d31d3f8da7f3b3ad15f6383"},"b11":{"name":"電車の車両","path":"assets/example-photos/object-96fb-8eca-306e-8eca-4e21.webp","sha256":"3e48d21260294f263c54aaca1caec90eee40cd89f4106678d2891a4f6c2e9809"},"b13":{"name":"飛行機","path":"assets/example-photos/object-98db-884c-6a5f.webp","sha256":"82c59217a0b3ff78f4dbf6e62ed0046361af8a7ccb67b845de48d8d84463e7e1"},"b23":{"name":"テレビ","path":"assets/example-photos/object-30c6-30ec-30d3.webp","sha256":"09606bdf45876c706818353a16963d176b9638dfdfc1333ebefeb5e4870a37c6"},"b24":{"name":"カブトムシ","path":"assets/example-photos/object-30ab-30d6-30c8-30e0-30b7.webp","sha256":"f157508f3c61cb97849a4b52d5e91ef0c5119bfcc1b2f6610300b480944986a5"},"b27":{"name":"ボール","path":"assets/example-photos/object-30dc-30fc-30eb.webp","sha256":"5b2516e5cefab5f48d245f92a05ae47d6d44418a7f2ccfc654bb193901e50f2f"},"b8":{"name":"水","path":"assets/example-photos/object-6c34.webp","sha256":"113608cb61389ddd3dddddd3d603e2f56bb0ce845dd695854b3c4e100c875d7c"},"b9":{"name":"靴","path":"assets/example-photos/object-9774.webp","sha256":"73024e9bd8ae0f4963784134b0c423c16fe6b69b9578f0a4d465cd61ca77c8b5"},"b14":{"name":"カレー","path":"assets/example-photos/object-30ab-30ec-30fc.webp","sha256":"e068621e76e6ef5a9260d77492df268c0c70a407f989f97be398720bf0a59785"},"b15":{"name":"ケーキ","path":"assets/example-photos/object-30b1-30fc-30ad.webp","sha256":"0b538bfe63d2e9ad171844e570870ce8a80a2bad673fbadbb375c8cb76d91d46"},"b16":{"name":"豆","path":"assets/example-photos/object-8c46.webp","sha256":"c536aa32633fefba154ea84864d52fa4e81d04c14339caf77e4f6aaace8c9fa1"},"b17":{"name":"バナナ","path":"assets/example-photos/object-30d0-30ca-30ca.webp","sha256":"3dd873547d1a6cb032da2dab82f6aec028f48670f59b8d1f6113c79d337f716f"},"b18":{"name":"箸","path":"assets/example-photos/object-7bb8.webp","sha256":"2d29aa7ee7f564852206d30096dd58b04398704d3f1e605074bb9a71be5ea9fe"},"b32":{"name":"花","path":"assets/example-photos/object-82b1.webp","sha256":"e420f475f097ebfd890839a74abb58d5c95ba491c9d3ab256fd334acfdcf74da"},"a5":{"name":"ブドウ","path":"assets/example-photos/object-30d6-30c9-30a6.webp","sha256":"b321549da69fb43685b5accbc81389a26dfdae9804efc6e6c42eb6c910fda277"},"a6":{"name":"ブドウの実","path":"assets/example-photos/object-30d6-30c9-30a6-306e-5b9f.webp","sha256":"b9b4cb99875392f934d8539e5d158c025e5fd4591fc3ea420c79c9f79e2a82dd"},"a27":{"name":"切った食パン","path":"assets/example-photos/object-5207-3063-305f-98df-30d1-30f3.webp","sha256":"ff9681dc05cfca04f9490541313fd462752f401873103a056371b43157e70884"},"a28":{"name":"豆腐","path":"assets/example-photos/object-8c46-8150.webp","sha256":"f40d05c890b3fb5d1d0b0b2b67a756a4395f52c78fb892f00cfdf17981c967bc"}});
 const photoPracticeBank=Object.fromEntries([1,2,3].flatMap(level=>pools[level].map(q=>[q.id,{q,level}])));
 let photoPracticeRound=null;
 function practicePhoto(id){
  const entry=photoPracticeBank[id],allow=photoPracticeAllowed[id],ref=entry&&quizPhoto(entry.q),p=ref?.p;
  return allow&&p&&ref.name===allow.name&&p.path===allow.path&&p.sha256===allow.sha256&&p.kind==="photo"&&p.verification==="commons-api-and-reviewed-source"&&(!p.additionalRightsReview||p.additionalRightsReview.status==="passed")?ref:null;
 }
 function photoPracticeItems(group,ids=null){
  if(!Object.hasOwn(photoPracticeGroups,group))return [];
  const allowed=photoPracticeGroups[group].ids;
  return shuffle((ids||allowed).filter(id=>allowed.includes(id)&&practicePhoto(id))).slice(0,5).map(id=>{const {q,level}=photoPracticeBank[id];return {id,level,choices:shuffle(q.choices)}});
 }
 function makePhotoPractice(group,ids=null){return {group,questions:photoPracticeItems(group,ids),index:0,chosen:null,score:0,misses:[],retry:!!ids}}
 function photoPracticeActive(){return !!photoPracticeRound&&location.hash==="#photo-practice/"+photoPracticeRound.group}
 function photoPracticePage(hash){
  if(hash==="photo-practice"){
   photoPracticeRound=null;
   return '<section class="photo-practice"><a class="breadcrumb" href="#quiz">← クイズへ</a><h1>写真で チャレンジ</h1><p class="pageintro">ものの 写真と ことばを 見て、なんて かぞえるか 考えよう。</p><div class="photo-practice-menu">'+Object.entries(photoPracticeGroups).map(([id,g])=>'<a class="photo-practice-card" href="#photo-practice/'+id+'">'+g.ids.slice(0,2).filter(x=>practicePhoto(x)).map(x=>exampleThumb(practicePhoto(x).name,false,false)).join("")+'<strong>'+esc(g.title)+'</strong><small>'+g.ids.filter(x=>practicePhoto(x)).length+'もんから 5もん →</small></a>').join("")+'</div><p class="small muted">写真は ものの れい。写っている 数や 量を こたえる 問題では ないよ。点数は この れんしゅうだけで、いつもの クイズの きろくは かわらないよ。</p><a class="minor" href="#photo-credits">写真の 出典</a></section>';
  }
  const parts=hash.split("/"),group=parts[1];if(parts.length!==2||!Object.hasOwn(photoPracticeGroups,group)){photoPracticeRound=null;return '<h1>れんしゅうが みつからないよ</h1><a class="primary" href="#photo-practice">えらびなおす</a>'}
  if(!photoPracticeRound||photoPracticeRound.group!==group)photoPracticeRound=makePhotoPractice(group);
  const r=photoPracticeRound,total=r.questions.length,top='<section class="photo-practice"><a class="breadcrumb" href="#photo-practice">← テーマへ（はじめから）</a><h1>'+esc(photoPracticeGroups[group].title)+'</h1>';
  if(!total)return top+'<p>つかえる 写真が まだ ないよ。</p><a class="primary" href="#photo-practice">テーマを えらびなおす</a></section>';
  if(r.index>=total)return top+'<section class="photo-practice-finish" role="status" tabindex="-1"><h2>おつかれさま！</h2><p class="practice-score">'+r.score+' / '+total+'</p><p>ものの かたちや まとまりに 注目できたかな？</p></section><div class="photo-practice-actions">'+(r.misses.length?'<button class="primary" id="photoPracticeRetry">まちがえた '+r.misses.length+'もん だけ →</button>':'')+'<button class="minor" id="photoPracticeNew">もういちど 5もん</button><a class="minor" href="#photo-practice">テーマを えらぶ</a></div></section>';
  const item=r.questions[r.index],q=photoPracticeBank[item.id].q,ref=practicePhoto(item.id),answered=r.chosen!==null,topic=item.level===1?beginnerTopic(q):null,prompt=topic&&kana?topic+"。なんて かぞえる？":q.prompt;
  const choices=item.choices.map((a,i)=>'<button type="button" class="choice photo-practice-choice'+(answered&&a===q.correct?' correct':'')+(answered&&a===r.chosen&&a!==q.correct?' wrong':'')+'" data-photo-practice-choice="'+i+'" '+(answered?'disabled':'')+'>'+(answered&&a===q.correct?'<span class="answer-mark">○ れい</span>':answered&&a===r.chosen?'<span class="answer-mark">えらんだ こたえ</span>':'')+answerLabel(q,a)+'</button>').join("");
  const feedback=answered?'<div class="photo-practice-feedback feedback" role="status" tabindex="-1"><strong>'+(r.chosen===q.correct?'○ せいかい！':'この もんだいの れいは '+counter(q.correct)+' だよ。')+'</strong>'+quizAnswerReading(q)+'<p>'+esc(q.note)+'</p>'+learnerAudio(by[q.correct].readings[0].split("/")[0],"answer")+'<p class="small muted">ほかの 数え方が できる ばあいも あるよ。</p></div><button class="primary photo-practice-next" id="photoPracticeNext">'+(r.index+1===total?'けっかを みる':'つぎの もんだい →')+'</button>':'';
  return top+'<p class="game-progress">'+(r.retry?'もういちど：':'')+(r.index+1)+' / '+total+' もん</p><div class="photo-practice-prompt">'+(ref?practicePhotoVisual(q):'<div class="quizart">'+art(q.art,"ものの れい")+'</div><p class="small muted">写真が つかえないときは ことばで 考えよう。</p>')+'<div class="question" id="photoPracticeQuestion" tabindex="-1">'+quizQuestion(q,item.level)+'</div>'+learnerAudio(prompt)+'</div>'+learnerStep(answered)+'<div class="choices photo-practice-choices" aria-labelledby="photoPracticeQuestion">'+choices+'</div>'+feedback+'</section>';
 }
 function choosePhotoPractice(i){
  const r=photoPracticeRound,item=r?.questions[r.index];if(!photoPracticeActive()||!item||r.chosen!==null||!Number.isInteger(i)||!item.choices[i])return;
  r.chosen=item.choices[i];if(r.chosen===photoPracticeBank[item.id].q.correct)r.score++;else r.misses.push(item.id);
  render(false);document.querySelector(".photo-practice-feedback")?.focus({preventScroll:true});
 }
 function nextPhotoPractice(){
  const r=photoPracticeRound;if(!photoPracticeActive()||r.chosen===null||r.index>=r.questions.length)return;
  r.index++;r.chosen=null;render(false);document.querySelector(r.index>=r.questions.length?".photo-practice-finish":"#photoPracticeQuestion")?.focus({preventScroll:true});
 }
 function restartPhotoPractice(retry){
  const r=photoPracticeRound;if(!photoPracticeActive()||r.index<r.questions.length||(retry&&!r.misses.length))return;
  photoPracticeRound=makePhotoPractice(r.group,retry?r.misses:null);render(false);document.querySelector(".photo-practice-choice")?.focus({preventScroll:true});
 }
 function photoPracticeEntry(){return '<a class="minor photo-practice-entry" href="#photo-practice">写真で チャレンジ（5もん）→</a>'}

function quizPage(){if(!session)return quizMenu();const s=session,q=s.questions[s.index];if(!q)return quizMenu();const answered=s.chosen!==null;return '<section class="quizbox'+(simpleMode?' simple-quiz':'')+'"><div class="progressrow"><span>'+rub(levels[s.level].name,levels[s.level].kana)+(s.retry?"・復習":"")+'</span><span>'+ (s.index+1)+' / '+s.questions.length+' 問</span><span>正解 '+s.score+'</span></div><div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="'+s.questions.length+'" aria-valuenow="'+(s.index+(answered?1:0))+'"><div style="width:'+((s.index+(answered?1:0))/s.questions.length*100)+'%"></div></div>'+quizVisual(q)+'<div class="question" id="question" tabindex="-1">'+quizQuestion(q,s.level)+'</div>'+(q.view!=="reading"?learnerAudio(quizPromptSpeech(q,s.level)):'<p class="small muted" style="text-align:center">イラストは数え方の例だよ。こたえを えらんでから、よみかたを きけるよ。</p>')+learnerStep(answered)+'<div class="choices" aria-labelledby="question">'+q.choices.map((a,i)=>'<button class="choice'+(answered&&a===q.correct?' correct':'')+(answered&&a===s.chosen&&a!==q.correct?' wrong':'')+'" data-answer="'+i+'" '+(answered?"disabled":"")+'>'+(answered&&a===q.correct?'<span class="answer-mark">○ せいかい</span>':answered&&a===s.chosen?'<span class="answer-mark">× えらんだ こたえ</span>':'')+answerLabel(q,a)+'</button>').join("")+'</div>'+(answered?'<div class="feedback" role="status" tabindex="-1"><strong>'+(s.chosen===q.correct?"○ せいかい！":"正解は「"+esc(q.correct)+"」")+'</strong>'+quizAnswerReading(q)+'<p>'+esc(q.note)+'</p>'+learnerAudio(q.view==="reading"?q.correct:by[q.correct]?.readings[0]?.split("/")[0]||q.correct,"answer")+(by[q.correct]?'<a class="minor" href="'+jump(q.correct)+'">ずかんで見る</a>':'')+quizObjectReview(q)+'</div>':'')+'<div class="quizactions"><button class="minor" id="quit">いったん やすむ</button>'+(answered?'<button class="primary" id="next">'+(s.index+1===s.questions.length?"けっかを みる":"つぎの もんだい →")+'</button>':'')+'</div>'+modeSwitch()+'</section>'}
function choose(i){if(!session||session.chosen!==null)return;const q=session.questions[session.index],a=q.choices[i];if(a===undefined)return;session.chosen=a;session.answers.push(a);if(a===q.correct)session.score++;else session.wrong.push({...q,chosen:a});persistSession();render(false);document.querySelector(".feedback")?.focus()}
function next(){
 if(!session||session.chosen===null)return;
 if(session.index+1<session.questions.length){session.index++;session.chosen=null;persistSession();render();document.querySelector("#question")?.focus({preventScroll:true});return}
 const date=new Date().toISOString();
 finishReview(session,date);
 records.unshift({level:summary.level,score:summary.score,total:summary.total,date,retry:summary.retry});
 records=records.slice(0,100);save("kazoekata-record-v1",records);
 session=null;persistSession();goto("#result");
}
function results(){
 if(!summary)return quizMenu();
 const s=summary,perfect=s.score===s.total,pass=s.score/s.total>=.8;
 const mistakes=s.wrong.length?'<div class="mistake-list"><h2>ふくしゅうノート</h2>'+s.wrong.map(q=>'<div class="mistake-item"><strong>'+esc(s.level===1&&kana&&beginnerTopic(q)?beginnerTopic(q)+"：なんて かぞえる？":q.prompt)+'</strong>'+mistakeReference(q)+'<p>えらんだ答え：'+esc(q.chosen)+'　／　正解：<b>'+esc(q.correct)+'</b></p>'+quizAnswerReading(q)+'<p>'+esc(q.note)+'</p>'+(by[q.correct]?'<a class="breadcrumb" href="'+jump(q.correct)+'">ずかんでたしかめる →</a>':'')+'</div>').join("")+'</div>':'';
 return '<section class="quizbox result"><div class="eyebrow">CHALLENGE RESULT</div>'+art(perfect?"badge":"books","結果")+'<h1>'+(perfect?"全問せいかい！":pass?"よくできました！":"もう一度たしかめよう")+'</h1><p>'+rub(levels[s.level].name,levels[s.level].kana)+(s.retry?"・復習":"")+'</p><p class="small muted result-date">'+esc(new Date(s.date).toLocaleDateString("ja-JP"))+' の けっか</p><div class="result-score">'+s.score+' / '+s.total+'</div><p>'+(perfect?"数え方名人に一歩近づいたね。":"まちがえたところを見直すと、もっと覚えられるよ。")+'</p>'+resumeLink()+'<div class="result-actions">'+(s.wrong.length?'<button class="primary" id="retryWrong" '+(session?'disabled':'')+'>まちがえた もんだいを やりなおす</button>':'')+'<button data-start="'+s.level+'" data-count="'+(!s.retry&&PRACTICE_COUNTS.includes(s.total)?s.total:10)+'">もう'+(!s.retry&&PRACTICE_COUNTS.includes(s.total)?s.total:10)+'もん やってみる</button>'+(s.level<3?'<button data-start="'+(s.level+1)+'">つぎのレベルに ちょうせん</button>':'')+'<a class="minor" href="#quiz">レベル選び</a></div>'+reviewLink()+mistakes+'</section>';
}
function learningTotals(){
 const normal=records.filter(r=>!r.retry),retry=records.filter(r=>r.retry);
 return {sessions:records.length,answered:records.reduce((n,r)=>n+r.total,0),correct:records.reduce((n,r)=>n+r.score,0),short:normal.filter(r=>r.total===3||r.total===5).length,ten:normal.filter(r=>r.total===10).length,retry:retry.length,other:normal.filter(r=>![3,5,10].includes(r.total)).length};
}
function learningDashboard(){
 const t=learningTotals();
 const metric=(n,label)=>'<div class="learning-metric"><b>'+n+'</b><span>'+label+'</span></div>';
 const rows=[["3・5もん",t.short],["10もん",t.ten],["ふくしゅう",t.retry],...(t.other?[["そのほか",t.other]]:[])];
 return '<section class="learning-dashboard"><h2>これまでの がんばり</h2><p class="small muted">この端末に のこっている クイズの きろく（さいきん100回まで）だよ。</p><div class="learning-metrics">'+metric(t.sessions,"クイズの 回数")+metric(t.answered,"こたえた 問題")+metric(t.correct,"せいかいした 問題")+'</div><div class="learning-breakdown">'+rows.map(([label,n])=>'<div class="learning-bar-row"><span>'+label+'</span><div class="learning-bar" aria-hidden="true"><div style="width:'+(t.sessions?100*n/t.sessions:0)+'%"></div></div><b>'+n+'回</b></div>').join("")+'</div><p class="small muted">同じ 問題に もういちど こたえた 回数も ふくむよ。まだ まなんでいない 問題の りかいは はかれないよ。</p><div class="learning-next">'+(reviewCount()?'<a class="primary" href="#review">ふくしゅう '+reviewCount()+'もん →</a>':'<a class="primary" href="#quiz">クイズに ちょうせん →</a>')+'<a class="minor" href="#compare-game">ばめんクイズ '+gameCorrect.size+' / '+gameIds.size+' →</a></div></section>';
}
function recordPage(){const allPerfect=[1,2,3].every(l=>best(l)===10);return '<h1>あそんだ きろく</h1>'+learningDashboard()+collectionLink()+reviewLink()+(allPerfect?'<div class="callout"><strong>かぞえかた名人 認定！</strong><p>3つのレベルすべてで10問正解したよ。</p></div>':'')+'<section class="discovery-record"><h2>ほんもの さがし</h2>'+missionProgress()+'<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="'+MISSIONS.length+'" aria-valuenow="'+missionDone.size+'"><div style="width:'+(100*missionDone.size/MISSIONS.length)+'%"></div></div><a class="minor" href="#mission">ミッションに ちょうせん →</a></section><section class="discovery-record"><h2>ばめんの はっけん</h2>'+compareProgress()+'<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="'+sceneIds.size+'" aria-valuenow="'+discovered.size+'"><div style="width:'+(100*discovered.size/sceneIds.size)+'%"></div></div><a class="minor" href="#compare">ばめんを くらべる →</a></section><p>図鑑で見た数え方：<b>'+seen.length+' / '+D.length+'</b> 種類</p><div class="progress"><div style="width:'+Math.min(100,seen.length/D.length*100)+'%"></div></div><div class="recordgrid">'+[1,2,3].map(l=>'<div class="recordcard"><h3>'+rub(levels[l].name,levels[l].kana)+'</h3><span class="small muted">最高得点（10問）</span><b class="score">'+best(l)+' / 10</b><p class="small">挑戦 '+records.filter(r=>r.level===l).length+' 回</p><button data-start="'+l+'">ちょうせん</button></div>').join("")+'</div><div class="records"><h2>最近のきろく</h2>'+(records.length?records.slice(0,20).map(r=>'<div class="recordrow"><span>'+esc(new Date(r.date).toLocaleDateString("ja-JP"))+'　'+esc(levels[r.level]?.name||"")+(r.retry?"（復習）":"")+'</span><strong>'+r.score+' / '+r.total+'</strong></div>').join(""):'<div class="empty">まだきろくはないよ。クイズから始めよう。</div>')+'</div><p class="small muted">記録はこのブラウザだけに保存されます。氏名の入力やサーバーへの送信はありません。</p><button class="minor" id="resetRecord">きろくを消す</button>'}
// Phase 72: adult-facing, free printable guide. No sales links or learner-data writes.
function teacherGuide(){
 const rows=[
 ["0〜5分","鉛筆と本を見て数え方を予想","どちらも一つなのに、なぜ言い方が違う？","#book"],
 ["5〜13分","絵カードで形・まとまりを分類","長い・平たい・とじてある、という着眼点を示す。","#sample"],
 ["13〜21分","1本、3本、6本の読みを比較","聞く・指さす・声に出す。","#reading/counter/"+encodeURIComponent("本")+"/1"],
 ["21〜32分","粒と房、本と膳の使い分け","何を一つとした？ 自然な別の数え方も認める。","#compare-game"],
 ["32〜40分","安全な実物を探し、数える","実物がなければ図鑑で。危険物には触れない。","#mission"],
 ["40〜45分","振り返りと次の一歩","理由を一つ話す。書字が難しければ口頭で。","#record"]
 ];
 const support=[
 ["情報が多くて迷う","ホーム・クイズ・読み方ラボのシンプル表示。よみがなON。"],
 ["長い問題で疲れる","毎日のおすすめ・3問練習。途中のクイズは続きから。"],
 ["読み方につまずく","読み方ラボの数字切替とゆっくり音声。音声は端末に依存します。"],
 ["異なる答えを選ぶ","魚の匹・尾、手袋の組・双など、文脈に合う別解を尊重する。"],
 ["書字が難しい","指さし・口頭・絵カードで答えられるようにする。"]
 ];
 const week=[["1","身近なもの","book"],["2","3問練習","quiz"],["3","読み方","reading"],["4","場面比較","compare-game"],["5","実物探し","mission"],["6","復習","review"],["7","発見を紹介","collection"]];
 return '<div class="sample-toolbar teacher-toolbar"><a class="breadcrumb" href="#about">← 保護者・先生向け案内</a><h1>家庭・授業での活用ガイド</h1><p>無料アプリの活用案です。年齢・学習状況に応じて活動を選びます。特定学年の必修事項ではありません。</p><div class="teacher-actions"><a class="primary" href="#sample">絵カード・無料見本</a><a class="minor" href="#worksheet">無料ワーク</a><button class="minor" id="printTeacherGuide">A4の指導メモを印刷</button>'+courseSheetEntry()+'</div></div><div class="print-sample teacher-print"><section class="sample-sheet teacher-sheet"><header><small>まなびたね｜保護者・先生向け　1 / 2</small><h2>45分の授業案</h2><p>ねらい：ものの形・まとまり・場面に注目して数え方を選び、理由を説明する。</p></header><div class="teacher-flow">'+rows.map(([time,activity,hint,route])=>'<article class="teacher-step"><b>'+time+'</b><div><strong>'+esc(activity)+'</strong><p>'+esc(hint)+'</p><a href="'+route+'">関連教材を開く →</a></div></article>').join("")+'</div><p class="sample-tip">準備：絵カード、紙、鉛筆、本、左右の靴など。アプリの無料見本・ワークは必要なページだけ印刷。画像の個数・量・魚種だけで採点しない。</p></section><section class="sample-sheet teacher-sheet"><header><small>まなびたね｜保護者・先生向け　2 / 2</small><h2>つまずきに合わせる・家庭学習</h2><p>操作や学習時間は本人に合わせて調整する。</p></header><div class="teacher-support">'+support.map(([title,note])=>'<article><strong>'+esc(title)+'</strong><p>'+esc(note)+'</p></article>').join("")+'</div><h3>家庭での7日間（3〜10分目安）</h3><div class="teacher-week">'+week.map(([day,title,route])=>'<a href="#'+route+'"><b>'+day+'日目</b><span>'+esc(title)+'</span></a>').join("")+'</div><div class="teacher-observe"><h3>今日の見取り</h3><p>□ 支援があるとできる　□ 自分でできる　□ 理由も説明できる</p><p>次に試すこと：</p><div class="teacher-write"></div></div><p class="small muted">学習履歴は端末内に保存。バッジ・自己申告・得点だけで理解度を判定しない。個人情報を記入した紙は家庭・学校内で管理。読み上げ・使いやすさは端末や児童によって異なります。</p><p class="small">無料アプリ：<a href="https://manabitane.jp/kazoekata/">https://manabitane.jp/kazoekata/</a></p></section></div>';
}
function about(){return '<article class="about"><h1>このアプリについて</h1><p>日本語の数え方を、形・性質・場面の違いから学べる、無料の学習用Webアプリです。日常の数え方から発展的な言い方まで、代表的な例をまとめています。</p><h2>参考資料</h2><p>発想の参考：<a href="https://manamaru.net/kazoekata" target="_blank" rel="noopener noreferrer">まなまる「ものの数え方れんしゅう」</a>（別のサイトです）。<br>本アプリのデータ・文章・コード・イラストは独自に作成しています。</p><p>追加用法の照合：<a href="https://hyou.net/ka/kazoekata.htm" target="_blank" rel="noopener noreferrer">ものの数え方：一覧表</a>、<a href="https://www.benricho.org/kazu/" target="_blank" rel="noopener noreferrer">みんなの知識 ちょっと便利帳「ものの数え方辞典」</a>。<br>数え方の確認：<a href="https://accent.u-biq.org/counter1.html" target="_blank" rel="noopener noreferrer">日本語教育用アクセント辞典</a>、<a href="https://kotobank.jp/word/%E5%90%8D%E6%95%B0%E3%82%82%E3%81%AE%E6%95%B0%E3%81%88%E3%81%8B%E3%81%9F%E3%81%AE%E4%BE%8B-1614580" target="_blank" rel="noopener noreferrer">コトバンク「名数／ものの数え方の例」</a>。</p><h2>学習上の注意</h2><p>日本語の数え方は対象・形・目的・時代・地域によって変わり、複数の数え方が正しい場合があります。図鑑は代表的な使い方を示しており、ほかにも数え方があります。読み方にも違いがあります。クイズは、正解ができるだけ明確な場面を設定しています。</p><h2>記録と音声</h2><p>学習履歴とよみがな設定は端末内のブラウザにのみ保存します。音声はブラウザの読み上げ機能を使用し、機種によっては利用できません。写真とイラストは端末に保存できる同一サイト内の素材です。生成イラストは実物写真ではありません。<a href="#photo-credits">実物写真の出典・利用条件</a>をご確認ください。</p><h2>保護者・先生の方へ</h2><p><a class="primary" href="#teacher-guide">家庭・授業での活用ガイド →</a></p><p>図鑑・比較・読み方・クイズは無料で利用できます。家庭の具体物を使った数え方遊びや、授業での場面比較にご活用ください。</p><p><a class="primary" href="#sample">A4学習パックの無料見本を見る →</a></p><p><a class="minor" href="#worksheet">テーマを選べる A4無料ワーク →</a></p><a href="#home" class="primary">ホームへ</a></article>'}
function render(scroll=true){stopSpeech();let hash=location.hash.slice(1)||"home";const route=hash.split("/")[0];if(route!==flipRoute)flipItem=null;flipRoute=route;applyAccess();if(route!=="object"||objectMediaRoute!==hash){objectMediaChoice="art";objectMediaRoute=route==="object"?hash:""}if(route!=="reading")labRoute="";if(route!=="compare-game")gameState=null;if(route!=="compare-drill")drillRound=null;if(route!=="photo-practice")photoPracticeRound=null;if(route!=="visual-book"){atlasRoute="";atlasLimit=24}if(route!=="course-sheet"){sheetRoute="";sheetMono=false;sheetAnswers=true}if(route!=="reading-practice")labPractice=null;if(route!=="classify")classifyRound=null;let label="",entryStudy=null,invalidEntryStudy=false;if(route==="entry"){
 const parts=hash.split("/");
 try{
  if(parts.length===5&&parts[2]==="study"&&/^[123]$/.test(parts[3])){label=decodeURIComponent(parts[1]);entryStudy=studyContext(parts[3],decodeURIComponent(parts[4]));invalidEntryStudy=!entryStudy||studyCounterLabel(entryStudy.q)!==label}
  else if(parts.length===2)label=decodeURIComponent(parts[1]);
  else invalidEntryStudy=true;
 }catch{invalidEntryStudy=true}
}document.querySelectorAll("[data-nav]").forEach(a=>{const active=a.dataset.nav===(["entry","reading","reading-practice","classify","object","course","visual-book","course-sheet"].includes(route)?"book":(["play","result","review","photo-practice"].includes(route)?"quiz":["scene","compare-game","compare-drill"].includes(route)?"compare":route));a.classList.toggle("active",active);if(active)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});const toggle=document.querySelector("#kanaToggle");toggle.textContent="よみがな "+(kana?"ON":"OFF");toggle.setAttribute("aria-pressed",String(kana));const routes={home,adults:forAdults,book,"visual-book":()=>atlasPage(hash),course:()=>coursePage(hash),"course-sheet":()=>courseSheetPage(hash),reading:()=>readingLab(hash),"reading-practice":()=>labPracticePage(hash),classify:()=>classifyPage(hash),compare,"compare-game":()=>gamePage(hash),"compare-drill":()=>drillPage(hash),"photo-practice":()=>photoPracticePage(hash),quiz:quizMenu,play:quizPage,result:results,review:()=>hash==="review"?reviewMenu():reviewStudy(hash),record:recordPage,collection:collectionPage,access:accessPage,about,mission:missionMenu,sample:samplePage,worksheet:worksheetPage,"teacher-guide":teacherGuide,"photo-credits":photoCredits};app.innerHTML='<p id="speechStatus" class="speech-status" role="status" aria-live="polite" aria-atomic="true"></p>'+(route==="entry"?(invalidEntryStudy?studyMissing():detail(label,entryStudy)):route==="object"?objectPage(hash):route==="scene"?sceneFromHash(hash):route==="mission"&&hash.includes("/")?missionPage(hash.slice(8)):(routes[route]||home)());document.body?.classList?.toggle?.("printing-sample",!!document.querySelector(".print-sample"));if(route==="book")bookResults();document.querySelectorAll(".generated-art").forEach(img=>{if(img.complete&&img.naturalWidth>0)img.parentElement?.classList.add("art-loaded")});document.querySelectorAll(".object-photo").forEach(img=>{if(img.complete&&img.naturalWidth>0)img.parentElement?.classList.add("photo-loaded")});document.querySelectorAll(".scene-ref-img").forEach(img=>{if(img.complete&&img.naturalWidth>0)img.parentElement?.classList.add("scene-ref-loaded")});document.querySelectorAll(".quiz-ref-img").forEach(img=>{if(img.complete&&img.naturalWidth>0)img.parentElement?.classList.add("quiz-ref-loaded")});if(route==="book"&&bookTop!==null){
 const top=bookTop;bookTop=null;window.scrollTo({top,behavior:"instant"});
 }else if(scroll)window.scrollTo({top:0,behavior:"auto"})}
document.addEventListener("click",e=>{
 if(location.hash==="#book"&&e.target.closest("a[href],#galleryToggle,#kanaToggle"))rememberBook();
 const guideLink=e.target.closest("a[data-guide-unit]");if(guideLink?.dataset?.guideUnit&&!guideLink.dataset.start)rememberGuideUnit(guideLink.dataset.guideUnit);const el=e.target.closest("button");if(!el)return;const ds=el.dataset;if(ds.flipItem!==undefined&&(location.hash==="#compare"||(!session&&location.hash==="#quiz"))&&/^[01]$/.test(ds.flipItem)){flipItem=+ds.flipItem;render(false);document.querySelector('[data-flip-item="'+flipItem+'"]')?.focus({preventScroll:true})}else if(ds.countItem!==undefined||ds.countDo||ds.countGuess!==undefined){countAction(ds)}else if(ds.grade&&GRADES.includes(ds.grade)){setGrade(ds.grade);render(false);document.querySelector('[data-grade="'+ds.grade+'"]')?.focus({preventScroll:true})}else if(el.id==="simpleToggle"&&["","#home","#quiz","#play","#reading"].includes(location.hash.split("/")[0])){simpleMode=!simpleMode;save(SIMPLE_KEY,simpleMode);render(false);const more=document.querySelector(".more-play");if(more)more.open=true;document.querySelector("#simpleToggle")?.focus({preventScroll:true})}else if(el.id==="kanaToggle"){kana=!kana;save("kazoekata-kana-v1",kana);render(false)}
else if(el.id==="skipToContent"){app.focus?.();app.scrollIntoView?.({block:"start",behavior:"auto"})}
else if(ds.accessOption!==undefined){setAccess(ds.accessOption)}
else if(el.id==="resetAccess"&&location.hash==="#access"){access=cleanAccess({});save(ACCESS_KEY,access);render(false);document.querySelector("#resetAccess")?.focus({preventScroll:true})}
else if(el.id==="atlasMore"&&atlasRoute===location.hash.slice(1)&&location.hash.startsWith("#visual-book")){
 const previous=atlasLimit,kind=atlasRoute.split("/")[1]||"photo";atlasLimit=Math.min(atlasLimit+24,atlasItems(kind).length);render(false);document.querySelectorAll(".atlas-card")[previous]?.focus({preventScroll:true});
}
else if(ds.objectMedium!==undefined){selectObjectMedium(ds.objectMedium)}
else if(ds.stopSpeech==="true"){stopSpeech("とめたよ。")}
else if(el.id==="galleryToggle"&&["#book","#entry"].includes(location.hash.split("/")[0])){visualGallery=!visualGallery;render(false);document.querySelector("#galleryToggle")?.focus({preventScroll:true})}
else if(ds.collectionTab&&location.hash==="#collection"&&collectionStats().some(g=>g.id===ds.collectionTab)){collectionTab=ds.collectionTab;render(false);document.querySelector('[data-collection-tab="'+collectionTab+'"]')?.focus({preventScroll:true})}
else if(ds.bookMode&&bookModes.some(([id])=>id===ds.bookMode)){bookMode=ds.bookMode;objectLimit=24;document.querySelectorAll(".book-mode").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.bookMode===bookMode)));bookResults();document.querySelector('.book-mode[data-book-mode="'+bookMode+'"]')?.focus({preventScroll:true})}
else if(ds.filter&&cats.includes(ds.filter)){filter=ds.filter;objectLimit=24;document.querySelectorAll("[data-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.filter===filter)));bookResults()}
else if(el.id==="clearSearch"){search="";objectLimit=24;document.querySelector("#search").value="";bookResults()}
else if(el.id==="moreObjects"&&bookMode!=="counters"){const previous=objectLimit;objectLimit=Math.min(objectCounters.size,objectLimit+24);bookResults();document.querySelectorAll(".object-search-results .example-card")[previous]?.focus({preventScroll:true})}
else if(el.id==="labPredict"&&location.hash.split("/")[0]==="#reading"){labPredict=!labPredict;labAnswerShown=false;render(false);document.querySelector("#labPredict")?.focus({preventScroll:true})}
else if(el.id==="labReveal"&&location.hash.split("/")[0]==="#reading"&&labPredict){labAnswerShown=true;render(false);document.querySelector(".lab-audio-actions button")?.focus({preventScroll:true})}
else if(ds.labGroup!==undefined&&location.hash.split("/")[0]==="#reading"&&/^[012]$/.test(ds.labGroup)){labGroup=Number(ds.labGroup);if(!labGroups[labGroup].labels.includes(labLabel))labLabel=labGroups[labGroup].labels[0];labAnswerShown=false;render(false);document.querySelector('[data-lab-group="'+labGroup+'"]')?.focus({preventScroll:true})}
else if(ds.labLabel&&labLabels.includes(ds.labLabel)){labLabel=ds.labLabel;labGroup=labGroups.findIndex(g=>g.labels.includes(labLabel));labAnswerShown=false;render(false);document.querySelector('[data-lab-label="'+labLabel+'"]')?.focus({preventScroll:true})}
else if(ds.labNumber&&Number.isInteger(+ds.labNumber)&&+ds.labNumber>=1&&+ds.labNumber<=10){labNumber=+ds.labNumber;labAnswerShown=false;const group=el.classList.contains("lab-read")?".lab-read":".lab-number";render(false);document.querySelector(group+'[data-lab-number="'+labNumber+'"]')?.focus({preventScroll:true})}
else if(ds.classifyAnswer!==undefined){chooseClassify(ds.classifyAnswer)}
else if(el.id==="classifyNext"){nextClassify()}
else if(el.id==="classifyRestart"&&classifyActive()&&classifyRound.index>=classifyRound.questions.length){classifyRound=null;render(false);document.querySelector(".classify-choice")?.focus({preventScroll:true})}
else if(el.id==="practiceHint"){practiceHint()}
else if(el.id==="practiceListen"){practiceListen(.85)}
else if(el.id==="practiceListenSlow"){practiceListen(.65)}
else if(el.id==="practiceShowText"&&activeLabPractice()&&labPractice.listen&&labPractice.index<3){labPractice.showText=true;render(false);document.querySelector(".practice-choice")?.focus({preventScroll:true})}
else if(ds.practiceAnswer!==undefined){if(/^(?:[1-9]|10)$/.test(ds.practiceAnswer))answerLabPractice(Number(ds.practiceAnswer))}
else if(el.id==="practiceNext"){nextLabPractice()}
else if(el.id==="practiceRestart"&&activeLabPractice()&&labPractice.index>=labPractice.questions.length){labPractice=null;render(false);document.querySelector(".practice-choice")?.focus({preventScroll:true})}
else if(ds.photoPracticeChoice!==undefined){if(/^\d+$/.test(ds.photoPracticeChoice))choosePhotoPractice(Number(ds.photoPracticeChoice))}
 else if(el.id==="photoPracticeNext"){nextPhotoPractice()}
 else if(el.id==="photoPracticeRetry"){restartPhotoPractice(true)}
 else if(el.id==="photoPracticeNew"){restartPhotoPractice(false)}
 else if(ds.drillChoice!==undefined){if(/^\d+$/.test(ds.drillChoice))chooseDrill(Number(ds.drillChoice))}
 else if(el.id==="drillNext"){nextDrill()}
 else if(el.id==="drillRetry"){restartDrill(true)}
 else if(el.id==="drillNew"){restartDrill(false)}
 else if(ds.gameChoice!==undefined){if(/^\d+$/.test(ds.gameChoice))chooseGame(Number(ds.gameChoice))}
else if(el.id==="gameNext"){nextGame()}
else if(el.id==="gameRestart"&&gameActive()&&gameState.index>=comparisons[gameState.theme].scenes.length){gameState=null;render(false)}
else if(ds.sceneIndex!==undefined&&currentTheme>=0&&Number.isInteger(+ds.sceneIndex)&&+ds.sceneIndex>=0&&+ds.sceneIndex<comparisons[currentTheme].scenes.length){currentScene=+ds.sceneIndex;sceneRevealed=false;render(false);document.querySelector('.scene-choice[data-scene-index="'+currentScene+'"]')?.focus({preventScroll:true})}
else if(el.id==="sceneReveal"){revealScene();render(false);document.querySelector("#sceneAnswer")?.focus({preventScroll:true})}
else if(el.id==="missionFilter"&&location.hash==="#mission"){missionOnlyPending=!missionOnlyPending;render(false);document.querySelector("#missionFilter")?.focus({preventScroll:true})}
else if(el.id==="missionReveal"&&Object.hasOwn(missionBy,activeMission)){missionRevealed=true;render(false);document.querySelector("#missionAnswer")?.focus({preventScroll:true})}
else if(el.id==="missionDone"){recordMission();render(false);document.querySelector(".mission-finish a")?.focus({preventScroll:true})}
else if(ds.worksheetBand!==undefined&&location.hash==="#worksheet"&&/^[012]$/.test(ds.worksheetBand)){worksheetBand=Number(ds.worksheetBand);render(false);document.querySelector('[data-worksheet-band="'+worksheetBand+'"]')?.focus({preventScroll:true})}
else if(el.id==="worksheetMono"&&location.hash==="#worksheet"){worksheetMono=!worksheetMono;render(false);document.querySelector("#worksheetMono")?.focus({preventScroll:true})}
else if(el.id==="courseSheetAnswers"&&courseSheetActive()){sheetAnswers=!sheetAnswers;render(false);document.querySelector("#courseSheetAnswers")?.focus({preventScroll:true})}
else if(el.id==="courseSheetMono"&&courseSheetActive()){sheetMono=!sheetMono;render(false);document.querySelector("#courseSheetMono")?.focus({preventScroll:true})}
else if(el.id==="printCourseSheet"&&courseSheetActive()){window.print()}
else if(el.id==="printWorksheet"&&location.hash==="#worksheet"){window.print()}
else if(el.id==="printTeacherGuide"&&location.hash==="#teacher-guide"){window.print()}
else if(el.id==="printSample"){window.print()}
else if(ds.say){speech(ds.say,ds.slow==="true"?.65:.85)}
else if(el.id==="dailyStart"&&(location.hash===""||location.hash==="#home")){startDaily()}
else if(ds.start){const level=Number(ds.start),count=ds.count===undefined?10:Number(ds.count);if([1,2,3].includes(level)&&PRACTICE_COUNTS.includes(count)&&(!session||confirm("途中のクイズをやめて、新しく始めますか？"))){if(ds.guideUnit)rememberGuideUnit(ds.guideUnit);start(level,null,count)}}
else if(ds.focusLevel!==undefined){if(/^[123]$/.test(ds.focusLevel))startFocusReview(Number(ds.focusLevel),ds.focusLabel)}
else if(ds.reviewStart!==undefined){startReview(+ds.reviewStart)}
else if(ds.answer!==undefined){choose(+ds.answer)}
else if(el.id==="next"){next()}
else if(el.id==="quit"){persistSession();goto("#quiz")}
else if(el.id==="retryWrong"&&summary?.wrong.length){if(session)goto("#play");else start(summary.level,summary.wrong)}
else if(el.id==="resetRecord"&&confirm("かぞえあそびや クイズの つづきも、これまでの きろくも ぜんぶ けしますか？")){touch=freshCount();save(COUNT_KEY,touch);seen=[];records=[];session=null;summary=null;review=restoreReview(null);unsavedReview.clear();save(REVIEW_KEY,review);discovered.clear();sceneRevealed=false;save(SCENE_KEY,[]);gameCorrect.clear();gameState=null;save(GAME_KEY,[]);missionDone.clear();missionOnlyPending=false;missionRevealed=false;save(MISSION_KEY,[]);persistSession();save("kazoekata-seen-v1",seen);save("kazoekata-record-v1",records);render(false)}
});
document.addEventListener("load",e=>{if(e.target?.classList?.contains("generated-art")&&e.target.naturalWidth>0)e.target.parentElement?.classList.add("art-loaded")},true);
document.addEventListener("load",e=>{if(e.target?.classList?.contains("object-photo")&&e.target.naturalWidth>0)e.target.parentElement?.classList.add("photo-loaded")},true);
document.addEventListener("error",e=>{
 const img=e.target;if(!img?.isConnected)return;
 if(img.classList?.contains("quiz-illustration")){img.hidden=true;return}
 if(img.matches?.(".object-hero .object-photo")&&img.closest(".object-photo-has-alternate")){
  selectObjectMedium("art","photo");speechStatus("しゃしんが ひらけないよ。");return;
 }
},true);
document.addEventListener("error",e=>{if(e.target?.classList?.contains("object-photo"))e.target.parentElement?.classList.remove("photo-loaded")},true);
document.addEventListener("load",e=>{if(e.target?.classList?.contains("scene-ref-img")&&e.target.naturalWidth>0)e.target.parentElement?.classList.add("scene-ref-loaded")},true);
document.addEventListener("error",e=>{if(e.target?.classList?.contains("scene-ref-img"))e.target.parentElement?.classList.remove("scene-ref-loaded")},true);
document.addEventListener("load",e=>{if(e.target?.classList?.contains("quiz-ref-img")&&e.target.naturalWidth>0)e.target.parentElement?.classList.add("quiz-ref-loaded")},true);
document.addEventListener("error",e=>{if(e.target?.classList?.contains("quiz-ref-img"))e.target.parentElement?.classList.remove("quiz-ref-loaded")},true);
document.addEventListener("input",e=>{if(e.target.id==="search"){search=e.target.value;objectLimit=24;bookResults()}});
window.addEventListener("hashchange",()=>{render();app.focus?.({preventScroll:true})});
window.KAZOEKATA_TEST={data:D,comparisons,pools,by,match:matches,shuffle,render,start,choose,next,getSession:()=>session,getSummary:()=>summary,getReview:()=>({pending:Object.fromEntries([1,2,3].map(level=>[level,[...review.pending[level]]])),total:reviewCount()}),startReview,startFocusReview,focusGroups,focusLabel,reviewReadingTarget,restoreSession,labLabels,labGroups,getLabGroup:()=>labGroup,dailyPlan,collectionStats,collectionBadges,getSimpleMode:()=>simpleMode,getCollectionTab:()=>collectionTab,getGallery:()=>visualGallery,getAccess:()=>({...access}),getSpeechStatus:()=>speechMessage,courseSheetRows,getCourseSheet:()=>({route:sheetRoute,mono:sheetMono,answers:sheetAnswers}),atlasItems,atlasPhoto,getAtlasLimit:()=>atlasLimit,getObjectMedia:()=>objectMediaChoice,objectIllustrationInfo:Object.fromEntries(objectIllustrationInfo),getWorksheet:()=>({band:worksheetBand,mono:worksheetMono,ids:MISSIONS.filter(m=>m.band===worksheetBand).map(m=>m.id)}),getLab:()=>({label:labLabel,number:labNumber}),getLabPrediction:()=>({enabled:labPredict,revealed:labAnswerShown}),getLabPractice:()=>labPractice?JSON.parse(JSON.stringify(labPractice)):null,practiceQuestions,classifyExamples,classifyQuestions,getClassify:()=>classifyRound?JSON.parse(JSON.stringify(classifyRound)):null,photoPracticeGroups,practicePhoto,photoPracticeItems,getPhotoPractice:()=>photoPracticeRound?JSON.parse(JSON.stringify(photoPracticeRound)):null,gameAccepted,drillThemes,drillQuestions,getDrill:()=>drillRound?JSON.parse(JSON.stringify(drillRound)):null,getGame:()=>({state:gameState?{...gameState,options:[...gameState.options]}:null,correct:[...gameCorrect],total:gameIds.size,themes:[...gameThemes]}),learningTotals,getDiscovery:()=>({scenes:discovered.size,themes:themeCount(),theme:currentTheme,index:currentScene,revealed:sceneRevealed}),getGuide:()=>({grade,units:unitsFor(grade).map(u=>u.id),last:{...lastUnitByGrade}}),missions:MISSIONS,getMissions:()=>({done:[...missionDone],active:activeMission,revealed:missionRevealed}),sceneArt,quizObject,objects:objectCounters,photos:photoMap,scenePhotoRefs,objectThemes,quizPhotoRefs,quizPhoto,beginnerTopics};
render();
})();
