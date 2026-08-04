import { describe, expect, it } from "vitest";
import { decomposeInstr } from "@/pages/playground/model/vm-stage/opcode-flow";
import type { Instr } from "@/shared/api";

function buildInstr(overrides: Partial<Instr>): Instr {
  return {
    offset: 0,
    opname: "NOP",
    arg: null,
    argrepr: "",
    positions: null,
    isJumpTarget: false,
    isJump: false,
    jumpTarget: null,
    stackEffect: 0,
    ...overrides,
  };
}

const identity = (name: string) => name;

describe("decomposeInstr", () => {
  it("LOAD_CONST は値をそのまま積む", () => {
    const op = decomposeInstr(buildInstr({ opname: "LOAD_CONST", argrepr: "4" }), identity);
    expect(op.pop).toBe(0);
    expect(op.push([])).toEqual(["4"]);
  });

  it("BINARY_OP は数値同士ならその場で畳んで1つ積む", () => {
    const op = decomposeInstr(buildInstr({ opname: "BINARY_OP", argrepr: "*" }), identity);
    expect(op.pop).toBe(2);
    expect(op.push(["3", "4"])).toEqual(["12"]);
  });

  it("BINARY_OP は片方が変数名なら式のまま表示する", () => {
    const op = decomposeInstr(buildInstr({ opname: "BINARY_OP", argrepr: "+" }), identity);
    expect(op.push(["2", "x"])).toEqual(["2 + x"]);
  });

  it("STORE_NAME は1つpopし、代入先の名前を storesTo に記録する", () => {
    const op = decomposeInstr(buildInstr({ opname: "STORE_NAME", argrepr: "total" }), identity);
    expect(op.pop).toBe(1);
    expect(op.push(["14"])).toEqual([]);
    expect(op.storesTo).toBe("total");
  });

  it("LOAD_NAME は resolveName を経由して値を積む", () => {
    const op = decomposeInstr(buildInstr({ opname: "LOAD_NAME", argrepr: "n" }), (name) =>
      name === "n" ? "4" : name,
    );
    expect(op.push([])).toEqual(["4"]);
  });

  it("LOAD_GLOBAL は arg の最下位ビットが立っていると空き皿も積む", () => {
    const op = decomposeInstr(
      buildInstr({ opname: "LOAD_GLOBAL", argrepr: "print", arg: 1 }),
      identity,
    );
    expect(op.push([])).toEqual(["（空き皿）", "print"]);
  });

  it("CALL は引数の数+2(空き皿・呼び出し対象)をpopする", () => {
    const op = decomposeInstr(buildInstr({ opname: "CALL", arg: 1 }), identity);
    expect(op.pop).toBe(3);
  });

  it("未知の opname は stackEffect にフォールバックする", () => {
    const op = decomposeInstr(buildInstr({ opname: "SOME_FUTURE_OP", stackEffect: 1 }), identity);
    expect(op.pop).toBe(0);
    expect(op.push([])).toEqual(["？"]);
  });

  it("COMPARE_OP は両辺が数値なら True/False に畳み込む", () => {
    const op = decomposeInstr(buildInstr({ opname: "COMPARE_OP", argrepr: "<" }), identity);
    expect(op.pop).toBe(2);
    expect(op.push(["1", "3"])).toEqual(["True"]);
    expect(op.push(["3", "1"])).toEqual(["False"]);
  });

  it("COMPARE_OP は片方が変数名なら不透明なラベルのまま", () => {
    const op = decomposeInstr(buildInstr({ opname: "COMPARE_OP", argrepr: "<" }), identity);
    expect(op.push(["x", "3"])).toEqual(["<比較: x < 3>"]);
  });

  it("COPY はスタック上の値を複製して積む", () => {
    const op = decomposeInstr(buildInstr({ opname: "COPY", arg: 1 }), identity);
    expect(op.pop).toBe(1);
    expect(op.push(["a"])).toEqual(["a", "a"]);
  });

  it("複合代入の BINARY_OP(+=) も数値同士なら畳み込む", () => {
    const op = decomposeInstr(buildInstr({ opname: "BINARY_OP", argrepr: "+=" }), identity);
    expect(op.push(["1", "1"])).toEqual(["2"]);
  });

  it("GET_ITER は1つpopし1つ積む(ラベルはそのまま)", () => {
    const op = decomposeInstr(buildInstr({ opname: "GET_ITER" }), identity);
    expect(op.pop).toBe(1);
    expect(op.push(["range(0, 3)"])).toEqual(["range(0, 3)"]);
  });

  it("END_FOR はイテレータとプレースホルダの2つをpopし何も積まない", () => {
    const op = decomposeInstr(buildInstr({ opname: "END_FOR" }), identity);
    expect(op.pop).toBe(2);
    expect(op.push(["range(0, 3)", "（くり返し終了）"])).toEqual([]);
  });
});
