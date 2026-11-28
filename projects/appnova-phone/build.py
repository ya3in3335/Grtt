#!/usr/bin/env python3
"""يقطّع التعليق إلى جمل وعبارات، ويحسب توقيت كل كلمة (للترجمة الكاريوكي) → video/src/cues.json"""
import json, subprocess
from pathlib import Path
HERE = Path(__file__).parent; VO = HERE / 'voice'; FPS = 30
# كل جملة: النص الظاهر، ثم عباراتها (الملف، بداية، نهاية) كما تُسمع — الحدود من silencedetect
LINES = [
  ('صاحبك يحوّس على واحد يديرلو سيت ويب؟', [('full.mp3', 0.00, 2.41)]),
  ('ما تعطيهش نصيحة… عطيه الرابط تاعك!', [('full.mp3', 3.90, 5.04), ('full.mp3', 5.41, 6.64)]),
  ('يبعث طلبو، وحنا نتكفّلو بكلش.', [('full.mp3', 7.56, 9.89)]),
  ('وانت تتبّع الطلب من اللوحة تاعك، خطوة بخطوة.', [('full.mp3', 10.54, 12.70), ('full.mp3', 12.95, 13.75)]),
  ('وكي يخلّص الزبون الدفعة الأولى، تاخذ عمولة 10%.', [('full.mp3', 14.54, 16.28), ('full.mp3', 16.63, 18.19)]),
  ('التسجيل مجاني… سكاني وسجّل ضرك!', [('full.mp3', 19.05, 20.05), ('full.mp3', 20.38, 21.80)]),
  ('appnovadz.com', [('en.mp3', 0.18, 2.10)]),
]
GAP = [0.55, 0.9, 0.7, 0.6, 0.6, 0.35]   # بعد كل جملة (وقت للحركة داخل الهاتف)
START, END_HOLD = 0.45, 2.6

def cut(i, src, a, b):
    a = max(0, a - 0.04); b += 0.08; d = round(b - a, 3); out = VO / f'clip{i:02d}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-t', str(d), '-i', str(VO / src), '-af',
                    f'asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st={d-0.05:.3f}:d=0.05', '-ar', '48000', '-ac', '1', str(out)], check=True)
    return d

lines, clips, t = [], [], START
for li, (text, phrases) in enumerate(LINES):
    words = text.split(); n_ph = len(phrases)
    # توزيع الكلمات على العبارات: نفس ترتيب علامات الوقف (… أو ،) في النص
    groups, cur = [], []
    for w in words:
        cur.append(w)
        if (w.endswith('…') or w.endswith('،')) and len(groups) < n_ph - 1: groups.append(cur); cur = []
    groups.append(cur)
    assert len(groups) == n_ph, (text, groups)
    line_start, wt = t, []
    for pi, ((src, a, b), g) in enumerate(zip(phrases, groups)):
        if pi > 0: t += a - phrases[pi - 1][2]           # نحافظ على الوقفة الطبيعية داخل الجملة
        d = cut(len(clips), src, a, b); clips.append({'file': f'clip{len(clips):02d}.wav', 'at': round(t, 3)})
        tot = sum(len(w) + 1 for w in g); acc = 0.0; speak = (b - a)
        for w in g:
            wt.append({'w': w, 'at': round((t + 0.05 + speak * acc / tot) * FPS)}); acc += len(w) + 1
        t += speak
    lines.append({'text': text, 'at': round(line_start * FPS), 'end': round(t * FPS), 'words': wt})
    t += GAP[li] if li < len(GAP) else 0
total = round((t + END_HOLD) * FPS)
json.dump({'fps': FPS, 'durationInFrames': total, 'lines': lines, 'clips': clips},
          open(HERE / 'video' / 'src' / 'cues.json', 'w'), ensure_ascii=False, indent=1)
print('المدة', total / FPS, 'ث'); [print(l['at'], l['end'], l['text']) for l in lines]
