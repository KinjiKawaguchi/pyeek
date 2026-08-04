import type { Metadata } from "next";
import { preload } from "react-dom";
import { decodeSharedSource, PlaygroundPage } from "@/pages/playground";

interface PageProps {
  searchParams: Promise<{ code?: string | string[] }>;
}

// リンクをSNSに貼った際、今表示中のコードを反映したOGP画像
// (/api/og) が展開されるようにする。generateMetadata はpage単位でしか
// searchParams を受け取れないため、layout側の静的metadataとは別にここで
// 動的に上書きする。
export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const { code } = await searchParams;
  const ogImageUrl =
    typeof code === "string" ? `/api/og?code=${encodeURIComponent(code)}` : "/api/og";

  return {
    openGraph: { images: [ogImageUrl] },
    twitter: { card: "summary_large_image", images: [ogImageUrl] },
  };
}

export default async function Page({ searchParams }: PageProps) {
  // Pyodide の主要アセットを、HTML 解析の時点でプリロードスキャナに拾わせる。
  // ルートレイアウトに置くと、Pyodide を使わない入口や教科書にも 11.9MB の
  // ダウンロードが乗ってしまうため、このページに限って宣言する。
  preload("/pyodide/pyodide.asm.wasm", { as: "fetch", crossOrigin: "anonymous" });
  preload("/pyodide/python_stdlib.zip", { as: "fetch", crossOrigin: "anonymous" });

  const { code } = await searchParams;
  const sharedSource =
    typeof code === "string" ? (decodeSharedSource(code) ?? undefined) : undefined;

  return <PlaygroundPage initialSource={sharedSource} />;
}
