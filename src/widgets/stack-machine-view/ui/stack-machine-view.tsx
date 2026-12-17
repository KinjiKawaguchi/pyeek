import type { StackFrame, StackFrameKind } from "../model/stack-frame";
import "./stack-machine-view.css";

export interface StackMachineViewProps {
  // いま見せているコマ。null なら、まだ何も始まっていない。
  frame: StackFrame | null;
  // 積まれているものが無いときに出す文言。場面によって言い方が変わる。
  emptyLabel?: string;
  // 名前が一つも無いときに出す文言。
  emptyNamesLabel?: string;
}

// 手元にあるものの呼び名は、そこへ来た経緯で変わる。取ったのか、名前から
// 出したのか、計算してできたのか。同じ「手元」でも意味が違う。
const HAND_LABELS: Partial<Record<StackFrameKind, string>> = {
  take: "取り出したもの",
  load: "名前から出したもの",
  compute: "計算してできたもの",
};

// 評価スタックと名前の置き場を並べて描く。
//
// 片方だけを描くと、STORE で消えた値が LOAD で湧いて出るように見えてしまう。
// 値の置き場が二つあることは、この画面がまず伝えるべきことなので、二つを
// 分けられない一組として扱う。
//
// 積み上がる場所と名前の置き場のあいだには、値が宙に浮いている一瞬がある。
// そこを飛ばすと、取ったものが消えて別の値が現れたようにしか見えない。
// 手元の段はそのための場所。
//
// 色や大きさは呼び出し側が CSS 変数で決める（--plate-bg など）。教科書と
// プレイグラウンドでは求められる密度が違うため、見た目はここで固定しない。
export function StackMachineView({
  frame,
  emptyLabel = "（空）",
  emptyNamesLabel = "（まだ空）",
}: StackMachineViewProps) {
  const stack = frame?.stack ?? [];
  const held = frame?.held ?? [];
  const names = frame?.names ?? [];
  const freshCount = frame?.freshCount ?? 0;
  const calculation = frame?.calculation;
  const touchedName = frame?.touchedName;
  const handLabel = frame ? HAND_LABELS[frame.kind] : undefined;

  // 表示は上下が逆。配列の末尾が一番上に来る。
  const plates = [...stack].reverse();

  return (
    <div className="stack-machine">
      <div className="stack-machine__pile-area">
        <div className="stack-machine__hand" aria-live="polite">
          {held.length > 0 ? (
            <p className="stack-machine__hand-label">{handLabel ?? "手元"}</p>
          ) : null}
          <div className="stack-machine__hand-row">
            {held.map((plate) => (
              <span className="stack-machine__plate stack-machine__plate--held" key={plate.id}>
                {plate.label}
              </span>
            ))}
            {calculation ? (
              <p className="stack-machine__calculation">
                <span className="stack-machine__operand">{calculation.left}</span>
                <span className="stack-machine__operator">{calculation.operator}</span>
                <span className="stack-machine__operand">{calculation.right}</span>
                <span className="stack-machine__equals">=</span>
                <span className="stack-machine__result">{calculation.result}</span>
              </p>
            ) : null}
          </div>
        </div>

        <div className="stack-machine__pile" aria-live="polite">
          {plates.length === 0 ? (
            <p className="stack-machine__empty">{emptyLabel}</p>
          ) : (
            plates.map((plate, position) => (
              <span
                className={`stack-machine__plate${
                  position < freshCount ? " stack-machine__plate--fresh" : ""
                }`}
                key={plate.id}
              >
                {plate.label}
              </span>
            ))
          )}
        </div>
        <p className="stack-machine__pile-label">計算の途中を置く場所</p>
      </div>

      <div className="stack-machine__names">
        <p className="stack-machine__names-title">名前</p>
        {names.length === 0 ? (
          <p className="stack-machine__empty-names">{emptyNamesLabel}</p>
        ) : (
          <ul className="stack-machine__names-list">
            {names.map((binding) => (
              <li
                className={`stack-machine__name${
                  binding.name === touchedName ? " stack-machine__name--touched" : ""
                }`}
                key={binding.name}
              >
                <span className="stack-machine__name-key">{binding.name}</span>
                <span className="stack-machine__name-value">{binding.value}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
