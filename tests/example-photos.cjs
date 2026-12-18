const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8"),w={};
new Function("window",read("data.js"))(w);new Function("window",read("example-photos.js"))(w);
const catalog=JSON.parse(read("assets/example-photos/catalog.json")),expected=[...new Set(w.COUNTERS.flatMap(d=>d.examples))],map=w.EXAMPLE_PHOTOS;
assert.equal(catalog.appId,"kazoekata");assert.equal(catalog.items.length,475);assert.equal(expected.length,475);assert.deepEqual(catalog.items.map(i=>i.name),expected);assert.equal(new Set(catalog.items.map(i=>i.id)).size,475);
const paths=[];for(const i of catalog.items){assert.deepEqual(i.counters,w.COUNTERS.filter(d=>d.examples.includes(i.name)).map(d=>d.label));if(i.status==="pending"){assert.equal(i.photo,null);assert.ok(!Object.hasOwn(map,i.name));continue}
assert.equal(i.status,"registered");const p=i.photo;assert.deepEqual(map[i.name],p);assert.ok(["photo","scene"].includes(p.kind));assert.ok(p.source.startsWith("https://commons.wikimedia.org/wiki/File:"));assert.ok(p.author&&p.license&&p.reviewedAt&&p.review);assert.match(p.path,/^assets\/example-photos\/object-[0-9a-f-]+\.webp$/);assert.ok(fs.statSync(path.join(root,p.path)).size<100000);const b=fs.readFileSync(path.join(root,p.path));assert.equal(b.toString("ascii",0,4),"RIFF");assert.equal(b.toString("ascii",8,12),"WEBP");assert.equal(crypto.createHash("sha256").update(b).digest("hex"),p.sha256,"image byte integrity "+i.name);if(p.visualReview!==undefined)assert.ok(["pending","passed"].includes(p.visualReview));if(p.visualReview==="passed")assert.ok(p.visualReviewedAt&&p.visualReviewNotes);paths.push(p.path)}
assert.deepEqual(Object.keys(map),catalog.items.filter(i=>i.status==="registered").map(i=>i.name));
assert.deepEqual(JSON.parse(read("sw.js").match(/const PHOTO_SHELL=(\[[^\n]*\]);/)[1]),paths.map(p=>p+"?v="+crypto.createHash("sha256").update(fs.readFileSync(path.join(root,p))).digest("hex").slice(0,12)));
const hon=catalog.items.filter(i=>i.counters.includes("本"));assert.equal(hon.length,33);assert.ok(hon.every(i=>i.status==="registered"),"本の全33項目の画像を維持");for(const label of ["匹","羽","房","台","足","杯","枚","個","冊","膳","束","両","頭","着","棹","尾","粒","輪","双","把","帖","艘","橋","間","領","編成","部屋","流れ","つ","戸","室","条","旒","床","機","岳","脚","瓶","群れ","峰","串","食","校","缶","隻","戸前","棟","社","対","重ね","腹","梱","客","皿","錠","軒","株","斤","俵","張り","切れ","面","口（器物）"]){const group=catalog.items.filter(i=>i.counters.includes(label));assert.ok(group.length&&group.every(i=>i.status==="registered"),"Completed group maintained: "+label)}console.log("33 hon example images and 475 object mappings validated; "+paths.length+" actual local photo/scene assets registered; "+(475-paths.length)+" pending");

// Visual rejection is specific to the exact source/crop pair. A prior API/rate-limit failure is not a visual rejection.
const selected=JSON.parse(read("assets/example-photos/selected-sources.json"));
for(const i of catalog.items.filter(i=>i.status==="registered")){
 const rejected=selected.filter(s=>s.name===i.name&&s.visualRejected===true);
 assert.ok(!rejected.some(s=>s.file===i.photo.sourceFile&&JSON.stringify(s.cropBox??null)===JSON.stringify(i.photo.cropBox??null)),"Visually rejected source/crop pair in active map: "+i.name);
}
