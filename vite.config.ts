import react from "@vitejs/plugin-react";
import { defineConfig, lazyPlugins } from "vite-plus";
import type { OxlintOverride } from "vite-plus/lint";

const TEST_FILES = "src/**/*.test.{ts,tsx}";

const REACT = { regex: "^react(-dom)?(/|$)" };
// why: import React from "react" と書くと、React.useState のように、import に名前を書かずにフックを使える。React を丸ごと読み込む書き方（名前は default）も違反にする。
const REACT_HOOKS = { ...REACT, importNamePattern: "^(use([A-Z]|$)|default$)" };
const THREE = { regex: "^three(/|$)" };

/**
 * docs/02_design-policy.md の「依存の向き」の表の 1 行を、Oxlint の設定にする。
 * forbiddenFolders には、src/ からのパスを正規表現で書く。
 */
function forbidImports(
  files: string,
  forbiddenFolders: string[],
  forbiddenPackages: { regex: string; importNamePattern?: string }[],
): OxlintOverride {
  // why: no-restricted-imports は、読み込まれるファイルの場所ではなく、import に書いた文字列を調べる。相対パスの ../ の数は、読み込む側の深さで変わるので、./ と ../ が何回続いても一致させる。
  const folderPatterns = forbiddenFolders.map((folder) => ({
    regex: `^(\\.{1,2}/)+${folder}(/|$)`,
  }));
  const patterns = [...folderPatterns, ...forbiddenPackages].map((pattern) => ({
    ...pattern,
    message: "docs/02_design-policy.md の「依存の向き」で、読み込まないものに決めている。",
  }));
  return { files: [files], rules: { "no-restricted-imports": ["error", { patterns }] } };
}

// https://vite.dev/config/
export default defineConfig({
  // why: GitHub Pages は https://<アカウント>.github.io/rubiks-cube/ で公開する。base が / のままだと、画面が JavaScript と CSS を /assets/ から探して見つけられない。
  // 開発用の起動（vp dev）も同じ base にして、公開したときと同じ URL の形で確かめる。
  base: "/rubiks-cube/",
  fmt: {
    // why: .claude は他のプロジェクトとも共有する Claude Code の設定。整形で表の幅や改行が変わると、共有元との差分が読めなくなる。
    ignorePatterns: [".claude/**"],
  },
  lint: {
    plugins: ["react", "typescript", "oxc"],
    rules: {
      "react/rules-of-hooks": "error",
      "react/only-export-components": [
        "warn",
        {
          allowConstantExport: true,
        },
      ],
      "vite-plus/prefer-vite-plus-imports": "error",
      "max-lines": ["error", { max: 300 }],
      "max-lines-per-function": ["error", { max: 50, skipComments: true, IIFEs: true }],
    },
    // why: 同じ親のフォルダどうしでは、import に親の名前を書かない（view/three から view/components は ../components/）。親の名前が無い import も違反にするため、(view/)? のように書く。
    overrides: [
      forbidImports(
        "src/logic/cube/**",
        ["(logic/)?lessons", "view", "storage", "hooks", "pages", "app"],
        [REACT, THREE],
      ),
      forbidImports(
        "src/logic/lessons/**",
        ["view", "storage", "hooks", "pages", "app"],
        [REACT, THREE],
      ),
      forbidImports(
        "src/view/common/**",
        ["(view/)?three", "(view/)?components", "storage", "hooks", "pages", "app"],
        [REACT, THREE],
      ),
      forbidImports(
        "src/view/three/**",
        ["(view/)?components", "storage", "hooks", "pages", "app"],
        [REACT],
      ),
      forbidImports(
        "src/view/components/**",
        ["(view/)?three", "storage", "hooks", "pages", "app"],
        [REACT_HOOKS, THREE],
      ),
      forbidImports("src/storage/**", ["view", "hooks", "pages", "app"], [REACT, THREE]),
      forbidImports("src/hooks/**", ["view/components", "pages", "app"], [THREE]),
      forbidImports(
        "src/pages/**",
        ["view/common", "view/three", "storage", "app"],
        [REACT_HOOKS, THREE],
      ),
      forbidImports("src/app/**", ["logic", "view", "storage", "hooks"], [THREE]),
      forbidImports("src/*", ["logic", "view", "storage", "hooks", "pages"], [THREE]),
      {
        files: [TEST_FILES],
        rules: {
          "max-lines": ["error", { max: 400 }],
          // 測らない理由は、.claude/rules/code-style.md の「ファイルと関数の大きさ」。
          "max-lines-per-function": "off",
        },
      },
    ],
    options: {
      typeAware: true,
      typeCheck: true,
    },
    jsPlugins: [
      {
        name: "vite-plus",
        specifier: "vite-plus/oxlint-plugin",
      },
    ],
  },
  test: {
    include: [TEST_FILES],
  },
  plugins: lazyPlugins(() => [react()]),
});
