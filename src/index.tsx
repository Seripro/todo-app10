import { Hono } from "hono";
import Hello from "./hello";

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

export default app;
