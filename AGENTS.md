<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# コミットの scope

PR のタイトルには **scope を必ず付ける**。

```
feat(learn): 教科書ページを追加する
refactor(playground): pages/lab を pages/playground に改名する
fix(home): 入口のフォーカスリングが背景に埋もれるのを直す
```

squash マージで運用しているため、PR のタイトルがそのまま main のコミットメッセージになる。scope が付いていれば、履歴を見たときに「どこを触ったか」が一覧で分かる。

## 使う scope

FSD の構造に合わせる。

| scope | 対象 |
| --- | --- |
| `home` | `src/pages/home/`（入口） |
| `learn` | `src/pages/learn/`（教科書） |
| `playground` | `src/pages/playground/`（プレイグラウンド） |
| `shared` | `src/shared/` |
| `entities` | `src/entities/` |
| `app` | `src/app/`（ルーティング、layout、OGP） |
| `py` | `py/`（`pyeek_core.py`） |
| `scripts` | `scripts/` |
| `infra` | `infra/`（Terraform） |
| `ci` | `.github/workflows/` |
| `deps` | 依存の更新 |

`pages/playground` の中をさらに分ける必要があるときは、スライス内のディレクトリ名を使ってよい（`feat(vm-stage):` の前例がある）。

## scope が決まらないときは PR を分ける

**複数の scope にまたがるなら、それは PR が大きすぎる合図**として扱う。分けられるなら分ける。

分けられない場合（ある変更に必然的に伴う修正がある場合）は、主たる変更の scope を付ける。パスを変えたときのリンク先の追従、関数名を変えたときの呼び出し側の修正などが該当する。

リポジトリ全体にかかる変更（設定ファイル、README、このファイル）は scope を省いてよい。
