import { defineConfig } from "vitest/config";
import { resolve } from "node:path";

/**
 * Unit-test config for src/lib/ logic. We mirror the tsconfig path aliases
 * (@/*, @lib/*, @components/*) here because vitest resolves modules through Vite,
 * not the TS compiler. Tests run in the node environment — the pure helpers under
 * test never touch the DOM; browser-only modules (favorites/notify) guard on
 * `typeof window` and are tested through their pure transforms.
 */
export default defineConfig({
  resolve: {
    alias: {
      "@lib": resolve(__dirname, "./src/lib"),
      "@components": resolve(__dirname, "./src/components"),
      "@": resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
