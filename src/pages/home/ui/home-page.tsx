import Link from "next/link";
import { ROUTES } from "@/shared/config";
import { PREVIEW_MACHINE_CODE, PREVIEW_SOURCE } from "../config/preview";
import "./home-page.css";

// 入口。「見せるアプリ」なので、何を見せるのかを文字より先に対比で示す。
//
// 行き先は二つあるが、対等には置かない。教科書は開いた瞬間に読めるのに対し、
// プレイグラウンドは Pyodide の読み込みを待たせる。初めて来た人にとっては
// 教科書が正解なので、そちらを主動線として大きく置き、プレイグラウンドは
// 待ち時間を添えた副動線にする。
export function HomePage() {
  return (
    <main className="home">
      <header className="home__header">
        <span className="home__kicker">PYEEK</span>
        <h1 className="home__title">
          <span aria-hidden="true">🐍</span> Python が動くまで
          <span className="home__zap">を見てみよう！</span>
        </h1>
        <p className="home__lead">
          {"Pyeek は、書いた Python がコンピュータの実行できる形に変わっていくところを、"}
          {"本物の CPython を動かして見せるアプリです。"}
        </p>
      </header>

      <div className="home__preview">
        <div className="home__preview-side">
          <p className="home__preview-label">あなたが書くもの</p>
          <pre className="home__preview-code">{PREVIEW_SOURCE}</pre>
        </div>

        <div className="home__preview-gap" aria-hidden="true">
          <span className="home__preview-mark">↓</span>
          <span className="home__preview-question">この間に何がある？</span>
        </div>

        <div className="home__preview-side">
          <p className="home__preview-label">コンピュータが動かすもの</p>
          <pre className="home__preview-machine">{`${PREVIEW_MACHINE_CODE.join("\n")}\n...`}</pre>
        </div>
      </div>

      {/* カード全体を Link で包むと、説明文まで含めた長い文字列がリンク名に
          なってしまう。見出しの中だけをリンクにして、広がりは擬似要素で作る。 */}
      <div className="home__primary">
        <div className="home__primary-body">
          <h2 className="home__primary-title">
            <span className="home__primary-emoji" aria-hidden="true">
              📖
            </span>
            <Link className="home__primary-link" href={ROUTES.learn}>
              この間に何があるのか、読んでみる
            </Link>
          </h2>
          <p className="home__primary-desc">
            {"短いプログラム1本を題材に、上の形から下の形へたどり着くまでを順に追います。"}
            {"押しながら進む読み物です。"}
          </p>
        </div>
        <span className="home__primary-meta">読むだけ・5分ほど</span>
      </div>

      <div className="home__secondary">
        <h2 className="home__secondary-heading">
          <Link className="home__secondary-link" href={ROUTES.playground}>
            自分の書いたコードで試す
          </Link>
        </h2>
        <p className="home__secondary-note">
          {"好きなコードを入れて、同じ道のりを自分で確かめられます。"}
          {"はじめの一回だけ、Python の読み込みに数十秒かかります。"}
        </p>
      </div>

      <p className="home__footer">
        <a
          className="home__github"
          href="https://github.com/KinjiKawaguchi/pyeek"
          target="_blank"
          rel="noreferrer"
        >
          GitHub でソースを見る
        </a>
      </p>
    </main>
  );
}
