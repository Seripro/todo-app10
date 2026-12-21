import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.tsx" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "todo-app10",
    compatibilityDate: "2026-12-16",
    entrypoint,
    env: {
      DB: bindings.d1(),
    },
  },
});
