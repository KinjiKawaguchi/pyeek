import type { VariableBinding } from "../../model/vm-stage/stack-sim";

export interface VariableViewProps {
  variables: VariableBinding[];
  // 直前の命令がしまい先にした名前。値がスタックからここへ移ったことを示す。
  justStored?: string;
  // 直前の命令が中身を読み出した名前。値がここからスタックへ出たことを示す。
  justLoaded?: string;
}

// 名前の置き場。評価スタックとは別の場所であることを見せるために並べて描く。
// これが無いと、STORE で消えた値が LOAD で湧いて出るように見えてしまう。
export function VariableView({ variables, justStored, justLoaded }: VariableViewProps) {
  if (variables.length === 0) {
    return (
      <div className="variable-view variable-view--empty">
        <p className="variable-view__title">名前</p>
        <p className="variable-view__empty">（まだ何も入っていません）</p>
      </div>
    );
  }

  return (
    <div className="variable-view">
      <p className="variable-view__title">名前</p>
      <ul className="variable-view__list">
        {variables.map((binding) => {
          const stored = binding.name === justStored;
          const loaded = binding.name === justLoaded;
          return (
            <li
              className={`variable-view__row${stored ? " variable-view__row--stored" : ""}${
                loaded ? " variable-view__row--loaded" : ""
              }`}
              key={binding.name}
            >
              <span className="variable-view__name">{binding.name}</span>
              <span className="variable-view__arrow" aria-hidden="true">
                {stored ? "←" : loaded ? "→" : ""}
              </span>
              <span className="variable-view__value">{binding.value}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
