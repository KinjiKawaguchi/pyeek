import { describe, expect, it } from "vitest";
import { type StackTransition, splitTransition } from "@/widgets/stack-machine-view";

// 命令ひとつを一手にすると、取る・計算する・積む・しまうが同時に起きて、
// どれが原因でどれが結果なのかが読み取れない。分け方が崩れると、この画面が
// 伝えようとしていることがそのまま失われる。

function plate(label: string) {
  return { id: label, label };
}

function transition(overrides: Partial<StackTransition>): StackTransition {
  return {
    before: [],
    after: [],
    popCount: 0,
    pushCount: 0,
    namesBefore: [],
    namesAfter: [],
    note: "",
    ...overrides,
  };
}

describe("splitTransition", () => {
  it("積むだけの命令は一コマ", () => {
    const frames = splitTransition(
      transition({ after: [plate("4")], pushCount: 1, note: "値 4 を積む" }),
    );
    expect(frames.map((frame) => frame.kind)).toEqual(["place"]);
    expect(frames[0]?.label).toBe("4 を積む");
    expect(frames[0]?.freshCount).toBe(1);
  });

  it("名前にしまう命令は、取ってからしまう二コマに分かれる", () => {
    const frames = splitTransition(
      transition({
        before: [plate("4")],
        popCount: 1,
        namesAfter: [{ name: "n", value: "4" }],
        storedName: "n",
        note: "n にしまう",
      }),
    );
    expect(frames.map((frame) => frame.kind)).toEqual(["take", "store"]);
    // 取ったものは、しまわれるまで手元にある。ここを飛ばすと値が消えて見える。
    expect(frames[0]?.held.map((item) => item.label)).toEqual(["4"]);
    expect(frames[0]?.names).toEqual([]);
    expect(frames[1]?.names).toEqual([{ name: "n", value: "4" }]);
    expect(frames[1]?.touchedName).toBe("n");
  });

  it("名前から読む命令は、出してから積む二コマに分かれる", () => {
    const frames = splitTransition(
      transition({
        after: [plate("4")],
        pushCount: 1,
        namesBefore: [{ name: "n", value: "4" }],
        namesAfter: [{ name: "n", value: "4" }],
        loadedName: "n",
        note: "n の中身を積む",
      }),
    );
    expect(frames.map((frame) => frame.kind)).toEqual(["load", "place"]);
    // 名前が光るのと値が積まれるのを分けないと、どちらから来たのかが読めない。
    expect(frames[0]?.touchedName).toBe("n");
    expect(frames[0]?.held.map((item) => item.label)).toEqual(["4"]);
    expect(frames[1]?.stack.map((item) => item.label)).toEqual(["4"]);
  });

  it("二項演算は、取る・計算する・積むの三コマに分かれる", () => {
    const frames = splitTransition(
      transition({
        before: [plate("2"), plate("3"), plate("4")],
        after: [plate("2"), plate("12")],
        popCount: 2,
        pushCount: 1,
        calculation: { left: "3", operator: "*", right: "4", result: "12" },
        note: "3 * 4",
      }),
    );
    expect(frames.map((frame) => frame.kind)).toEqual(["take", "compute", "place"]);
    // 取られなかった 2 は、三コマとも積まれたまま待っている。
    expect(frames.map((frame) => frame.stack.map((item) => item.label))).toEqual([
      ["2"],
      ["2"],
      ["2", "12"],
    ]);
    expect(frames[0]?.held.map((item) => item.label)).toEqual(["3", "4"]);
    expect(frames[1]?.held.map((item) => item.label)).toEqual(["12"]);
    expect(frames[1]?.calculation?.result).toBe("12");
  });

  it("取るだけで行き先の無い命令は、手元を空にして締める", () => {
    const frames = splitTransition(
      transition({
        before: [plate("True")],
        popCount: 1,
        note: "条件が成立 → ジャンプする",
      }),
    );
    expect(frames.map((frame) => frame.kind)).toEqual(["take", "settle"]);
    expect(frames[1]?.label).toBe("条件が成立 → ジャンプする");
    expect(frames[1]?.held).toEqual([]);
  });

  it("積み上がりを動かさない命令も一コマ出る", () => {
    const frames = splitTransition(transition({}));
    expect(frames.map((frame) => frame.kind)).toEqual(["settle"]);
    // 黙って送りだけ進むと、押しても効かなかったように見える。
    expect(frames[0]?.label).toBe("何も動かない");
  });

  it("どの命令も、最後のコマでは手元が空になる", () => {
    const cases: StackTransition[] = [
      transition({ after: [plate("1")], pushCount: 1 }),
      transition({ before: [plate("1")], popCount: 1, storedName: "x" }),
      transition({ before: [plate("1")], popCount: 1 }),
      transition({
        before: [plate("1"), plate("2")],
        after: [plate("3")],
        popCount: 2,
        pushCount: 1,
        calculation: { left: "1", operator: "+", right: "2", result: "3" },
      }),
    ];
    for (const input of cases) {
      const frames = splitTransition(input);
      expect(frames.at(-1)?.held).toEqual([]);
      // 命令を終えた時点の積み上がりは、必ず after と一致する。
      expect(frames.at(-1)?.stack).toEqual(input.after);
    }
  });
});
