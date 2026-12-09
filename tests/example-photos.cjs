const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8"),w={};
new Function("window",read("data.js"))(w);new Function("window",read("example-photos.js"))(w);
const catalog=JSON.parse(read("assets/example-photos/catalog.json")),expected=[...new Set(w.COUNTERS.flatMap(d=>d.examples))],map=w.EXAMPLE_PHOTOS;
assert.equal(catalog.appId,"kazoekata");assert.equal(catalog.items.length,475);assert.equal(expected.length,475);assert.deepEqual(catalog.items.map(i=>i.name),expected);assert.equal(new Set(catalog.items.map(i=>i.id)).size,475);
const paths=[];for(const i of catalog.items){assert.deepEqual(i.counters,w.COUNTERS.filter(d=>d.examples.includes(i.name)).map(d=>d.label));if(i.status==="pending"){assert.equal(i.photo,null);assert.ok(!Object.hasOwn(map,i.name));continue}
assert.equal(i.status,"registered");const p=i.photo;assert.deepEqual(map[i.name],p);assert.ok(["photo","scene"].includes(p.kind));assert.ok(p.source.startsWith("https://commons.wikimedia.org/wiki/File:"));assert.ok(p.author&&p.license&&p.reviewedAt&&p.review);assert.match(p.path,/^assets\/example-photos\/object-[0-9a-f-]+\.webp$/);assert.ok(fs.statSync(path.join(root,p.path)).size<100000);const b=fs.readFileSync(path.join(root,p.path));assert.equal(b.toString("ascii",0,4),"RIFF");assert.equal(b.toString("ascii",8,12),"WEBP");paths.push(p.path)}
assert.deepEqual(Object.keys(map),catalog.items.filter(i=>i.status==="registered").map(i=>i.name));
assert.deepEqual(JSON.parse(read("sw.js").match(/const PHOTO_SHELL=(\[[^\n]*\]);/)[1]),paths);
console.log("475 object mappings validated; "+paths.length+" actual local photo/scene assets registered; "+(475-paths.length)+" pending");
