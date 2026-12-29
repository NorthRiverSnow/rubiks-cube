#!/bin/bash
# Edit と Write の後に動くフック。src の下のファイルを直したら、そのファイルの検査と、関係するテストを実行する。
# docs の下の Markdown を直したら、枠線の図のずれと、docs と .claude の決まりの参照切れを点検する。
# 失敗したら、出力を標準エラー出力に書いて終了コード 2 を返す。Claude Code は、終了コード 2 の出力を Claude に渡す。
set -u

root="${CLAUDE_PROJECT_DIR:-}"
[ -z "$root" ] && exit 0

# why: OneDrive のフォルダでは、パスの「ド」のような濁点の付いた字が、「ト」と濁点の 2 文字で保存される。
# 絶対パスのままだと文字の並びが食い違い、テストの道具が関係するテストを見つけられない。
# 並びをそろえて（NFC）、プロジェクトからの相対パスにしてから渡す。
file=$(python3 -c '
import json, os, sys, unicodedata
nfc = lambda s: unicodedata.normalize("NFC", s)
path = nfc(json.load(sys.stdin).get("tool_input", {}).get("file_path", ""))
root = nfc(sys.argv[1]).rstrip("/")
print(os.path.relpath(path, root) if path.startswith(root + "/") else "")
' "$root")

case "$file" in
  src/* | docs/*) ;;
  *) exit 0 ;;
esac
cd "$root" || exit 0
[ -f "$file" ] || exit 0

fail() {
  echo "$1" >&2
  echo "$2" >&2
  exit 2
}

case "$file" in
  # CLAUDE.md の「開発で使うコマンド」と同じコマンドを使う。
  *.ts | *.tsx | *.css)
    out=$(vp run fix "$file" 2>&1) || fail "vp run fix が失敗しました: $file" "$out"
    case "$file" in
      *.css) ;;
      *)
        out=$(vp run test:related "$file" --passWithNoTests 2>&1) || fail "関係するテストが失敗しました: $file" "$out"
        ;;
    esac
    ;;
  docs/*.md)
    # why: 表に無いボタンの点検は、他の画面のボタンを例に挙げた箇所でも報告されるので、
    # 報告を読んで判断する必要がある。フックでは、機械的に判断できる枠線のずれと参照切れだけを点検する。
    font="$HOME/Library/Fonts/PlemolJP-Regular.ttf"
    args=(--boxes-only)
    [ -f "$font" ] && args+=(--font "$font")
    out=$(PYTHONDONTWRITEBYTECODE=1 python3 .claude/skills/spec-writing/scripts/check_spec.py "${args[@]}" "$file" 2>&1) ||
      fail "docs の点検が失敗しました: $file" "$out"
    # why: 節の名前を変えると、直したファイルではなく、参照している側のファイルで参照が切れる。
    out=$(find docs .claude/CLAUDE.md .claude/rules .claude/agents -name '*.md' -exec env PYTHONDONTWRITEBYTECODE=1 python3 .claude/skills/spec-writing/scripts/check_spec.py --refs-only {} + 2>&1) ||
      fail "docs の節かファイルへの参照が切れています" "$out"
    ;;
esac
exit 0
