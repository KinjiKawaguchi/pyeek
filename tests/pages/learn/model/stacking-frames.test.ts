import { describe, expect, it } from "vitest";
import { STACKING_FRAMES, STACKING_START } from "@/pages/learn/model/stacking-frames";

// 教科書が「先に出した値を、しばらく待たせておく場所が要る」と言い切る根拠は
// この並びにある。3 が底に残ったまま 4 × 2 が済むことが崩れると、本文が
// 画面と食い違う。

describe("STACKING_FRAMES", () => {
  it("n の中身は、始める前から名前の置き場に見えている", () => {
    // 一行目の n = 2 は済んでいる前提の節。空から始めると、2 が湧いて出る。
    expect(STACKING_START.names).toEqual([{ name: "n", value: "2" }]);
    expect(STACKING_START.stack).toEqual([]);
  });

  it("一度に一つだけ動く", () => {
    expect(STACKING_FRAMES.map((frame) => frame.kind)).toEqual([
      "place", // 3 を積む
      "place", // 4 を積む
      "load", // n の中身を手元に出す
      "place", // 2 を積む
      "take", // 4 と 2 を手元に取る
      "compute", // 4 × 2 = 8
      "place", // 8 を積む
      "take", // 3 と 8 を手元に取る
      "compute", // 3 + 8 = 11
      "place", // 11 を積む
      "take", // 11 を手元に取る
      "store", // total にしまう
    ]);
  });

  it("3 は、4 × 2 が済むまで底に残っている", () => {
    expect(
      STACKING_FRAMES.slice(4, 7).map((frame) => frame.stack.map((item) => item.label)),
    ).toEqual([["3"], ["3"], ["3", "8"]]);
  });

  it("最後に total へしまわれ、積み上がりは空になる", () => {
    const last = STACKING_FRAMES.at(-1);
    expect(last?.stack).toEqual([]);
    expect(last?.names).toEqual([
      { name: "n", value: "2" },
      { name: "total", value: "11" },
    ]);
    expect(last?.touchedName).toBe("total");
  });
});
