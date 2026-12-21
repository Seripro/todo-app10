# todo-app10

Todoの追加・一覧表示・完了切り替え・削除ができるシンプルなアプリ。

## 技術スタック

- TypeScript / Hono（API・JSX UI）
- Cloudflare Workers / D1（SQLite）
- Drizzle ORM / Drizzle Kit
- Vite / npm

## ディレクトリ構成

```text
├── src/
│   ├── index.tsx          # Workerのエントリーポイント・API
│   ├── pages.tsx          # Todo画面
│   ├── hello.tsx          # サンプルコンポーネント
│   └── db/schema.ts      # DBスキーマ
├── drizzle/              # DBマイグレーション
├── docs/                 # 開発ドキュメント
├── cloudflare.config.ts  # Worker・D1設定
├── drizzle.config.ts     # Drizzle設定
├── vite.config.ts        # ビルド設定
├── tsconfig.json         # TypeScript設定
└── package.json          # 依存関係・スクリプト
```
