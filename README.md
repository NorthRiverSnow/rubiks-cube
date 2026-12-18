# rubiks-cube

子どもに、ルービックキューブ（3×3×3）の動かし方を立体で見せる Web アプリです。
動かしたセルを光らせて、どこへ移動したかを目で追えるようにします。

**作成中です。**

## 公開しているページ

https://northriversnow.github.io/rubiks-cube/

main に取り込まれると、GitHub Actions が検査とビルドをしてから、公開しているページを自動で更新します。

## 開発

開発の道具は [Vite+](https://viteplus.dev) です。コマンドは `vp` にそろえています。

| すること                   | コマンド      |
| -------------------------- | ------------- |
| 依存関係を入れる           | `vp install`  |
| 開発用に起動する           | `vp dev`      |
| 検査（整形・リンター・型） | `vp check`    |
| テスト                     | `vp test run` |
| 公開用のファイルを作る     | `vp build`    |

## ライセンス

[MIT](LICENSE)
