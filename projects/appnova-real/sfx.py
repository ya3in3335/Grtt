#!/usr/bin/env python3
"""مؤثرات الحركة + أجواء كل مكان (مقهى، حانوت، شارع، شرفة) — بلا موسيقى. التوقيت من video/src/cues.json"""
import json, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
ROOT = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT))
import music_gen as M
np.random.seed(9); SR = M.SR; FPS = 30
HERE = Path(__file__).parent
cue = json.load(open(HERE / 'video' / 'src' / 'cues.json')); LN = cue['lines']; DUR = cue['durationInFrames'] / FPS
W = lambda li, wi: LN[li]['words'][min(wi, len(LN[li]['words']) - 1)]['at'] / FPS
A = lambda li: LN[li]['at'] / FPS
B = [0, A(1) - 10 / FPS, A(2) - 6 / FPS, A(3) - 6 / FPS, A(4) - 6 / FPS, W(5, 2) - 14 / FPS, DUR]   # نفس حدود اللقطات في RealAd.tsx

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
        s = mix(tone(M.midi_hz(m), 0.8, 6) * 0.35, tone(M.midi_hz(m) * 2, 0.5, 10) * 0.08); k = int(i * 0.09 * SR); o[k:k + len(s)] += s[:len(o) - k]
    return o
def bed(a, b, kind):
    """جوّ مكان بين a و b ثانية مع دخول وخروج ناعمين"""
    n = int((b - a + 0.6) * SR); t = np.arange(n) / SR; x = np.random.randn(n)
    if kind == 'cafe':      # همهمة أصوات + رنين أكواب
        y = M.bp(x, 250, 1400) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t + np.sin(2 * np.pi * 0.23 * t) * 3)) * 0.5
        for c in np.random.uniform(0.3, b - a, 4):
            k = int(c * SR); s = tone(np.random.uniform(2600, 3400), 0.4, 14) * 0.25; y[k:k + len(s)] += s[:n - k]
    elif kind == 'shop':    # همس داخلي + طنين خفيف
        y = M.lp(x, 500) * 0.4 + np.sin(2 * np.pi * 100 * t) * 0.02
    elif kind == 'street':  # هدير مدينة + سيارة تمرّ
        y = M.lp(x, 280) * 0.9
        k = int(0.6 * SR); s = M.whoosh(2.2) * 1.6; y[k:k + len(s)] += M.lp(s, 900)[:n - k]
    else:                   # نسيم مساء
        y = M.lp(x, 700) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.18 * t)) * 0.5
    env = np.minimum(1, t / 0.4) * np.minimum(1, (t[-1] - t) / 0.5)
    return y * env

trk = M.Track(DUR + 1); add = trk.add
for (a, b), kind, g in zip([(B[0], B[2]), (B[2], B[3]), (B[3], B[4]), (B[4], B[5]), (B[5], DUR)],
                           ['cafe', 'shop', 'street', 'evening', 'cafe'], [0.35, 0.3, 0.4, 0.3, 0.2]):
    add(bed(a, b, kind), max(0, a - 0.3), g)
for x in B[1:6]: add(M.whoosh(0.6) * 0.7, x - 0.35, 0.6, pan=0.25)                    # انتقال بين اللقطات
add(pop(950), A(1) - 6 / FPS, 0.8)                                                      # رسالة خالد على الهاتف
ta = W(1, 4); tb = ta + 26 / FPS
for c in range(24): add(tick(), ta + c * (26 / FPS) / 24, 0.45, pan=np.random.uniform(-.2, .2))   # كتابة الرابط
add(M.whoosh(0.3), tb, 0.5); add(pop(1150), tb + 9 / FPS, 0.6)                          # إرسال + معاينة
add(chime((86, 93)), A(2) + 2 / FPS, 0.7)                                                # إشعار الطلب
add(pop(1000), W(2, 4), 0.6)                                                             # الفريق استلم
for i, wi in enumerate((7, 9, 11)): add(pop(900 + 120 * i), W(2, wi), 0.55)             # مراحل المشروع
for at in (A(3) + 4 / FPS, W(3, 6), W(3, 7), W(4, 1)): add(pop(1050), at, 0.55)         # خطوات الطلب
add(M.riser(0.5), W(4, 7) - 0.5, 0.3); add(M.impact(1.3) * 0.55, W(4, 7), 0.6)          # 10%
add(chime((84, 88, 91)), B[5] + 0.3, 0.55); add(pop(1050), W(5, 0), 0.6); add(pop(1300), A(6), 0.45)
out = M.reverb(trk.buf, 0.9, 0.1); out = out / max(1e-6, np.abs(out).max()) * 0.89
wavfile.write(str(HERE / 'voice' / 'sfx.wav'), SR, (out * 32767).astype(np.int16)); print('✅ sfx + ambience')
