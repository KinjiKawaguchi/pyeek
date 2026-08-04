import { DEFAULT_SOURCE } from "../config/presets";
import { GithubLink } from "./github-link";
import { PlaygroundWorkbench } from "./playground-workbench";

export interface PlaygroundPageProps {
  // URL の code パラメータ経由で共有されたソース。無指定なら DEFAULT_SOURCE。
  initialSource?: string;
}

// Server Component。静的な教育テキスト・フッタはここに残し、解析結果に依存
// する部分だけを PlaygroundWorkbench（'use client'）へ委譲する。
export function PlaygroundPage({ initialSource }: PlaygroundPageProps) {
  return (
    <main className="playground-page">
      <header className="playground-page__header">
        <div className="playground-page__top-bar">
          <span className="playground-page__kicker">PYEEK</span>
          <GithubLink />
        </div>
        <h1 className="playground-page__title">
          🐍 Python が動くまで<span className="playground-page__zap">を見てみよう！</span>
        </h1>
        <p className="playground-page__lead">
          Python があなたのコードを実行するまでの4段階（字句解析・構文解析・コンパイル・実行）で、
          同じコードが本物の CPython の中でどう姿を変えていくかを見ることができます。
        </p>
      </header>
      <PlaygroundWorkbench initialSource={initialSource || DEFAULT_SOURCE} />
    </main>
  );
}
