import { LEARN_FIXTURES } from "../config/fixtures";
import "./learn-page.css";
import { GapOpening } from "./gap-opening";

// 教科書。プレイグラウンドが「好きなコードを入れて4段を見る道具」なのに対し、
// こちらは題材を固定して、書いた文字が実行される形に変わるまでを順に追う。
// 解析結果は本物の CPython から生成した固定データ（config/fixtures.ts）なので、
// Pyodide のロードを待たずに開いた瞬間から読める。
export function LearnPage() {
  return (
    <main className="learn-page">
      <header className="learn-page__header">
        <span className="learn-page__kicker">PYEEK</span>
        <h1 className="learn-page__title">書いた文字は、実行されていない</h1>
      </header>
      <GapOpening source={LEARN_FIXTURES.source} machineCode={LEARN_FIXTURES.machineCode["+"]} />
    </main>
  );
}
