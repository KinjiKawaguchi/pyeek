import Link from "next/link";
import { ROUTES } from "@/shared/config";
import "./home-page.css";

// 入口。Pyeek が何を見せるアプリなのかを示して、二つの入り方へ分ける。
// 順を追って理解したい人は教科書へ、自分のコードを試したい人は
// プレイグラウンドへ送る。
export function HomePage() {
  return (
    <main className="home">
      <header className="home__header">
        <span className="home__kicker">PYEEK</span>
        <h1 className="home__title">
          🐍 Python が動くまで<span className="home__zap">を見てみよう！</span>
        </h1>
        <p className="home__lead">
          書いた Python のプログラムは、そのままでは動きません。
          コンピュータが実行できる形になるまでに、何度も姿を変えています。 Pyeek
          は、その道のりを本物の CPython を動かして見せるアプリです。
        </p>
      </header>

      <div className="home__doors">
        <Link className="home__door home__door--learn" href={ROUTES.learn}>
          <span className="home__door-emoji">📖</span>
          <span className="home__door-title">はじめて見る</span>
          <span className="home__door-desc">
            一つの短いプログラムを題材に、書いた文字が実行される形になるまでを順に追います。
            読み物なので、そのまま上から見ていけます。
          </span>
          <span className="home__door-action">道のりを見る</span>
        </Link>

        <Link className="home__door home__door--playground" href={ROUTES.playground}>
          <span className="home__door-emoji">🔬</span>
          <span className="home__door-title">自分で試す</span>
          <span className="home__door-desc">
            好きなコードを書いて、トークン列・構文木・バイトコード・実行の4段が
            どう変わるかを確かめられます。
          </span>
          <span className="home__door-action">プレイグラウンドへ</span>
        </Link>
      </div>

      <p className="home__note">
        Pyeek は Python の動きを真似て作り直したものではありません。 ブラウザの中で本物の CPython
        を動かし、
        <code>tokenize</code>・<code>ast</code>・<code>dis</code> が返す中身をそのまま描いています。
      </p>
    </main>
  );
}
