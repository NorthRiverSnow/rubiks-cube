import react from "@vitejs/plugin-react";
import { defineConfig, lazyPlugins } from "vite-plus";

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
    },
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
  plugins: lazyPlugins(() => [react()]),
});
