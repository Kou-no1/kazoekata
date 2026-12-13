# Phase 90｜v3.0 正式公開手順（未公開）
2026-12-13
参照：まなびたねマスター v2.9（Google Docs 1qpyrQtGH5PhQ21pgJiOrgvJLbzM48JJi-ANyzyx93uk）、development-plan-2026-12.md、production-release-2026-12-12.md。個別Google Docsタブは未特定。
## 判定
RC10 a4df03746831bd5a4d8e0d2f64367dc1f165c764 の CI 49092873033 success。後続の文書変更は別コミットなので公開対象の正確なheadで再検証する。正式公開・販売は未承認。
## 公開前手順
1. main と開発ブランチの差分を確認し、既存URL・保存キー・Pages設定を維持。
2. npm test、npm run test:production、npm run pages:check、公式Jekyll出力比較、通常・公開版Chromiumを正確な対象コミットで成功確認。
3. npm run release:manual-check の証拠を実確認後に登録。iPad、Android、学校端末、児童試用、教材レビュー、公開承認を未確認のまま通さない。
4. ユーザーの明示承認後にPRをマージ。公開版manifestの指紋、Pages配信成功、主要ルート、保留画像103件の非配信を確認。
5. 問題があればマージを通常revertし、復旧版の配信とキャッシュ更新を確認。強制push、localStorage消去、保存形式変更は禁止。
## v2.9 適用判断
3Dは現段階では不採用。実物の形・まとまり・場面比較、読み上げ、紙ワークが主要成果に直結する。回転操作の追加価値が実証される場合に別途試作。動画は現段階で未制作、必要性・Muse台帳登録は次期検討。印刷教材の視覚設計は既存RC10を維持し実印刷で改善。新規素材120点、保留写真103件、販売証拠は未完了。
## 次回
小規模な実機検証手順の整備、個別指示書の所在確認、素材優先順位の整理。公開・決済・認証・移行は行わない。
