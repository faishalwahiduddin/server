import { join, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vitest/config";
import tailwindcss from "@tailwindcss/vite";

/**
 * Paths the dev server must not watch, anchored to the repo root so a future
 * src/routes/docs/ still hot-reloads. docs/ holds recorded evidence that
 * agents rewrite constantly, and .wrangler/ is Miniflare's local D1/R2 state,
 * written on every query. Add a docs/ file to STILL_WATCHED if code imports it.
 */
const ROOT = fileURLToPath(new URL(".", import.meta.url));
const NOT_APP_DIRS = [
  "docs",
  ".wrangler",
  "playwright-report",
  "coverage",
  ".claude",
].map((dir) => join(ROOT, dir, sep));
const STILL_WATCHED = new Set<string>();
const NOT_APP = (path: string) =>
  !STILL_WATCHED.has(path) && NOT_APP_DIRS.some((dir) => path.startsWith(dir));

export default defineConfig({
  plugins: [tailwindcss(), sveltekit()],
  server: {
    port: 3036,
    strictPort: true,
    watch: {
      ignored: [
        NOT_APP,
        "**/.svelte-kit/cloudflare/**",
        "**/.svelte-kit/output/**",
      ],
    },
  },
  test: {
    maxWorkers: 4,
    projects: [
      {
        extends: true,
        test: {
          name: "server",
          include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
          exclude: ["src/**/*.svelte.test.ts"],
          environment: "node",
        },
      },
      {
        extends: true,
        resolve: { conditions: ["browser"] },
        test: {
          name: "client",
          include: ["src/**/*.svelte.test.ts"],
          environment: "jsdom",
        },
      },
    ],
  },
});
