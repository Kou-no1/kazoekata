/* Read-only review queue. Shares the production rejection predicate. Never approves or modifies assets. */
"use strict";
const fs=require("node:fs"),path=require("node:path");
const {photoReviewReasons}=require("./build-production.cjs");
const INITIAL=Object.freeze(["本","制服","家","給食","花束","缶入りジュース","箱入り菓子","米袋","図鑑","教室"]);
const DECISIONS=Object.freeze({
  "本": [
    "replace",
    "無地の表紙・白紙または自作文章の本。綴じとページが明瞭な実物。"
  ],
  "制服": [
    "replace",
    "校章・学校名・ブランドがない一般的な制服。人物の写り込みなし。"
  ],
  "家": [
    "replace",
    "住所、表札、位置の特定につながる情報を含まない一般的な住宅。"
  ],
  "給食": [
    "replace",
    "無地の食器と包装なしの料理を使った一人分の給食の例。"
  ],
  "花束": [
    "verify-or-replace",
    "印刷物を含まない花束。束ねた状態と花が分かる写真。"
  ],
  "缶入りジュース": [
    "replace",
    "無地の飲料缶。飲料の例であり、缶の個数を答えさせない。"
  ],
  "箱入り菓子": [
    "replace",
    "無地の箱に入った菓子。箱と中身が見える構図。"
  ],
  "米袋": [
    "replace",
    "無地の米袋。袋の単位を示し、重量の根拠にしない。"
  ],
  "図鑑": [
    "replace",
    "自作の図鑑または掲載条件を確認した実物。表紙の転載条件も確認。"
  ],
  "教室": [
    "replace",
    "児童・名簿・掲示物・学校識別情報を含まない教室。"
  ]
});
function literal(source,name){
 const match=source.match(new RegExp("^const "+name+"=(.+);$","m"));
 if(!match)throw Error("Missing inventory: "+name);
 return JSON.parse(match[1]);
}
function buildQueue(catalog,source,reasonsFor){
 const quick=new Set(literal(source,"quickObjects"));
 const quiz=literal(source,"quizPhotoRefs"), scenes=literal(source,"scenePhotoRefs");
 if(!Array.isArray(catalog.items))throw Error("Invalid catalog");
 if(new Set(catalog.items.map(i=>i.name)).size!==catalog.items.length)throw Error("Duplicate object names");
 const rows=catalog.items.filter(i=>i.status==="registered").flatMap(i=>{
   const reasons=reasonsFor(i.photo);if(!reasons.length)return [];
   const q=Object.entries(quiz).filter(([,n])=>n===i.name).map(([id])=>id);
   const s=Object.entries(scenes).flatMap(([id,names])=>names.flatMap((n,k)=>n===i.name?[id+":"+k]:[]));
   const first=INITIAL.indexOf(i.name), note=i.photo?.additionalRightsReview?.reason??"";
   const sourcePending=reasons.includes("source-verification");
   const privacy=/個人情報|プライバシー|表札|学校識別|肖像|住所|位置情報/.test(note);
   const plan=DECISIONS[i.name];
   const action=sourcePending?"verify-source":plan?.[0]??(privacy?"replace":"verify-or-replace");
   const criterion=sourcePending?"原本と出典・著作者・利用条件の照合。不一致または確認不能なら差し替え。":plan?.[1]??(privacy?"個人・場所を特定できる情報のない代替候補を探す。":"記録された付随権利を個別に確認。根拠が得られなければ代替候補を探す。");
   const priority=first>=0?"P0":quick.has(i.name)||q.some(x=>/^b\d+$/.test(x))?"P1":q.length||s.length||sourcePending?"P2":"P3";
   return [{id:i.id,name:i.name,counters:i.counters,priority,firstBatch:first>=0?first+1:null,quickEntry:quick.has(i.name),quizIds:q,sceneIds:s,reasons,rightsNote:note,source:i.photo?.source??null,license:i.photo?.license??null,visualNote:i.photo?.visualReviewNotes??"",action,criterion,status:"pending",publishAllowed:false}];
 });
 const rank={P0:0,P1:1,P2:2,P3:3};
 rows.sort((a,b)=>rank[a.priority]-rank[b.priority]||(a.firstBatch??Infinity)-(b.firstBatch??Infinity)||Number(b.quickEntry)-Number(a.quickEntry)||b.quizIds.length-a.quizIds.length||b.sceneIds.length-a.sceneIds.length||a.id.localeCompare(b.id,"en"));
 return {schemaVersion:1,registered:catalog.items.filter(i=>i.status==="registered").length,withheld:rows.length,priorities:Object.fromEntries(Object.keys(rank).map(p=>[p,rows.filter(r=>r.priority===p).length])),rows};
}
function currentQueue(root=path.resolve(__dirname,"..")){
 return buildQueue(JSON.parse(fs.readFileSync(path.join(root,"assets/example-photos/catalog.json"),"utf8")),fs.readFileSync(path.join(root,"app.js"),"utf8"),photoReviewReasons);
}
if(require.main===module){
 try{if(process.argv.length!==2)throw Error("Usage: node scripts/review-media-queue.cjs");console.log(JSON.stringify(currentQueue(),null,2));}
 catch(e){console.error(e.message);process.exitCode=1;}
}
module.exports={buildQueue,currentQueue};
