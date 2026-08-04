import { redirect } from "next/navigation";
import { HomePage } from "@/pages/home";
import { playgroundWithCode } from "@/shared/config";

interface PageProps {
  searchParams: Promise<{ code?: string | string[] }>;
}

export default async function Page({ searchParams }: PageProps) {
  const { code } = await searchParams;

  // プレイグラウンドが / にあった頃に配られた共有リンクを生かす。
  // SNS やチャットに貼られたものは書き換えられないため、受け取り側で送り直す。
  if (typeof code === "string") {
    redirect(playgroundWithCode(code));
  }

  return <HomePage />;
}
