"use client";

import { AnalysisProvider } from "../model/analysis-store";
import { AstIntro, AstReference, AstStage } from "./ast-stage";
import { BytecodeStage, OpcodeReference } from "./bytecode-stage";
import { Editor } from "./editor";
import { ErrorsBanner } from "./errors-banner";
import { LoadingOverlay } from "./loading-overlay";
import { ModeToggle } from "./mode-toggle";
import { PresetPicker } from "./preset-picker";
import { PythonVersionBadge } from "./python-version-badge";
import { ShareLinkButton } from "./share-link-button";
import { SourceUrlSync } from "./source-url-sync";
import { TokenLegend, TokenReference, TokenStage } from "./token-stage";
import { VmStage } from "./vm-stage";

export interface PlaygroundWorkbenchProps {
  initialSource: string;
}

// Pyodide/解析結果に依存する部分だけを 'use client' 境界の内側に置き、
// 静的なヘッダー・教育テキスト・フッタは呼び出し元の RSC に残す
// （クライアントコンポーネントを木の末端に寄せる）。
export function PlaygroundWorkbench({ initialSource }: PlaygroundWorkbenchProps) {
  return (
    <AnalysisProvider initialSource={initialSource}>
      <SourceUrlSync />
      <LoadingOverlay />
      <div className="card">
        <div className="toolbar">
          <ModeToggle />
          <PythonVersionBadge />
          <ShareLinkButton />
        </div>
        <Editor />
        <PresetPicker />
        <ErrorsBanner />
      </div>
      <TokenStage />
      <TokenReference />
      <TokenLegend />
      <AstIntro />
      <AstStage />
      <AstReference />
      <BytecodeStage />
      <OpcodeReference />
      <VmStage />
    </AnalysisProvider>
  );
}
