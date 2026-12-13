"use strict";
// Read-only readiness report. This never publishes, approves materials or substitutes for actual CI.
const fs=require("node:fs"),path=require("node:path");
const {photoReviewReasons}=require("./build-production.cjs");
function summarize(e,ledger,catalog,reasonFn=photoReviewReasons){
 const validate=list=>{if(!Array.isArray(list)||!list.length||new Set(list.map(x=>x.id)).size!==list.length||list.some(x=>!["pending","passed"].includes(x.status)))throw Error("Invalid evidence list");return list};
 const missing=list=>validate(list).filter(x=>x.status!=="passed"||typeof x.evidence!=="string"||!x.evidence.trim()).map(x=>({id:x.id,label:x.label}));
 const art=ledger.assets,photos=catalog.items.filter(i=>i.status==="registered");
 return {release:e.release,technicalGate:"verify exact-commit CI separately",manualBlockers:missing(e.manualChecks),productBlockers:missing(e.productChecks),generated:{approved:art.filter(x=>x.status==="approved").length,total:art.length,priorityPending:art.filter(x=>x.priority===1&&x.status==="pending").map(x=>x.assetId)},photos:{registered:photos.length,withheld:photos.filter(i=>reasonFn(i.photo).length>0).length},officialManualEvidenceReady:missing(e.manualChecks).length===0,productEvidenceReady:missing(e.productChecks).length===0};
}
function current(root=path.resolve(__dirname,"..")){
 const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
 return summarize(read("docs/v3-release-readiness.json"),read("assets/illustrations/registry.json"),read("assets/example-photos/catalog.json"));
}
if(require.main===module){const r=current();console.log(JSON.stringify(r,null,2));if(process.argv.includes("--require-manual")&&!r.officialManualEvidenceReady)process.exitCode=1;if(process.argv.includes("--require-product")&&!r.productEvidenceReady)process.exitCode=1}
module.exports={summarize,current};
