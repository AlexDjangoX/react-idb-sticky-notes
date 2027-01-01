import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import path from "node:path";

const demoDir = path.dirname(fileURLToPath(import.meta.url));
const pagesBase =
  process.env.GITHUB_PAGES === "1" ? "/react-idb-sticky-notes/" : "/";

export default defineConfig({
  root: demoDir,
  base: pagesBase,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "react-idb-sticky-notes": path.resolve(demoDir, "../src/index.ts"),
    },
  },
  build: {
    outDir: path.resolve(demoDir, "dist"),
    emptyOutDir: true,
  },
  css: {
    postcss: {},
  },
});
