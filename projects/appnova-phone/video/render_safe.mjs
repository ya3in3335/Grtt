// رندر آمن: إطارات منفصلة ← فحص الإطارات المعطوبة ← إعادة رسمها فقط ← تجميع الفيديو.
// الاستعمال: node render_safe.mjs out/video.mp4
import { bundle } from '@remotion/bundler';
import { renderFrames, renderStill, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.argv[2] || 'out/video.mp4';
const REUSE = process.argv.includes('--reuse'); // استعمال إطارات مرسومة سابقاً
const DIR = 'out/frames';
const browserExecutable = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const chromiumOptions = { gl: 'swangle' };
if (!REUSE) { fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR, { recursive: true }); }
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const composition = await selectComposition({ serveUrl, id: 'AppnovaPhone', browserExecutable, chromiumOptions });
if (!REUSE) await renderFrames({ serveUrl, composition, browserExecutable, chromiumOptions, imageFormat: 'jpeg', jpegQuality: 95,
  concurrency: 2, outputDir: DIR, imageSequencePattern: 'f[frame].[ext]',
  onStart: () => {}, onFrameUpdate: (n) => { if (n % 200 === 0) console.log('frames', n); } });
// Remotion يحدّد عدد الخانات بنفسه؛ نقرؤه من أول ملف
const first = fs.readdirSync(DIR).filter((f) => f.endsWith('.jpeg')).sort()[0];
const [, PRE, DIG] = first.match(/^(.*?)(\d+)\.jpeg$/);
const name = (i) => `${DIR}/${PRE}${String(i).padStart(DIG.length, '0')}.jpeg`;
const PATTERN = `${DIR}/${PRE}%0${DIG.length}d.jpeg`;
for (let round = 1; round <= 5; round++) {
  const res = JSON.parse(execFileSync('python3', ['glitchscan.py', PATTERN, '--json']).toString());
  console.log(`فحص ${round}: ${res.length} إطار معطوب`, res.join(' '));
  if (!res.length) break;
  for (const i of res) await renderStill({ serveUrl, composition, frame: i, output: name(i), imageFormat: 'jpeg', jpegQuality: 95, browserExecutable, chromiumOptions });
}
execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(composition.fps), '-start_number', '0', '-i', PATTERN,
  '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT]);
console.log('✅', OUT);
