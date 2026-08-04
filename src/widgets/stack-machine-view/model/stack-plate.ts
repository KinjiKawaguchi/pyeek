// 積み上げる場所と名前の置き場を描くために必要な最小の形。
//
// 値がどこから来てどこへ行くのかは、どちらか片方だけを描いていると
// 追えなくなる。この二つは必ず一緒に見せる。

export interface StackPlate {
  // 再描画のあいだ同じ皿だと分かるための識別子。
  id: string | number;
  label: string;
}

export interface NameBinding {
  name: string;
  value: string;
}

// その動きで行われた計算。積み上がりの前後を見比べても「何と何から」その値に
// なったのかは読み取れないため、式として受け取る。
export interface StackCalculation {
  left: string;
  operator: string;
  right: string;
  result: string;
}
