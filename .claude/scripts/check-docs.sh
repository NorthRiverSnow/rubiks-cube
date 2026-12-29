#!/bin/bash
# docs を点検する。枠線の図のずれ、表に無いボタン、参照切れを調べる。
# 使い方: check-docs.sh               docs のすべてのファイルを点検する
#         check-docs.sh <ファイル…>   渡したファイルの図のずれと、すべてのファイルの参照切れだけを点検する
# 問題があれば、終了コード 1 を返す。点検の中身は、Skill の spec-writing の scripts/check_spec.py にある。
set -u
cd "$(dirname "$0")/../.." || exit 1
export PYTHONDONTWRITEBYTECODE=1

# 図を読むフォント。フォントが無い環境では、文字の種類から幅を求める。
FONT="$HOME/Library/Fonts/PlemolJP-Regular.ttf"
# why: 共通の約束のファイルは、ほかの機能のボタンを例に引くので、表に無いボタンが必ず残る。ボタンは点検しない。
COMMON_SPECS=" docs/spec/01_cube-terms.md docs/spec/02_screen.md "

if [ ! -d docs ]; then
  echo "docs のフォルダが無いので、点検していない"
  exit 0
fi

font_args=()
[ -f "$FONT" ] && font_args=(--font "$FONT")
failed=0

# 問題が無かったファイルの行（「0 件」）は出さない。
check() {
  local out
  out=$(python3 .claude/skills/spec-writing/scripts/check_spec.py "$@" 2>&1) || failed=1
  printf '%s\n' "$out" | grep -v ': 0 件$'
}

if [ $# -gt 0 ]; then
  check ${font_args[@]+"${font_args[@]}"} --boxes-only "$@"
else
  while IFS= read -r file; do
    case "$file" in
      docs/spec/*)
        case "$COMMON_SPECS" in
          *" $file "*) check ${font_args[@]+"${font_args[@]}"} --boxes-only "$file" ;;
          *) check ${font_args[@]+"${font_args[@]}"} "$file" ;;
        esac
        ;;
      *) check ${font_args[@]+"${font_args[@]}"} --boxes-only "$file" ;;
    esac
  done < <(find docs -name '*.md' | sort)
fi

# why: 節の名前を変えると、直したファイルではなく、参照している側のファイルで参照が切れる。
# .claude の決まりは設計方針の節を参照するので、設計方針のファイルが無い間は、.claude の決まりを点検しない。
refs=()
while IFS= read -r file; do
  # 渡されたファイルの参照切れは、図のずれと一緒に点検してある。
  case " $* " in *" $file "*) ;; *) refs+=("$file") ;; esac
done < <(
  [ $# -gt 0 ] && find docs -name '*.md'
  [ -f docs/02_design-policy.md ] && find .claude/CLAUDE.md .claude/rules .claude/agents -name '*.md'
)
[ ${#refs[@]} -gt 0 ] && check --refs-only "${refs[@]}"

[ "$failed" -eq 0 ] && echo "docs の点検: 問題なし"
exit "$failed"
