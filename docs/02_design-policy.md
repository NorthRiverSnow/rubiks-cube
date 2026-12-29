# 設計方針

## 技術選定

| 役目               | 使うもの                        | 選んだ理由                                                                                                                                                                       |
| ------------------ | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 画面               | React と TypeScript             | 画面のコンポーネントを、状態から描き直す形で書ける。TypeScript の型で、キューブの面やシールの取り違えを、動かす前に見つけられる                                                  |
| 3D の描画          | Three.js                        | WebGL 2 を直接書かずに、キューブの部品とカメラと光を組み立てられる。視点を回す操作（OrbitControls）が付いている                                                                  |
| 開発ツール         | Vite+                           | パッケージの管理と、同梱の Vitest・Oxlint・Oxfmt の版をそろえる。コマンドを `vp` の 1 つにまとめられる                                                                           |
| 単体テスト         | Vitest（Vite+ に同梱）          | 計算を、ブラウザを開かずに確かめられる                                                                                                                                           |
| 画面の操作のテスト | Playwright                      | ブラウザを実際に動かして、ボタンをクリックしたときの画面の変わり方を確かめる。開発中にブラウザで確かめた手順（ボタンをクリックし、画面の文を読む）を、テストのコードとして残せる |
| 整形とリンター     | Oxfmt と Oxlint（Vite+ に同梱） | Oxlint の `no-restricted-imports` で、依存の向きに反する読み込みを、検査（`vp run fix`）のエラーにできる                                                                         |
| 前の状態の保存     | localStorage                    | サーバが無くても、ブラウザの中にデータを残せる。クッキーと比べた理由は、「前の状態を保存する仕組み」の節に書く                                                                   |
| 公開               | GitHub Pages                    | アプリの処理をするサーバが要らない（`docs/01_overview.md` の「対象環境」の節）ので、ファイルを配るだけの GitHub Pages で足りる                                                   |

## 対応ブラウザ

| ブラウザ | 機器              | 対応バージョン                               | 画面の操作のテストで使うエンジン |
| -------- | ----------------- | -------------------------------------------- | -------------------------------- |
| Chrome   | PC、Android       | 111 以降                                     | Chromium                         |
| Edge     | PC                | 111 以降                                     | Chromium                         |
| Firefox  | PC                | 114 以降                                     | Playwright の Firefox            |
| Safari   | Mac、iPhone、iPad | 16.4 以降（iPhone と iPad は iOS 16.4 以降） | Playwright の WebKit             |

### ブラウザの選定理由

アプリは、3D の描画に Three.js を使う。
Three.js の `WebGLRenderer` は WebGL 2 だけに対応し、WebGL 1 には対応しない。
ブラウザが WebGL 2 を使えないと、`WebGLRenderer` はエラーを投げ、アプリは 3D のキューブを描けない。
そのため、対応ブラウザは、WebGL 2 を使えるブラウザから選ぶ。

WebGL 2 を使えるブラウザのうち、対応ブラウザを 4 つにするのは、Playwright がテストを実行できる 3 つのエンジン（Chromium、Firefox、WebKit）に当たるため。
画面の操作のテストで確かめられる範囲と、対応する範囲がそろう。

Playwright の Firefox と WebKit は、Playwright が手を加えたもので、配られている Firefox と Safari そのものではない。
Safari に近い動きを確かめるには、WebKit を Mac で動かす。
Chrome と Edge は、Playwright の設定の `channel` で、配られている Chrome と Edge そのものを使える。

### 対応バージョンの決め方

対応バージョンは、`vp run build` が作るファイルの対象のバージョンに合わせる。
Vite+ に同梱の Vite は、ビルドの対象の既定を、Chrome 111、Edge 111、Firefox 114、Safari 16.4、iOS 16.4 にしている。`vite.config.ts` は、ビルドの対象の既定を変えていない。
4 つのブラウザは、ビルドの対象のバージョンより前から、WebGL 2 に対応している。

対応バージョンには「以降」を付ける。後のバージョンで動かなくなったら、対応バージョンを見直す。
Vite+ か three のバージョンを上げると、ビルドの対象の既定や、Three.js が使うブラウザの機能が変わることがある。Vite+ か three のバージョンを上げるときも、対応バージョンを見直す。

画面の操作のテストは、Playwright が入れるバージョンのブラウザで実行する。
そのため、対応バージョンの最初のバージョン（Chrome 111 など）で動くかは、テストでは確かめない。

出典:

- Three.js が WebGL 2 だけに対応すること: three 0.187.0 の `src/renderers/WebGLRenderer.js`（62 行目の説明「WebGL 1 is not supported since `r163`.」、411 行目で `webgl2` のコンテキストを取る処理、423 行目でコンテキストを取れなかったときのエラー）
- ビルドの対象の既定: vite-plus-core 0.3.0（同梱の vite 8.2.2）の `dist/vite/node/chunks/node.js`（3295 行目の `ESBUILD_BASELINE_WIDELY_AVAILABLE_TARGET`、38930 行目の既定 `baseline-widely-available`、38984 行目で既定を対象のバージョンに置き換える処理）
- WebGL 2 に対応するバージョン: caniuse（https://caniuse.com/webgl2 ）
- Playwright のエンジン: Playwright の文書（https://playwright.dev/docs/browsers ）

## 前の状態を保存する仕組み

アプリを開き直したときに前の状態から始めるために（`docs/spec/02_screen.md` の「前の状態の保存」の節）、localStorage を使う。
localStorage は、ブラウザが、サイトごとにデータを残しておく仕組み。

クッキーを使わないのは、アプリのデータを使うサーバが無いのに、ページやファイルを取りに行くたびにクッキーがサーバへ送られ、通信の量だけが増えるため。localStorage のデータは、サーバへ送られない。
Safari が、しばらく操作していないサイトのデータを消す決まりは、localStorage にも、ページのプログラムが書いたクッキーにも当てはまる。クッキーにしても、長く残るようにはならない。

- 保存する名前の頭に、`rubiks-cube:` を付ける。localStorage は、アドレスの頭（`https://northriversnow.github.io`）ごとに分かれ、後ろのパスでは分かれないので、同じホストで公開した別のアプリと、保存する場所が同じになるため
- 設定とキューブの状態（`docs/spec/02_screen.md` の「前の状態の保存」の節）は、別の名前で保存する。1 つの名前にまとめると、データの形が崩れたときに、両方とも読めなくなるため
- ［もう一度ひらく］で開き直した記録（`docs/spec/02_screen.md` の「想定外のエラーが起きたとき」の節）だけは、localStorage ではなく sessionStorage に保存する。sessionStorage は、ブラウザが、タブごとにデータを残しておく仕組み。ページを読み込み直しても残り、タブを閉じると消えるので、タブを閉じたときに記録を消す処理を書かずに済む
- 保存したデータを消すときは、名前を指定して消す。`localStorage.clear()` は、同じホストの別のアプリのデータも消すため
- ブラウザの設定で保存を禁止していると、localStorage を読むだけでエラーになることがある。失敗したときの扱いは、「想定外のエラーは、1 か所で受ける」の節に書く

出典:

- クッキーが送られること: MDN（https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies ）
- localStorage がサイトごとに分かれ、アドレスのパスでは分かれないことと、エラーになる場合: HTML の仕様（https://html.spec.whatwg.org/multipage/webstorage.html ）
- sessionStorage が、読み込み直しても残り、タブを閉じると消えること: MDN（https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage ）
- プライベートブラウズで消えること: MDN（https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage ）
- Safari が 7 日で消すことと、日数の数え方: WebKit の文書（https://webkit.org/tracking-prevention/ 、https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/ ）
- 日数を 7 日と 30 日から選ぶ処理があること: WebKit のソースコードの、タグ WebKit-7619.1.26.31.6 の `Source/WebKit/NetworkProcess/Classifier/ResourceLoadStatisticsStore.cpp`（`shouldRemoveAllButCookiesFor` ）。Safari の製品で 30 日になるかは、確かめられていない

## 開発で使うコマンド

コマンドは `vp` に統一する。`npm` `npx` `pnpm` を直接実行しない。
`vp` にまとめる理由は、「技術選定」の表の「開発ツール」の行。

| すること                     | コマンド                                                                               |
| ---------------------------- | -------------------------------------------------------------------------------------- |
| 依存関係を入れる             | `vp run setup`                                                                         |
| 開発用に起動する             | `vp run dev`                                                                           |
| 検査（整形・リンター・型）   | `vp run fix`。整形とリンターの指摘を直してから、直せない指摘を表示する                 |
| 単体テスト                   | `vp run test`。直したファイルに関係するテストだけなら `vp run test:related <ファイル>` |
| 公開用のファイルを作る       | `vp run build`                                                                         |
| 公開用のファイルを手元で開く | `vp run preview`                                                                       |
| パッケージを追加する         | `vp run add <パッケージ>`。開発用は `vp run add -D <パッケージ>`                       |

表のコマンドは、`package.json` の `scripts` に書いたスクリプトを、`vp run <スクリプトの名前>` で実行する。
`vp run` の後に書いた引数は、スクリプトにそのまま渡る。
GitHub Actions も、同じスクリプトを使う。検査だけは、`vp run fix` ではなく `vp run check`（`vp check`）を使い、直さずに検査する。
GitHub Actions が直したものはコミットされずに消えるので、直さずに失敗させて、整形されていないコードを main に取り込ませない。

画面の操作のテストのコマンドと、GitHub Actions で実行するかどうかは、Playwright を入れるときに決めて、表に追加する。

## 公開の流れ

| きっかけ                              | GitHub Actions がすること                                                                   | 設定のファイル                 |
| ------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------ |
| プルリクエストを作る・更新する        | `vp run setup`、`vp run check`、`vp run test`、`vp run build` を順に実行する                | `.github/workflows/ci.yml`     |
| main に取り込む                       | プルリクエストのときと同じスクリプトを実行した後、GitHub Pages に公開する                   | `.github/workflows/deploy.yml` |
| GitHub の画面から、公開を手で実行する | main を選んだときだけ、main に取り込んだときと同じことをする。main 以外を選ぶと、何もしない | `.github/workflows/deploy.yml` |

作業ブランチからプルリクエストを作り、`ci.yml` の手順がすべて正常終了してから、main に取り込む。

## フォルダの役目

`src/` の下を、計算（`logic`）、表示（`view`）、保存（`storage`）、状態（`hooks`）、ページ（`pages`）、アプリ全体（`app`）に分ける。

| フォルダ               | 役目                                                                                   | 例                                                                                                                                                                 |
| ---------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/logic/cube/`      | キューブの状態と、1 手ごとのシールの動きの計算                                         | 記号の読み取り、1 手回した後のシールの位置、崩す手の作成                                                                                                           |
| `src/logic/lessons/`   | そろえ方の計算                                                                         | そろえる手順とステップの組み立て、手順の再生で次に移るステップの決定、段の状態と手の記録の計算、保存した状態を読んだときの点検、用語の説明で点滅させるシールの計算 |
| `src/view/common/`     | `view/three` と `view/components` の両方が使うもの                                     | シールの色                                                                                                                                                         |
| `src/view/three/`      | Three.js での 3D の描画                                                                | キューブの部品の形、面を回す動き、点滅、視点の操作                                                                                                                 |
| `src/view/components/` | 受け取った値を表示する React のコンポーネントと、画面に出す文の組み立て                | 手順のパネル、回すボタンのパネル、用語の一覧のパネル                                                                                                               |
| `src/storage/`         | localStorage と sessionStorage への保存と読み込み                                      | 前の状態と、［もう一度ひらく］で開き直した記録の、保存と読み込み                                                                                                   |
| `src/hooks/`           | 状態を持つ React のフックと、フックから `view/three` への指示                          | 手順の再生のフック、点滅のフック、視点のフック、アプリを開き直すフック                                                                                             |
| `src/pages/`           | ページ。フックを呼び、結果を `view/components` に渡して並べる                          | `CubePage.tsx`（キューブのページ）、`ErrorPage.tsx`（エラーのページ）、`UnsupportedPage.tsx`（対象外のページ）                                                     |
| `src/app/`             | アプリ全体の入り口。ページを表示する。想定外のエラーを受けて、エラーのページを表示する | `App.tsx`、想定外のエラーを受ける関数                                                                                                                              |
| `src/` の直下          | アプリの起動と、画面全体の CSS                                                         | `main.tsx`、`index.css`                                                                                                                                            |

React のフックは、React のコンポーネントが状態を持つための関数。名前は `use` で始める。

### フックは `hooks` に置く

ページは、`src/hooks/` のフックを呼び、結果を `view/components` に渡すだけにする。
`useState` や `useEffect` などの React のフックを、ページと `view/components` に直接書かない。使うときは、`src/hooks/` に、名前の付いたフックを作る。
ページを読むだけで、何がどこに並ぶかが分かり、状態の持ち方は、フックのファイルだけを読めば分かるようにするため。

`view/components` は、フックを呼ばず、表示する値と、クリックしたときに呼ぶ関数を、ページから受け取る。
2 つのパネルが同じフックを別々に呼ぶと、状態が 2 つに分かれて、パネルどうしの表示が食い違うため。

### `view` の中を分ける

`view/three` と `view/components` は、互いを読み込まない。
3D のキューブを描く場所（`canvas` を置く要素）は、`view/components` のコンポーネントが用意する。
`hooks` のフックが、`view/three` の描画を、`canvas` を置く要素につなぐ。ページは、フックから受け取った参照を、`view/components` のコンポーネントに渡す。

`view/common` には、`view/three` と `view/components` の両方が使うものだけを置く。
片方だけが使うものを `view/common` に置くと、`view/common` がどちらの側の都合で変わるのかが分からなくなるため。
片方だけが使うものは、使う側のフォルダに置く。
両方が使うかどうかは検査では見つけられないので、レビューで確かめる。

## 依存の向き

依存の主な向きを、次の図に示す。矢印は、読み込む側から、読み込まれる側へ向ける。

```
app → pages → view/components → logic
        ↓
      hooks → view/three、storage → logic
```

図は、`view/common` と、`src/` の直下を省いている。直接読み込んでよいものは、次の表のものだけにする。
どのフォルダも、同じフォルダの中のファイルは読み込んでよい。

| フォルダ               | 読み込んでよいもの                                         | 読み込まないもの                                                                     |
| ---------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `src/logic/cube/`      | 同じフォルダの中だけ                                       | `src/` のほかのフォルダ、React、Three.js                                             |
| `src/logic/lessons/`   | `logic/cube`                                               | `view`、`storage`、`hooks`、`pages`、`app`、React、Three.js                          |
| `src/view/common/`     | `logic`                                                    | `view/three`、`view/components`、`storage`、`hooks`、`pages`、`app`、React、Three.js |
| `src/view/three/`      | `logic`、`view/common`、Three.js                           | `view/components`、`storage`、`hooks`、`pages`、`app`、React                         |
| `src/view/components/` | `logic`、`view/common`、React（フックを除く）              | `view/three`、`storage`、`hooks`、`pages`、`app`、React のフック、Three.js           |
| `src/storage/`         | `logic`                                                    | `view`、`hooks`、`pages`、`app`、React、Three.js                                     |
| `src/hooks/`           | `logic`、`view/common`、`view/three`、`storage`、React     | `view/components`、`pages`、`app`、Three.js                                          |
| `src/pages/`           | `logic`、`view/components`、`hooks`、React（フックを除く） | `view/common`、`view/three`、`storage`、`app`、React のフック、Three.js              |
| `src/app/`             | `pages`、React                                             | `logic`、`view`、`storage`、`hooks`、Three.js                                        |
| `src/` の直下          | `app`、React                                               | `logic`、`view`、`storage`、`hooks`、`pages`、Three.js                               |

依存の向きは、Oxlint の `no-restricted-imports` で検査する。
`vite.config.ts` の `lint.overrides` に、フォルダごとに「読み込まないもの」を書くと、検査（`vp run fix`）が違反を見つける。

React のフックを読み込まないフォルダでは、`import React from "react"` のように React を丸ごと読み込む書き方も違反にする。
React を丸ごと読み込むと、`React.useState` のように、`import` にフックの名前を書かずにフックを使え、検査がフックを見つけられないため。
フック以外のものは、`import { memo } from "react"` のように、名前を書いて読み込む。

出典:

- vite-plus 0.3.0 の `dist/define-config-DWoAkNdp.d.ts`（177 行目の `lint?: OxlintConfig`）。`vite.config.ts` の `lint` に、Oxlint の設定を書ける
- oxlint 1.79.0 の `configuration_schema.json`（84 行目の `overrides`、5227 行目の `no-restricted-imports`）
- `overrides` でフォルダごとに `no-restricted-imports` を分けられることは、開発機で確認（oxlint 1.79.0）
- `no-restricted-imports` の `importNamePattern` に `^(use([A-Z]|$)|default$)` を書くと、`react` から読み込むもののうち、フック（`use` を含む）と、React を丸ごと読み込む書き方だけが違反になることは、開発機で確認（oxlint 1.79.0）

## 守る原則

### 計算と表示を分ける

キューブの計算と、そろえる手順の計算は、`logic` に、React と Three.js を使わない関数として書く。
React と Three.js を使わない関数は、ブラウザを開かずに単体テストで確かめられる。

### 状態の移り変わりも、`logic` の関数で書く

手順の再生で、次のステップへ進むときと、同じステップをもう一度見るときに、どのステップに移り、キューブがどの状態になるかは、`logic` の関数で決める。
段の状態、手の記録、やりなおすボタンで戻る先、クリックできるボタンも、`logic` の関数で決める。
`hooks` のフックは、状態の移り変わりを自分で決めず、`logic` の関数を呼んだ結果を持つ。
フックの中で状態の移り変わりを決めると、単体テストで確かめられず、画面を動かさないと誤りに気づけないため。

### 想定外のエラーは、1 か所で受ける

想定外のエラーは、プログラムの誤りで起きるエラー（例: あるはずの部品が見つからない）。
想定外のエラーは、`src/app/` の 1 つの関数で受けて、エラーのページ（`docs/spec/02_screen.md` の「想定外のエラーが起きたとき」の節）を表示する。
`hooks` や `logic` の関数ごとに、エラーを受けるコードは書かない。書き忘れた場所のエラーだけが漏れて、画面が真っ白になるか、ボタンが動かないままになるため。

- `logic` の関数は、ありえない状態を見つけたら、エラーを投げる。間違った結果を返して続けると、子どもに間違った手順を見せるため
- 受ける関数は、`window` の `error` と `unhandledrejection` のイベントを使う。`error` は、画面を描いている途中、クリックの処理、3D を動かす処理のエラーを受ける。`unhandledrejection` は、`async` の関数の中で、待った後に起きたエラーを受ける
- エラーのページは、`setTimeout` で、React が前の画面を片付け終わってから表示する。イベントの中ですぐに表示すると、画面を描いている途中のエラーで、画面が真っ白になるため
- エラーの中身が無い（`event.error` が空の）`error` イベントでは、エラーのページを表示しない。ブラウザが、アプリの動きに影響しない警告も `error` イベントで知らせるため
- エラーのページは、1 回だけ表示する。表示した後に起きたエラーは、コンソールに出すだけにする。3D を動かす処理のように、続けて何度もエラーになることがあるため
- エラーの中身は、ブラウザのコンソールにだけ出し、外部には送らない
- ファイルを読み込んだ直後のエラー（関数の外に書いた処理のエラー）は、エラーのページでは受けない。すべての利用者の画面が開かなくなる誤りなので、公開する前に Playwright のテストで見つける

起きることが分かっている失敗は、エラーのページを出さずに、次の表のように扱う。

| 失敗                         | 受ける場所                                          | 扱い                                                                                                                                                                                                |
| ---------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 保存した状態の読み書きの失敗 | `src/storage/` の関数                               | 保存できなければ、保存しないまま続ける。読めなければ、読めなかった名前のデータ（設定かキューブの状態）を、前の状態無しとして扱う                                                                    |
| 保存した状態の誤り           | `src/logic/lessons/` の、保存した状態を点検する関数 | 設定では、誤りがある項目を返す。キューブの状態では、手順を作る関数が投げたエラーを受けて、誤りがあることを返す。誤りがあるものの扱いは、`docs/spec/02_screen.md` の「保存した状態の点検」の節に従う |
| WebGL 2 が使えない           | `src/view/three/` の関数                            | `WebGLRenderer` を作る前に確かめて、使えないことを返す。`CubePage.tsx` が、フックを通して受け取り、`UnsupportedPage.tsx` を表示する（`docs/spec/02_screen.md` の「3D を描けないとき」の節）         |

出典:

- `error` は、読み込みの途中やイベントの処理の中で、待たずに実行した処理のエラーを、`unhandledrejection` は `async` の関数などで受けられなかったエラーを知らせること: MDN（https://developer.mozilla.org/en-US/docs/Web/API/Window/error_event 、https://developer.mozilla.org/en-US/docs/Web/API/Window/unhandledrejection_event ）
- 画面を描いている途中のエラーを、React が `error` イベントとして知らせること: react-dom 19.3.1 の `cjs/react-dom-client.production.js`（`defaultOnUncaughtError` と `reportGlobalError`）
- 5 種類のエラー（描いている途中、描いた後の処理、クリックの処理、`async` の関数、`requestAnimationFrame`）で、エラーのページが表示されることと、`setTimeout` を使わないと描いている途中と描いた後の処理のエラーで真っ白になることと、`ResizeObserver` の警告では `event.error` が空になることは、開発機で確認（react-dom 19.3.1、Chromium 156.0.8078.159）。Firefox と Safari では確かめていない

### テストを、確かめるものごとに分ける

| 確かめるもの                                       | 道具                                       | 置き場所                               |
| -------------------------------------------------- | ------------------------------------------ | -------------------------------------- |
| `logic` の計算と、画面に出す文の組み立て           | Vitest                                     | 対象のファイルの隣（`<名前>.test.ts`） |
| 保存した状態の点検                                 | Vitest                                     | 対象のファイルの隣（`<名前>.test.ts`） |
| ボタンをクリックしたときの画面の変わり方           | Playwright                                 | プロジェクトの直下の `e2e/`            |
| 保存と読み込み、エラーのページ、開き直した後の状態 | Playwright                                 | プロジェクトの直下の `e2e/`            |
| 見た目（色、配置、点滅）                           | テストは書かない。画面を描いて目で確かめる | 無し                                   |

Vitest と Playwright が、互いのテストを読み込まないようにする。
Vitest は、設定を変えないと、プロジェクトの直下から下のすべてのフォルダで、名前の `.test` か `.spec` の後に JavaScript か TypeScript の拡張子が付くファイルを、テストとして読み込む。
`e2e/` の中のテストを Vitest に読み込ませないために、`vite.config.ts` の `test.include` を `src/` の下に限る。
Playwright の側は、テストを探すフォルダ（`testDir`）を `e2e/` にする。

出典:

- vitest 4.1.11 の `dist/chunks/defaults.9aQKnqFk.js`（5 行目の `defaultInclude`）
- vite-plus 0.3.0 の `dist/define-config-DWoAkNdp.d.ts`（246 行目の `test?: InlineConfig`）。`vite.config.ts` の `test` に、Vitest の設定を書ける
