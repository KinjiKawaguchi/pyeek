import { type StackFrame, splitTransition } from "@/widgets/stack-machine-view";
import type { Step } from "./stack-sim";

// 再生の一コマ。どの命令の一部なのかを持たせて、コマを送るたびに
// 対応するソースとバイトコードの行を照らせるようにする。
export interface PlaybackFrame {
  frame: StackFrame;
  step: Step;
  // その命令の最後のコマか。ジャンプの結果やくり返しの周回数は、命令を
  // やり終えた時点の話なので、途中のコマに出すと嘘になる。
  isLastOfStep: boolean;
}

const NAME_LOAD = /^LOAD_(NAME|GLOBAL|FAST|DEREF)/;
const NAME_STORE = /^STORE_(NAME|GLOBAL|FAST|DEREF)/;

// 命令の列を、一度に一つだけ動くコマの列に開く。
//
// 命令ひとつをそのまま一手にすると、取る・計算する・積む・しまうが同時に
// 起きて、どれが原因でどれが結果なのかが読み取れない。
export function toPlaybackFrames(steps: readonly Step[]): PlaybackFrame[] {
  return steps.flatMap((step, index) => {
    const { opname, argrepr } = step.instr;
    // 名前の置き場にあるものを読んだときだけ「名前の中身を出す」と言える。
    // 組み込み関数の読み出し（print など）はそこに無い。
    const loadedName =
      NAME_LOAD.test(opname) && step.variables.some((binding) => binding.name === argrepr)
        ? argrepr
        : undefined;

    const frames = splitTransition({
      before: step.stackBefore,
      after: step.stackAfter,
      popCount: step.poppedCount,
      pushCount: step.pushedCount,
      namesBefore: steps[index - 1]?.variables ?? [],
      namesAfter: step.variables,
      note: step.note,
      loadedName,
      storedName: NAME_STORE.test(opname) ? argrepr : undefined,
      calculation: step.calculation,
    });

    return frames.map((frame, position) => ({
      frame,
      step,
      isLastOfStep: position === frames.length - 1,
    }));
  });
}
