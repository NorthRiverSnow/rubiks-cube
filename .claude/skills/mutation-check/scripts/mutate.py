"""実装を 1 か所だけ壊し、テストを実行して、壊した判断をテストが守っているかを確かめる。

使い方:
  python3 mutate.py <ファイル> <壊す前の文字列> <壊した後の文字列> <名前> <退避先のフォルダ> \
    --test-command '<テストのコマンド>' [--tests <テストのファイルかフォルダ> ...]

壊す前の文字列は、ファイルの中にちょうど 1 回だけ出てくるものにする。
--test-command には、テストを実行するコマンドを 1 つの文字列で渡す（例: 'npx vitest run --testTimeout=3000'）。
テスト 1 件の時間切れを短くする設定も、--test-command に含める。待ち続ける変異でも、テストが時間切れで失敗して終わる。
--tests を渡すと、--test-command の後ろに付けて、渡したテストだけを実行する。
壊す前と壊した後の文字列が - で始まるときは、オプションの後に -- を置いてから渡す（argparse がオプションと取り違える）。
テストが失敗すれば KILLED（守っている）、通れば SURVIVED（守っていない）と書く。
KILLED のときは、失敗したテストの名前らしい行（× ✗ FAIL を含む行）も書く。
どちらでも、最後にファイルを元に戻す。
"""

import argparse
import pathlib
import shlex
import shutil
import subprocess
import sys

PARSER = argparse.ArgumentParser()
PARSER.add_argument("path")
PARSER.add_argument("before")
PARSER.add_argument("after")
PARSER.add_argument("label")
PARSER.add_argument("backup_dir")
PARSER.add_argument("--test-command", required=True)
PARSER.add_argument("--tests", nargs="+", default=[])

FAILURE_MARKS = ("×", "✗", "FAIL")


def main() -> None:
    args = PARSER.parse_args()
    target = pathlib.Path(args.path)
    backup = pathlib.Path(args.backup_dir) / (target.name + ".bak")
    shutil.copy(target, backup)
    try:
        text = target.read_text()
        count = text.count(args.before)
        if count != 1:
            print(f"SKIPPED  {args.label}（壊す前の文字列が {count} 回出てくる）")
            sys.exit(0)
        target.write_text(text.replace(args.before, args.after))
        command = [*shlex.split(args.test_command), *args.tests]
        result = subprocess.run(command, capture_output=True, text=True, timeout=600)
        if result.returncode == 0:
            print(f"SURVIVED {args.label}")
        else:
            output = result.stdout + result.stderr
            failed = [line.strip() for line in output.splitlines() if any(mark in line for mark in FAILURE_MARKS)]
            print(f"KILLED   {args.label}")
            for name in failed[:3]:
                print(f"         {name}")
    except subprocess.TimeoutExpired:
        print(f"KILLED   {args.label}（テスト全体が 10 分で終わらなかった）")
    finally:
        shutil.copy(backup, target)
        backup.unlink()


if __name__ == "__main__":
    main()
