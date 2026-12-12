/* Original text-example inventory, reading structure and grouping checks. */
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),root=path.join(__dirname,".."),w={};
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
for(const p of ["data.js","example-diagrams.js","example-texts.js","example-photos.js"])new Function("window",read(p))(w);
const t=w.EXAMPLE_TEXTS,plan=JSON.parse(read("docs/example-visual-plan-v2.7.json")),cat=JSON.parse(read("assets/example-photos/catalog.json"));
assert.equal(Object.keys(t).length,45);assert.deepEqual(Object.keys(t).sort(),plan.items.filter(i=>i.proposedMedium==="original-text-example"&&i.status!=="planning-only").map(i=>i.name).sort());
for(const [n,v] of Object.entries(t)){assert.ok(cat.items.some(i=>i.name===n&&i.status==="pending"),n);assert.ok(!Object.hasOwn(w.EXAMPLE_DIAGRAMS,n)&&!Object.hasOwn(w.EXAMPLE_PHOTOS,n),n);assert.ok(v.note&&v.short&&v.title,n);assert.ok(w.exampleText(n,true).includes("text-example-visual"),n);assert.ok(w.exampleText(n,false).includes("text-example-mini"),n);}
for(const n of ["文字","漢字","ひらがな"])assert.equal(t[n].glyphs.length,3);
for(const n of ["文章の行","詩の行","ノートの行"])assert.equal(t[n].lines.length,3);
for(const n of ["問題","質問","クイズ","課題","演題"])assert.equal(t[n].lines.length,2);
for(const n of ["メール","本の章","文章の章","配布資料","申込書","新聞","新聞の銘柄","新聞社の発行紙"])assert.equal(t[n].cards.length,2);
for(const n of ["配布資料","申込書","新聞"])assert.deepEqual(t[n].cards[0],t[n].cards[1]);
assert.notEqual(t["新聞の銘柄"].cards[0].heading,t["新聞の銘柄"].cards[1].heading);
assert.notEqual(t["新聞社の発行紙"].cards[0].heading,t["新聞社の発行紙"].cards[1].heading);
for(const n of ["短歌","和歌"])assert.deepEqual(t[n].mora,[5,7,5,7,7]);
for(const n of ["俳句","川柳"])assert.deepEqual(t[n].mora,[5,7,5]);
assert.equal(w.exampleText("unknown",true),"");for(const n of ["歌","音楽","楽曲","アニメのエピソード","作品","書物","漫画の巻","全集","銀行","地方銀行"])assert.equal(t[n].cards.length,2,n);
assert.deepEqual(t["書物"].cards[0],t["書物"].cards[1]);
for(const n of ["歌","音楽","楽曲","漫画の巻","全集","銀行","地方銀行"])assert.notEqual(t[n].cards[0].heading,t[n].cards[1].heading,n);
for(const n of ["文字","漢字","ひらがな"])assert.equal((w.exampleText(n,true).match(/class="text-example-glyphs"/g)||[]).length,1,n);
for(const n of ["名簿の人数","事件","事故"])assert.equal(t[n].lines.length,parseInt(t[n].short),n);
assert.equal(t["神様"].cards.length,1);assert.ok(t["神様"].cards[0].lines[0].includes("二柱（ふたはしら）"));assert.ok(t["神様"].note.includes("架空"));console.log("45 original text examples validated");
