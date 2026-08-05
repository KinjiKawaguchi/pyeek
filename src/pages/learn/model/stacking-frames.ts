// 積み上げの節で見せるコマの並び。
//
// 積み上げの様子は CPython の出力から直接は得られない（dis は命令列を返すが、
// 評価スタックの中身は返さない）。プレイグラウンドの simulateStack が命令列
// から組み立てているものと同じ結果を、ここに固定で持つ。
//
// 一コマに分ける規則はプレイグラウンドと同じものを使う。教科書で見た動きが
// そのまま道具の上で再現されないと、二つを行き来する意味が無くなる。

import {
  type NameBinding,
  type StackCalculation,
  type StackFrame,
  type StackPlate,
  splitTransition,
} from "@/widgets/stack-machine-view";

// 命令ひとつぶんの動き。実際の命令名ではなく、その命令が何をするのかで書く。
interface Move {
  readonly note: string;
  // 上から取る数。
  readonly pop: number;
  // 積むもの。
  readonly push: readonly string[];
  readonly loadedName?: string;
  readonly storedName?: string;
  readonly calculation?: StackCalculation;
}

// 一行目の n = 2 は済んでいる前提で、二行目 total = 3 + 4 * n だけを追う。
const NAMES_AT_START: readonly NameBinding[] = [{ name: "n", value: "2" }];

const MOVES: readonly Move[] = [
  { note: "3 を出す", pop: 0, push: ["3"] },
  { note: "4 を出す", pop: 0, push: ["4"] },
  { note: "n の中身を出す", pop: 0, push: ["2"], loadedName: "n" },
  {
    note: "かける",
    pop: 2,
    push: ["8"],
    calculation: { left: "4", operator: "×", right: "2", result: "8" },
  },
  {
    note: "たす",
    pop: 2,
    push: ["11"],
    calculation: { left: "3", operator: "+", right: "8", result: "11" },
  },
  { note: "total にしまう", pop: 1, push: [], storedName: "total" },
];

function buildFrames(): StackFrame[] {
  const frames: StackFrame[] = [];
  let stack: readonly StackPlate[] = [];
  let names: readonly NameBinding[] = NAMES_AT_START;
  let plateCount = 0;

  for (const move of MOVES) {
    const boundary = Math.max(0, stack.length - move.pop);
    // 同じ値が二度積まれることがあるので、値ではなく通し番号で見分ける。
    const pushed = move.push.map((label) => ({ id: `plate-${plateCount++}`, label }));
    const after = [...stack.slice(0, boundary), ...pushed];
    const namesAfter = move.storedName
      ? [...names, { name: move.storedName, value: stack[stack.length - 1]?.label ?? "" }]
      : names;

    frames.push(
      ...splitTransition({
        before: stack,
        after,
        popCount: move.pop,
        pushCount: pushed.length,
        namesBefore: names,
        namesAfter,
        note: move.note,
        loadedName: move.loadedName,
        storedName: move.storedName,
        calculation: move.calculation,
      }),
    );

    stack = after;
    names = namesAfter;
  }

  return frames;
}

export const STACKING_FRAMES: readonly StackFrame[] = buildFrames();

// 始める前の状態。n の中身は一行目で決まっているので、動かす前から見せる。
export const STACKING_START: StackFrame = {
  kind: "settle",
  label: "まだ何も積まれていません",
  stack: [],
  held: [],
  names: NAMES_AT_START,
  freshCount: 0,
};
