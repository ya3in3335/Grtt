#!/usr/bin/env python3
"""يقطّع تسجيل ElevenLabs إلى جمل، ويبني خطّ الزمن: كل نص على الشاشة يظهر لحظة نطقه.
المخرجات: v3/clipNN.wav + ../video/src/cues.json + تحديث ../video/src/spec.json"""
import json, subprocess
from pathlib import Path
HERE = Path(__file__).parent; V3 = HERE / 'v3'; SRC = HERE.parent / 'video' / 'src'
FPS = 30
# حدود الجمل داخل full.mp3 (من silencedetect + طوابع Whisper الزمنية)
BOUNDS = [(0.0, 1.17), (2.89, 4.25), (5.57, 7.00), (8.14, 9.45), (10.85, 12.34),
          (13.49, 14.94), (15.51, 16.41), (17.07, 18.62),
          (19.41, 20.08), (20.68, 21.48), (22.15, 23.88), (24.19, 25.85),
          (26.45, 28.46), (29.08, 30.73), (31.32, 33.70),
          (34.28, 35.24), (35.68, 39.02), (39.54, 42.71), (43.24, 46.13), (46.61, 49.20),
          (49.66, 51.25), (51.70, 54.17), (54.61, 58.40)]
KEYS = ['h0', 'h1', 'h2', 'h3', 'h4', 'p0', 'p1', 'p2', 's0', 's1', 's2', 's3',
        'd0', 'd1', 'd2', 't0', 't1', 't2', 't3', 't4', 'l0', 'l1', 'l2']
SCENES = ['hook', 'premise', 'slam', 'dash', 'steps', 'lockup']
GAP = 0.22            # فراغ بين جملتين في نفس المشهد
MIN_AFTER = {'p1': 2.5, 'd0': 1.3, 'd1': 0.9}   # وقت أدنى للحركة قبل الجملة التالية (كتابة الرابط، العدّادات)
LEAD = 0.12           # أول جملة في المشهد بعد القطع
HOLD = 0.35           # بقاء آخر جملة قبل الانتقال
END_HOLD = 1.6        # بقاء الختام

# جمل أُعيد توليدها بنطق مصحّح: رقم الجملة ← (الملف، البداية، النهاية)
#  18 «تَخْلَصْ نْتَا» بلا شدّة · 20 «سْكَانِي» بكاف مفتوحة · 22 اسم الموقع بصوت إنجليزي (Douglas)
OVERRIDES = {20: ('fix_ar.mp3', 4.58, 6.30), 22: ('fix_en.mp3', 0.18, 2.10),
             # نسخة متوافقة مع سياسة الإعلانات (بلا وعود ربح): fix2.mp3
             4: ('fix2.mp3', 0.0, 1.81), 11: ('fix2.mp3', 3.39, 5.47), 12: ('fix2.mp3', 6.47, 8.95),
             14: ('fix2.mp3', 9.58, 11.32), 18: ('fix2.mp3', 12.13, 15.20), 19: ('fix2.mp3', 15.88, 20.22)}

def cut(i, a, b):
    src = 'full.mp3'
    if i in OVERRIDES: src, a, b = OVERRIDES[i]
    a = max(0, a - 0.04); b = b + 0.08; d = round(b - a, 3)
    out = V3 / f'clip{i:02d}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-t', str(d), '-i', str(V3 / src),
                    '-af', f'asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st={d-0.05:.3f}:d=0.05',
                    '-ar', '48000', '-ac', '1', str(out)], check=True)
    return d

durs = [cut(i, a, b) for i, (a, b) in enumerate(BOUNDS)]
at, dur, scenes, t = {}, {}, {}, 0.0
for sc in SCENES:
    keys = [k for k in KEYS if SCENES[['h', 'p', 's', 'd', 't', 'l'].index(k[0])] == sc]
    start = t
    t += 0.3 if sc == 'hook' else LEAD
    for j, k in enumerate(keys):
        i = KEYS.index(k)
        at[k] = round(t * FPS); dur[k] = round(durs[i] * FPS)
        t += max(durs[i] + (GAP if j < len(keys) - 1 else 0), MIN_AFTER.get(k, 0))
    t += END_HOLD if sc == 'lockup' else HOLD
    scenes[sc] = [round(start * FPS), round(t * FPS)]
    t = round(t * FPS) / FPS
total = scenes['lockup'][1]
json.dump({'at': at, 'dur': dur, 'clips': [{'key': k, 'file': f'clip{i:02d}.wav', 'at': at[k] / FPS} for i, k in enumerate(KEYS)]},
          open(SRC / 'cues.json', 'w'), ensure_ascii=False, indent=1)
spec = json.load(open(SRC / 'spec.json'))
spec['scenes'] = scenes; spec['durationInFrames'] = total
json.dump(spec, open(SRC / 'spec.json', 'w'), indent=1)
print('المدة', total / FPS, 'ث'); print(scenes)
print('transitions', ','.join(f"{scenes[s][0]/FPS:.2f}" for s in SCENES[1:]))
