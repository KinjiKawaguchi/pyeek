import type { NameBinding, StackCalculation, StackPlate } from "../model/stack-plate";
import "./stack-machine-view.css";

export interface StackMachineViewProps {
  // 積まれているもの。配列の末尾が一番上。
  stack: readonly StackPlate[];
  // 名前にしまわれているもの。
  names: readonly NameBinding[];
  // 直前の動きでできた値の数。上から数える。
  freshCount?: number;
  // 次の動きで取られる値の数。上から数える。消えたあとに知らせても
  // 因果が追えないので、先に示すために受け取る。
  poppingCount?: number;
  // 直前の動きで中身が出入りした名前。
  touchedName?: string;
  // 直前の動きで行われた計算。
  calculation?: StackCalculation;
  // 積まれているものが無いときに出す文言。場面によって言い方が変わる。
  emptyLabel?: string;
  // 名前が一つも無いときに出す文言。
  emptyNamesLabel?: string;
}

// 評価スタックと名前の置き場を並べて描く。
//
// 片方だけを描くと、STORE で消えた値が LOAD で湧いて出るように見えてしまう。
// 値の置き場が二つあることは、この画面がまず伝えるべきことなので、二つを
// 分けられない一組として扱う。
//
// 色や大きさは呼び出し側が CSS 変数で決める（--plate-bg など）。教科書と
// プレイグラウンドでは求められる密度が違うため、見た目はここで固定しない。
export function StackMachineView({
  stack,
  names,
  freshCount = 0,
  poppingCount = 0,
  touchedName,
  calculation,
  emptyLabel = "（空）",
  emptyNamesLabel = "（まだ空）",
}: StackMachineViewProps) {
  // 表示は上下が逆。配列の末尾が一番上に来る。
  const plates = [...stack].reverse();

  return (
    <div className="stack-machine">
      <div className="stack-machine__pile-area">
        <div className="stack-machine__pile" aria-live="polite">
          {plates.length === 0 ? (
            <p className="stack-machine__empty">{emptyLabel}</p>
          ) : (
            plates.map((plate, position) => {
              // 今できた値であり、かつ次に取られる値でもあることがある。
              // 片方だけを示すと、次に消える範囲が実際より狭く見えてしまう。
              const isFresh = position < freshCount;
              const isNext = position < poppingCount;
              // ラベルは取られる範囲の一番下に一つだけ置く。
              const isTakeLabel = isNext && position === poppingCount - 1;
              return (
                <span
                  className={`stack-machine__plate${isFresh ? " stack-machine__plate--fresh" : ""}${
                    isNext ? " stack-machine__plate--next" : ""
                  }${isTakeLabel ? " stack-machine__plate--take" : ""}`}
                  key={plate.id}
                >
                  {plate.label}
                </span>
              );
            })
          )}
        </div>
        <p className="stack-machine__pile-label">計算の途中を置く場所</p>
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
