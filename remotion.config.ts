/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";
import { enableTailwind } from '@remotion/tailwind-v4';

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.overrideBundlerConfig(enableTailwind);

// En el entorno en la nube se usa el Chromium preinstalado (sin descargas).
import fs from "fs";
const PRESET_BROWSER = "/opt/pw-browsers/chromium";
if (fs.existsSync(PRESET_BROWSER)) {
  Config.setBrowserExecutable(PRESET_BROWSER);
}
