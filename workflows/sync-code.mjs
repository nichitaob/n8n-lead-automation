// The Code nodes' bodies live in normalize.js and summary.js (tested with `npm test`).
// After editing them, run `npm run sync` to copy the code into the workflow files before importing into n8n.
import { readFileSync, writeFileSync } from "node:fs";

const here = new URL(".", import.meta.url);
const read = (f) => readFileSync(new URL(f, here), "utf8");
const targets = { "cerere-noua.json": { "Verifică și curăță": "normalize.js" }, "rezumat-dimineata.json": { "Rezumatul zilei": "summary.js" } };

for (const [file, nodes] of Object.entries(targets)) {
  const wf = JSON.parse(read(file));
  for (const n of wf.nodes) if (nodes[n.name]) n.parameters.jsCode = read(nodes[n.name]);
  writeFileSync(new URL(file, here), JSON.stringify(wf, null, 2) + "\n");
  console.log(`${file}: code updated`);
}
