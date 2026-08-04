"use client";

import { useCallback, useState } from "react";
import { CALC_ROUTES, type CalcRoute } from "../config/steps";
import "./grouping-section.css";
import { SyntaxTree } from "./syntax-tree";

// 二つめ。切り分けただけでは答えが定まらないことを、同じ並びから
// 二つの答えを出させて体験させる。木はそのあとに置く。
export function GroupingSection() {
  const [openedIds, setOpenedIds] = useState<readonly string[]>([]);

  const handleOpen = useCallback((id: string) => {
    setOpenedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const hasOpenedBoth = CALC_ROUTES.every((route) => openedIds.includes(route.id));

  return (
    <section className="section" aria-label="組み合わせたもの">
      <h2 className="section__title">組み合わせたもの</h2>

      <p>切り分けても、まだ計算はできません。</p>
      <p>
        <code>3 + 4 * n</code> を、二とおりの順番で計算してみてください。
      </p>

      <div className="grouping__routes">
        {CALC_ROUTES.map((route) => (
          <RouteColumn
            key={route.id}
            route={route}
            isOpen={openedIds.includes(route.id)}
            onOpen={handleOpen}
          />
        ))}
      </div>

      <div aria-live="polite">
        {hasOpenedBoth ? (
          <div className="grouping__after">
            <p className="grouping__question">かたまりの並びは同じなのに、答えが二つ出ました。</p>

            <p>
              人はここで迷いません。かけ算が先だと習っているからです。 しかし、その決まりは{" "}
              <code>total = 3 + 4 * n</code> という文字列のどこにも書かれていません。
              人が持っている知識であって、渡された文字が持っている情報ではない。
            </p>

            <p>
              そこで Python は、どれとどれが組になるのかを確定させます。この形を、木と呼びます。
            </p>

            <SyntaxTree />

            <p className="section__closing">
              根が上、枝先が下です。いちばん上の <code>しまう</code> が、<code>=</code>{" "}
              にあたります。 演算は、下にあるものほど先に行われます。<code>*</code> が{" "}
              <code>+</code> より下にあるので、<code>4 * n</code> が先だと読み取れます。
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}

interface RouteColumnProps {
  route: CalcRoute;
  isOpen: boolean;
  onOpen: (id: string) => void;
}

function RouteColumn({ route, isOpen, onOpen }: RouteColumnProps) {
  if (!isOpen) {
    return (
      <div className="grouping__route">
        <button
          type="button"
          className="section__button section__button--compact"
          onClick={() => onOpen(route.id)}
        >
          {route.action}
        </button>
      </div>
    );
  }

  return (
    <div className="grouping__route grouping__route--open">
      <p className="grouping__route-label">{route.label}</p>
      {route.steps.map((step) => (
        <p className="grouping__step" key={step}>
          {step}
        </p>
      ))}
      <p className="grouping__answer">{route.answer}</p>
    </div>
  );
}
