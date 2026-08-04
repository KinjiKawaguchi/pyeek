import { LEARN_FIXTURES, type LearnError } from "../config/fixtures";
import "./errors-section.css";

const STAGE_LABEL: Record<LearnError["stage"], string> = {
  tokenize: "切り分けで止まった",
  parse: "組み立てで止まった",
};

const MEANING: Record<string, string> = {
  syntax: "構文エラー。組み立てられません",
  unterminated: "終わっていない文字列",
};

const EXPLANATION: Record<string, string> = {
  syntax:
    "切り分けは成功しています。* の右側に何も無いので、組を作れませんでした。^ の印が指しているのは、まさにその場所です。",
  unterminated:
    "一番長いかたまりを取ろうとして、閉じる ' を探しに行き、行の終わりまで見つかりませんでした。どこまでが一つのかたまりなのかが決まらないので、切り分けが完了しません。^ の印は、探し始めた場所を指しています。",
};

// 段階に分かれていることが、どこで効くのか。同じ名前のエラーでも、
// 止まった場所が違えば文面が違う。
export function ErrorsSection() {
  return (
    <section className="section" aria-label="同じ名前でも、止まった場所は違う">
      <h2 className="section__title">同じ名前でも、止まった場所は違う</h2>

      <p>書いたものが受け付けられないとき、三つのどこかで止まっています。</p>

      {LEARN_FIXTURES.errors.map((error) => (
        <div className="errors__case" key={error.key}>
          <pre className="errors__source">{error.source}</pre>
          <pre className="errors__output">{error.output}</pre>
          <p className="errors__meaning">
            最後の行は「{MEANING[error.key]}」という意味です。
            <span className="errors__stage">{STAGE_LABEL[error.stage]}</span>
          </p>
          <p className="errors__explanation">{EXPLANATION[error.key]}</p>
        </div>
      ))}

      <p className="section__closing">
        どちらも <code>SyntaxError</code> ですが、文面が違います。
        片方は組み立ての話をし、もう片方はかたまりの話をしています。
        止まった場所が違えば、直す場所も違います。
      </p>
    </section>
  );
}
