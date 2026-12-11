/* Quantitative diagram data and renderer checks. */
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),root=path.join(__dirname,".."),w={};
new Function("window",fs.readFileSync(path.join(root,"example-diagrams.js"),"utf8"))(w);
const d=w.EXAMPLE_DIAGRAMS,p=JSON.parse(fs.readFileSync(path.join(root,"docs/example-visual-plan-v2.7.json"),"utf8")),catalog=JSON.parse(fs.readFileSync(path.join(root,"assets/example-photos/catalog.json"),"utf8"));
assert.equal(Object.keys(d).length,34);assert.deepEqual(Object.keys(d).sort(),p.items.filter(i=>i.proposedMedium==="structured-diagram").map(i=>i.name).sort());
for(const [n,v] of Object.entries(d)){assert.ok(catalog.items.some(i=>i.name===n));assert.ok(v.note&&v.short);assert.ok(w.exampleDiagram(n,true).includes('role="img"'));assert.ok(w.exampleDiagram(n,false).includes("diagram-mini"));if(v.cells){assert.ok(v.columns);assert.ok(v.marks.every(i=>Number.isInteger(i)&&i>=0&&i<v.cells.length));}}
assert.equal(d["日付"].cells[24],"15");assert.equal(d["日付"].cells.indexOf("1"),10);assert.equal(d["日付"].cells.length,42);assert.equal(d["和室の広さ"].cells.length,6);assert.equal(d["睡眠時間"].segments,8);assert.equal(d["勉強時間"].segments,2);assert.equal(d["温度"].cells[d["温度"].marks[0]],"20");assert.equal(d["月の名前"].cells.length,12);assert.equal(w.exampleDiagram("unknown",true),"");assert.equal(d["建物の階"].cells[d["建物の階"].marks[0]],"2階");
for(const [n,count] of [["場所",3],["公園の場所",2],["修理箇所",2],["料理の種類",3],["料理の量",2]])assert.equal(d[n].marks.length,count,n);
assert.equal(parseInt(d["代金"].rows[0][0])+parseInt(d["代金"].rows[0][2]),parseInt(d["代金"].rows[1][1]));
assert.equal(parseInt(d["お金"].rows[0][0])+parseInt(d["お金"].rows[0][2]),parseInt(d["お金"].rows[1][1]));
for(const n of ["花の種類","動物の種類","商品の種類"])assert.equal(d[n].rows.length-1,parseInt(d[n].rows.at(-1)[1]),n);
console.log("34 original diagram definitions and quantitative examples validated");
