/* Optional enhancement only; the static app works without Service Workers. */
(()=>{
"use strict";
const status=document.querySelector("#pwaStatus"),offline=document.querySelector("#offlineNotice"),install=document.querySelector("#pwaInstall"),update=document.querySelector("#pwaUpdate");
let registration=null,installPrompt=null,requestedUpdate=false;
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
function refresh(){
  update.hidden=!(registration?.waiting&&sw.controller);
  if(!update.hidden)setStatus("新しい版があります。学習の区切りで更新できます。");
  else if(sw.controller)setStatus("オフライン利用の準備ができました。音声は端末の機能に依存します。");
  else setStatus("オフライン利用の準備中です。初回は通信が必要です。");
}
function track(worker){
  if(worker)worker.addEventListener("statechange",()=>{if(worker.state==="redundant"&&!sw.controller)setStatus("オフライン保存できませんでした。オンラインで再度開いてください。");else refresh()});
}
sw.addEventListener("controllerchange",()=>{if(requestedUpdate){location.reload();return}refresh()});
update.addEventListener("click",()=>{
  if(!registration?.waiting)return;
  requestedUpdate=true;update.disabled=true;setStatus("更新しています…");
  registration.waiting.postMessage({type:"KAZOEKATA_ACTIVATE_UPDATE"});
});
sw.register("./sw.js",{scope:"./",updateViaCache:"none"}).then(reg=>{
  registration=reg;track(reg.installing);reg.addEventListener("updatefound",()=>track(reg.installing));
  refresh();sw.ready.then(()=>refresh());
}).catch(()=>setStatus("オフライン保存できませんでした。オンラインではそのまま学習できます。"));
})();
