# rubiks-cube

子どもに、ルービックキューブ（3×3×3）の動かし方を立体で見せる Web アプリです。
動かしたセルを光らせて、どこへ移動したかを目で追えるようにします。

**作成中です。**

## 公開しているページ

https://northriversnow.github.io/rubiks-cube/

main に取り込まれると、GitHub Actions が検査とビルドをしてから、公開しているページを自動で更新します。

## 開発

開発の道具は [Vite+](https://viteplus.dev) です。コマンドは、`package.json` のスクリプトを `vp run` で実行します。

| すること                   | コマンド       |
| -------------------------- | -------------- |
| 依存関係を入れる           | `vp run setup` |
| 開発用に起動する           | `vp run dev`   |
| 検査（整形・リンター・型） | `vp run fix`   |
| テスト                     | `vp run test`  |
| 公開用のファイルを作る     | `vp run build` |

## ライセンス

[MIT](LICENSE)
