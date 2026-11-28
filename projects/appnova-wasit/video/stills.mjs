// يجمّع المشروع مرة واحدة ثم يرسم عدّة لقطات للمراجعة: node stills.mjs 80 250 ...
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const browserExecutable = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const composition = await selectComposition({ serveUrl, id: 'AppnovaWasit', browserExecutable });
for (const f of process.argv.slice(2).map(Number)) {
  await renderStill({ serveUrl, composition, frame: f, output: `out/stills/f${f}.png`, browserExecutable });
  console.log('still', f);
}
