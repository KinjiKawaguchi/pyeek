import { redirect } from "next/navigation";
import { HomePage } from "@/pages/home";

interface PageProps {
  searchParams: Promise<{ code?: string | string[] }>;
}

export default async function Page({ searchParams }: PageProps) {
  const { code } = await searchParams;

  // プレイグラウンドが / にあった頃に配られた共有リンクを生かす。
  // SNS やチャットに貼られたものは書き換えられないため、受け取り側で送り直す。
  if (typeof code === "string") {
    redirect(`/playground?code=${encodeURIComponent(code)}`);
  }

  return <HomePage />;
}
