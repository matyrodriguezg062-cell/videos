// Hoja de contactos: node scripts/haiti_stills.mjs <salida> t1 t2 ...
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [out, ...ts] = process.argv.slice(2);
const browserExecutable = process.env.CHROME_BIN;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const browser = await openBrowser("chrome", { browserExecutable });
const inputProps = { audio: false };
const composition = await selectComposition({ serveUrl, id: "Haiti", inputProps, puppeteerInstance: browser });
const q = [...ts];
await Promise.all([0, 1, 2, 3].map(async () => {
  while (q.length) {
    const t = q.shift();
    await renderStill({ composition, serveUrl, inputProps, puppeteerInstance: browser, frame: Math.min(composition.durationInFrames - 1, Math.round(+t * 30)), output: `${out}/${(+t).toFixed(2).padStart(5, "0")}.jpg`, imageFormat: "jpeg", scale: 0.5 });
  }
}));
await browser.close({ silent: true });
