# 生成画像の登録
registry.json は141素材（既存線画139件と線画なしの car、dog）の用途と制作状態の台帳。すべて pending から始まり、生成・内容・権利の確認が終わったものだけ approved に変更する。原本をこの公開リポジトリに含める必要はない。
登録例（実ファイルがある場合のみ）:
- assetId と同名の WebP を assets/illustrations/<assetId>.webp に保存。300KB以下、長辺480px以上、短辺240px以上。
- generated に origin: "GPT Images", webPath, masterRef, masterWidth, masterHeight, generatedAt, reviewedAt, width, height, contentReview: "passed", rightsReview: "passed", reviewNotes を記録。生成日・レビュー日は実際の日付のみ。
- node scripts/sync-art.cjs --write --version <新しいキャッシュ版> を実行して配信用マップを更新し、npm test と npm run test:browser を実行。
生成素材未登録または読み込み失敗時は既存イラストを維持。car と dog は線画がないので、別の絵を出さず名前を残す。生成画像の個数を採点根拠にしない。新規SVGは制作しない。
