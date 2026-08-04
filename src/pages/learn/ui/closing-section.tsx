import Link from "next/link";
import { ROUTES } from "@/shared/config";
import { LEARN_FIXTURES } from "../config/fixtures";
import "./closing-section.css";

// 冒頭に置いた二行をもう一度だけ置いて閉じる。読み終えた人が
// 自分で試したくなったときの行き先として、プレイグラウンドへ送る。
export function ClosingSection() {
  return (
    <section className="closing" aria-label="おわりに">
      <pre className="closing__source">{LEARN_FIXTURES.source.trimEnd()}</pre>

      <p className="closing__turn">
        この二行は、最後まで機械語になりません。
        <br />
        機械語になっていたのは、これを読む側でした。
      </p>

      <Link className="section__button section__button--accent" href={ROUTES.playground}>
        自分で書いて試してみる
      </Link>

      <div className="closing__notes">
        <p>
          ここに出てきたトークン・構文木・命令の列は、本物の CPython（
          {LEARN_FIXTURES.pythonVersion}）が出したものです。
          積み上げの様子だけは、命令の列から組み立てて描いています。
        </p>
        <p>
          機械語は Linux 版の CPython から取り出しました。
          このページ自体はブラウザの中で動いているので、そちらでは別の形に翻訳された CPython
          が動いています。
        </p>
        <p>
          画面を短くするため、行の終わりや始まりを示す印は図から省いてあります。
          省かずに全部見たいときは、プレイグラウンドで確かめられます。
        </p>
      </div>
    </section>
  );
}
