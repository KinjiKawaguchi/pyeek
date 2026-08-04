// ②構文解析の導入デモの題材。
//
// 「トークンが一列に並んでいるだけでは答えが決まらない」ことを、読ませずに
// 触って気づかせるための固定データ。同じ `3 + 4 * 2` を2通りの順番で畳んで
// いくと 14 と 11 という別々の答えに着地する、という体験を作る。
//
// 題材の条件は2つ。前提知識なしに正誤を判断できること（四則演算の優先順位は
// 初学者も知っている）と、2通りの答えがはっきり分かれること。

export type IntroCalcRouteId = "left-to-right" | "mul-first";

// デモで扱った式そのもの。結びのボタンからエディタに流し込み、
// 「では Python はどう決めているのか」を本編の構文木で見せる。
export const INTRO_SOURCE = "3 + 4 * 2";

// 段の中では並びの位置がそのままトークンのアイデンティティになるため、
// 位置を含めた id を持たせる。
export interface IntroToken {
  readonly id: string;
  readonly text: string;
}

// この段で1つの値に畳まれる範囲。tokens のインデックスで、両端を含む。
export interface FoldRange {
  readonly from: number;
  readonly to: number;
}

export interface IntroCalcStep {
  readonly tokens: readonly IntroToken[];
  // 畳み終えた最終段は null。
  readonly fold: FoldRange | null;
  // fold の範囲を計算した結果。最終段は null。
  readonly result: string | null;
}

export interface IntroCalcRoute {
  readonly id: IntroCalcRouteId;
  readonly label: string;
  // 未再生のカラムに置くボタンの文言。
  readonly action: string;
  readonly steps: readonly IntroCalcStep[];
}

function line(...texts: readonly string[]): readonly IntroToken[] {
  return texts.map((text, index) => ({ id: `${index}-${text}`, text }));
}

export const INTRO_CALC_ROUTES: readonly IntroCalcRoute[] = [
  {
    id: "left-to-right",
    label: "左から順に",
    action: "左から順に計算する",
    steps: [
      { tokens: line("3", "+", "4", "*", "2"), fold: { from: 0, to: 2 }, result: "7" },
      { tokens: line("7", "*", "2"), fold: { from: 0, to: 2 }, result: "14" },
      { tokens: line("14"), fold: null, result: null },
    ],
  },
  {
    id: "mul-first",
    label: "かけ算を先に",
    action: "かけ算を先に計算する",
    steps: [
      { tokens: line("3", "+", "4", "*", "2"), fold: { from: 2, to: 4 }, result: "8" },
      { tokens: line("3", "+", "8"), fold: { from: 0, to: 2 }, result: "11" },
      { tokens: line("11"), fold: null, result: null },
    ],
  },
];

// 畳みの1段が現れる間隔。速すぎると「計算していく過程」に見えず、
// 遅すぎると待たされる。
export const INTRO_STEP_INTERVAL_MS = 750;

export function stepText(step: IntroCalcStep): string {
  return step.tokens.map((token) => token.text).join(" ");
}

// その段で畳まれる部分の式（例: `4 * 2 = 8`）。最終段は空文字。
export function foldExpression(step: IntroCalcStep): string {
  if (!step.fold || step.result === null) {
    return "";
  }
  const folded = step.tokens
    .slice(step.fold.from, step.fold.to + 1)
    .map((token) => token.text)
    .join(" ");
  return `${folded} = ${step.result}`;
}

export function isInFold(fold: FoldRange | null, index: number): boolean {
  return fold !== null && index >= fold.from && index <= fold.to;
}
