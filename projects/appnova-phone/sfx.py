#!/usr/bin/env python3
"""مؤثرات حركة إعلان الهاتف (بلا موسيقى) — كل صوت في لحظة حركته من video/src/cues.json"""
import json, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
ROOT = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT))
import music_gen as M
np.random.seed(5); SR = M.SR; FPS = 30
HERE = Path(__file__).parent
cue = json.load(open(HERE / 'video' / 'src' / 'cues.json')); LN = cue['lines']
W = lambda li, wi: LN[li]['words'][min(wi, len(LN[li]['words']) - 1)]['at'] / FPS
PH = {'form': (LN[2]['at'] - 14) / FPS, 'dash': (LN[3]['at'] - 12) / FPS, 'qr': (LN[5]['at'] - 12) / FPS}

def mix(*s):
    o = np.zeros(max(len(x) for x in s))
    for x in s: o[:len(x)] += x
    return o
def tone(f, l, d):
    t = np.arange(int(l * SR)) / SR; return np.sin(2 * np.pi * f * t) * np.exp(-t * d) * np.minimum(1, t / 0.002)
def pop(p=900):
    t = np.arange(int(0.14 * SR)) / SR; f = p * (1.6 - 0.6 * np.exp(-t * 60))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 32) * 0.5
def tick():
    t = np.arange(int(0.03 * SR)) / SR
    return mix(M.bp(np.random.randn(len(t)), 2500, 7000) * np.exp(-t * 300) * 0.35, tone(1800, 0.03, 220) * 0.08)
def chime(notes=(84, 91)):
    o = np.zeros(int(0.9 * SR))
    for i, m in enumerate(notes):
        s = mix(tone(M.midi_hz(m), 0.8, 6) * 0.35, tone(M.midi_hz(m) * 2, 0.5, 10) * 0.08); k = int(i * 0.09 * SR)
        o[k:k + len(s)] += s[:len(o) - k]
    return o

trk = M.Track(cue['durationInFrames'] / FPS + 1); add = trk.add
add(M.whoosh(0.8), 0.0, 0.8)                                            # دخول الهاتف
add(pop(950), W(0, 2), 0.9)                                             # رسالة خالد
ta = W(1, 3); tb = ta + 1.0
for c in range(24): add(tick(), ta + c * 1.0 / 24, 0.5, pan=np.random.uniform(-.2, .2))   # كتابة الرابط
add(M.whoosh(0.35) * 0.8, tb + 0.05, 0.6); add(pop(1150), tb + 0.33, 0.7)                # إرسال + معاينة
for k in ('form', 'dash', 'qr'): add(M.whoosh(0.6), PH[k] - 0.15, 0.7, pan=0.3)          # تبدّل الشاشات
s = PH['form'] + 14 / FPS
for st in (4, 18, 32):
    for c in range(6): add(tick(), s + st / FPS + c * 0.065, 0.45)                     # ملء الحقول
add(mix(tick() * 1.6, tone(1200, 0.06, 90) * 0.25), s + 48 / FPS, 1.0)                  # زر الإرسال
add(chime((86, 93)), s + 56 / FPS, 0.6); add(chime((88, 95)), s + 60 / FPS, 0.7)         # تمّ + إشعار
for at in (PH['dash'] + 14 / FPS, W(3, 6), W(3, 7), W(4, 1)): add(pop(1000), at, 0.6)  # خطوات الطلب
add(M.whoosh(0.4), W(4, 6) - 0.1, 0.6); add(M.riser(0.5), W(4, 7) - 0.5, 0.35); add(M.impact(1.4) * 0.6, W(4, 7), 0.7)  # 10%
add(chime((84, 88, 91)), PH['qr'] + 10 / FPS, 0.6)                                       # الرمز
add(pop(1050), W(5, 0), 0.7); add(pop(1300), LN[6]['at'] / FPS, 0.5)                     # الدعوة + الرابط
out = M.reverb(trk.buf, 1.0, 0.12); out = out / max(1e-6, np.abs(out).max()) * 0.89
wavfile.write(str(HERE / 'voice' / 'sfx.wav'), SR, (out * 32767).astype(np.int16)); print('✅ sfx')
