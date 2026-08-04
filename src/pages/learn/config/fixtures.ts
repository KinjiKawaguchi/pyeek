// 自動生成されたファイル。手で編集しない。
// 生成: uv run python scripts/generate_learn_fixtures.py
//
// 教科書ページが描く内容は、すべて本物の CPython の出力である。
// トークン・構文木・命令列は tokenize / ast / dis から、機械語は
// Linux 版 CPython のバイナリを objdump にかけて取り出している。

export interface LearnToken {
  type: string;
  text: string;
  line: number;
}

export interface LearnInstruction {
  opname: string;
  arg: string;
  line: number | null;
}

export interface MachineInstruction {
  bytes: string;
  mnemonic: string;
}

export interface MachineCode {
  symbol: string;
  instructions: MachineInstruction[];
}

// 機械語を用意してある演算。生成時に対象へ加えた分だけがここに並ぶ。
export type MachineCodeOperator = "+" | "*";

export interface LearnFixtures {
  source: string;
  pythonVersion: string;
  platform: string;
  tokens: LearnToken[];
  ast: { dump: string };
  instructions: LearnInstruction[];
  machineCode: Record<MachineCodeOperator, MachineCode>;
}

export const LEARN_FIXTURES: LearnFixtures = {
  source: "n = 2\ntotal = 3 + 4 * n\n",
  pythonVersion: "3.12.11",
  platform: "linux",
  tokens: [
    {
      type: "NAME",
      text: "n",
      line: 1,
    },
    {
      type: "OP",
      text: "=",
      line: 1,
    },
    {
      type: "NUMBER",
      text: "2",
      line: 1,
    },
    {
      type: "NEWLINE",
      text: "\n",
      line: 1,
    },
    {
      type: "NAME",
      text: "total",
      line: 2,
    },
    {
      type: "OP",
      text: "=",
      line: 2,
    },
    {
      type: "NUMBER",
      text: "3",
      line: 2,
    },
    {
      type: "OP",
      text: "+",
      line: 2,
    },
    {
      type: "NUMBER",
      text: "4",
      line: 2,
    },
    {
      type: "OP",
      text: "*",
      line: 2,
    },
    {
      type: "NAME",
      text: "n",
      line: 2,
    },
    {
      type: "NEWLINE",
      text: "\n",
      line: 2,
    },
    {
      type: "ENDMARKER",
      text: "",
      line: 3,
    },
  ],
  ast: {
    dump: "Module(\n body=[\n  Assign(\n   targets=[\n    Name(id='n', ctx=Store())],\n   value=Constant(value=2)),\n  Assign(\n   targets=[\n    Name(id='total', ctx=Store())],\n   value=BinOp(\n    left=Constant(value=3),\n    op=Add(),\n    right=BinOp(\n     left=Constant(value=4),\n     op=Mult(),\n     right=Name(id='n', ctx=Load()))))],\n type_ignores=[])",
  },
  instructions: [
    {
      opname: "RESUME",
      arg: "",
      line: 0,
    },
    {
      opname: "LOAD_CONST",
      arg: "2",
      line: 1,
    },
    {
      opname: "STORE_NAME",
      arg: "n",
      line: 1,
    },
    {
      opname: "LOAD_CONST",
      arg: "3",
      line: 2,
    },
    {
      opname: "LOAD_CONST",
      arg: "4",
      line: 2,
    },
    {
      opname: "LOAD_NAME",
      arg: "n",
      line: 2,
    },
    {
      opname: "BINARY_OP",
      arg: "*",
      line: 2,
    },
    {
      opname: "BINARY_OP",
      arg: "+",
      line: 2,
    },
    {
      opname: "STORE_NAME",
      arg: "total",
      line: 2,
    },
    {
      opname: "RETURN_CONST",
      arg: "None",
      line: 2,
    },
  ],
  machineCode: {
    "+": {
      symbol: "PyNumber_Add",
      instructions: [
        {
          bytes: "41 57",
          mnemonic: "push   %r15",
        },
        {
          bytes: "41 56",
          mnemonic: "push   %r14",
        },
        {
          bytes: "41 54",
          mnemonic: "push   %r12",
        },
        {
          bytes: "53",
          mnemonic: "push   %rbx",
        },
        {
          bytes: "50",
          mnemonic: "push   %rax",
        },
        {
          bytes: "48 89 f3",
          mnemonic: "mov    %rsi,%rbx",
        },
        {
          bytes: "49 89 fe",
          mnemonic: "mov    %rdi,%r14",
        },
        {
          bytes: "48 8b 47 08",
          mnemonic: "mov    0x8(%rdi),%rax",
        },
        {
          bytes: "48 8b 48 60",
          mnemonic: "mov    0x60(%rax),%rcx",
        },
        {
          bytes: "48 85 c9",
          mnemonic: "test   %rcx,%rcx",
        },
        {
          bytes: "74 59",
          mnemonic: "je     1a37690",
        },
      ],
    },
    "*": {
      symbol: "PyNumber_Multiply",
      instructions: [
        {
          bytes: "41 57",
          mnemonic: "push   %r15",
        },
        {
          bytes: "41 56",
          mnemonic: "push   %r14",
        },
        {
          bytes: "41 54",
          mnemonic: "push   %r12",
        },
        {
          bytes: "53",
          mnemonic: "push   %rbx",
        },
        {
          bytes: "50",
          mnemonic: "push   %rax",
        },
        {
          bytes: "48 89 f3",
          mnemonic: "mov    %rsi,%rbx",
        },
        {
          bytes: "49 89 fe",
          mnemonic: "mov    %rdi,%r14",
        },
        {
          bytes: "48 8b 47 08",
          mnemonic: "mov    0x8(%rdi),%rax",
        },
        {
          bytes: "48 8b 48 60",
          mnemonic: "mov    0x60(%rax),%rcx",
        },
        {
          bytes: "48 85 c9",
          mnemonic: "test   %rcx,%rcx",
        },
        {
          bytes: "0f 84 97 00 00 00",
          mnemonic: "je     1a36c86",
        },
      ],
    },
  },
} as const;
