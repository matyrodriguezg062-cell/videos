import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import { enableTailwind } from "@remotion/tailwind-v4";
import path from "node:path";
const frames = process.argv.slice(2).map(Number);
const out = "/tmp/claude-0/s/737932976888/scratchpad/stills";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), webpackOverride: (c) => enableTailwind(c) });
const browser = await openBrowser("chrome", { browserExecutable: "/opt/pw-browsers/chromium_headless_shell" });
const comp = await selectComposition({ serveUrl, id: "Main", puppeteerInstance: browser });
for (const fr of frames) {
  await renderStill({ composition: comp, serveUrl, frame: fr, output: `${out}/f${String(fr).padStart(4, "0")}.png`, scale: 0.4, puppeteerInstance: browser });
}
await browser.close({ silent: true });
console.log("done", comp.durationInFrames);
