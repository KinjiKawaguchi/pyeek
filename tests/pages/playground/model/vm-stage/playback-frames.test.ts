import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { toPlaybackFrames } from "@/pages/playground/model/vm-stage/playback-frames";
import { simulateStack } from "@/pages/playground/model/vm-stage/stack-sim";
import type { CodeObj } from "@/shared/api";

const SNAPSHOT_DIR = path.resolve(__dirname, "../../../../python/snapshots");

function framesOf(name: string) {
  const raw = readFileSync(path.join(SNAPSHOT_DIR, `${name}.json`), "utf8");
  const bytecode = (JSON.parse(raw) as { bytecode: CodeObj | null }).bytecode;
  if (!bytecode) {
    throw new Error(`${name} の bytecode が null`);
  }
  const result = simulateStack(bytecode.instructions);
  if (!result.ok) {
    throw new Error(`${name} の simulateStack が失敗した`);
  }
  return toPlaybackFrames(result.steps);
}

describe("toPlaybackFrames", () => {
  // n = 4 / total = 2 + 3 * n
  const frames = framesOf("vm_demo");

  it("命令ごとに、一度に一つだけ動くコマへ開かれる", () => {
    expect(frames.map(({ step, frame }) => `${step.instr.opname}:${frame.kind}`)).toEqual([
      "RESUME:settle",
      "LOAD_CONST:place", // 4 を積む
      "STORE_NAME:take", // 4 を手元に取る
      "STORE_NAME:store", // n にしまう
      "LOAD_CONST:place",
      "LOAD_CONST:place",
      "LOAD_NAME:load", // n の中身を手元に出す
      "LOAD_NAME:place",
      "BINARY_OP:take", // 3 と 4 を手元に取る
      "BINARY_OP:compute", // 3 * 4 = 12
      "BINARY_OP:place", // 12 を積む
      "BINARY_OP:take",
      "BINARY_OP:compute", // 2 + 12 = 14
      "BINARY_OP:place",
      "STORE_NAME:take",
      "STORE_NAME:store", // total にしまう
      "RETURN_CONST:settle",
    ]);
  });

  it("先に積んだ 2 は、3 * 4 のあいだ積まれたまま待っている", () => {
    // 待たせておく場所が要ることが、積み上げる形の理由そのもの。
    const during = frames.slice(8, 11);
    expect(during.map(({ frame }) => frame.stack.map((item) => item.label))).toEqual([
      ["2"],
      ["2"],
      ["2", "12"],
    ]);
  });

  it("計算した式は、値が変わるコマに付く", () => {
    const computed = frames
      .filter(({ frame }) => frame.calculation)
      .map(({ frame }) => frame.calculation);
    expect(computed).toEqual([
      { left: "3", operator: "*", right: "4", result: "12" },
      { left: "2", operator: "+", right: "12", result: "14" },
    ]);
  });

  it("名前の置き場に無いものを読んだときは、名前から出すコマを作らない", () => {
    // print は名前の置き場に無い。そこから出てきたように見せると嘘になる。
    const printFrames = framesOf("call").filter(
      ({ step }) => step.instr.opname === "LOAD_NAME" && step.instr.argrepr === "print",
    );
    expect(printFrames.length).toBeGreaterThan(0);
    expect(printFrames.map(({ frame }) => frame.kind)).toEqual(["place"]);
  });

  it("命令の最後のコマだけが isLastOfStep になる", () => {
    // ジャンプの結果やくり返しの周回数は命令をやり終えた時点の話なので、
    // 途中のコマに出すと嘘になる。
    const binaryOp = frames.filter(({ step }) => step.instr.opname === "BINARY_OP");
    expect(binaryOp.map(({ isLastOfStep }) => isLastOfStep)).toEqual([
      false,
      false,
      true,
      false,
      false,
      true,
    ]);
  });

  it("命令の切れ目では手元が必ず空になる", () => {
    for (const { frame, isLastOfStep } of frames) {
      if (isLastOfStep) {
        expect(frame.held).toEqual([]);
      }
    }
  });
});
