import { Hono } from "hono";
import { drizzle } from "drizzle-orm/d1";
import Hello from "./hello";
import { todos } from "./db/schema";
import { eq } from "drizzle-orm";

const app = new Hono<{ Bindings: Env }>();

app.get("/", (c) => {
  return c.text("Hello Hono!");
});

app.get("/jsx", (c) => {
  return c.html(
    <>
      <Hello />
    </>,
  );
});

app.get("/home", (c) => {
  return c.html(
    <html lang="ja">
      <head><title>Todoアプリ</title></head>
      <body>
        <div id="root"></div>
        <script
          type="module"
          src={import.meta.env.PROD ? "/assets/pages.js" : "/src/pages.tsx"}
        ></script>
      </body>
    </html>,
  );
});

app.get("/api/todos", async (c) => {
  const db = drizzle(c.env.DB);
  const result = await db.select().from(todos).all();

  return c.json(result);
});

app.post("/api/todos", async (c) => {
  const { title } = await c.req.json<{ title: string }>();
  const db = drizzle(c.env.DB);
  const [todo] = await db.insert(todos).values({ title: title }).returning();
  return c.json(todo, 201);
});

app.patch("/api/todos/:id", async (c) => {
  const id = Number(c.req.param("id"));

  const { completed } = await c.req.json<{ completed: boolean }>();

  const db = drizzle(c.env.DB);
  const [todo] = await db
    .update(todos)
    .set({ completed: completed })
    .where(eq(todos.id, id))
    .returning();

  if (!todo) {
    return c.json({ error: "Todoが見つかりません" }, 404);
  }

  return c.json(todo);
});

app.delete("/api/todos/:id", async (c) => {
  const id = Number(c.req.param("id"));

  const db = drizzle(c.env.DB);
  const [todo] = await db.delete(todos).where(eq(todos.id, id)).returning();

  if (!todo) {
    return c.json({ error: "Todoが見つかりません" }, 404);
  }

  return c.body(null, 204);
});

export default app;
