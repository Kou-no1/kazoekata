/* Deterministic client-state tests; independent of browser scheduling. */
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const source=fs.readFileSync(path.join(__dirname,"..","pwa.js"),"utf8");
async function exercise(initialController){
 const eventTarget=()=>{const handlers={};return {addEventListener:(n,f)=>{(handlers[n]??=[]).push(f)},emit:(n,v)=>{for(const f of handlers[n]||[])f(v)}}};
 const nodes=Object.fromEntries(["pwaStatus","offlineNotice","pwaInstall","pwaUpdate"].map(id=>[id,{hidden:true,textContent:"",...eventTarget()}]));
 const document={querySelector:s=>nodes[s.slice(1)]},win={isSecureContext:true,...eventTarget()};
 let reloads=0;const location={protocol:"https:",reload:()=>reloads++};
 const messages=[],active={state:"activated",postMessage:m=>messages.push(m.type),...eventTarget()};
 const waiting={state:"installed",postMessage:m=>messages.push(m.type),...eventTarget()};
 let updates=0,now=0;
 const reg={update:async()=>{updates++},active,waiting:initialController?waiting:null,installing:null,...eventTarget()};
 const sw={controller:initialController?active:null,register:async()=>reg,ready:Promise.resolve(reg),...eventTarget()};
 const navigator={onLine:true,serviceWorker:sw};
 new Function("document","window","location","navigator","Date",source)(document,win,location,navigator,{now:()=>now});
 await Promise.resolve();await Promise.resolve();await Promise.resolve();
 return {advance:minutes=>{now+=minutes*60000},updates:()=>updates,eventTarget,location,nodes,sw,reg,active,win,navigator,messages,reloads:()=>reloads};
}
async function run(){
 let count=0;const check=(value,label)=>{assert.ok(value,label);count++};
 const a=await exercise(false),button=a.nodes.pwaUpdate;
 check(a.messages.join()==="KAZOEKATA_CLAIM_CLIENTS","request re-claim once");
 check(button.hidden===false&&button.textContent==="ページを開き直す","manual recovery available");
 check(a.reloads()===0,"no unsolicited reload");
 a.navigator.onLine=false;a.win.emit("offline");check(button.hidden,"no recovery reload offline");button.emit("click");check(a.reloads()===0,"offline click ignored");
 a.navigator.onLine=true;a.win.emit("online");check(a.messages.length===1&&!button.hidden,"no duplicate claim");
 button.emit("click");check(a.reloads()===1,"explicit recovery reload");
 a.sw.controller=a.active;a.sw.emit("controllerchange");check(button.hidden&&a.nodes.pwaStatus.textContent.includes("準備ができました"),"ready only after actual controller");
 check(a.reloads()===1,"claim does not reload");
 const b=await exercise(true);check(b.nodes.pwaUpdate.textContent==="新しい版に更新"&&!b.nodes.pwaUpdate.hidden,"existing update available");b.nodes.pwaUpdate.emit("click");check(b.messages.join()==="KAZOEKATA_ACTIVATE_UPDATE"&&b.reloads()===0,"explicit update request");b.sw.emit("controllerchange");check(b.reloads()===1,"explicit update reloads after controllerchange");
 for(const controlled of [true,false]){
  const quiz=await exercise(controlled);quiz.location.hash="#play";quiz.nodes.pwaUpdate.emit("click");
  if(controlled){quiz.sw.controller={};quiz.sw.emit("controllerchange")}
  check(!quiz.reloads()&&quiz.nodes.pwaStatus.textContent.includes("ホーム"),"defer manual action");
  quiz.location.hash="#home";quiz.win.emit("hashchange");check(quiz.reloads()===1,"manual action at home");
 }
 const c=await exercise(true);
 c.reg.waiting=null;c.location.hash="#play";c.sw.controller={};c.sw.emit("controllerchange");
 check(c.reloads()===0,"stay in quiz");
 c.location.hash="#home";c.win.emit("hashchange");c.win.emit("pageshow");
 check(c.reloads()===1,"reload once at home");
 const d=await exercise(false);
 for(let i=0;i<10;i++){d.win.emit("pageshow");d.win.emit("online")}
 check(d.updates()===1,"first check only after repeated returns");
 let expected=1;
 for(const delay of [30,120,360,360,30]){
   d.advance(delay-1);d.win.emit("pageshow");check(d.updates()===expected,"throttled before "+delay);
   d.advance(1);d.win.emit("pageshow");check(d.updates()===++expected,"check at "+delay);
   const worker={state:"installing",...d.eventTarget()};
   d.reg.installing=worker;d.reg.emit("updatefound");d.reg.installing=null;
   worker.state=expected===5?"installed":"redundant";worker.emit("statechange");
 }
 console.log(count+" PWA client checks passed");
}
run().catch(error=>{console.error(error);process.exitCode=1});
