#!/usr/bin/env python3
"""تعليق متواصل (لقطة واحدة بلا تقطيع): توقيت كل كلمة من Whisper → video/src/cues.json"""
import json
from pathlib import Path
HERE = Path(__file__).parent; FPS = 30
T0 = 0.5            # بداية الصوت في الفيديو
EN_AT = T0 + 21.35  # اسم الموقع بالصوت الإنجليزي بعد نهاية الجملة الأخيرة
EN_DUR = 1.92
END_HOLD = 2.4
# الجمل الظاهرة ونوافذها في التسجيل (من silencedetect)
LINES = [
  ('صاحبك عندو حانوت، ويحوّس على واحد يديرلو سيت ويب؟', 0.00, 3.08),
  ('ما تعطيهش نصيحة وبرك… عطيه الرابط تاعك.', 3.43, 6.16),
  ('هو يبعث طلبو، وحنا نتكفّلو بكلش، من أول رسالة حتى التسليم.', 6.48, 10.97),
  ('وانت تتبّع الطلب من اللوحة تاعك، خطوة بخطوة.', 11.27, 14.15),
  ('وكي يخلّص الزبون الدفعة الأولى، تاخذ عمولة 10%.', 14.47, 17.79),
  ('التسجيل مجاني… سكاني وسجّل ضرك.', 18.15, 20.90),
]
ww = json.load(open(HERE / 'voice' / 'whisper_words.json'))
out = []
for text, a, b in LINES:
    words = text.split()
    hw = [w for w in ww if a - 0.05 <= w['s'] < b]          # كلمات Whisper داخل الجملة
    # محاذاة نسبية بعدد الحروف: موضع الكلمة في النص ↔ موضعها في كلام Whisper
    def cum(lst): 
        tot = sum(len(x) for x in lst); acc = 0; r = []
        for x in lst: r.append(acc / tot); acc += len(x)
        return r
    pd, ph = cum(words), cum([w['w'] for w in hw])
    wt = []
    for w, p in zip(words, pd):
        j = max(i for i, q in enumerate(ph) if q <= p + 1e-6)
        span = (ph[j + 1] if j + 1 < len(ph) else 1.0) - ph[j]
        fr = 0 if span <= 0 else (p - ph[j]) / span
        t = hw[j]['s'] + fr * (hw[j]['e'] - hw[j]['s'])
        wt.append({'w': w, 'at': round((T0 + t) * FPS)})
    out.append({'text': text, 'at': round((T0 + a) * FPS), 'end': round((T0 + b) * FPS), 'words': wt})
out.append({'text': 'appnovadz.com', 'at': round(EN_AT * FPS), 'end': round((EN_AT + EN_DUR) * FPS),
            'words': [{'w': 'appnovadz.com', 'at': round(EN_AT * FPS)}]})
total = round((EN_AT + EN_DUR + END_HOLD) * FPS)
json.dump({'fps': FPS, 'durationInFrames': total, 'lines': out,
           'audio': [{'file': 'full.mp3', 'at': T0, 'ss': 0}, {'file': 'en.mp3', 'at': EN_AT, 'ss': 0.18, 'dur': EN_DUR}]},
          open(HERE / 'video' / 'src' / 'cues.json', 'w'), ensure_ascii=False, indent=1)
print('المدة', total / FPS)
for l in out: print(l['at'], l['end'], ' '.join(f"{w['w']}@{w['at']}" for w in l['words'][:4]), '…')
