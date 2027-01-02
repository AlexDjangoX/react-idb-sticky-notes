import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: false,
  treeshake: true,
  // Keeps the Markdown engine lazy in the CommonJS build too.
  splitting: true,
  external: ["react", "react-dom", "react/jsx-runtime"],
});
