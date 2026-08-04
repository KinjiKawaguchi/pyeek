"use client";

import { useState } from "react";
import type { MachineCode } from "../config/fixtures";
import "./gap-opening.css";

export interface GapOpeningProps {
  source: string;
  machineCode: MachineCode;
}

// 冒頭。書いたものと、実際に動いているものを並べる。
// 二つを最初から並べて置くと対比が一枚の絵として流されるので、
// 書いたものだけを見せておき、押したときにもう一方が現れる形にする。
export function GapOpening({ source, machineCode }: GapOpeningProps) {
  const [isRevealed, setIsRevealed] = useState(false);

  return (
    <section className="section gap" aria-label="読めるものと、読めないもの">
      <p className="gap__lead">こういうプログラムがあります。</p>

      <pre className="gap__source">{source.trimEnd()}</pre>

      <div className="gap__notes">
        <p>
          <code>*</code> はかけ算を表します。
        </p>
        <p>
          <code>=</code> は等号ではなく、右側を計算して左の名前にしまえ、という指示です。
        </p>
        <p>
          かけ算が先ですから、<code>total</code> には 11 が入ります。
        </p>
      </div>

      <p className="gap__lead">人が読めば、これだけのことがわかります。</p>

      {isRevealed ? (
        <div className="gap__reveal">
          <p className="gap__lead">では、コンピュータが実行しているものはこちらです。</p>

          <div className="gap__machine">
            {machineCode.instructions.map((instruction) => (
              <div className="gap__machine-row" key={instruction.bytes + instruction.mnemonic}>
                <span className="gap__machine-bytes">{instruction.bytes}</span>
                <span className="gap__machine-mnemonic">{instruction.mnemonic}</span>
              </div>
            ))}
          </div>

          <div className="gap__notes">
            <p>左側の数字が、コンピュータに渡っているものです。</p>
            <p>右側は、その数字が何をするものかを人間向けに書き添えたものです。</p>
          </div>

          <p className="gap__permission">
            どちらの側も、読めなくてかまいません。
            <br />
            読めないことが、この形の性質です。
          </p>

          <div className="gap__conclusion">
            <p>
              これが<strong>機械語</strong>です。
              コンピュータの回路が直接受け取れるのは、この形の数字だけです。
            </p>
            <p>
              上のプログラムを渡したところで、受け取る側に読む機能がありません。
              書いた文字は、そのままでは実行されていない。
            </p>
          </div>
        </div>
      ) : (
        <button type="button" className="section__button" onClick={() => setIsRevealed(true)}>
          コンピュータが実行しているものを見る
        </button>
      )}
    </section>
  );
}
