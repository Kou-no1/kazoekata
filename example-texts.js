/* Original educational text examples; fictional documents, no personal data, no external requests. */
(()=>{
"use strict";
const T={
  "手紙": {
    "short": "1通",
    "layout": "sheets",
    "title": "手紙を かぞえよう",
    "cards": [
      {
        "heading": "おともだちへ",
        "lines": [
          "きょうは ありがとう。",
          "また いっしょに あそぼうね。",
          "ともだちより"
        ]
      }
    ],
    "note": "手紙を一つのまとまりとして、1通、2通と数えるよ。"
  },
  "メール": {
    "short": "2通",
    "layout": "mail",
    "title": "メールの れい",
    "cards": [
      {
        "heading": "ありがとう",
        "lines": [
          "きょうは ありがとう。"
        ]
      },
      {
        "heading": "また あした",
        "lines": [
          "あしたも よろしくね。"
        ]
      }
    ],
    "note": "別々のメールが2つあるので2通だよ。架空の例で、実在する人のメールではないよ。"
  },
  "文書": {
    "short": "1通",
    "layout": "sheets",
    "title": "おしらせの 文書",
    "cards": [
      {
        "heading": "図書室のおしらせ",
        "lines": [
          "本を かりる日",
          "月よう日から金よう日"
        ]
      }
    ],
    "note": "一つのまとまりになった文書を1通と数えることがあるよ。"
  },
  "文章の行": {
    "short": "3行",
    "layout": "lines",
    "title": "文章の 3行",
    "lines": [
      "あさ、まどを あけた。",
      "そらが あおかった。",
      "きもちよく 出かけた。"
    ],
    "note": "文字が横に並んだ1列を1行というよ。この例は3行だよ。"
  },
  "詩の行": {
    "short": "3行",
    "layout": "lines",
    "title": "詩の 3行",
    "lines": [
      "風が ふく",
      "葉っぱが おどる",
      "空が わらう"
    ],
    "note": "このオリジナルの詩は3行。詩全体と、詩の一行を区別しよう。"
  },
  "ノートの行": {
    "short": "3行",
    "layout": "lines",
    "title": "ノートの 3行",
    "lines": [
      "月よう日",
      "算数の れんしゅう",
      "3＋2＝5"
    ],
    "note": "ノートに書いた文字の列を数えると3行だよ。"
  },
  "文字": {
    "short": "3字",
    "layout": "glyphs",
    "title": "文字を かぞえよう",
    "glyphs": [
      "山",
      "の",
      "木"
    ],
    "note": "山・の・木の3つの文字で3字。言葉の数とは別だよ。"
  },
  "漢字": {
    "short": "3字",
    "layout": "glyphs",
    "title": "漢字を かぞえよう",
    "glyphs": [
      "山",
      "川",
      "空"
    ],
    "note": "山・川・空という漢字が3字あるよ。"
  },
  "ひらがな": {
    "short": "3字",
    "layout": "glyphs",
    "title": "ひらがなを かぞえよう",
    "glyphs": [
      "さ",
      "く",
      "ら"
    ],
    "note": "さ・く・らは3字のひらがなだよ。"
  },
  "問題": {
    "short": "2問",
    "layout": "questions",
    "title": "算数の 問題",
    "lines": [
      "3＋2＝□",
      "7−4＝□"
    ],
    "note": "問題が2つあるので2問。また、問題を2題と数えることもあるよ。"
  },
  "質問": {
    "short": "2問",
    "layout": "questions",
    "title": "質問の れい",
    "lines": [
      "すきな 色は？",
      "すきな 本は？"
    ],
    "note": "答えてほしい質問が2つあると2問だよ。"
  },
  "クイズ": {
    "short": "2問",
    "layout": "questions",
    "title": "ことばの クイズ",
    "lines": [
      "りんごの 数え方は？",
      "ねこの 数え方は？"
    ],
    "note": "クイズに2つの問いがあるので2問だよ。"
  },
  "課題": {
    "short": "2題",
    "layout": "questions",
    "title": "とりくむ 課題",
    "lines": [
      "かんさつ日記を書く",
      "図形の もようを作る"
    ],
    "note": "取り組む課題を2つ出された例。2題と数えることがあるよ。"
  },
  "演題": {
    "short": "2題",
    "layout": "questions",
    "title": "発表の テーマ",
    "lines": [
      "学校の 生き物",
      "水を 大切に"
    ],
    "note": "発表の題目を演題というよ。2つの演題で2題だよ。"
  },
  "物語": {
    "short": "1話",
    "layout": "story",
    "title": "ひとつの 物語",
    "cards": [
      {
        "heading": "小さな たね",
        "lines": [
          "土に たねを まいた。",
          "雨が ふり、めが 出た。",
          "花が さいた。"
        ]
      }
    ],
    "note": "始まりから終わりまでの一つの物語を1話と数えるよ。"
  },
  "小説": {
    "short": "1作",
    "layout": "story",
    "title": "小説の れい",
    "cards": [
      {
        "heading": "雨あがりの道",
        "lines": [
          "雨が やんだ。",
          "みちるは 水たまりに",
          "空を みつけた。"
        ]
      }
    ],
    "note": "一つの小説作品は1作、文章のまとまりとして1編とも数えるよ。これはオリジナルの短い例だよ。"
  },
  "本の章": {
    "short": "2章",
    "layout": "chapters",
    "title": "本の 章の れい",
    "cards": [
      {
        "heading": "第1章　たね",
        "lines": [
          "たねの かたち"
        ]
      },
      {
        "heading": "第2章　めばえ",
        "lines": [
          "めが 出るまで"
        ]
      }
    ],
    "note": "本を内容ごとに分けた大きなまとまりが章だよ。この例は2章あるよ。"
  },
  "文章の章": {
    "short": "2章",
    "layout": "chapters",
    "title": "文章の 章の れい",
    "cards": [
      {
        "heading": "第1章　はじめに",
        "lines": [
          "町を 調べる。"
        ]
      },
      {
        "heading": "第2章　わかったこと",
        "lines": [
          "公園が たくさんある。"
        ]
      }
    ],
    "note": "まとまった文章を章に分けた例だよ。第2章は2番目の章だよ。"
  },
  "短歌": {
    "short": "1首",
    "layout": "poem",
    "title": "短歌の れい",
    "lines": [
      "春の風",
      "小さな花が",
      "ゆれている",
      "そっと手をふる",
      "明日の空へ"
    ],
    "mora": [
      5,
      7,
      5,
      7,
      7
    ],
    "note": "五・七・五・七・七のオリジナル短歌が1首あるよ。"
  },
  "和歌": {
    "short": "1首",
    "layout": "poem",
    "title": "和歌の れい",
    "lines": [
      "月の夜",
      "川の水音",
      "聞きながら",
      "静かな道を",
      "ひとり歩けば"
    ],
    "mora": [
      5,
      7,
      5,
      7,
      7
    ],
    "note": "和歌のうち、短歌の形のオリジナル例だよ。和歌は1首、2首と数えるよ。"
  },
  "俳句": {
    "short": "1句",
    "layout": "poem",
    "title": "俳句の れい",
    "lines": [
      "春の雨",
      "土のにおいが",
      "立ちのぼる"
    ],
    "mora": [
      5,
      7,
      5
    ],
    "note": "春の雨を季語とした五・七・五のオリジナル俳句が1句あるよ。"
  },
  "川柳": {
    "short": "1句",
    "layout": "poem",
    "title": "川柳の れい",
    "lines": [
      "宿題を",
      "あとでやるよと",
      "またあした"
    ],
    "mora": [
      5,
      7,
      5
    ],
    "note": "日常の様子を表した五・七・五のオリジナル川柳が1句あるよ。"
  },
  "詩": {
    "short": "1編",
    "layout": "poem",
    "title": "詩の れい",
    "lines": [
      "小さな 風",
      "草を ゆらして",
      "遠くへ ゆく"
    ],
    "note": "このオリジナルの詩は一つの作品なので1編だよ。"
  },
  "文章": {
    "short": "1編",
    "layout": "story",
    "title": "文章の れい",
    "cards": [
      {
        "heading": "まちの 公園",
        "lines": [
          "公園には 大きな木が ある。",
          "木の下で 人が 休んでいる。"
        ]
      }
    ],
    "note": "一つのまとまった文章を1編と数えることがあるよ。"
  },
  "配布資料": {
    "short": "2部",
    "layout": "copies",
    "title": "同じ資料を 2部",
    "cards": [
      {
        "heading": "観察カード",
        "lines": [
          "見つけたこと　＿＿"
        ]
      },
      {
        "heading": "観察カード",
        "lines": [
          "見つけたこと　＿＿"
        ]
      }
    ],
    "note": "同じ内容の資料を2人分用意した例。資料が2部あるよ。"
  },
  "申込書": {
    "short": "2部",
    "layout": "copies",
    "title": "申込書を 2部",
    "cards": [
      {
        "heading": "参加 申込書",
        "lines": [
          "なまえ　＿＿",
          "参加日　＿＿"
        ]
      },
      {
        "heading": "参加 申込書",
        "lines": [
          "なまえ　＿＿",
          "参加日　＿＿"
        ]
      }
    ],
    "note": "同じ様式の申込書が2部あるよ。実際の個人情報は書いていないよ。"
  },
  "便箋": {
    "short": "1葉",
    "layout": "stationery",
    "title": "便箋の れい",
    "cards": [
      {
        "heading": "お手紙の 紙",
        "lines": [
          "＿＿＿＿＿＿",
          "＿＿＿＿＿＿",
          "＿＿＿＿＿＿",
          "＿＿＿＿＿＿"
        ]
      }
    ],
    "note": "便箋のような薄い紙を1葉と数えることがあるよ。ふだんは1枚ということが多いよ。"
  },
  "新聞": {
    "short": "2部",
    "layout": "copies",
    "title": "同じ新聞を 2部",
    "cards": [
      {
        "heading": "わくわく新聞",
        "lines": [
          "花だんに 花が さいた",
          "きょうの 学校"
        ]
      },
      {
        "heading": "わくわく新聞",
        "lines": [
          "花だんに 花が さいた",
          "きょうの 学校"
        ]
      }
    ],
    "note": "同じ新聞が2部。異なる新聞の種類は2紙と数えることがあるよ。架空の紙面だよ。"
  },
  "新聞の銘柄": {
    "short": "2紙",
    "layout": "copies",
    "title": "ちがう 新聞を 2紙",
    "cards": [
      {
        "heading": "青空だより",
        "lines": [
          "まちの ニュース"
        ]
      },
      {
        "heading": "森の新聞",
        "lines": [
          "自然の ニュース"
        ]
      }
    ],
    "note": "名前の異なる架空の新聞が2種類。新聞の銘柄を2紙と数える例だよ。"
  },
  "新聞社の発行紙": {
    "short": "2紙",
    "layout": "copies",
    "title": "発行する 新聞の れい",
    "cards": [
      {
        "heading": "朝の広場",
        "lines": [
          "ニュース"
        ]
      },
      {
        "heading": "夕べの広場",
        "lines": [
          "ニュース"
        ]
      }
    ],
    "note": "一つの架空の新聞社が異なる2種類の新聞を発行する例。2紙と数えるよ。"
  },
  "漫画の一コマ": {
    "short": "1コマ",
    "layout": "comic",
    "title": "漫画の 1コマ",
    "note": "漫画の枠一つ分を1コマと数えるよ。このオリジナルのコマは、たねが芽を出した場面だよ。"
  },
 "歌":{"short":"2曲","layout":"music","title":"歌を 2曲","cards":[{"heading":"朝のうた","lines":["1曲目"]},{"heading":"雨のうた","lines":["2曲目"]}],"note":"歌の題名を並べた架空の例だよ。違う歌を2曲と数えるよ。歌詞や音源ではないよ。"}, "音楽":{"short":"2曲","layout":"music","title":"音楽の リスト","cards":[{"heading":"風のメロディー","lines":["1曲目"]},{"heading":"森のリズム","lines":["2曲目"]}],"note":"架空の曲名が2つあるよ。音楽作品を1曲、2曲と数える例だよ。"}, "楽曲":{"short":"2曲","layout":"music","title":"楽曲の れい","cards":[{"heading":"星のひかり","lines":["作品A"]},{"heading":"小さな川","lines":["作品B"]}],"note":"別々の楽曲を2曲と数えるよ。架空の題名で音源はないよ。"}, "アニメのエピソード":{"short":"2話","layout":"story","title":"お話の つづき","cards":[{"heading":"第1話","lines":["たねを まく"]},{"heading":"第2話","lines":["芽が 出る"]}],"note":"架空のアニメのエピソードが2つある例。物語の区切りを2話と数えるよ。"}, "作品":{"short":"2作","layout":"story","title":"別々の 作品","cards":[{"heading":"森の物語","lines":["作品A"]},{"heading":"海の物語","lines":["作品B"]}],"note":"架空の物語作品が2つある例。2作と数えるよ。展示された作品を数えるときは2点ともいうよ。"}, "書物":{"short":"2部","layout":"copies","title":"同じ 書物を 2部","cards":[{"heading":"まちの観察記録","lines":["同じ内容の書物"]},{"heading":"まちの観察記録","lines":["同じ内容の書物"]}],"note":"同じ書物の一そろいが2部ある例だよ。巻に分かれた書物では巻数を数えることもあるよ。"}, "漫画の巻":{"short":"2巻","layout":"volumes","title":"漫画の シリーズ","cards":[{"heading":"第1巻","lines":["はじまり"]},{"heading":"第2巻","lines":["ぼうけん"]}],"note":"架空の漫画シリーズの第1巻と第2巻だよ。合わせて2巻。中の話数とは別だよ。"}, "全集":{"short":"2巻","layout":"volumes","title":"全集の 巻数","cards":[{"heading":"第1巻","lines":["春と夏の作品"]},{"heading":"第2巻","lines":["秋と冬の作品"]}],"note":"作品をまとめた架空の全集が全2巻ある例だよ。収録作品の数とは別だよ。"}, "銀行":{"short":"2行","layout":"copies","title":"銀行の 組織","cards":[{"heading":"A銀行","lines":["組織A"]},{"heading":"B銀行","lines":["組織B"]}],"note":"架空の別々の銀行組織が2つある例。業務上は2行（にこう）というよ。支店の数とは別だよ。"}, "地方銀行":{"short":"2行","layout":"copies","title":"地方銀行の れい","cards":[{"heading":"A地方銀行","lines":["組織A"]},{"heading":"B地方銀行","lines":["組織B"]}],"note":"別々の架空の地方銀行を2行（にこう）と数える例。文の2行（にぎょう）とは読み方がちがうよ。"},
 "名簿の人数":{"short":"3名","title":"参加の 名ぼの れい","layout":"lines","lines":["Aさん（架空）","Bさん（架空）","Cさん（架空）"],"note":"架空の名簿に3人分の記載がある例。名簿では3名（さんめい）と数えるよ。実在の人の情報はないよ。"}, "事件":{"short":"2件","title":"事件の 記録の れい","layout":"lines","lines":["記録A","記録B"],"note":"別々の事件を記録した架空の台帳で、記録が2件ある例。実際の事件や被害の内容は示していないよ。"}, "事故":{"short":"2件","title":"事故の 記録の れい","layout":"lines","lines":["記録A","記録B"],"note":"別々の事故を数える架空の記録で、2件と表す例。実際の事故やけがの内容は示していないよ。"},
 "神様":{"short":"2柱","title":"昔話の ことばの れい","layout":"story","cards":[{"heading":"架空の 昔話","lines":["昔話には、二柱（ふたはしら）の 神様が 登場します。"]}],"note":"昔話などで神様を敬って数えるときは、一柱（ひとはしら）、二柱（ふたはしら）という言い方があるよ。この文は架空の用例で、信仰の内容や神様の姿を決めるものではないよ。"}
};

const esc=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const get=name=>Object.hasOwn(T,name)?T[name]:null;
function render(name,large=false){
 const d=get(name);if(!d)return "";
 if(!large)return '<span class="text-example-mini" aria-hidden="true">'+esc(d.short)+'</span>';
 let body="";
 if(d.layout==="glyphs")body='<span class="text-example-glyphs">'+d.glyphs.map(x=>'<span class="text-example-glyph">'+esc(x)+'</span>').join("")+'</span>';
 else if(d.layout==="lines"||d.layout==="questions"||d.layout==="poem")body='<span class="text-example-lines">'+d.lines.map((x,i)=>'<span class="text-example-line">'+((d.layout==="lines"||d.layout==="questions")?'<span class="text-example-index">'+(i+1)+'</span>':'')+'<span class="text-example-line-content">'+esc(x)+'</span>'+(d.mora?'<span class="text-example-mora">'+d.mora[i]+'</span>':'')+'</span>').join("")+'</span>';
 else if(d.layout==="comic")body='<span class="text-example-comic-frame"><span class="text-example-comic-speech">めが 出た！</span><span class="text-example-comic-plant" aria-hidden="true"><span></span><i></i><b></b></span></span>';
 else body='<span class="text-example-sheets">'+d.cards.map((c,i)=>'<span class="text-example-sheet"><strong>'+esc(c.heading)+'</strong>'+c.lines.map(x=>'<span>'+esc(x)+'</span>').join("")+'</span>').join("")+'</span>';
 return '<span class="text-example-visual text-example-layout-'+d.layout+'"><strong class="text-example-title">'+esc(d.title)+'</strong>'+body+'<span class="text-example-value">'+esc(d.short)+'</span></span>';
}
window.EXAMPLE_TEXTS=T;window.exampleText=render;
})();
