"use client";

import { useEffect, useRef, useState } from "react";
import type { StackItem } from "../../model/vm-stage/stack-sim";

const POP_FADE_MS = 260;

// 直前のステップと比べて消えた要素を一瞬「薄く」表示してから消す。
// 純粋な描画だけでは pop の瞬間が分からないため、簡易的な退場アニメを補う。
function useLeavingItems(stack: StackItem[]): StackItem[] {
  const [leaving, setLeaving] = useState<StackItem[]>([]);
  const prevRef = useRef(stack);

  useEffect(() => {
    const prev = prevRef.current;
    prevRef.current = stack;
    const currentIds = new Set(stack.map((item) => item.id));
    const removed = prev.filter((item) => !currentIds.has(item.id));
    if (removed.length === 0) {
      return;
    }
    // eslint-disable-next-line react-you-might-not-need-an-effect/no-adjust-state-on-prop-change -- POP_FADE_MS経過後にフェードアウトを終える、時間経過という外部要因との同期でありレンダー内では表現できない
    setLeaving(removed);
    const timer = setTimeout(() => setLeaving([]), POP_FADE_MS);
    return () => clearTimeout(timer);
  }, [stack]);

  return leaving;
}

export interface StackViewProps {
  stack: StackItem[];
  // 直前の命令が積んだ数。どれが今できた値なのかを示す。
  pushedCount?: number;
  // 次の命令が取る数。上から何枚が次に消えるのかを予告する。
  poppingCount?: number;
}

export function StackView({ stack, pushedCount = 0, poppingCount = 0 }: StackViewProps) {
  const leaving = useLeavingItems(stack);

  if (stack.length === 0 && leaving.length === 0) {
    return (
      <div className="stack-view stack-view--empty">
        <p className="stack-view__empty">（スタックは空）</p>
      </div>
    );
  }

  // 表示は上下が逆（配列の末尾が一番上）。上から pushedCount 枚が今できた値、
  // poppingCount 枚が次に取られる値。
  const plates = [...stack].reverse();

  return (
    <div className="stack-view" aria-live="polite">
      {leaving.map((item) => (
        <div className="stack-view__plate stack-view__plate--leaving" key={`leaving-${item.id}`}>
          {item.label}
        </div>
      ))}
      {plates.map((item, position) => {
        // 今できた値であり、かつ次に取られる値でもあることがある。片方だけを
        // 示すと、次に消える範囲が実際より狭く見えてしまう。
        const isFresh = position < pushedCount;
        const isNext = position < poppingCount;
        // ラベルは取られる範囲の一番下に一つだけ置く。
        const isTakeLabel = isNext && position === poppingCount - 1;
        return (
          <div
            className={`stack-view__plate${isFresh ? " stack-view__plate--fresh" : ""}${
              isNext ? " stack-view__plate--next" : ""
            }${isTakeLabel ? " stack-view__plate--take-label" : ""}`}
            key={item.id}
          >
            {item.label}
          </div>
        );
      })}
    </div>
  );
}
