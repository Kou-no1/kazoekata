/* Data integrity checks, not linguistic expert verification. */
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
// Freeze questions and comparison themes at main b99d64d, independent of the new art map.
assert.equal(require("node:crypto").createHash("sha256").update(fs.readFileSync(path.join(__dirname,"..","questions.js"),"utf8").replace(/\r\n/g,"\n")).digest("hex"),"c0d2168820e3ac2579c977fe37acb9b1ffb16bbf9109a2306c1db0a780d1fba0");
const w={};for(const p of ["data.js","questions.js","illustrations.js"])new Function("window",fs.readFileSync(path.join(__dirname,"..",p),"utf8"))(w);
function validateContent(w,check){
 for(const [unit,n,expected] of [["軒",3,"さんげん"],["件",3,"さんけん"],["円",4,"よえん"]]){
  check(w.COUNTERS.find(c=>c.label===unit).readings[n-1]===expected,n+unit);
 }
 const counters=w.COUNTERS,comparisons=w.COMPARISONS,pools=w.QUESTION_POOLS,art=new Set(w.ART_KEYS),labels=new Set(counters.map(d=>d.label));
 check(counters.length===148&&labels.size===148,"counter inventory");
 check(counters.reduce((n,d)=>n+d.examples.length,0)===591,"example inventory");
 check(comparisons.length===35&&comparisons.reduce((n,c)=>n+c.scenes.length,0)===87,"scene inventory");
 check(art.size===534,"illustration inventory");
 assert.equal(Object.keys(w.COUNTER_CARD_ART).length,16);
 assert.equal(Object.keys(w.SUPPORT_ART).length,104);
 assert.equal(Object.keys(w.HEADING_ART).length,8);
 for(const [name,id] of Object.entries({...w.COUNTER_CARD_ART,...w.SUPPORT_ART})){assert.ok(counters.some(d=>d.examples.includes(name))&&w.hasGeneratedArt(id),name);assert.ok(!Object.values(w.QUIZ_ART).includes(id))}
 for(const d of counters){check(art.has(d.art)&&d.kana&&d.category&&d.examples.length&&d.readings.every(x=>typeof x==="string"&&x.trim())&&(d.rareReadings||d.readings.length===10),"counter "+d.label)}
 for(const c of comparisons){check(c.name&&c.note&&c.scenes.length>=2,"comparison "+c.name);for(const s of c.scenes)check(labels.has(s.label)&&art.has(s.art)&&s.scene,"scene "+c.name+" "+s.scene)}
 for(let l=1;l<=3;l++){const questions=pools[l];check(questions.length===[0,44,57,62][l]&&new Set(questions.map(q=>q.id)).size===questions.length,"question pool "+l);for(const q of questions)check(q.prompt&&q.note&&art.has(q.art)&&q.choices.length>=2&&new Set(q.choices).size===q.choices.length&&q.choices.includes(q.correct)&&(q.view==="reading"||q.view==="counter"&&q.choices.every(x=>labels.has(x))),"question "+q.id)}
}
let count=0;validateContent(w,(ok,msg)=>{assert.ok(ok,msg);count++});console.log(count+" content structure checks passed");
