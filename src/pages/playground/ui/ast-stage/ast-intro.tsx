"use client";

import { useCallback, useEffect, useState } from "react";
import {
  foldExpression,
  INTRO_CALC_ROUTES,
  INTRO_SOURCE,
  INTRO_STEP_INTERVAL_MS,
  type IntroCalcRoute,
  type IntroCalcRouteId,
  type IntroCalcStep,
  type IntroToken,
  isInFold,
  stepText,
} from "../../config/ast-stage/intro-demo";
import { useAnalysis } from "../../model/analysis-store";
import "./ast-intro.css";
import { AST_STAGE_ELEMENT_ID } from "./ast-stage";

// ②構文解析の導入。固定の題材 `3 + 4 * 2` を2通りの順番で畳んで見せ、
// 「同じ並びから別々の答えが出てしまう」ことを先に体験させる。そのうえで
// 結びのボタンから同じ式をエディタへ送り、Python が実際にどちらの
// かたまり方を選んだのかを本編の構文木で確かめさせる。
export function AstIntro() {
  const { setSource } = useAnalysis();
  const [finishedIds, setFinishedIds] = useState<readonly IntroCalcRouteId[]>([]);

  const handleFinish = useCallback((id: IntroCalcRouteId) => {
    setFinishedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const handleAskPython = () => {
    setSource(INTRO_SOURCE);
    const isReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(AST_STAGE_ELEMENT_ID)?.scrollIntoView({
      behavior: isReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  const hasFinishedBoth = INTRO_CALC_ROUTES.every((route) => finishedIds.includes(route.id));

  return (
    <section className="card ast-intro" aria-label="ならびだけでは答えが決まらない">
      <p className="card__title">
        <span className="card__emoji">🤔</span> ならべただけでは、答えがきまらない
      </p>
      <p className="ast-intro__lead">
        おなじ <code className="ast-intro__code">3 + 4 * 2</code>{" "}
        を、2とおりの順番で計算してみてください。
      </p>
      <div className="ast-intro__routes">
        {INTRO_CALC_ROUTES.map((route) => (
          <RouteColumn key={route.id} route={route} onFinish={handleFinish} />
        ))}
      </div>
      <div aria-live="polite">
        {hasFinishedBoth ? (
          <div className="ast-intro__conclusion">
            <p className="ast-intro__conclusion-title">おなじならびなのに、答えが2つ？</p>
            <p className="ast-intro__conclusion-body">
              どちらが正しいかは、<strong>ならびを見ただけでは決められません</strong>。だから Python
              は、つぎに「どれとどれがひとかたまりか」を決めます。
            </p>
            <button type="button" className="ast-intro__ask" onClick={handleAskPython}>
              Python はどっちにしたのか見てみる
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

interface RouteColumnProps {
  route: IntroCalcRoute;
  onFinish: (id: IntroCalcRouteId) => void;
}

function RouteColumn({ route, onFinish }: RouteColumnProps) {
  // 表示済みの段数。0 は未再生。
  const [shownSteps, setShownSteps] = useState(0);
  const totalSteps = route.steps.length;

  useEffect(() => {
    if (shownSteps === 0 || shownSteps >= totalSteps) {
      return;
    }
    const timer = setTimeout(() => {
      const next = shownSteps + 1;
      setShownSteps(next);
      if (next >= totalSteps) {
        onFinish(route.id);
      }
    }, INTRO_STEP_INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [shownSteps, totalSteps, route.id, onFinish]);

  if (shownSteps === 0) {
    return (
      <div className="ast-intro__route">
        <button type="button" className="ast-intro__try" onClick={() => setShownSteps(1)}>
          {route.action}
        </button>
      </div>
    );
  }

  return (
    <div className="ast-intro__route ast-intro__route--open">
      <p className="ast-intro__route-label">{route.label}</p>
      {route.steps.slice(0, shownSteps).map((step, index) => (
        <StepRow key={stepText(step)} step={step} isAnswer={index === totalSteps - 1} />
      ))}
    </div>
  );
}

interface StepRowProps {
  step: IntroCalcStep;
  isAnswer: boolean;
}

function StepRow({ step, isAnswer }: StepRowProps) {
  return (
    <div className="ast-intro__step">
      <div className="ast-intro__tokens">
        {step.tokens.map((token, index) => (
          <span key={token.id} className={tokenClassName(token, step, index, isAnswer)}>
            {token.text}
          </span>
        ))}
      </div>
      {step.fold ? <p className="ast-intro__fold">↓ {foldExpression(step)}</p> : null}
    </div>
  );
}

function tokenClassName(
  token: IntroToken,
  step: IntroCalcStep,
  index: number,
  isAnswer: boolean,
): string {
  const isFolding = isInFold(step.fold, index);
  const kind = /^\d+$/.test(token.text) ? "num" : "op";
  return [
    "ast-intro__token",
    `ast-intro__token--${kind}`,
    isFolding ? "ast-intro__token--folding" : "",
    // 畳まれない側を薄くして、どこを先に計算したのかを際立たせる。
    step.fold && !isFolding ? "ast-intro__token--dimmed" : "",
    isAnswer ? "ast-intro__token--answer" : "",
  ]
    .filter(Boolean)
    .join(" ");
}
