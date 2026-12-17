"use client";

import { useEffect, useState } from "react";
import { StackMachineView } from "@/widgets/stack-machine-view";
import { STACKING_FRAMES, STACKING_START } from "../model/stacking-frames";
import "./stacking-section.css";

// 一コマで一つしか動かないので、命令ごとに送っていたときより短くてよい。
const FRAME_INTERVAL_MS = 800;

// 三つめの続き。命令の列を上から実行すると、途中の値を置く場所が要ることが
// 見えてくる。積み上がる様子は動かして見せる。
export function StackingSection() {
  const [shownFrames, setShownFrames] = useState(0);

  useEffect(() => {
    if (shownFrames === 0 || shownFrames >= STACKING_FRAMES.length) {
      return;
    }
    const timer = setTimeout(() => setShownFrames((prev) => prev + 1), FRAME_INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [shownFrames]);

  const currentFrame = shownFrames > 0 ? STACKING_FRAMES[shownFrames - 1] : null;
  const hasFinished = shownFrames >= STACKING_FRAMES.length;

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
        <StackMachineView frame={currentFrame ?? STACKING_START} />
        <p className="stacking__label">{(currentFrame ?? STACKING_START).label}</p>
      </div>

      {shownFrames === 0 ? (
        <button type="button" className="section__button" onClick={() => setShownFrames(1)}>
          上から順に実行する
        </button>
      ) : null}

      {hasFinished ? (
        <div className="stacking__after">
          <button type="button" className="section__button" onClick={() => setShownFrames(1)}>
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
