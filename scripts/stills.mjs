// node scripts/stills.mjs <salida.jpg> <t1,t2,...|lista> [ancho] : hoja de contactos en los segundos dados
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import {enableTailwind} from '@remotion/tailwind-v4';
import {execFileSync} from 'node:child_process';
import {mkdtempSync, existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
const [out, ts, w = '360'] = process.argv.slice(2);
const times = ts.split(',').map(Number);
const chrome = '/opt/pw-browsers/chromium';
const browserExecutable = existsSync(chrome) ? chrome : null;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), webpackOverride: enableTailwind});
const inputProps = {audio: false};
const opt = {browserExecutable, chromeMode: 'chrome-for-testing'};
const browser = await openBrowser('chrome', opt);
const composition = await selectComposition({serveUrl, id: 'Rodrigazo', inputProps, puppeteerInstance: browser, ...opt});
const dir = mkdtempSync(path.join(tmpdir(), 'st-'));
let n = 0;
const files = times.map((_, i) => path.join(dir, `${String(i).padStart(3, '0')}.jpeg`));
await Promise.all([0, 1, 2, 3].map(async () => {
	while (n < times.length) {
		const i = n++;
		await renderStill({serveUrl, composition, inputProps, frame: Math.min(composition.durationInFrames - 1, Math.round(times[i] * 30)), output: files[i], imageFormat: 'jpeg', scale: Number(w) / 1080, puppeteerInstance: browser, ...opt});
	}
}));
await browser.close({silent: true});
const cols = Math.min(times.length, Math.floor(1900 / Number(w)));
execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(dir, '%03d.jpeg'), '-vf', `tile=${cols}x${Math.ceil(times.length / cols)}:padding=6`, '-frames:v', '1', out]);
