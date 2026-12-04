// Builds the static demo (demo/dist) from the real Code node files, so the page runs exactly what n8n runs.
// `npm run demo` → open demo/dist/index.html.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const root = new URL("..", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");

// The node files end with an n8n entry point (`return` at top level) and a CommonJS export;
// wrapping each in a function keeps both harmless in the browser.
const wrap = (file, names) =>
  `const { ${names} } = (function () { const module = { exports: {} };\n${read(file)}\nreturn module.exports; })();`;

const code = [wrap("workflows/normalize.js", "check"), wrap("workflows/summary.js", "summarize")].join("\n");
const out = new URL("demo/dist/", root);
mkdirSync(out, { recursive: true });
writeFileSync(new URL("index.html", out), read("demo/page.html").replace("/*__CODE__*/", () => code));
for (const img of ["flux-cerere.png", "flux-dimineata.png"]) copyFileSync(new URL(`docs/${img}`, root), new URL(img, out));
console.log("demo/dist/index.html");
