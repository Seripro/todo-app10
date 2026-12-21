# Hono + Drizzle + D1 API 作成手順

## 1. Honoプロジェクトを作成する

Node.js、npm、Cloudflareアカウントを用意する。

```sh
npm create hono@latest todo-app
```

- テンプレート：`cloudflare-workers`
- パッケージマネージャー：`npm`

以降のエントリポイントは `src/index.tsx` にそろえる。生成されたファイルが `src/index.ts` ならリネームする。

## 2. Drizzleをインストールする

```sh
npm install drizzle-orm@0.45.4
npm install -D drizzle-kit@0.31.11
```

## 3. D1を作成する

```sh
npx cf auth login
npx cf d1 create --name todo-app
```

出力された `uuid` を控える。以降の `YOUR_DATABASE_ID` をその値に置き換える。

## 4. バインディングを設定する

`cloudflare.config.ts`：

```ts
import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.tsx" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "todo-app",
    compatibilityDate: "2026-12-16",
    entrypoint,
    env: {
      DB: bindings.d1({
        id: "YOUR_DATABASE_ID",
      }),
    },
  },
});
```

## 5. テーブルを定義する

`src/db/schema.ts` を作成する。

```ts
import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const todos = sqliteTable("todos", {
  id: integer("id").primaryKey(),
  title: text("title").notNull(),
  completed: integer("completed", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});
```

## 6. マイグレーションを生成・適用する

プロジェクト直下に `drizzle.config.ts` を作成する。

```ts
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
});
```

```sh
npx drizzle-kit generate
npx cf d1 migrations apply YOUR_DATABASE_ID --local --dir ./drizzle
```

## 7. APIを作成する

`src/index.tsx` を以下にする。

```ts
import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { todos } from "./db/schema";

const app = new Hono<{ Bindings: Env }>();

app.get("/api/todos", async (c) => {
  const db = drizzle(c.env.DB);
  const result = await db.select().from(todos).all();
  return c.json(result);
});

app.post("/api/todos", async (c) => {
  const body = await c.req.json<{ title?: unknown } | null>();

  if (typeof body?.title !== "string" || body.title.trim() === "") {
    return c.json({ error: "タイトルを入力してください" }, 400);
  }

  const db = drizzle(c.env.DB);
  const [todo] = await db
    .insert(todos)
    .values({ title: body.title.trim() })
    .returning();

  return c.json(todo, 201);
});

app.patch("/api/todos/:id", async (c) => {
  const id = Number(c.req.param("id"));

  if (!Number.isSafeInteger(id) || id <= 0) {
    return c.json({ error: "IDが不正です" }, 400);
  }

  const body = await c.req.json<{ completed?: unknown } | null>();

  if (typeof body?.completed !== "boolean") {
    return c.json({ error: "completedには真偽値を指定してください" }, 400);
  }

  const db = drizzle(c.env.DB);
  const [todo] = await db
    .update(todos)
    .set({ completed: body.completed })
    .where(eq(todos.id, id))
    .returning();

  if (!todo) {
    return c.json({ error: "Todoが見つかりません" }, 404);
  }

  return c.json(todo);
});

app.delete("/api/todos/:id", async (c) => {
  const id = Number(c.req.param("id"));

  if (!Number.isSafeInteger(id) || id <= 0) {
    return c.json({ error: "IDが不正です" }, 400);
  }

  const db = drizzle(c.env.DB);
  const [todo] = await db.delete(todos).where(eq(todos.id, id)).returning();

  if (!todo) {
    return c.json({ error: "Todoが見つかりません" }, 404);
  }

  return c.body(null, 204);
});

export default app;
```

## 8. APIを確認する

一覧取得：

```sh
npx hono request /api/todos
```

初回は `status: 200`、`body: []` を確認する。

追加・完了・未完了・削除：

```sh
npx hono batch - <<'EOF'
{"method":"POST","path":"/api/todos","body":{"title":"確認用Todo"},"save":{"id":".id"},"expect":{"status":201}}
{"method":"PATCH","path":"/api/todos/{{id}}","body":{"completed":true},"expect":{"status":200}}
{"method":"GET","path":"/api/todos","expect":{"status":200}}
{"method":"PATCH","path":"/api/todos/{{id}}","body":{"completed":false},"expect":{"status":200}}
{"method":"DELETE","path":"/api/todos/{{id}}","expect":{"status":204}}
{"method":"DELETE","path":"/api/todos/{{id}}","expect":{"status":404}}
{"method":"GET","path":"/api/todos","expect":{"status":200}}
EOF
```

## 公式ドキュメント

- [Honoプロジェクト作成](https://hono.dev/docs/getting-started/cloudflare-workers)
- [D1のローカル開発](https://developers.cloudflare.com/d1/best-practices/local-development/)
- [Drizzleのマイグレーション生成](https://orm.drizzle.team/docs/drizzle-kit-generate)
