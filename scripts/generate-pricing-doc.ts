import { readFileSync, writeFileSync } from "node:fs";
import { renderModelTiers, renderPricingSources } from "./render-catalog-docs";

const documents = { "PRICING_SOURCES.md": renderPricingSources(), "MODEL_TIERS.md": renderModelTiers() };
const checkOnly = process.argv.includes("--check");

for (const [file, content] of Object.entries(documents)) {
  if (!checkOnly) {
    writeFileSync(file, content);
  } else if (readFileSync(file, "utf8") !== content) {
    console.error(`${file} is out of date. Run: npm run docs:pricing`);
    process.exitCode = 1;
  }
}
