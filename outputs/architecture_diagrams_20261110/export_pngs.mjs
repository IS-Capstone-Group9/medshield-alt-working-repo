import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..");
const requireFromFrontend = createRequire(path.join(repoRoot, "frontend", "package.json"));
const { chromium } = requireFromFrontend("@playwright/test");

const files = [
  { name: "01-data-pipeline", scale: 2.5 },
  { name: "02-current-architecture", scale: 2.5 },
  { name: "03-recommended-architecture", scale: 2.5 },
  { name: "04-sequence-controlled-ingestion", scale: 2.5 },
  { name: "05-sequence-dashboard-request", scale: 2.5 },
  { name: "06-model-lifecycle", scale: 2.5 },
  { name: "00-medshield-architecture-suite", scale: 1.5 },
];

const browser = await chromium.launch({ headless: true });

try {
  for (const item of files) {
    const svgPath = path.join(__dirname, `${item.name}.svg`);
    const pngPath = path.join(__dirname, `${item.name}.png`);
    const svgText = fs.readFileSync(svgPath, "utf8");
    const widthMatch = svgText.match(/width="(\d+)"/);
    const heightMatch = svgText.match(/height="(\d+)"/);
    const width = widthMatch ? Number(widthMatch[1]) : 1600;
    const height = heightMatch ? Number(heightMatch[1]) : 900;

    const context = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: item.scale,
    });
    const page = await context.newPage();
    await page.setContent(
      `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#ffffff;overflow:hidden;}</style></head><body>${svgText}</body></html>`,
      { waitUntil: "load" }
    );
    const svgEl = page.locator("svg").first();
    await svgEl.screenshot({ path: pngPath, type: "png" });
    await context.close();
    const stat = fs.statSync(pngPath);
    console.log(`Rendered ${item.name}.png (${Math.round(width * item.scale)}x${Math.round(height * item.scale)} px, ${stat.size} bytes)`);
  }
} finally {
  await browser.close();
}
