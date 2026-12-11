/* Quantitative diagram data and renderer checks. */
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),root=path.join(__dirname,".."),w={};
new Function("window",fs.readFileSync(path.join(root,"example-diagrams.js"),"utf8"))(w);
const d=w.EXAMPLE_DIAGRAMS,p=JSON.parse(fs.readFileSync(path.join(root,"docs/example-visual-plan-v2.7.json"),"utf8")),catalog=JSON.parse(fs.readFileSync(path.join(root,"assets/example-photos/catalog.json"),"utf8"));
assert.equal(Object.keys(d).length,100);assert.deepEqual(Object.keys(d).sort(),p.items.filter(i=>i.proposedMedium==="structured-diagram"&&i.status!=="planning-only").map(i=>i.name).sort());
for(const [n,v] of Object.entries(d)){assert.ok(catalog.items.some(i=>i.name===n));assert.ok(v.note&&v.short);assert.ok(w.exampleDiagram(n,true).includes('role="img"'));assert.ok(w.exampleDiagram(n,false).includes("diagram-mini"));if(v.cells){assert.ok(v.columns);assert.ok(v.marks.every(i=>Number.isInteger(i)&&i>=0&&i<v.cells.length));}}
assert.equal(d["日付"].cells[24],"15");assert.equal(d["日付"].cells.indexOf("1"),10);assert.equal(d["日付"].cells.length,42);assert.equal(d["和室の広さ"].cells.length,6);assert.equal(d["睡眠時間"].segments,8);assert.equal(d["勉強時間"].segments,2);assert.equal(d["温度"].cells[d["温度"].marks[0]],"20");assert.equal(d["月の名前"].cells.length,12);assert.equal(w.exampleDiagram("unknown",true),"");assert.equal(d["建物の階"].cells[d["建物の階"].marks[0]],"2階");
for(const [n,count] of [["場所",3],["公園の場所",2],["修理箇所",2],["料理の種類",3],["料理の量",2]])assert.equal(d[n].marks.length,count,n);
assert.equal(parseInt(d["代金"].rows[0][0])+parseInt(d["代金"].rows[0][2]),parseInt(d["代金"].rows[1][1]));
assert.equal(parseInt(d["お金"].rows[0][0])+parseInt(d["お金"].rows[0][2]),parseInt(d["お金"].rows[1][1]));
for(const n of ["花の種類","動物の種類","商品の種類"])assert.equal(d[n].rows.length-1,parseInt(d[n].rows.at(-1)[1]),n);
for(const n of ["展示品","商品","相撲の取組"])assert.equal(d[n].marks.length,3,n);
for(const n of ["囲碁の対局","将棋の対局","授業の一時間分","宿泊"])assert.equal(d[n].marks.length,2,n);
for(const n of ["航空便","定期便","バスの便"])assert.equal(d[n].rows.length-1,parseInt(d[n].short),n);
assert.equal(d["旅行"].rows.filter(r=>r[1].startsWith("夜")).length,2);
assert.equal(d["フィルムの画面"].cells.length,3);assert.equal((w.exampleDiagram("フィルムの画面",true).match(/class="diagram-film-frame"/g)||[]).length,3);
const people=Object.entries(d).filter(([,v])=>v.layout==="people");
assert.equal(people.length,12);
for(const [name,v] of people){
 const total=v.groups.reduce((a,g)=>a+g.members.length,0),count=v.countUnit==="groups"?v.groups.length:total;
 assert.equal(count,parseInt(v.short),name);
 assert.ok(v.groups.every(g=>g.label&&g.members.length&&g.members.every(m=>["adult","child"].includes(m))),name);
 const html=w.exampleDiagram(name,true);assert.equal((html.match(/class="diagram-person(?: diagram-person-child)?"/g)||[]).length,total,name);
 assert.equal((html.match(/class="diagram-people-group"/g)||[]).length,v.groups.length,name);
}
assert.deepEqual(d["親子ペア"].groups.map(g=>g.members),[["adult","child"],["adult","child"]]);
assert.deepEqual(d["家庭"].groups.map(g=>g.members.length),[3,2]);
for(const n of ["相談","問い合わせ","練習","試合","実験","訪問","機会","電話の会話","申込みの口数","銀行口座","店舗","商店","飲食店"])assert.equal(d[n].marks.length,parseInt(d[n].short),n);
assert.equal(d["予定"].rows.length-1,parseInt(d["予定"].short));assert.equal(d["寄付"].rows.length-1,parseInt(d["寄付"].short));
const objects=Object.entries(d).filter(([,v])=>v.layout==="objects");assert.equal(objects.length,27);
for(const [name,v] of objects){const count=v.groups.reduce((sum,g)=>sum+g.items.length,0),html=w.exampleDiagram(name,true);
 assert.equal(v.countUnit==="groups"?v.groups.length:count,parseInt(v.short),name);
 assert.ok(v.groups.every(g=>g.label&&["box","plain","bag","wrapper","carton","roof","chitsu"].includes(g.kind)&&g.items.length&&g.items.every(k=>["pencil","sweet","mattress","quilt","udon","ramen","cloth","pillar","rice","fish","veg","empty","fishblock","smallbox","pile","shirt","pants","egg","drop","ray","burst","bolt","teabowl","bite","wahon","scrollroll"].includes(k))),name);
 assert.equal((html.match(/class="diagram-object diagram-symbol-/g)||[]).length,count,name);
 assert.equal((html.match(/class="diagram-object-group diagram-container-/g)||[]).length,v.groups.length,name);
}
assert.equal(d["箱入り鉛筆"].groups.flatMap(g=>g.items).length,6);
assert.equal(d["外箱入りの商品"].groups.flatMap(g=>g.items).length,8);
assert.ok(d["反物"].note.includes("異なる"));assert.ok(d["うどん玉"].note.includes("重さ"));
for(const n of ["涙","光","花火","雷","食べ物のひと口分"]){const v=d[n];assert.equal(v.countUnit==="groups"?v.groups.length:v.groups.flatMap(g=>g.items).length,2,n);}
assert.equal(d["茶"].groups.length,1);assert.ok(d["雷"].note.includes("避難"));assert.ok(d["花火"].note.includes("火花の数ではなく"));
assert.equal(d["和本"].groups[0].items.length,3);assert.equal(d["帙に収めた書物"].groups[0].items.length,2);
assert.equal(d["和本"].groups.length,1);assert.equal(d["帙に収めた書物"].groups.length,1);assert.equal(d["巻物"].groups.length,2);
assert.ok(d["和本"].note.includes("冊数は決まっていない"));
console.log("100 original diagrams including 27 object/event examples validated");
