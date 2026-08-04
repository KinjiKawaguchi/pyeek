"use client";

import { useState } from "react";
import { SLICING_EXAMPLES } from "../config/steps";
import "./slicing-section.css";

const TARGET_LINE = "total = 3 + 4 * n";
const PIECES = ["total", "=", "3", "+", "4", "*", "n"];

// 同じ文字が何度も現れるため、位置を含めた id を先に振っておく。
const CHARS = Array.from(TARGET_LINE).map((char, index) => ({
  id: `char-${index}`,
  char,
}));

// 一つめ。文字の列には区切りが書かれていないことを、まず一文字ずつに
// バラして見せてから、切った結果と並べる。
export function SlicingSection() {
  const [isSliced, setIsSliced] = useState(false);

  return (
    <section className="section" aria-label="切り分けたもの">
      <h2 className="section__title">切り分けたもの</h2>

      <p>
        <code>{TARGET_LINE}</code> は、人が見れば単語の集まりです。
        しかし文字としては、こう並んでいるだけです。
      </p>

      <div className="slicing__chars">
        {CHARS.map(({ id, char }) => (
          <span className={`slicing__char${char === " " ? " slicing__char--space" : ""}`} key={id}>
            {char === " " ? "␣" : char}
          </span>
        ))}
      </div>

      <p>どこが一語なのかは、どこにも書かれていません。</p>

      {isSliced ? (
        <div className="slicing__result">
          <div className="slicing__pieces">
            {PIECES.map((piece) => (
              <span className="slicing__piece" key={piece}>
                {piece}
              </span>
            ))}
          </div>

          <p className="slicing__rule">
            切り方の決まりは一つです。
            <strong>その場所から始めて、意味の通る一番長いかたまりを取る。</strong>
          </p>

          <p>
            <code>total</code> の次は <code>=</code> ですが、<code>=</code>{" "}
            は名前の一部にはなれません。 だから <code>total</code>{" "}
            のところで伸ばすのをやめて、そこで切ります。
          </p>

          <p>この決まりだけで、いろいろな場合が説明できます。</p>

          <ul className="slicing__examples">
            {SLICING_EXAMPLES.map((example) => (
              <li className="slicing__example" key={example.source}>
                <code className="slicing__example-source">{example.source}</code>
                <span className="slicing__example-arrow">→</span>
                <span className="slicing__example-pieces">
                  {example.pieces.map((piece) => (
                    <span className="slicing__piece slicing__piece--small" key={piece}>
                      {piece}
                    </span>
                  ))}
                </span>
                <span className="slicing__example-note">{example.note}</span>
              </li>
            ))}
          </ul>

          <p className="section__closing">
            切り分けは、字面だけを見ています。
            <code>total</code> という名前がすでにあるかどうかも、<code>n</code>{" "}
            に何が入っているかも、この段階では一切見ていません。
          </p>
        </div>
      ) : (
        <button type="button" className="section__button" onClick={() => setIsSliced(true)}>
          かたまりに切ってみる
        </button>
      )}
    </section>
  );
}
