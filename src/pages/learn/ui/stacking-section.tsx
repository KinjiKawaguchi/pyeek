"use client";

import { useEffect, useState } from "react";
import { STACK_STEPS } from "../config/steps";
import "./stacking-section.css";

const STEP_INTERVAL_MS = 900;

// 同じ値が積まれることがあるので、底からの位置を id にする。
// 表示は上下を逆にするため、ここで反転まで済ませておく。
const PILES = STACK_STEPS.map((step) => ({
  ...step,
  cells: step.stack.map((value, index) => ({ id: `cell-${index}`, value })).reverse(),
}));

// 三つめの続き。命令の列を上から実行すると、途中の値を置く場所が要ることが
// 見えてくる。積み上がる様子は動かして見せる。
export function StackingSection() {
  const [shownSteps, setShownSteps] = useState(0);

  useEffect(() => {
    if (shownSteps === 0 || shownSteps >= PILES.length) {
      return;
    }
    const timer = setTimeout(() => setShownSteps((prev) => prev + 1), STEP_INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [shownSteps]);

  const currentStep = shownSteps > 0 ? PILES[shownSteps - 1] : null;
  const hasFinished = shownSteps >= PILES.length;

  return (
    <section className="section" aria-label="出したものは、どこに出すのか">
      <h2 className="section__title">出したものは、どこに出すのか</h2>

      <p>ここで、ひとつ引っかかるところがあります。</p>
      <p>「3 を出す」と言われて、どこに出すのでしょうか。</p>
      <p>
        Python は、値を積み上げる場所を持っています。
        出したものはそこに積み、使うときは一番上から取ります。
      </p>

      <div className="stacking__board">
        <div className="stacking__pile">
          {currentStep?.cells.map((cell, position) => (
            <span
              className={`stacking__value${position === 0 ? " stacking__value--top" : ""}`}
              key={cell.id}
            >
              {cell.value}
            </span>
          ))}
          {currentStep && currentStep.stack.length === 0 ? (
            <span className="stacking__empty">（空）</span>
          ) : null}
        </div>
        <div className="stacking__floor" />
        <p className="stacking__label">
          {currentStep ? currentStep.label : "まだ何も積まれていません"}
          {currentStep?.note ? <span className="stacking__note">{currentStep.note}</span> : null}
        </p>
      </div>

      {shownSteps === 0 ? (
        <button type="button" className="section__button" onClick={() => setShownSteps(1)}>
          上から順に実行する
        </button>
      ) : null}

      {hasFinished ? (
        <div className="stacking__after">
          <button type="button" className="section__button" onClick={() => setShownSteps(1)}>
            もう一度見る
          </button>
          <p className="section__closing">
            <code>3</code> は一番下に置かれたまま、その上で <code>4</code> と <code>2</code>{" "}
            が掛けられて <code>8</code> に変わりました。 そこでようやく <code>3</code>{" "}
            の出番が来ます。 先に出した値を、しばらく待たせておく場所が要る。
            積み上げる形は、そのための仕組みです。
          </p>
        </div>
      ) : null}
    </section>
  );
}
