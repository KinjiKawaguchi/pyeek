import type { Metadata } from "next";
import { LearnPage } from "@/pages/learn";

export const metadata: Metadata = {
  title: "書いた文字は、実行されていない | Pyeek",
  description:
    "書いた Python のプログラムが、コンピュータの実行できる形になるまでに何が起きているのかを、本物の CPython の出力で順に追います。",
};

export default function Page() {
  return <LearnPage />;
}
