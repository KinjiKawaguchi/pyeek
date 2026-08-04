"""教科書ページ（pages/learn）が使う固定データを、本物の CPython から生成する。

教科書は題材が固定なので、ブラウザで Pyodide を起動せずに静的データで描く。
そのぶん、データが本物であることをこのスクリプトが担保する。実行結果を
src/pages/learn/config/fixtures.ts に書き出し、生成物をリポジトリに含める。

機械語だけは objdump と Linux 版 CPython のバイナリを必要とするため、
Vercel のビルド環境では生成できない。開発機で実行して結果をコミットする。

    uv run python scripts/generate_learn_fixtures.py
"""

from __future__ import annotations

import ast
import dis
import io
import json
import re
import subprocess
import sys
import tokenize
from pathlib import Path

SOURCE = "n = 2\ntotal = 3 + 4 * n\n"

# 教科書で機械語を見せる演算。バイトコードの命令から、それを処理する
# CPython 側の関数へ対応させる。
MACHINE_CODE_TARGETS = {
    "+": "PyNumber_Add",
    "*": "PyNumber_Multiply",
}

# 関数の先頭から何命令を見せるか。全部は長すぎ、少なすぎると
# 「型を調べている」ところまで届かない。
MACHINE_CODE_HEAD = 11

# 止まる場所が違う二例。前者は切り分けを通って組み立てで、後者は切り分けで失敗する。
ERROR_SAMPLES = [
    {"key": "syntax", "source": "total = 3 + 4 *\n", "filename": "e1.py"},
    {"key": "unterminated", "source": "total = 'abc\n", "filename": "e2.py"},
]

REPO_ROOT = Path(__file__).resolve().parent.parent
OUTPUT = REPO_ROOT / "src" / "pages" / "learn" / "config" / "fixtures.ts"


def collect_tokens() -> list[dict]:
    tokens = []
    for token in tokenize.generate_tokens(io.StringIO(SOURCE).readline):
        tokens.append(
            {
                "type": tokenize.tok_name[token.type],
                "text": token.string,
                "line": token.start[0],
            }
        )
    return tokens


def collect_instructions() -> list[dict]:
    code = compile(SOURCE, "<learn>", "exec")
    instructions = []
    for instr in dis.Bytecode(code):
        instructions.append(
            {
                # バイトオフセット。命令の一意な識別子として使える。
                "offset": instr.offset,
                "opname": instr.opname,
                "arg": instr.argrepr,
                "line": instr.positions.lineno if instr.positions else None,
            }
        )
    return instructions


def collect_ast() -> dict:
    tree = ast.parse(SOURCE)
    return {"dump": ast.dump(tree, indent=1)}


def collect_errors() -> list[dict]:
    """止まる場所が違う二例を、実際に実行して出力ごと集める。

    どの段階で止まったかは推測せず、tokenize が通るかどうかで判定する。
    通らなければ切り分けの段階、通って ast.parse で落ちれば組み立ての段階。
    """
    import tempfile

    samples = []
    for sample in ERROR_SAMPLES:
        source = sample["source"]
        try:
            list(tokenize.generate_tokens(io.StringIO(source).readline))
            stage = "parse"
        except (tokenize.TokenError, IndentationError, SyntaxError):
            stage = "tokenize"

        with tempfile.TemporaryDirectory() as workdir:
            script = Path(workdir) / sample["filename"]
            script.write_text(source, encoding="utf-8")
            completed = subprocess.run(
                [sys.executable, str(script)],
                capture_output=True,
                text=True,
                cwd=workdir,
            )
        # 出力に出る絶対パスは環境依存なので、ファイル名だけに詰める
        output = completed.stderr.replace(str(script), sample["filename"]).strip()
        samples.append(
            {
                "key": sample["key"],
                "source": source.rstrip("\n"),
                "stage": stage,
                "output": output,
            }
        )
    return samples


def find_python_binary() -> Path:
    executable = Path(sys.executable).resolve()
    if executable.exists():
        return executable
    raise RuntimeError("Python の実行ファイルが見つかりません")


def collect_machine_code(binary: Path) -> dict[str, dict]:
    """objdump で関数の先頭を切り出す。バイト列と、その意味の書き添えを分けて返す。"""
    result = {}
    for operator, symbol in MACHINE_CODE_TARGETS.items():
        completed = subprocess.run(
            ["objdump", "-d", f"--disassemble={symbol}", str(binary)],
            capture_output=True,
            text=True,
            check=True,
        )
        instructions = []
        for line in completed.stdout.splitlines():
            # 例: " 1a3761c:\t41 57                \tpush   %r15"
            matched = re.match(r"^\s+[0-9a-f]+:\t([0-9a-f ]+)\t(.+)$", line)
            if not matched:
                continue
            mnemonic = matched.group(2).strip()
            # 飛び先に付く <PyNumber_Add+0x74> のような注記は落とす
            mnemonic = re.sub(r"\s*<[^>]+>$", "", mnemonic)
            instructions.append(
                {"bytes": matched.group(1).strip(), "mnemonic": mnemonic}
            )
            if len(instructions) >= MACHINE_CODE_HEAD:
                break
        if not instructions:
            raise RuntimeError(f"{symbol} を逆アセンブルできませんでした")
        result[operator] = {"symbol": symbol, "instructions": instructions}
    return result


def render(payload: dict) -> str:
    body = json.dumps(payload, ensure_ascii=False, indent=2)
    operators = " | ".join(f'"{operator}"' for operator in MACHINE_CODE_TARGETS)
    return f"""// 自動生成されたファイル。手で編集しない。
// 生成: uv run python scripts/generate_learn_fixtures.py
//
// 教科書ページが描く内容は、すべて本物の CPython の出力である。
// トークン・構文木・命令列は tokenize / ast / dis から、機械語は
// Linux 版 CPython のバイナリを objdump にかけて取り出している。

export interface LearnToken {{
  type: string;
  text: string;
  line: number;
}}

export interface LearnInstruction {{
  offset: number;
  opname: string;
  arg: string;
  line: number | null;
}}

export interface MachineInstruction {{
  bytes: string;
  mnemonic: string;
}}

export interface MachineCode {{
  symbol: string;
  instructions: MachineInstruction[];
}}

// 機械語を用意してある演算。生成時に対象へ加えた分だけがここに並ぶ。
export type MachineCodeOperator = {operators};

// 止まった段階。tokenize が通らなければ切り分け、通って ast.parse で
// 落ちれば組み立て。
export type ErrorStage = "tokenize" | "parse";

export interface LearnError {{
  key: string;
  source: string;
  stage: ErrorStage;
  output: string;
}}

export interface LearnFixtures {{
  source: string;
  pythonVersion: string;
  platform: string;
  tokens: LearnToken[];
  ast: {{ dump: string }};
  instructions: LearnInstruction[];
  machineCode: Record<MachineCodeOperator, MachineCode>;
  errors: LearnError[];
}}

export const LEARN_FIXTURES: LearnFixtures = {body} as const;
"""


def format_output() -> None:
    """生成した TypeScript を biome に通す。JSON のままではキーが引用符付きで、
    リポジトリのフォーマット規則に合わないため。"""
    completed = subprocess.run(
        ["npx", "biome", "check", "--write", str(OUTPUT)],
        capture_output=True,
        text=True,
        cwd=REPO_ROOT,
    )
    if completed.returncode != 0:
        print("[learn-fixtures] biome での整形に失敗しました", file=sys.stderr)
        print(completed.stderr, file=sys.stderr)


def main() -> None:
    binary = find_python_binary()
    payload = {
        "source": SOURCE,
        "pythonVersion": sys.version.split()[0],
        "platform": sys.platform,
        "tokens": collect_tokens(),
        "ast": collect_ast(),
        "instructions": collect_instructions(),
        "machineCode": collect_machine_code(binary),
        "errors": collect_errors(),
    }
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(render(payload), encoding="utf-8")
    format_output()
    print(f"[learn-fixtures] {OUTPUT.relative_to(REPO_ROOT)} を更新しました")
    print(f"  Python {payload['pythonVersion']} ({payload['platform']})")
    print(f"  トークン {len(payload['tokens'])}個 / 命令 {len(payload['instructions'])}個")
    for operator, code in payload["machineCode"].items():
        print(f"  {operator} → {code['symbol']} 先頭{len(code['instructions'])}命令")
    for sample in payload["errors"]:
        print(f"  エラー {sample['key']}: {sample['stage']} で停止")


if __name__ == "__main__":
    main()
