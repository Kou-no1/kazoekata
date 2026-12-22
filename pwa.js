/* Optional enhancement only; the static app works without Service Workers. */
(()=>{
"use strict";
const status=document.querySelector("#pwaStatus"),offline=document.querySelector("#offlineNotice"),install=document.querySelector("#pwaInstall"),update=document.querySelector("#pwaUpdate");
let registration=null,installPrompt=null,requestedUpdate=false,lastClaimWorker=null;
const tracked=new WeakSet();
const setStatus=text=>{status.textContent=text};
const network=()=>{offline.hidden=navigator.onLine!==false};
network();
window.addEventListener("online",network);window.addEventListener("offline",network);
window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();installPrompt=event;install.hidden=false});
install.addEventListener("click",async()=>{
  if(!installPrompt)return;
  const prompt=installPrompt;installPrompt=null;install.hidden=true;
  try{await prompt.prompt();await prompt.userChoice}catch(error){setStatus("ブラウザのメニューからホーム画面に追加してください。")}
});
window.addEventListener("appinstalled",()=>{installPrompt=null;install.hidden=true});
if(!("serviceWorker" in navigator)||!window.isSecureContext||!["http:","https:"].includes(location.protocol)){
  setStatus("この環境ではオフライン保存を利用できません。HTTPSの公開ページから開いてください。");return;
}
const sw=navigator.serviceWorker;
let controller=sw.controller,pending=false,reloading=false;
function safeHome(){
  return !document.hidden&&(!location.hash||location.hash==="#home")&&!document.querySelector('.count-stage [data-count-do="again"]');
}
let reopen=false;
function applyAtHome(){
  if((!pending&&!reopen)||reloading||!safeHome()||(reopen&&navigator.onLine===false))return;
  reloading=true;
  location.reload();
}
const delays=[30,120,360].map(minutes=>minutes*60000);
let lastCheck=-Infinity,failures=0;
function checkVersion(){
  applyAtHome();
  if(reloading||document.hidden||navigator.onLine===false||!registration||registration.installing)return;
  const now=Date.now();
  if(now-lastCheck<delays[failures])return;
  lastCheck=now;
  registration.update().catch(()=>{}); // Keep the current offline lesson available.
}
window.addEventListener("hashchange",applyAtHome);
window.addEventListener("pageshow",checkVersion);
window.addEventListener("online",checkVersion);
document.addEventListener?.("visibilitychange",checkVersion);
function refresh(){
  if(requestedUpdate)return;
  if(reopen&&!sw.controller){update.hidden=true;setStatus("ホームに もどったら 開き直すよ。");return;}
  reopen=false;
  if(pending){update.hidden=true;setStatus("新しい版を保存しました。次にホームを開くと更新します。");applyAtHome();return;}
  update.hidden=true;update.disabled=false;update.textContent="新しい版に更新";
  if(registration?.waiting&&sw.controller){
    update.hidden=false;setStatus("新しい版があります。学習の区切りで更新できます。");return;
  }
  if(sw.controller){setStatus("オフライン利用の準備ができました。音声は端末の機能に依存します。");return;}
  const active=registration?.active;
  if(active?.state==="activated"){
    // Activation may finish while the first page is navigating. Ask the active
    // worker to claim again, without skipping a waiting version or reloading.
    if(lastClaimWorker!==active){
      lastClaimWorker=active;
      try{active.postMessage({type:"KAZOEKATA_CLAIM_CLIENTS"})}catch(error){/* manual recovery remains available */}
    }
    update.textContent="ページを開き直す";
    update.hidden=navigator.onLine===false;
    setStatus("教材の保存が完了しました。学習の区切りでオンラインのままページを開き直すと、オフライン利用の準備を完了できます。");
    return;
  }
  setStatus("オフライン利用の準備中です。初回は通信が必要です。");
}
function track(worker){
  if(!worker||tracked.has(worker))return;
  tracked.add(worker);
  // Retiring an old active worker is not a failed install.
  let installing=worker.state==="installing";
  worker.addEventListener("statechange",()=>{
    if(installing&&worker.state==="redundant"){
      if(update.dataset)update.dataset.saveFailure=sw.controller?"update":"initial";
      failures=Math.min(failures+1,delays.length-1);
      lastCheck=Date.now();
      installing=false;
    }else if(worker.state==="installed"||worker.state==="activated"){
      if(update.dataset)delete update.dataset.saveFailure;
      failures=0;
      installing=false;
    }
    if(worker.state==="redundant"&&!sw.controller&&!registration?.active){update.hidden=true;setStatus("オフライン保存できませんでした。オンラインで再度開いてください。");}
    else refresh();
  });
}
sw.addEventListener("controllerchange",()=>{
  if(requestedUpdate&&sw.controller){requestedUpdate=false;pending=true;}
  if(controller&&sw.controller&&controller!==sw.controller)pending=true;
  controller=sw.controller;
  refresh();
});
window.addEventListener("online",refresh);window.addEventListener("offline",refresh);
update.addEventListener("click",()=>{
  if(registration?.waiting&&sw.controller){
    requestedUpdate=true;update.disabled=true;setStatus("更新しています…");
    registration.waiting.postMessage({type:"KAZOEKATA_ACTIVATE_UPDATE"});return;
  }
  if(!sw.controller&&registration?.active?.state==="activated"&&navigator.onLine!==false){
    reopen=true;update.hidden=true;setStatus("ホームに もどったら 開き直すよ。");applyAtHome();
  }
});
sw.register("./sw.js",{scope:"./",updateViaCache:"none"}).then(reg=>{
  registration=reg;checkVersion();track(reg.installing);track(reg.active);reg.addEventListener("updatefound",()=>{track(reg.installing);refresh()});
  refresh();sw.ready.then(readyReg=>{registration=readyReg;track(readyReg.active);refresh()});
}).catch(()=>setStatus("オフライン保存できませんでした。オンラインではそのまま学習できます。"));
})();
