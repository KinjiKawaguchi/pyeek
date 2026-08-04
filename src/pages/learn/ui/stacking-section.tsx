"use client";

import { useEffect, useState } from "react";
import { StackMachineView } from "@/widgets/stack-machine-view";
import { STACK_STEPS } from "../config/steps";
import "./stacking-section.css";

const STEP_INTERVAL_MS = 900;

// 同じ値が積まれることがあるので、底からの位置を id にする。
// 上下の反転は表示側が担うため、ここでは並べ替えない。
const PILES = STACK_STEPS.map((step) => ({
  ...step,
  plates: step.stack.map((value, index) => ({ id: `cell-${index}`, label: value })),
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

      <div className="stacking__stage">
        <StackMachineView
          stack={currentStep?.plates ?? []}
          names={currentStep?.variables ?? STACK_STEPS[0]?.variables ?? []}
          // 積んだ直後の一枚だけを目立たせる。教科書は一段ずつしか進まない。
          freshCount={currentStep && currentStep.plates.length > 0 ? 1 : 0}
          touchedName={currentStep?.touchedName ?? undefined}
          calculation={currentStep?.calculation ?? undefined}
        />
        <p className="stacking__label">
          {currentStep ? currentStep.label : "まだ何も積まれていません"}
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
            {"3 は一番下に置かれたまま、その上で 4 と 2 が掛けられて 8 に変わりました。"}
            {"そこでようやく 3 の出番が来ます。"}
            {
              "先に出した値を、しばらく待たせておく場所が要る。積み上げる形は、そのための仕組みです。"
            }
          </p>
          <p className="section__closing">
            {"置き場所は二つありました。計算の途中を積むところと、名前をしまうところです。"}
            {"「n の中身を出す」で出てきた 2 は、右側から来ています。"}
            {"最後の 11 も、そちらへしまわれました。"}
          </p>
        </div>
      ) : null}
    </section>
  );
}
