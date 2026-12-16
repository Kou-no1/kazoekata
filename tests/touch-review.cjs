const assert=require("node:assert/strict");
module.exports=async function review({p,at,go,click,shot,visible,width}){
 const bounds=async selectors=>p.evaluate(selectors=>selectors.map(s=>{
  const {x,y,width,height}=document.querySelector(s).getBoundingClientRect();
  return [x,y+scrollY,width,height];
 }),selectors);
 const toggle="[data-photo-key]";
 async function compare(selectors,loaded){
  const before=await bounds(selectors);
  await click(toggle);await at(loaded).waitFor();
  assert.deepEqual(await bounds(selectors),before,"stable media and text "+selectors.join(", "));
  console.log(width,"unchanged",selectors,before);
 }
 await p.evaluate(()=>localStorage.removeItem("kazoekata-session-v2"));
 await p.reload();
 await go("adults","h1");
 await at("h1").filter({hasText:"おとなの方へ"}).waitFor();
 assert.match(await p.locator("main").innerText(),/生成イラスト.*採点/);
 await go("object/猫",".object-page");
 assert.match(await at(".object-page").innerText(),/すわった 茶色と 白の ねこ/);
 await go("access","[data-access-option=motion]");
 await click("[data-access-option=motion]");
 await at("html[data-access-motion=true]").waitFor();
 await go("reading/counter/"+encodeURIComponent("人")+"/1",".lab-reading");
 assert.equal(await at(".lab-reading").textContent(),"ひとり");
 const matrices=await p.locator(".lab-result svg [transform]").evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).transform));
 assert.ok(matrices.length&&matrices.every(m=>m!=="none"));
 await shot("06-reading");
 await go("access","[data-access-option=motion]");await click("[data-access-option=motion]");
 await go("home",".count-piece");
 for(const [round,size,name] of [[1,3,"01-pencil"],[2,4,"02-pairs"],[5,10,"03-apple"]]){
  await p.evaluate(round=>localStorage.setItem("kazoekata-touch-v1",JSON.stringify({round,order:[],step:"touch",hint:false})),round);
  await p.reload();await at(".count-piece").waitFor();
  assert.equal(await p.locator(".count-piece").count(),size);
  for(let i=0;i<size;i++)await click('[data-count-item="'+i+'"]');
  await click('[data-count-do="move"]');
  if(round===2){await click('[data-count-guess="2"]');await at('[data-count-do="next"]').waitFor()}
  else await at('[data-count-guess="'+size+'"]').waitFor();
  await shot(name);
 }
 await go("scene/1","#sceneReveal");await click("#sceneReveal");await at("#sceneAnswer").waitFor();
 await compare([".scene-focus-art .scene-reference",toggle,".scene-focus-art p","#sceneAnswer"],".scene-focus-art .scene-ref-loaded");
 await go("home",".count-piece");
 await p.evaluate(()=>{const t=window.KAZOEKATA_TEST;t.start(1,["b4","b0"].map(id=>t.pools[1].find(q=>q.id===id)))});
 await at(".choice").waitFor();
 const quiz=[".quizart",toggle,".question",".choices"];
 for(const s of quiz.slice(0,3))await visible(s);
 await compare(quiz,".quiz-ref-loaded");
 for(const s of quiz.slice(0,3))await visible(s);
 await click(toggle);
 const answer=await p.evaluate(()=>{const q=window.KAZOEKATA_TEST.getSession().questions[0];return q.choices.indexOf(q.correct)});
 await click('[data-answer="'+answer+'"]');await at(".feedback").waitFor();
 await shot("04-quiz-art");
 await compare([...quiz,".feedback"],".quiz-ref-loaded");
 await shot("05-quiz-photo");
};
