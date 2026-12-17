// 教科書の各節で使う、生成データ以外の題材。
//
// 積み上げの様子だけは model/stacking-frames.ts が持つ。あちらは動かして
// 見せるための組み立てを伴うため、こちらの読み切りの題材とは分ける。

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
