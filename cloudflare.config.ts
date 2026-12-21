import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.tsx" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "todo-app10",
    compatibilityDate: "2026-12-16",
    entrypoint,
    env: {
      DB: bindings.d1({
        id: "5df6569c-a788-4883-8337-9aa20ea77da0",
      }),
    },
  },
});
