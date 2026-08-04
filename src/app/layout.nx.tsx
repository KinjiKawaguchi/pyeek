import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { JetBrains_Mono, M_PLUS_Rounded_1c, Zen_Maru_Gothic } from "next/font/google";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { getSiteUrl } from "@/shared/config";
import "./styles/globals.css";

const bodyFont = M_PLUS_Rounded_1c({
  weight: ["400", "500", "700", "800"],
  subsets: ["latin"],
  variable: "--font-body",
});

const headingFont = Zen_Maru_Gothic({
  weight: ["700", "900"],
  subsets: ["latin"],
  variable: "--font-heading",
});

const monoFont = JetBrains_Mono({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Pyeek — Python が動くまでを見るラボ",
    template: "%s | Pyeek",
  },
  description:
    "書いた Python が、コンピュータの実行できる形になるまでに何度も姿を変えていく様子を、本物の CPython を動かして見せます。",
  // 会場で配るのはトップの URL なので、全ページで OGP が出るようにする。
  // 画像は引数なしの /api/og（既定のコードで描画される）。
  openGraph: {
    type: "website",
    siteName: "Pyeek",
    locale: "ja_JP",
    images: ["/api/og"],
  },
  twitter: { card: "summary_large_image", images: ["/api/og"] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${bodyFont.variable} ${headingFont.variable} ${monoFont.variable}`}>
      <body>
        <NuqsAdapter>{children}</NuqsAdapter>
        <Analytics />
      </body>
    </html>
  );
}
