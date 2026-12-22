// Run after pages:prepare. Simulate network faults only on localhost.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const control=require('./control-worker.cjs');
async function scenario(browser,site,mode){
 const root=path.resolve(__dirname,'..',site);
 let injected=false;
 const server=http.createServer((req,res)=>{
  const file=path.resolve(root,new URL(req.url,'http://localhost').pathname.slice('/kazoekata/'.length)||'index.html');
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return res.writeHead(404).end();
  const send=()=>{
   res.setHeader('Content-Type',({'.webp':'image/webp','.html':'text/html','.css':'text/css','.js':'application/javascript'})[path.extname(file)]||'application/octet-stream');
   let bytes=fs.readFileSync(file);
   if(mode==='claim'&&file.endsWith('sw.js'))bytes=bytes.toString().replaceAll('self.clients.claim()','Promise.resolve()');
   res.end(bytes);
  };
  if(!injected&&file.endsWith('/snackBag.webp')){
   injected=true;
   if(mode==='short')return setTimeout(send,250);
   if(mode==='delay')return setTimeout(send,32000);
   if(mode==='missing')return res.writeHead(404).end();
  }
  send();
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const ctx=await browser.newContext({viewport:{width:375,height:667}});
 try{
  const page=await ctx.newPage(),start=Date.now();
  await page.goto('http://127.0.0.1:'+server.address().port+'/kazoekata/#home');
  if(mode==='missing'){
   await assert.rejects(control(page,start),/initial save failed/);
   assert.deepEqual(await page.evaluate(()=>caches.keys()),[]);
  }else{
   if(mode==='claim'){
    await page.locator('#pwaUpdate:not([hidden])').waitFor({state:'attached',timeout:55000});
    await ctx.setOffline(true);
    await page.waitForFunction(()=>navigator.onLine===false&&document.querySelector('#pwaUpdate').hidden);
    await ctx.setOffline(false);
   }
   const state=await control(page,start);
   if(mode==='delay')assert.ok(state.elapsed>=32000&&state.elapsed<60000);
   if(mode==='claim')assert.ok(state.reopened);
  }
  assert.ok(injected);console.log('PASS',site,mode,Date.now()-start,'ms');
 }finally{await ctx.close();server.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH});
 try{for(const [site,mode] of [['.','short'],['.','delay'],['dist','delay'],['dist','missing'],['dist','claim']])await scenario(browser,site,mode)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
