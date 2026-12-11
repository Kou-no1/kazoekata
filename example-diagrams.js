/* Original, deterministic teaching diagrams. No photographs, personal data, or network calls. */
(()=>{
"use strict";
const seq=n=>Array.from({length:n},(_,i)=>String(i+1));
const months=seq(12).map(n=>n+"月");
const dates=Array.from({length:30},(_,i)=>String(i+1));
// April 2026: Wednesday the 1st; Sunday-first grid.
const april=["日","月","火","水","木","金","土","","","",...dates];
while(april.length%7)april.push("");
const rows=(...r)=>r;
const D={
 "時間":{short:"60秒",layout:"rows",title:"時間の たんい",rows:rows(["1分","＝","60秒"]),note:"1分は 60秒。短い時間は 秒や分で あらわせるよ。"},
 "記録":{short:"30秒",layout:"rows",title:"時間を はかった れい",rows:rows(["00:30","30秒"],["02:00","2分"]),note:"30秒・2分は 架空の計測記録の例だよ。"},
 "日付":{short:"4/15",layout:"calendar",title:"2026年4月",cells:april,columns:7,marks:[24],note:"4月15日のように、いつの日かを 日付で あらわすよ。"},
 "日数":{short:"3日",layout:"grid",title:"3日間の れい",cells:["1日目","2日目","3日目"],columns:3,marks:[0,1,2],note:"1日目から3日目までの 3日間の例だよ。"},
 "月の名前":{short:"4月",layout:"grid",title:"1年の 12の月",cells:months,columns:4,marks:[3],note:"4月は 月の名前。期間をあらわす「4か月」とは ちがうよ。"},
 "誕生月":{short:"5月",layout:"grid",title:"たんじょう月の れい",cells:months,columns:4,marks:[4],note:"5月生まれという 架空の例だよ。何月に生まれたかを あらわすよ。"},
 "年数":{short:"3年",layout:"grid",title:"3年間の れい",cells:["1年目","2年目","3年目"],columns:3,marks:[0,1,2],note:"1年が 3つ分あると 3年というよ。"},
 "学年":{short:"3年",layout:"grid",title:"小学校の 学年",cells:seq(6).map(n=>n+"年"),columns:3,marks:[2],note:"小学校の3年生の例だよ。学年の順番を あらわすよ。"},
 "勉強時間":{short:"2時間",layout:"duration",title:"勉強した 時間の れい",start:"15:00",end:"17:00",segments:2,note:"15時から17時まで 休まず勉強したとすると 2時間。時間の数え方の例だよ。"},
 "睡眠時間":{short:"8時間",layout:"duration",title:"ねた 時間の れい",start:"21:00",end:"翌5:00",segments:8,note:"夜9時から次の日の朝5時まで 8時間。架空の例で、必要な睡眠時間の基準ではないよ。"},
 "移動時間":{short:"1時間",layout:"duration",title:"移動した 時間の れい",start:"9:00",end:"10:00",segments:1,note:"9時から10時まで 移動すると 1時間だよ。"},
 "期間":{short:"2週間",layout:"rows",title:"期間を あらわす れい",rows:rows(["1週目","2週目","2週間"],["1か月目","2か月目","2か月"]),note:"2週間と2か月は 別々の期間の例。1か月の日数は 月によってちがうよ。"},
 "生後の月数":{short:"3か月",layout:"grid",title:"生まれてからの 月数",cells:["出生","1か月","2か月","3か月"],columns:2,marks:[3],note:"生まれてから 3か月たったときの 架空の例だよ。"},
 "年齢":{short:"3歳",layout:"grid",title:"年れいの れい",cells:["0歳","1歳","2歳","3歳"],columns:4,marks:[3],note:"生まれたときを0歳として、3回目の誕生日を迎えると3歳になるよ。"},
 "角度":{short:"90°",layout:"angle",title:"直角の れい",note:"直角の大きさは90度。開きの大きさを 度で あらわすよ。"},
 "温度":{short:"20℃",layout:"scale",title:"温度の めもり",cells:["0","10","20","30","40"],columns:5,marks:[2],note:"20℃の温度の例だよ。角度の度とは ちがう意味だよ。"},
 "回数":{short:"3回",layout:"grid",title:"くりかえした 回数",cells:["1回","2回","3回"],columns:3,marks:[0,1,2],note:"同じことを 3度くりかえすと 3回だよ。"},
 "順番":{short:"2番",layout:"grid",title:"順番の れい",cells:["1番","2番","3番"],columns:3,marks:[1],note:"前から2つ目は 2番目だよ。"},
 "番号":{short:"7番",layout:"grid",title:"番号の れい",cells:["4番","7番","9番"],columns:3,marks:[1],note:"ものを見分けるための7番という番号の例。必ずしも7番目という意味ではないよ。"},
 "席順":{short:"2番",layout:"grid",title:"席の 番号の れい",cells:seq(6).map(n=>n+"番"),columns:3,marks:[1],note:"席の番号を1番から順につけた例だよ。"},
 "階数":{short:"3階",layout:"floors",title:"3階建ての れい",cells:["3階","2階","1階"],columns:1,marks:[1],note:"1階、2階、3階の建物の例だよ。2階は上からではなく下から数えた階だよ。"},
 "和室の広さ":{short:"6畳",layout:"tatami",title:"6畳の 間取りの れい",cells:seq(6),columns:2,marks:[],note:"畳6枚分の広さの模式図だよ。畳の実際の大きさは 地域や建物によって ちがうよ。"},
 "通話の回数":{short:"3通話",layout:"grid",title:"電話の 回数の れい",cells:["1通話","2通話","3通話"],columns:3,marks:[0,1,2],note:"電話で3度話した場合の3通話という数え方の例だよ。ふだんは「3回」ともいうよ。"},
 "建物の階":{"short":"2階","layout":"floors","title":"建物の 2階","cells":["3階","2階","1階"],"columns":1,"marks":[1],"note":"地上の1階から 上へ数える例だよ。3階建ての建物の2階を示しているよ。"},
 "場所":{"short":"3か所","layout":"grid","title":"学校の 3つの場所","cells":["玄関","校庭","図書室"],"columns":3,"marks":[0,1,2],"note":"玄関・校庭・図書室という 別々の場所は3か所だよ。"},
 "公園の場所":{"short":"2か所","layout":"grid","title":"まちの 公園","cells":["北の公園","学校","郵便局","南の公園"],"columns":2,"marks":[0,3],"note":"架空のまちの図だよ。公園がある場所だけを数えると2か所だよ。"},
 "修理箇所":{"short":"2か所","layout":"grid","title":"直すところを 数えよう","cells":["机（直す）","いす（直す）","黒板","本棚"],"columns":2,"marks":[0,1],"note":"直すところが机といすの各1つなら 合わせて2か所。直す必要のない場所は数えないよ。"},
 "代金":{"short":"100円","layout":"rows","title":"代金の 合計","rows":[["80円","＋","20円"],["合計","100円"]],"note":"80円と20円の品物を買うと 代金は100円。値段は架空の例だよ。"},
 "お金":{"short":"150円","layout":"rows","title":"お金の 金額","rows":[["100円","＋","50円"],["合計","150円"]],"note":"100円玉1枚と50円玉1枚で150円。硬貨の枚数と金額は ちがう数え方だよ。"},
 "花の種類":{"short":"2種類","layout":"rows","title":"花の 種類を 数えよう","rows":[["チューリップ","2本"],["ひまわり","1本"],["合計","2種類"]],"note":"花は合わせて3本。種類はチューリップとひまわりの2種類だよ。"},
 "動物の種類":{"short":"2種類","layout":"rows","title":"動物の 種類を 数えよう","rows":[["いぬ","2匹"],["ねこ","1匹"],["合計","2種類"]],"note":"動物は合わせて3匹。種類は いぬとねこの2種類だよ。"},
 "商品の種類":{"short":"2種類","layout":"rows","title":"商品の 種類を 数えよう","rows":[["ノート","2冊"],["えんぴつ","3本"],["合計","2種類"]],"note":"ノートとえんぴつという2種類の商品を分けて数えた例だよ。"},
 "料理の種類":{"short":"3品","layout":"grid","title":"食卓の 3品","cells":["ごはん","みそ汁","焼き魚"],"columns":3,"marks":[0,1,2],"note":"別々の料理が3つある食事の例だよ。合わせて3品と数えるよ。"},
 "料理の量":{"short":"2人前","layout":"grid","title":"2人分の 料理","cells":["1人分","1人分"],"columns":2,"marks":[0,1],"note":"2人分の料理は2人前。1人前の実際の量や重さは 料理やお店によってちがうよ。"},
 "展示品":{"short":"3点","layout":"grid","title":"展示している もの","cells":["花びん","絵","木の人形"],"columns":3,"marks":[0,1,2],"note":"展示物を一つずつ数えると3点。架空の展示リストだよ。"}, "商品":{"short":"3点","layout":"grid","title":"商品を かぞえよう","cells":["ノート","ノート","えんぴつ"],"columns":3,"marks":[0,1,2],"note":"品物は合わせて3点。種類はノートとえんぴつの2種類だよ。"}, "囲碁の対局":{"short":"2局","layout":"grid","title":"囲碁の 2つの対局","cells":["第1局\n開始→終局","第2局\n開始→終局"],"columns":2,"marks":[0,1],"note":"始めから終わりまでの対局を数えると2局。2番と数えることもあるよ。打った手の数ではないよ。"}, "将棋の対局":{"short":"2局","layout":"grid","title":"将棋の 2つの対局","cells":["第1局\n開始→終局","第2局\n開始→終局"],"columns":2,"marks":[0,1],"note":"一つの対局全体を1局と数えるよ。2つの対局は2局だよ。"}, "相撲の取組":{"short":"3番","layout":"grid","title":"相撲の 3つの取組","cells":["第1の取組","第2の取組","第3の取組"],"columns":3,"marks":[0,1,2],"note":"一つの取組を1番と数えるよ。3つの取組は3番だよ。"}, "航空便":{"short":"2便","layout":"rows","title":"飛行機の 出発の れい","rows":[["9:00","出発"],["15:00","出発"],["合計","2便"]],"note":"架空の時刻表だよ。飛行機の運行を2便と数える例で、機体が何機あるかは分からないよ。"}, "定期便":{"short":"3便","layout":"rows","title":"毎日の 定期便の れい","rows":[["8:00","出発"],["12:00","出発"],["16:00","出発"],["合計","3便"]],"note":"同じ路線を毎日決まった時刻に運行する架空の例。1日3便だよ。"}, "バスの便":{"short":"2便","layout":"rows","title":"バスの 時刻表の れい","rows":[["9:10","出発"],["10:10","出発"],["合計","2便"]],"note":"運行するバスの便を数えると2便。バスの車両の台数とはちがうよ。"}, "フィルムの画面":{"short":"3コマ","layout":"film","title":"連続する 3コマ","cells":["1","2","3"],"columns":3,"marks":[0,1,2],"note":"フィルムには連続した画面が並ぶよ。図では丸の位置が少しずつ変わる3コマを表したよ。"}, "授業の一時間分":{"short":"2コマ","layout":"grid","title":"授業の 時間わり","cells":["1時間目\n国語","2時間目\n算数"],"columns":2,"marks":[0,1],"note":"時間割の授業を区切って数えると2コマ。1コマの授業時間は学校などによってちがうよ。"}, "旅行":{"short":"2泊","layout":"rows","title":"2泊3日の 旅行","rows":[["1日目","夜①"],["2日目","夜②"],["3日目","帰る"]],"note":"3日間の旅行で泊まる夜は2回。2泊3日だよ。"}, "宿泊":{"short":"2泊","layout":"grid","title":"泊まる 夜を 数えよう","cells":["月曜の夜","火曜の夜","水曜の朝"],"columns":3,"marks":[0,1],"note":"月曜と火曜の夜に泊まり、水曜の朝に出発する架空の例だよ。2泊になるよ。"}
};
const esc=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const get=name=>Object.hasOwn(D,name)?D[name]:null;
const cell=(text,mark=false)=>'<span class="diagram-cell'+(mark?' diagram-mark':'')+'">'+esc(text)+'</span>';
const render=(name,large=false)=>{
 const d=get(name);if(!d)return "";
 if(!large)return '<span class="diagram-mini" aria-hidden="true">'+esc(d.short)+'</span>';
 let body="";
 if(d.layout==="rows")body=d.rows.map(r=>'<span class="diagram-row">'+r.map(v=>cell(v)).join("")+'</span>').join("");
 else if(d.layout==="duration")body='<span class="diagram-duration-times"><span>'+esc(d.start)+'</span><span>'+esc(d.end)+'</span></span><span class="diagram-duration-bar" style="--segments:'+d.segments+'">'+Array.from({length:d.segments},()=>'<span aria-hidden="true"></span>').join("")+'</span><strong class="diagram-value">'+esc(d.short)+'</strong>';
 else if(d.layout==="film")body='<span class="diagram-film-strip">'+d.cells.map((n,i)=>'<span class="diagram-film-frame"><span class="diagram-film-ball" style="--position:'+(i+1)+'" aria-hidden="true"></span><small>'+esc(n)+'</small></span>').join("")+'</span><strong class="diagram-value">'+esc(d.short)+'</strong>';
 else if(d.layout==="angle")body='<span class="diagram-angle" aria-hidden="true"><span></span></span><strong class="diagram-value">90°</strong>';
 else if(d.layout==="scale")body='<span class="diagram-scale-line" aria-hidden="true"></span><span class="diagram-grid" style="--columns:5">'+d.cells.map((v,i)=>cell(v,d.marks.includes(i))).join("")+'</span><strong class="diagram-value">20℃</strong>';
 else body='<span class="diagram-grid" style="--columns:'+d.columns+'">'+d.cells.map((v,i)=>cell(v,d.marks.includes(i))).join("")+'</span>';
 return '<span class="diagram-visual diagram-'+d.layout+'" role="img" aria-label="'+esc(d.title+"。"+d.note)+'"><strong class="diagram-title">'+esc(d.title)+'</strong>'+body+'</span>';
};
window.EXAMPLE_DIAGRAMS=D;window.exampleDiagram=render;
})();
