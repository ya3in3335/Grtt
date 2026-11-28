import { Config } from '@remotion/cli/config';
// Chromium الموجود في البيئة؛ احذف السطر لتستعمل المتصفح الذي ينزّله Remotion
Config.setBrowserExecutable(process.env.REMOTION_CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setConcurrency(2);
// رسم برمجي ثابت: يمنع لقطات ناقصة الرسم (مربعات مقطوعة) أثناء الحركة
Config.setChromiumOpenGlRenderer('swangle');
