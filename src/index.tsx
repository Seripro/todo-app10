import { Hono } from "hono";
import { drizzle } from "drizzle-orm/d1";
import Hello from "./hello";
import { todos } from "./db/schema";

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

export default app;
