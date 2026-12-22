// Initial control only. A version upgrade must independently verify its cache and bytes.
const {setTimeout:pause}=require('node:timers/promises');
module.exports=async function controlWorker(page,start=Date.now()){
 const history=[],errors=[];
 const failed=r=>errors.push([r.status(),new URL(r.url()).pathname]);
 const lost=r=>errors.push([r.failure()?.errorText,new URL(r.url()).pathname]);
 page.context().on('response',response);page.context().on('requestfailed',lost);
 function response(r){if(r.status()>=400)failed(r)}
 let reopened=false,last;
 try{
  await page.evaluate(()=>{
   if(!navigator.serviceWorker)throw Error("service workers unsupported");
   window.__swReady=false;
   navigator.serviceWorker.ready.then(()=>{window.__swReady=true});
  });
  // Reject a failed installation promptly, even when ready never resolves.
  await page.waitForFunction(()=>window.__swReady===true||
   document.querySelector("#pwaUpdate")?.dataset.saveFailure==="initial",
   undefined,{timeout:Math.max(1,180000-(Date.now()-start))});
  while(Date.now()-start<180000){
   const s=await page.evaluate(async()=>{
    const sw=navigator.serviceWorker;
    if(!sw)return {unsupported:true};
    const r=await sw.getRegistration(),button=document.querySelector('#pwaUpdate');
    return {registered:!!r,installing:r?.installing?.state,waiting:r?.waiting?.state,active:r?.active?.state,
      controlled:!!sw.controller,online:navigator.onLine,visible:!document.hidden,
      retry:!!button&&!button.hidden&&!button.disabled,failed:button?.dataset.saveFailure,
      home:!!document.querySelector('.count-stage')};
   });
   if(JSON.stringify(s)!==last){history.push([Date.now()-start,s]);last=JSON.stringify(s)}
   if(s.unsupported)throw Error('service workers unsupported');
   if(s.failed==='initial'&&!s.controlled)throw Error('initial save failed');
   if(s.controlled&&(!reopened||s.home))return {elapsed:Date.now()-start,history,oldRetained:s.failed==='update'};
   if(!reopened&&!s.controlled&&s.active==='activated'&&s.online&&s.visible&&s.retry){
    const route=new URL(page.url()).hash;
    if(route&&route!=='#home')await page.evaluate(()=>location.hash='home');
    await page.locator('.count-stage').first().waitFor({timeout:Math.max(1,180000-(Date.now()-start))});
    const before=await page.evaluate(()=>{
     document.querySelector('.pwa-panel').open=true;
     const b=document.querySelector('#pwaUpdate');
     if(navigator.serviceWorker.controller||!navigator.onLine||b.hidden||b.disabled||!b.getClientRects().length)return null;
     b.click();return performance.timeOrigin;
    });
    if(before!==null){
     reopened=true;
     await page.waitForFunction(t=>performance.timeOrigin!==t&&!!navigator.serviceWorker.controller&&!!document.querySelector('.count-stage'),before,{timeout:Math.max(1,180000-(Date.now()-start))});
    }
    if(route&&route!=='#home')await page.evaluate(h=>location.hash=h,route);
    if(reopened)return {elapsed:Date.now()-start,history,reopened};
   }
   await pause(200);
  }
  throw Error(history.at(-1)?.[1].online===false?'waiting for network':'no controller within 180 seconds');
 }catch(e){
  const cachesInfo=await page.evaluate(async()=>Promise.all((await caches.keys()).filter(k=>k.startsWith('kazoekata-shell-')).map(async k=>[k,(await(await caches.open(k)).keys()).length]))).catch(()=>[]);
  const states=await page.evaluate(async()=>{
   const r=await navigator.serviceWorker?.getRegistration();
   return {installing:r?.installing?.state,waiting:r?.waiting?.state,active:r?.active?.state,online:navigator.onLine};
  }).catch(()=>null);
  console.error({states,elapsed:Date.now()-start,url:page.url().split(/[?#]/)[0],history:JSON.stringify(history),errors,cachesInfo});
  throw e;
 }finally{page.context().off('response',response);page.context().off('requestfailed',lost)}
};
