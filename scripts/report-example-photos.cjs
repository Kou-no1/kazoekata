/* Local review report. Visual/technical checks are not legal or release approval. */
const fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,"..");
const catalog=JSON.parse(fs.readFileSync(path.join(root,"assets/example-photos/catalog.json"),"utf8"));
const items=catalog.items,registered=items.filter(i=>i.status==="registered");
const labels=[...new Set(items.flatMap(i=>i.counters))];
const result={
 total:items.length,registered:registered.length,unregistered:items.filter(i=>i.status!=="registered").map(i=>i.name),
 photos:registered.filter(i=>i.photo.kind==="photo").length,
 scenes:registered.filter(i=>i.photo.kind==="scene").length,
 visualPending:registered.filter(i=>i.photo.visualReview!=="passed").map(i=>i.name),
 additionalRightsPending:registered.filter(i=>i.photo.additionalRightsReview?.status==="pending").map(i=>({name:i.name,reason:i.photo.additionalRightsReview.reason})),
 sourceVerificationPending:registered.filter(i=>i.photo.verification!=="commons-api-and-reviewed-source").map(i=>i.name),
 groups:labels.map(label=>{const g=items.filter(i=>i.counters.includes(label));return {label,total:g.length,registered:g.filter(i=>i.status==="registered").length}}),
 note:"Internal image inventory only; not a legal clearance, user test or publication authorization."
};
console.log(JSON.stringify(result,null,2));
if(process.argv.includes("--release-check")&&(result.unregistered.length||result.visualPending.length||result.additionalRightsPending.length||result.sourceVerificationPending.length)){
 console.error("Image review gate not satisfied.");process.exitCode=1;
}
