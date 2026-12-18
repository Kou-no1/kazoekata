/* Catalog and comparison layout acceptance tests against a production build. */
const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const root=path.resolve(process.argv[2]||process.env.TEST_SITE_ROOT||path.join(__dirname,"../dist")),target=path.join(__dirname,"../test-results");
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
 for(const [width,height,min] of [[320,568,150],[390,844,220],[900,700,200]]){
  const p=await b.newPage({viewport:{width,height},serviceWorkers:"block",reducedMotion:"reduce"});
  await p.goto(url+"#book");await p.locator(".book-browse-all").click();
  await p.evaluate(()=>{while(document.querySelector("#moreObjects"))document.querySelector("#moreObjects").click()});
  const cards=await p.locator(".object-search-results .example-card").evaluateAll(nodes=>nodes.map(n=>[
   n.dataset.objectName,["illustration","photo","diagram","text"].find(type=>n.querySelector(type==="photo"?".object-photo":".object-thumb-"+type))||"name"
  ]));
  const totals={photo:0};for(const [,k] of cards)totals[k]=(totals[k]||0)+1;
  console.log(width,totals);
  assert.equal(new Set(cards.map(x=>x[0])).size,475);
  if(process.env.CATALOG_REPORT){console.log(JSON.stringify(cards));break}
  assert.deepEqual(totals,{illustration:322,photo:0,name:8,diagram:100,text:45});
  assert.equal(new Map(cards).get("フィルム"),"illustration");
  assert.equal(new Map(cards).get("新聞紙"),"illustration");
  for(const name of ["遺体","銃","大砲","弾丸","紙巻きたばこ","喫煙","たばこの箱","たばこの外箱"])
   assert.equal(new Map(cards).get(name),"name",name);
  assert.ok(cards.slice(0,totals.illustration).every(x=>x[1]==="illustration"));
  assert.equal(await p.locator(".example-card[data-name-only]").count(),totals.name);
  assert.equal(await p.locator(".example-card[data-name-only] img").count(),0);
  if(width===390){
   const result=await p.evaluate(async()=>{
    let photos=0;
    const entries=Object.entries(window.CATALOG_ILLUSTRATIONS);
    for(const [name,{id,note}] of entries){
     const card=document.querySelector('.object-search-results [data-object-name="'+name+'"]');
     if(!card?.querySelector('.generated-art')?.src.includes('/'+id+'.webp?v='))throw Error('thumbnail '+name);
    }
    for(const [name,{id,note}] of entries){
     history.replaceState(null,"","#object/"+encodeURIComponent(name));
     window.KAZOEKATA_TEST.render(false);
     const find=s=>document.querySelector(".object-page "+s);
     const image=find(".generated-art");
     if(!image?.src.includes('/'+id+'.webp?v=')||!find(".object-hero").textContent.includes(note))throw Error('illustration '+name);
     await image.decode();
     const photo=window.EXAMPLE_PHOTOS[name],button=find('[data-object-medium="photo"]');
     if(!!button!==!!photo)throw Error('switch '+name);
     if(!photo)continue;
     photos++;button.click();
     const actual=find(".object-photo");
     if(!actual?.src.endsWith(photo.path+'?v='+photo.sha256.slice(0,12)))throw Error('photo '+name);
     await actual.decode();
     find('[data-object-medium="art"]').click();
     if(find(".object-photo")||find(".generated-art")?.src!==image.src)throw Error('restore '+name);
    }
    return [entries.length,photos];
   });
   assert.deepEqual(result,[237,148]);
   console.log("PASS 237 new illustrations, 148 public photo switches and 89 illustration-only pages");
  }
  await p.goto(url+"#scene/1");await p.locator(".scene-choice").first().waitFor();
  assert.ok(await p.locator(".scene-choice .art").evaluateAll(nodes=>nodes.every(n=>n.getBoundingClientRect().height>=110)));
  await p.goto(url+"#compare-game/0");await p.locator(".game-choice").first().waitFor();
  const result=await p.evaluate(({min,width})=>{
   const t=window.KAZOEKATA_TEST,issues=[],bottom=s=>document.querySelector(s).getBoundingClientRect().bottom;
   let count=0,options=0,prompt=0,smallest=Infinity;
   function measure(id){
    const rect=document.querySelector(".game-prompt .art").getBoundingClientRect();
    const q=bottom(".game-prompt h2+p"),a=bottom(".game-options");
    smallest=Math.min(smallest,rect.height);options=Math.max(a,options);prompt=Math.max(q,prompt);count++;
    if(rect.height<min||rect.top<0||q>innerHeight||(width===390&&a>innerHeight)||document.documentElement.scrollWidth>innerWidth||document.querySelector(".game-prompt").innerText.includes("イラストの れい"))issues.push([id,rect.height,q,a]);
   }
   for(const [i,c] of t.comparisons.entries()){
    location.hash="compare-game/"+i;t.render(true);
    for(const [j,s] of c.scenes.entries()){
     measure([i,j]);document.querySelector(".game-choice").click();document.querySelector("#gameNext")?.click();
    }
   }
   // Reproducible drill sampling without changing the application.
   const random=Math.random;let seed=17;
   Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
   for(let n=0;n<8;n++){
    location.hash="compare-drill";t.render(true);
    location.hash="compare-drill/play";t.render(true);
    for(let i=0;i<6;i++){
     measure("drill"+n+"-"+i);
     document.querySelector(".drill-choice").click();if(i<5)document.querySelector("#drillNext").click();
    }
   }
   Math.random=random;
   return {count,smallest,prompt,options,issues};
  },{min,width});
  console.log(width,result);assert.equal(result.count,135);assert.deepEqual(result.issues,[]);
  await p.close();
 }
 }finally{await b?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
