import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const cssPath = resolve("dist/styles.css");
const css = readFileSync(cssPath, "utf8");

const failures = [];

if (/@layer\s+base\s*\{/.test(css)) {
  failures.push("compiled CSS still includes @layer base rules (Preflight)");
}

if (css.includes("list-style:none") || css.includes("list-style: none")) {
  failures.push("compiled CSS still includes a list-style reset");
}

if (css.includes(".flex{") || css.includes(".flex {")) {
  failures.push("compiled CSS emits a global .flex utility");
}

if (css.includes(".min-h-screen{") || css.includes(".min-h-screen {")) {
  failures.push("compiled CSS includes demo page utilities");
}

if (!css.includes(".risn\\:flex{") && !css.includes(".risn\\\\:flex{")) {
  failures.push("compiled CSS is missing the risn:flex utility");
}

if (
  !css.includes("--risn-z-note") ||
  !css.includes("--risn-z-dock") ||
  !css.includes("sticky-note-focused")
) {
  failures.push("compiled CSS is missing overlay-band note stacking");
}

if (failures.length > 0) {
  console.error(`CSS isolation check failed for ${cssPath}:`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("CSS isolation check passed.");
