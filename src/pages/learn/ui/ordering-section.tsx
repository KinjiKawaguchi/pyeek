import { LEARN_FIXTURES } from "../config/fixtures";
import "./ordering-section.css";

// 命令の日本語での言い換え。opname だけでは何をするのか読めない。
const READINGS: Record<string, (arg: string) => string> = {
  LOAD_CONST: (arg) => `${arg} を出す`,
  LOAD_NAME: (arg) => `${arg} の中身を出す`,
  STORE_NAME: (arg) => `${arg} にしまう`,
  BINARY_OP: (arg) => (arg === "*" ? "かける" : arg === "+" ? "たす" : `${arg} で計算する`),
};

// RESUME と RETURN_CONST は書いた式に対応しない事務的な命令なので、
// 教科書では省く。画面には出ることを「この解説について」で断っている。
const SKIPPED_OPS = new Set(["RESUME", "RETURN_CONST"]);

// 三つめ。木のままでは実行できないので、一列に並べ直す。
export function OrderingSection() {
  const instructions = LEARN_FIXTURES.instructions.filter(
    (instruction) => !SKIPPED_OPS.has(instruction.opname),
  );

  return (
    <section className="section" aria-label="並べ直したもの">
      <h2 className="section__title">並べ直したもの</h2>

      <p>組み合わせが決まっても、まだ足りません。</p>
      <p>
        木が表しているのは、何と何が組かということだけです。
        どこから手をつけるかは、どこにも書かれていません。
      </p>
      <p>木のまま実行することもできますが、Python は速さのために、先に一列へ並べ直します。</p>

      <div className="ordering__rules">
        <p>ほどき方は、左の枝から先にたどります。</p>
        <p>値は出会った順に出し、演算は両方の枝が済んだところで出します。</p>
        <p>文が二つあるときは、書かれた順に並べます。</p>
        <p>
          <code>しまう</code> だけは、右の枝から片付けます。
          しまうものが手元に無ければ、しまえないからです。
        </p>
        <p>
          そして左の枝の <code>total</code> は、値として出されることがありません。
          <code>total にしまう</code> という一つの命令の中に、しまい先の名前として入ります。
        </p>
      </div>

      <ol className="ordering__list">
        {instructions.map((instruction) => {
          const reading = READINGS[instruction.opname];
          return (
            <li className="ordering__item" key={instruction.offset}>
              <code className="ordering__opname">{instruction.opname}</code>
              <code className="ordering__arg">{instruction.arg}</code>
              <span className="ordering__reading">
                {reading ? reading(instruction.arg) : instruction.opname}
              </span>
            </li>
          );
        })}
      </ol>

      <p className="section__closing">
        先頭の二つは、一行目の <code>n = 2</code> から出たものです。 三つめの <code>3</code> は、
        <code>+</code> の左の枝なので、<code>4 * n</code> より先に出されます。
      </p>
    </section>
  );
}
