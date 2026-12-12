# かぞえかた名人 v2.7 本番反映

準備日：2026-12-12（日本時間）。ユーザーから本番反映の指示を受けた変更。
本番URL：https://manabitane.jp/kazoekata/
従来URL：https://kou-no1.github.io/kazoekata/ （上記へ転送）。

## 変更の目的

開発ブランチ `rebuild/example-photo-cards` の第52弾までに実装した、ものの名前から探す図鑑、写真・図・文章の使用例、誤答保存と見直しカードを本番で使えるようにする。
元の開発コミットは `43ec612f9bc28ef61a8b39aa7b6869796636d103`、反映前のmainは `037f088a1dd87ebf16726edb408ec089eeb807e2`。

開発側の素材台帳には追加確認が残るため、配信する画像を記録に基づいて限定する。
未確認を確認済みに変更せず、台帳・元画像・全件公開ゲートは開発資料として保持する。

## 今回配信する内容

| 項目 | 配信対象 |
|---|---:|
| 助数詞 | 148項目 |
| 使用例 | 591件／重複除外475対象 |
| 実物写真 | 192対象 |
| 場面・資料画像 | 15対象 |
| 数量図 | 100対象 |
| 文字例 | 45対象 |
| 上記の教材表現 | 352/475対象 |

画像がない対象も、名称、数え方、読み、関連教材を維持する。
開発側の455/475対象（95.8%）を、本番の配信数として表示しない。
クイズへの写真表示は配信対象の画像だけに適用する。

## 配信しない画像

- 追加の権利確認が保留されている102対象。
- 原本API照合が未完了の「映画」1対象。
- 今後登録された素材で、既定の目視・出典・利用条件・記録の基準を満たさないもの。

103対象は画像マップ、Service Workerキャッシュ、HTTPで公開するファイルから除く。
出典・作者・ライセンス・加工情報は、採用した207対象の元データをそのまま維持する。
未整備20対象（通常2、大人による題材確認18）と、旧イラスト137種類の未登録は別の課題として残す。

## 公開の仕組み

既存のGitHub Pages `main` / ルートという公開元を維持する。
設定の変更や新しい認証情報を必要としない、標準Jekyllビルドを使う。

1. `scripts/build-production.cjs` が完全版ソースを読み、確認済みだけの `dist/` を生成する。
2. `scripts/prepare-pages.cjs` が配信用画像マップ、Service Worker、配信台帳を `publish/` に生成する。
3. 生成ファイルのJekyll front matterの `permalink` により、従来と同じルートURLへ出力する。
4. `_config.yml` で開発用の画像マップ・Service Worker・未確認画像・資料・テスト等を除外する。
5. GitHub Actionsで公式の `actions/jekyll-build-pages` を実行し、実際の出力を `dist/` と全ファイル・全バイト比較する。
6. 公開用出力を対象にChromiumで主要学習操作・保存・オフライン・未確認画像の404を検証する。

`.nojekyll` はこの除外処理を無効にするため追加しない。
`publish/` と `_config.yml` は手編集せず、配信対象やアプリの変更後に `npm run pages:prepare` で再生成する。
生成物が古い場合、`npm run pages:check` は失敗する。

この方式は次の公式仕様による。

- [GitHub Pagesの公開元とJekyll](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)
- [Jekyllのfront matter](https://jekyllrb.com/docs/front-matter/)
- [Jekyllのpermalink](https://jekyllrb.com/docs/permalinks/)
- [Jekyllの除外設定](https://jekyllrb.com/docs/configuration/options/)

## 検証の区別

| 検査 | 確かめること |
|---|---|
| `npm test` | 開発側の既存機能・PWA・教材・素材参照を維持する |
| `npm run test:production` | 確認済み画像だけを梱包し、混入・改ざん・参照漏れを拒否する |
| `npm run pages:check` | 本番用パッケージと追跡済み公開設定・生成ファイルの一致 |
| `npm run pages:output-check` | 実際のJekyll出力と本番用パッケージの全バイト一致 |
| `npm run test:browser` | 開発側の全機能を7画面で確認する既存試験 |
| `npm run test:production-browser` | 配信用素材での7画面・保存・復習・207画像のオフライン・103画像の非配信 |
| `npm run visuals:release-check` | 全教材整備・全確認完了。今回は未達のまま保持する |

ブラウザ試験は物理端末の試用ではない。
iPad/Safari、Android/Chrome、実際の学校端末での更新・音声・ホーム画面追加、および児童の初見試用は開発計画で続ける。

## 保存データと更新

`data.js` と `questions.js` の学習内容は反映前と同じ。
既存の記録、学年、発見、ミッション、途中クイズの保存形式を維持する。
誤答保存は追加キー `kazoekata-review-v1` を使い、過去の得点から存在しない誤答を復元しない。
公開用ビルドは `app.js` を変更せずコピーする。
Service Workerの版は配信内容のハッシュから生成し、配信内容が変われば更新案内の対象になる。
キャッシュ切替は既存の操作に従い、利用者のlocalStorageを消さない。

## 確認する証跡

マージ対象の正確なコミット、GitHub ActionsのQA成功、Pagesビルド・配信成功、本番で取得した `production-manifest.json` と公開ファイルの一致を確認して本番反映完了とする。
実行結果はPR・Actions・本番配信台帳で確認し、準備だけの状態を完了扱いにしない。
復旧が必要な場合は当該リリースのマージを打ち消す通常のrevertを使い、履歴の強制書換えや利用者の学習記録削除を行わない。

次の作業は [開発計画](development-plan-2026-12.md) を参照。
