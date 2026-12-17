import type { NameBinding, StackCalculation, StackPlate } from "./stack-plate";

// 命令ひとつは、いくつかの動きに分かれる。その分けたひとつぶんが一コマ。
//
// 命令を一息に見せると、積まれているものが減り、名前の中身が変わり、計算が
// 済んだ値が現れる、という四つが同時に起きる。前のコマを覚えていない限り、
// どれが原因でどれが結果なのかは読み取れない。一コマで一つだけ動かす。
export type StackFrameKind =
  // 積まれているものを上から取って手元に置く。
  | "take"
  // 名前にしまわれている中身を手元に出す。
  | "load"
  // 手元の値から新しい値を作る。
  | "compute"
  // 手元の値を積む。
  | "place"
  // 手元の値を名前にしまう。
  | "store"
  // 手元を空にして次の命令へ移る。分けようのない命令もここに入る。
  | "settle";

export interface StackFrame {
  kind: StackFrameKind;
  // その動きを言葉にしたもの。どこに出すかは呼び出し側が決める。
  label: string;
  // 積まれているもの。配列の末尾が一番上。
  stack: readonly StackPlate[];
  // 積まれている場所から離れて、いま手に持っているもの。
  // 命令の切れ目では必ず空になる。
  held: readonly StackPlate[];
  names: readonly NameBinding[];
  // 上から数えて、このコマで積まれたばかりの数。
  freshCount: number;
  // このコマで中身が出入りした名前。
  touchedName?: string;
  // このコマで行われた計算。積み上がりの前後を見比べても「何と何から」
  // その値になったのかは読み取れないため、式として持つ。
  calculation?: StackCalculation;
}
