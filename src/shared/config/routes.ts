// アプリのページのパス。
//
// パスは app レイヤーのルーティングが決めるものだが、リンクを張る側は
// pages レイヤーに散らばる。文字列のまま各所に書くと、パスを変えたときに
// 直し漏れが起きる（実際、プレイグラウンドを / から /playground へ移した際に
// 教科書の結びのリンクが取り残された）。行き先の名前だけを共有して、
// 実際のパスはここ一箇所で持つ。

export const ROUTES = {
  /** 入口。教科書とプレイグラウンドへ分岐する。 */
  home: "/",
  /** 教科書。固定の題材で、書いた文字が実行できる形になるまでを追う。 */
  learn: "/learn",
  /** プレイグラウンド。好きなコードを入れて4段の内部表現を見る。 */
  playground: "/playground",
} as const;

export type RouteName = keyof typeof ROUTES;

/** 共有リンク（?code=...）付きでプレイグラウンドを開くパスを組み立てる。 */
export function playgroundWithCode(code: string): string {
  return `${ROUTES.playground}?code=${encodeURIComponent(code)}`;
}
