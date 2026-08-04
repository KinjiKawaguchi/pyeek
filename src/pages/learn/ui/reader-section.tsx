"use client";

import { useState } from "react";
import { LEARN_FIXTURES } from "../config/fixtures";
import "./reader-section.css";

// 冒頭で見せた機械語のうち、値の種類を取り出している一行。
const TYPE_LOOKUP_INDEX = 7;

// この文書の到達点。冒頭に置いた読めない塊が誰のものだったのかを明かす。
// 反転の前に「あの十一行が何をしていたのか」を先に片付けておかないと、
// 読者に問いが立たないまま答えだけが来ることになる。
export function ReaderSection() {
  const machineCode = LEARN_FIXTURES.machineCode["+"];
  const typeLookup = machineCode.instructions[TYPE_LOOKUP_INDEX];
  const [isRevealed, setIsRevealed] = useState(false);

  return (
    <section className="section" aria-label="読んでいるのは、誰か">
      <h2 className="section__title">読んでいるのは、誰か</h2>

      <p>
        命令の列を上から読んで、一つずつ処理していく別のプログラムがあります。
        <strong>CPython</strong> といいます。
      </p>
      <p>
        Python は言語の名前で、それを実際に動かすのがこの CPython です。 ここまで Python
        がやっていると書いてきたことは、正確にはこの CPython がやっています。
      </p>

      <p>最初に見せた十一行は、その CPython の一部です。</p>
      <p>
        <code>+</code> を見つけたときに動き出す部分の、いちばん先頭にあたります。
      </p>

      <div className="reader__breakdown">
        <p>
          そのうち五行は <code>push</code> という命令で、後で使うために、いま入っている値を
          退避しているだけです。まだ何も始めていません。
        </p>
        <p>始まっているのは、この一行からです。</p>
        {typeLookup ? (
          <div className="reader__highlight">
            <span className="reader__highlight-bytes">{typeLookup.bytes}</span>
            <span className="reader__highlight-mnemonic">{typeLookup.mnemonic}</span>
          </div>
        ) : null}
        <p>
          渡された値から、その値の種類を取り出しています。
          続く三行で、その種類が足し算のやり方を持っているかどうかを調べます。
        </p>
      </div>

      <p className="reader__punch">まだ足していません。</p>
      <p>足す相手が、どういう種類のものなのかを見ているところです。</p>

      <p>
        なぜ、そんなことを調べるのか。<code>+</code> は、足し算とは限らないからです。
      </p>

      <pre className="reader__sample">{"'abc' + 'def'   →   'abcdef'"}</pre>

      <p>
        <code>&apos;</code> で囲んだものは、計算されずそのままの文字として扱われます。 文字どうしを{" "}
        <code>+</code> でつなぐと、くっついて一つになります。 同じ <code>+</code>{" "}
        でも、数を足すのか、文字をつなぐのかで、やることがまるで違う。
      </p>

      <p>では、どちらなのかを先に決めておけばよさそうなものです。ところが、決められません。</p>

      <div className="reader__chain">
        <p>切り分けの段階では、字面しか見ていませんでした。</p>
        <p>
          木を組む段階でも、<code>n</code> の中身は見ていません。
        </p>
        <p>
          並べ直した <code>BINARY_OP +</code> という命令にも、何を足すのかは書かれていません。
        </p>
      </div>

      <p>
        <code>n</code> に何が入るかは、実行してみるまで決まらない。 だから CPython
        は、足すその瞬間に、自分で調べるしかありません。
      </p>

      <p className="reader__punch">十一命令かけて、まだ足していない。</p>
      <p>その大半が、これから何をするか決めるための下ごしらえです。</p>

      {isRevealed ? (
        <div className="reader__reveal">
          <p className="reader__turn">
            機械語になっていたのは、書いた二行ではありません。
            <br />
            それを読む側です。
          </p>
          <p>
            CPython は C 言語という別の言語で書かれていて、C
            言語で書かれたものは機械語に翻訳されてから動きます。 書いた二行のほうは、
            <code>LOAD_CONST</code> や <code>BINARY_OP</code> という形に変えられて、この CPython
            に読んでもらっただけです。
          </p>
        </div>
      ) : (
        <button type="button" className="section__button" onClick={() => setIsRevealed(true)}>
          では、あの機械語は誰のものだったのか
        </button>
      )}
    </section>
  );
}
