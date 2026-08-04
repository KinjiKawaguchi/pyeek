// 入口で見せる対比。「書いたもの」と「実際に動いているもの」を並べて、
// このアプリが何を見せるのかを文字より先に伝える。
//
// 教科書（pages/learn）が持つ生成データと内容は重なるが、あちらは全節ぶんの
// トークン・構文木・命令列・機械語を持つ大きなものなので、入口で使う数行の
// ためだけに参照しない（FSD のスライスをまたぐ依存を作らない）。

export const PREVIEW_SOURCE = "n = 2\ntotal = 3 + 4 * n";

// pyodide.asm.wasm ではなく Linux 版 CPython 3.12.11 の PyNumber_Add 先頭。
// scripts/generate_learn_fixtures.py が生成したものと同じ実測値。
export const PREVIEW_MACHINE_CODE = [
  "41 57                push   %r15",
  "48 8b 47 08          mov    0x8(%rdi),%rax",
  "48 85 c9             test   %rcx,%rcx",
] as const;
