import {Config} from '@remotion/cli/config';
import {existsSync} from 'node:fs';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setCodec('h264');
Config.setStillImageFormat('jpeg');

// En el sandbox de Claude hay un Chromium ya instalado; en otra máquina
// Remotion descarga el suyo.
const chrome = process.env.CHROME ?? '/opt/pw-browsers/chromium';
if (existsSync(chrome)) Config.setBrowserExecutable(chrome);
