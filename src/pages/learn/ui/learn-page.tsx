import { LEARN_FIXTURES } from "../config/fixtures";
import "./learn-page.css";
import { ClosingSection } from "./closing-section";
import { ErrorsSection } from "./errors-section";
import { GapOpening } from "./gap-opening";
import { GroupingSection } from "./grouping-section";
import { OrderingSection } from "./ordering-section";
import { ReaderSection } from "./reader-section";
import { SlicingSection } from "./slicing-section";
import { StackingSection } from "./stacking-section";

// 教科書。プレイグラウンドが「好きなコードを入れて4段を見る道具」なのに対し、
// こちらは題材を固定して、書いた文字が実行される形に変わるまでを順に追う。
// 解析結果は本物の CPython から生成した固定データ（config/fixtures.ts）なので、
// Pyodide のロードを待たずに開いた瞬間から読める。
export function LearnPage() {
  return (
    <main className="learn-page">
      <header className="learn-page__header">
        <span className="learn-page__kicker">PYEEK</span>
        <h1 className="learn-page__title">Python が動くまで</h1>
        <p className="learn-page__lead">
          書いた文字が、コンピュータの実行できる形になるまでを順に追います。
          題材は短いプログラムひとつです。
        </p>
      </header>

      <GapOpening source={LEARN_FIXTURES.source} machineCode={LEARN_FIXTURES.machineCode["+"]} />
      <SlicingSection />
      <GroupingSection />
      <OrderingSection />
      <StackingSection />
      <ReaderSection />
      <ErrorsSection />
      <ClosingSection />
    </main>
  );
}
