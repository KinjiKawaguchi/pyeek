import type { Metadata } from "next";
import { LearnPage } from "@/pages/learn";

export const metadata: Metadata = {
  title: "Python が動くまで",
  description:
    "書いた Python のプログラムが、コンピュータの実行できる形になるまでに何が起きているのかを、本物の CPython の出力で順に追います。",
};

export default function Page() {
  return <LearnPage />;
}
