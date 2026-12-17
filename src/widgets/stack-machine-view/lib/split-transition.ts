import type { StackFrame } from "../model/stack-frame";
import type { NameBinding, StackCalculation, StackPlate } from "../model/stack-plate";

// 命令ひとつが起こす変化。前後の積み上がりと、そのあいだに何が動いたのか。
export interface StackTransition {
  // 命令に入る前の積み上がり。
  before: readonly StackPlate[];
  // 命令を終えた時点の積み上がり。
  after: readonly StackPlate[];
  // 上から取られた数。
  popCount: number;
  // 積まれた数。
  pushCount: number;
  namesBefore: readonly NameBinding[];
  namesAfter: readonly NameBinding[];
  // 分けようのない命令に付ける言葉。
  note: string;
  // 中身を出した名前。名前の置き場に無いもの（組み込み関数など）は含めない。
  loadedName?: string;
  // 中身をしまった名前。
  storedName?: string;
  calculation?: StackCalculation;
}

// 一つの命令を、一度に一つだけ動くコマの並びに分ける。
//
// 分け方は取る・出す・計算する・積む・しまう、の順に固定する。これは
// スタックマシンが実際に踏む順序でもある。当てはまらない命令は、分けずに
// そのまま一コマにする。
export function splitTransition(transition: StackTransition): StackFrame[] {
  const {
    before,
    after,
    popCount,
    pushCount,
    namesBefore,
    namesAfter,
    note,
    loadedName,
    storedName,
    calculation,
  } = transition;

  const boundary = Math.max(0, before.length - popCount);
  const kept = before.slice(0, boundary);
  const taken = before.slice(boundary);
  const placed = pushCount > 0 ? after.slice(after.length - pushCount) : [];

  const frames: StackFrame[] = [];

  if (taken.length > 0) {
    frames.push({
      kind: "take",
      label: taken.length === 1 ? "一番上を取る" : `上から ${taken.length} つ取る`,
      stack: kept,
      held: taken,
      names: namesBefore,
      freshCount: 0,
    });
  }

  if (loadedName) {
    frames.push({
      kind: "load",
      label: `${loadedName} の中身を出す`,
      stack: kept,
      held: placed,
      names: namesBefore,
      freshCount: 0,
      touchedName: loadedName,
    });
  }

  if (calculation) {
    frames.push({
      kind: "compute",
      label: `${calculation.left} ${calculation.operator} ${calculation.right} を計算する`,
      stack: kept,
      held: placed,
      names: namesBefore,
      freshCount: 0,
      calculation,
    });
  }

  if (placed.length > 0) {
    frames.push({
      kind: "place",
      label: placed.length === 1 ? `${placed[0]?.label} を積む` : `${placed.length} つ積む`,
      stack: after,
      held: [],
      names: namesAfter,
      freshCount: placed.length,
    });
  }

  if (storedName) {
    frames.push({
      kind: "store",
      label: `${storedName} にしまう`,
      stack: after,
      held: [],
      names: namesAfter,
      freshCount: 0,
      touchedName: storedName,
    });
  }

  // 手元に何か残ったまま命令が終わることはない。取っただけで行き先の無い
  // 命令（捨てる、条件を見て飛ぶ）は、ここで手元を空にして締める。
  const last = frames[frames.length - 1];
  if (!last || last.held.length > 0) {
    frames.push({
      kind: "settle",
      // 積み上がりを動かさない命令もある。黙って一コマ進むと、送りが
      // 効かなかったように見える。
      label: note || "何も動かない",
      stack: after,
      held: [],
      names: namesAfter,
      freshCount: 0,
    });
  }

  return frames;
}
