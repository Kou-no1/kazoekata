/* Decode every quiz illustration in its actual layout. */
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const root=path.join(__dirname,".."),target=path.join(root,"test-results");
fs.mkdirSync(target,{recursive:true});
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp",".webmanifest":"application/manifest+json"};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,"http://127.0.0.1"),scope="/kazoekata/";
 if(!url.pathname.startsWith(scope)){res.writeHead(404).end();return}
 const file=path.resolve(root,url.pathname.slice(scope.length)||"index.html");
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return}
 res.setHeader("Content-Type",mime[path.extname(file)]||"application/octet-stream");
 res.setHeader("Cache-Control","no-store");fs.createReadStream(file).pipe(res);
});
(async()=>{
 let b;
 try{
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 const url="http://127.0.0.1:"+server.address().port+"/kazoekata/";
 b=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH||undefined});
 for(const [width,height] of [[320,568],[390,844],[768,1024]]){
  const p=await b.newPage({viewport:{width,height},serviceWorkers:"block",reducedMotion:"reduce"});
  await p.goto(url+"#home");await p.waitForSelector(".count-piece");
  await p.evaluate(()=>window.KAZOEKATA_TEST.start(1));await p.waitForSelector(".choice");
  const result=await p.evaluate(async()=>{
   const t=window.KAZOEKATA_TEST,s=t.getSession(),issues=[];
   let max=0,count=0;
   for(const level of [1,2,3])for(const q of t.pools[level]){
    s.level=level;s.questions[0]=q;t.render(false);
    const pic=document.querySelector(".quiz-illustration");
    await pic.decode();
    const box=pic.parentElement.getBoundingClientRect(),r=document.querySelector(".question").getBoundingClientRect(),a=pic.getBoundingClientRect();
    // The panoramic train has white margins above and below its middle third.
    const half=window.QUIZ_ART[q.id]==="trainSet"?a.height/6:a.height/2;
    if(pic.naturalWidth!==480||pic.hidden||a.width<1||a.left<box.left-1||a.right>box.right+1||Math.abs(a.y+a.height/2-box.y-box.height/2)+half>box.height/2+1||
       document.documentElement.scrollWidth>innerWidth||r.bottom>innerHeight||box.y<0||document.querySelector(".quizart svg,.quiz-ref-img,.quiz-photo-credit"))issues.push(q.id);
    max=Math.max(max,r.bottom);count++;
   }
   return {issues,max,count};
  });
  console.log(width,height,result);assert.equal(result.count,163);assert.deepEqual(result.issues,[]);
  for(const id of ["a0","a12","a19","b2"]){
   await p.evaluate(id=>{
    const t=window.KAZOEKATA_TEST,s=t.getSession();s.level=id.startsWith("a")?3:1;s.questions[0]=t.pools.flat().find(q=>q.id===id);t.render(false);
    return document.querySelector(".quiz-illustration").decode();
   },id);
   await p.screenshot({path:path.join(target,"art-"+width+"-"+id+".png")});
  }
  await p.close();
 }
 }finally{await b?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
