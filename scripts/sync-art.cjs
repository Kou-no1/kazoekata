/* Validate the asset ledger and synchronize only human-approved local WebP derivatives.
   Source masters should be stored outside this public repo.
   Usage: node scripts/sync-art.cjs --write --version 2.5.2
   Checks: node scripts/sync-art.cjs (no writes)
*/
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8"),write=(p,s)=>fs.writeFileSync(path.join(root,p),s);
const w={};for(const p of ["data.js","questions.js","illustrations.js"])new Function("window",read(p))(w);
const ledger=JSON.parse(read("assets/illustrations/registry.json"));
const ids=new Set(w.ART_KEYS),entries=ledger.assets;
assert.equal(ledger.appId,"kazoekata");assert.equal(ledger.schemaVersion,1);
assert.equal(entries.length,ids.size);assert.equal(new Set(entries.map(a=>a.assetId)).size,ids.size);
assert.deepEqual(Object.keys(w.QUIZ_ART).sort(),w.QUESTION_POOLS.flat().map(q=>q.id).sort(),"complete quiz art mapping");
for(const id of Object.values(w.QUIZ_ART))assert.ok(entries.some(a=>a.assetId===id&&a.status==="approved"),"unregistered "+id);
function sizeWebP(b){
 assert.ok(b.length>=30&&b.toString("ascii",0,4)==="RIFF"&&b.toString("ascii",8,12)==="WEBP","invalid WebP header");
 assert.equal(b.readUInt32LE(4)+8,b.length,"invalid RIFF size");
 for(let pos=12;pos+8<=b.length;){
  const type=b.toString("ascii",pos,pos+4),len=b.readUInt32LE(pos+4),p=pos+8;
  assert.ok(p+len<=b.length,"broken WebP chunk");
  if(type==="VP8X"){assert.ok(len>=10);assert.equal(b[p]&2,0,"animated WebP is not accepted");return [b.readUIntLE(p+4,3)+1,b.readUIntLE(p+7,3)+1]}
  if(type==="VP8L"){assert.ok(len>=5&&b[p]===47);const bits=b.readUInt32LE(p+1);return [(bits&16383)+1,((bits>>>14)&16383)+1]}
  if(type==="VP8 "){assert.ok(len>=10&&b[p+3]===157&&b[p+4]===1&&b[p+5]===42);return [b.readUInt16LE(p+6)&16383,b.readUInt16LE(p+8)&16383]}
  pos=p+len+(len%2);
 }
 throw Error("missing WebP image header");
}
const {versioned,stampHtml}=require("./asset-url.cjs");
const {createHash}=require("node:crypto");
const map={};let pending=0,totalBytes=0;
for(const a of entries){
 const id=a.assetId;
 assert.ok(ids.has(id)&&/^[A-Za-z0-9_-]+$/.test(id),"unknown or invalid art id "+id);assert.ok([1,2,3].includes(a.priority));
 assert.deepEqual(a.entryLabels,w.COUNTERS.filter(d=>d.art===id).map(d=>d.label),"entry references "+id);
 assert.deepEqual(a.comparisonScenes,w.COMPARISONS.flatMap((c,t)=>c.scenes.flatMap((s,i)=>s.art===id?[{theme:t,scene:i,label:s.label,name:c.name}]:[])),"scene references "+id);
 assert.deepEqual(a.questionIds,w.QUESTION_POOLS.flat().filter(q=>w.QUIZ_ART[q.id]===id).map(q=>q.id),"question references "+id);
 if(a.status==="pending"){assert.equal(a.generated,null,"pending item must not be published");pending++;continue}
 assert.equal(a.status,"approved","unknown asset status "+id);
 const g=a.generated;assert.ok(g&&g.origin==="GPT Images","record provenance "+id);
 assert.equal(g.webPath,"assets/illustrations/"+id+".webp","local path "+id);
 assert.ok(typeof g.masterRef==="string"&&g.masterRef.trim().length>0&&Number.isInteger(g.masterWidth)&&Number.isInteger(g.masterHeight)&&Math.max(g.masterWidth,g.masterHeight)>=1024,"record master and size "+id);
 assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(g.generatedAt)&&/^\d{4}-\d{2}-\d{2}$/.test(g.reviewedAt)&&g.reviewedAt>=g.generatedAt,"record dates "+id);
 assert.equal(g.contentReview,"passed","review content "+id);assert.equal(g.rightsReview,"passed","review rights "+id);
 assert.ok(typeof g.reviewNotes==="string"&&g.reviewNotes.trim(),"review notes "+id);
 const b=fs.readFileSync(path.join(root,g.webPath));const [width,height]=sizeWebP(b);
 if(g.sha256!==undefined||g.masterSha256!==undefined){
  assert.match(g.masterSha256||"",/^[0-9a-f]{64}$/,"record master hash "+id);
  assert.match(g.sha256||"",/^[0-9a-f]{64}$/,"record derivative hash "+id);
  assert.equal(require("node:crypto").createHash("sha256").update(b).digest("hex"),g.sha256,"derivative hash mismatch "+id);
 }
 assert.equal(g.width,width);assert.equal(g.height,height);assert.ok(Math.max(width,height)>=480&&Math.min(width,height)>=240&&b.length<=300000,"derivative size or weight "+id);
 map[id]=versioned(g.webPath,b);totalBytes+=b.length;
}
assert.ok(totalBytes<=18000000,"offline image payload exceeds 18 MB; optimize assets");
const art=read("illustrations.js"),sw=read("sw.js");
const artNext=art.replace(/const GENERATED_ART=\{[^\n]*\};/, "const GENERATED_ART="+JSON.stringify(map)+";");
const url=file=>versioned(file,file==="illustrations.js"?artNext:fs.readFileSync(path.join(root,file)));
const html=read("index.html"),htmlNext=stampHtml(html,url);
const versionList=(_,key,list)=>"const "+key+"="+JSON.stringify(JSON.parse(list).map(p=>url(p.split("?")[0])))+";";
const swNext=sw.replace(/^const (SHELL|PHOTO_SHELL)=(\[[^\n]*\]);/gm,versionList).replace(/const GENERATED_SHELL=\[[^\n]*\];/, "const GENERATED_SHELL="+JSON.stringify(Object.values(map))+";");
assert.ok(art.includes("const GENERATED_ART=")&&sw.includes("const GENERATED_SHELL="),"generated map anchors");
if(artNext!==art||swNext!==sw||htmlNext!==html){
 const args=process.argv.slice(2),i=args.indexOf("--version");
 const current=sw.match(/const VERSION="([^"]+)";/)?.[1];
 const fingerprint=createHash("sha256").update(htmlNext).update(swNext.replace(/^const VERSION=.*$/m,"")).digest("hex").slice(0,12);
 const version=i>=0?args[i+1]:"dev-"+fingerprint;
 if(!args.includes("--write")||(i>=0&&!/^\d+\.\d+\.\d+$/.test(version||""))||version===current)
  throw Error("Stale asset references. Run npm run pages:prepare and commit the updated index, maps and workers.");
 write("index.html",htmlNext);write("illustrations.js",artNext);write("sw.js",swNext.replace(/const VERSION="[^"]+";/,'const VERSION="'+version+'";'));
}
console.log(ids.size+" asset IDs validated; "+Object.keys(map).length+" approved generated derivatives, "+pending+" pending, "+totalBytes+" bytes");
