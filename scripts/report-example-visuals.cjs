/* Unified visual teaching inventory. Counts implementation, not legal clearance or publication readiness. */
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const root=path.join(__dirname,".."),read=p=>fs.readFileSync(path.join(root,p),"utf8"),w={};
for(const p of ["data.js","example-photos.js","example-diagrams.js","example-texts.js"])new Function("window",read(p))(w);
const items=JSON.parse(read("assets/example-photos/catalog.json")).items;
const plan=JSON.parse(read("docs/example-visual-plan-v2.7.json")).items;
const expected=[...new Set(w.COUNTERS.flatMap(d=>d.examples))],byName=new Map(items.map(i=>[i.name,i]));
assert.deepEqual(items.map(i=>i.name),expected);assert.equal(byName.size,items.length);
const media={photo:w.EXAMPLE_PHOTOS,diagram:w.EXAMPLE_DIAGRAMS,text:w.EXAMPLE_TEXTS},assigned=new Map();
for(const [medium,map] of Object.entries(media))for(const name of Object.keys(map)){
 assert.ok(byName.has(name),"Unknown example: "+name);
 assert.ok(!assigned.has(name),"Duplicate visual medium: "+name);
 assert.equal(byName.get(name).status,medium==="photo"?"registered":"pending",name);
 assigned.set(name,medium);
}
const planned=new Map();for(const i of plan){
 assert.ok(byName.has(i.name),"Unknown plan item: "+i.name);
 assert.ok(!planned.has(i.name),"Duplicate plan item: "+i.name);
 assert.equal(i.id,byName.get(i.name).id);assert.deepEqual(i.counters,byName.get(i.name).counters);
 planned.set(i.name,i);
 if(i.implementation==="example-diagrams.js")assert.equal(assigned.get(i.name),"diagram",i.name);
 if(i.implementation==="example-texts.js")assert.equal(assigned.get(i.name),"text",i.name);
 if(i.status==="photo-visual-review-passed"){
  const p=byName.get(i.name).photo;
  assert.equal(assigned.get(i.name),"photo",i.name);
  assert.equal(p.visualReview,"passed",i.name);
  assert.equal(p.sourceFile,i.sourceFile,i.name);
  assert.equal(p.visualReviewedAt,i.visualReviewedAt,i.name);
 }
}
for(const [name,medium] of assigned)if(medium!=="photo")assert.equal(planned.get(name)?.implementation,medium==="diagram"?"example-diagrams.js":"example-texts.js",name);
const photos=items.filter(i=>i.status==="registered");
assert.deepEqual(photos.map(i=>i.name),Object.keys(media.photo));
for(const i of photos)assert.deepEqual(i.photo,media.photo[i.name],i.name);
const missing=items.filter(i=>!assigned.has(i.name));
const count=(map,key)=>map[key]=(map[key]||0)+1;
const remainingByPlan={};for(const i of missing)count(remainingByPlan,planned.get(i.name)?.proposedMedium||"not-yet-planned");
const reviewedPhotos=photos.filter(i=>i.photo.visualReview==="passed"),reviewedOriginals=plan.filter(i=>assigned.has(i.name)&&["diagram","text"].includes(assigned.get(i.name))&&i.status==="browser-qa-passed");
const reviewedCount=reviewedPhotos.length+reviewedOriginals.length;
const summary={total:items.length,implemented:assigned.size,reviewRecorded:reviewedCount,reviewRecordedPercent:Number((reviewedCount/items.length*100).toFixed(1)),implementedAwaitingReview:assigned.size-reviewedCount,coveragePercent:Number((assigned.size/items.length*100).toFixed(1)),remaining:missing.length,
 realPhotos:photos.filter(i=>i.photo.kind==="photo").length,sceneOrReference:photos.filter(i=>i.photo.kind==="scene").length,
 photoVisualReviewed:photos.filter(i=>i.photo.visualReview==="passed").length,
 originalDiagrams:Object.keys(media.diagram).length,originalTextExamples:Object.keys(media.text).length,
 originalBrowserQaRecorded:plan.filter(i=>assigned.has(i.name)&&i.status==="browser-qa-passed").length,
 originalBrowserQaNotRecorded:plan.filter(i=>assigned.has(i.name)&&["diagram","text"].includes(assigned.get(i.name))&&i.status!=="browser-qa-passed").length,
 photoRightsPending:photos.filter(i=>i.photo.additionalRightsReview?.status==="pending").length,
 photoSourceVerificationPending:photos.filter(i=>i.photo.verification!=="commons-api-and-reviewed-source").length,
 remainingByPlan};
assert.equal(summary.implemented+summary.remaining,summary.total);
assert.equal(summary.realPhotos+summary.sceneOrReference+summary.originalDiagrams+summary.originalTextExamples,summary.implemented);
assert.ok(summary.reviewRecorded<=summary.implemented);
assert.equal(summary.reviewRecorded+summary.implementedAwaitingReview,summary.implemented);
const releaseBlockers={missing:missing.map(i=>({name:i.name,plannedMedium:planned.get(i.name)?.proposedMedium||null})),photoVisualReview:photos.filter(i=>i.photo.visualReview!=="passed").map(i=>i.name),originalBrowserQa:plan.filter(i=>assigned.has(i.name)&&["diagram","text"].includes(assigned.get(i.name))&&i.status!=="browser-qa-passed").map(i=>i.name),additionalRights:photos.filter(i=>i.photo.additionalRightsReview?.status==="pending").map(i=>({name:i.name,reason:i.photo.additionalRightsReview.reason})),sourceVerification:photos.filter(i=>i.photo.verification!=="commons-api-and-reviewed-source").map(i=>i.name)};
const result={...summary,releaseBlockers,visualReviewPending:photos.filter(i=>i.photo.visualReview!=="passed").map(i=>i.name),originalBrowserQaPending:plan.filter(i=>assigned.has(i.name)&&["diagram","text"].includes(assigned.get(i.name))&&i.status!=="browser-qa-passed").map(i=>i.name),missing:missing.map(i=>({name:i.name,counters:i.counters,plannedMedium:planned.get(i.name)?.proposedMedium||null})),
 note:"Counts unique implemented photo/scene, diagram and text examples. Planning-only records are not counted. Review recorded means photo visual review or original-content browser QA was recorded; neither implies legal clearance or end-user approval. Browser QA, rights clearance, end-user review and release approval are separate. Legacy fallback illustrations are not counted."};
console.log(JSON.stringify(process.argv.includes("--check")?summary:result,null,2));

// Full visual coverage gate; unlike the legacy photo-only gate, original diagrams/texts count.
// Passing this gate is not human legal, safety, user-testing or publication approval.
if(process.argv.includes("--release-check")&&Object.values(releaseBlockers).some(list=>list.length)){console.error("Visual coverage/review gate not satisfied; see releaseBlockers.");process.exitCode=1;}
