// 教科書の各節で使う、生成データ以外の題材。
//
// 積み上げの様子だけは CPython の出力から直接は得られない（dis は命令列を
// 返すが、評価スタックの中身は返さない）。プレイグラウンドの simulateStack が
// 命令列から組み立てているものと同じ結果を、ここに固定で持つ。

export interface StackStep {
  readonly label: string;
  // 積み上がっているもの。左が下、右が上。
  readonly stack: readonly string[];
  // その段で起きたことの補足。無い段は null。
  readonly note: string | null;
}

export const STACK_STEPS: readonly StackStep[] = [
  { label: "3 を出す", stack: ["3"], note: null },
  { label: "4 を出す", stack: ["3", "4"], note: null },
  { label: "n の中身を出す", stack: ["3", "4", "2"], note: null },
  { label: "かける", stack: ["3", "8"], note: "上の二つを取り、8 を積む" },
  { label: "たす", stack: ["11"], note: "上の二つを取り、11 を積む" },
  { label: "total にしまう", stack: [], note: null },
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
