// 教科書の各節で使う、生成データ以外の題材。
//
// 積み上げの様子だけは CPython の出力から直接は得られない（dis は命令列を
// 返すが、評価スタックの中身は返さない）。プレイグラウンドの simulateStack が
// 命令列から組み立てているものと同じ結果を、ここに固定で持つ。

import type { StackCalculation } from "@/widgets/stack-machine-view";

export interface StackStep {
  readonly label: string;
  // 積み上がっているもの。左が下、右が上。
  readonly stack: readonly string[];
  // その段で行われた計算。何と何からその値になったのかは、積み上がりの
  // 前後を見比べても読み取れないため式で示す。無い段は null。
  readonly calculation: StackCalculation | null;
  // その時点で名前にしまわれているもの。積み上げる場所とは別の置き場が
  // あることを見せないと、n の中身が湧いて出たように見える。
  readonly variables: readonly { readonly name: string; readonly value: string }[];
  // 直前の動きで中身が出入りした名前。null なら動きなし。
  readonly touchedName: string | null;
}

// 一行目の n = 2 は済んでいる前提で、二行目だけを追う。
const N_IS_2 = [{ name: "n", value: "2" }] as const;

export const STACK_STEPS: readonly StackStep[] = [
  { label: "3 を出す", stack: ["3"], calculation: null, variables: N_IS_2, touchedName: null },
  { label: "4 を出す", stack: ["3", "4"], calculation: null, variables: N_IS_2, touchedName: null },
  {
    label: "n の中身を出す",
    stack: ["3", "4", "2"],
    calculation: null,
    variables: N_IS_2,
    touchedName: "n",
  },
  {
    label: "かける",
    stack: ["3", "8"],
    calculation: { left: "4", operator: "×", right: "2", result: "8" },
    variables: N_IS_2,
    touchedName: null,
  },
  {
    label: "たす",
    stack: ["11"],
    calculation: { left: "3", operator: "+", right: "8", result: "11" },
    variables: N_IS_2,
    touchedName: null,
  },
  {
    label: "total にしまう",
    stack: [],
    calculation: null,
    variables: [
      { name: "n", value: "2" },
      { name: "total", value: "11" },
    ],
    touchedName: "total",
  },
];

// 最長一致だけで説明できる例。切り方の規則を一つに保つため、
// 例外の要る組（not / noty など）は入れない。
export interface SlicingExample {
  readonly source: string;
  readonly pieces: readonly string[];
  readonly note: string;
}

export const SLICING_EXAMPLES: readonly SlicingExample[] = [
  {
    source: "total=3+4*n",
    pieces: ["total", "=", "3", "+", "4", "*", "n"],
    note: "空白がなくても切れる",
  },
  {
    source: "a>=b",
    pieces: ["a", ">=", "b"],
    note: "「以上」を表す >= は2文字で一つ",
  },
  {
    source: "x=3.14",
    pieces: ["x", "=", "3.14"],
    note: "3.14 は途中で切れない",
  },
];

// 二つめの節で、同じ並びから別々の答えが出ることを見せる。
export interface CalcRoute {
  readonly id: "left-to-right" | "mul-first";
  readonly label: string;
  readonly action: string;
  readonly steps: readonly string[];
  readonly answer: string;
}

export const CALC_ROUTES: readonly CalcRoute[] = [
  {
    id: "left-to-right",
    label: "左から順に",
    action: "左から順に計算する",
    steps: ["3 + 4 = 7", "7 × 2 = 14"],
    answer: "14",
  },
  {
    id: "mul-first",
    label: "かけ算を先に",
    action: "かけ算を先に計算する",
    steps: ["4 × 2 = 8", "3 + 8 = 11"],
    answer: "11",
  },
];
