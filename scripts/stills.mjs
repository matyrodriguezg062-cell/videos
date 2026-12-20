// Render selected frames to PNG for visual QA: node scripts/stills.mjs out_dir f1 f2 ...
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import { enableTailwind } from "@remotion/tailwind-v4";

const [outDir, ...frames] = process.argv.slice(2);
const browserExecutable = process.env.REMOTION_BROWSER || null;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") , webpackOverride: enableTailwind});
const composition = await selectComposition({ serveUrl, id: "CapitalismoDesdeUnIphone", browserExecutable });
for (const f of frames) {
  await renderStill({ composition, serveUrl, frame: Number(f), output: path.join(outDir, `f${String(f).padStart(4, "0")}.png`), scale: 0.4, browserExecutable });
  process.stdout.write(`${f} `);
}
console.log("done");
