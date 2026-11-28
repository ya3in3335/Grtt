#!/usr/bin/env python3
"""مؤثرات واجهة واقعية (نقر المفاتيح، إشعار، لمسة، فتح تطبيق…) بلا موسيقى — التوقيت من cues.json"""
import json, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
ROOT = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT))
import music_gen as M
np.random.seed(4); SR = M.SR; FPS = 30
HERE = Path(__file__).parent
cue = json.load(open(HERE / 'video' / 'src' / 'cues.json')); LN = cue['lines']; DUR = cue['durationInFrames'] / FPS
W = lambda li, wi: LN[li]['words'][min(wi, len(LN[li]['words']) - 1)]['at'] / FPS
A = lambda li: LN[li]['at'] / FPS
# نفس مفاتيح T في UIAd.tsx (بالثواني)
T = dict(khaled=W(0, 4), kbUp=A(1) + 8 / FPS, typeA=W(1, 4), typeB=W(1, 4) + 30 / FPS, notif=A(2), tap=W(2, 2), app=W(2, 2) + 6 / FPS,
         team=W(2, 4), stages=[W(2, 7), W(2, 9), W(2, 10)], scroll=A(3) - 4 / FPS, steps=[A(3) + 8 / FPS, W(3, 6), W(3, 7), W(4, 1)],
         comm=W(4, 5), pct=W(4, 7), share=A(5) - 6 / FPS)
def mix(*s):
    o = np.zeros(max(len(x) for x in s))
    for x in s: o[:len(x)] += x
    return o
def tone(f, l, d):
    t = np.arange(int(l * SR)) / SR; return np.sin(2 * np.pi * f * t) * np.exp(-t * d) * np.minimum(1, t / 0.002)
def pop(p=900):
    t = np.arange(int(0.12 * SR)) / SR; f = p * (1.5 - 0.5 * np.exp(-t * 60))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 36) * 0.45
def key():   # نقرة لوحة مفاتيح الهاتف (خفيفة وجافّة)
    t = np.arange(int(0.025 * SR)) / SR
    return mix(M.bp(np.random.randn(len(t)), 3000, 9000) * np.exp(-t * 380) * 0.3, tone(np.random.uniform(1500, 1900), 0.02, 260) * 0.06)
def chime(notes=(88, 95)):
    o = np.zeros(int(0.9 * SR))
    for i, m in enumerate(notes):
        s = mix(tone(M.midi_hz(m), 0.8, 7) * 0.33, tone(M.midi_hz(m) * 2, 0.5, 11) * 0.07); k = int(i * 0.08 * SR); o[k:k + len(s)] += s[:len(o) - k]
    return o
def swish(l=0.35): return M.whoosh(l) * 0.7
trk = M.Track(DUR + 1); add = trk.add
add(swish(0.7), 0.0, 0.6)                                               # دخول الهاتف
add(chime((84, 91)), T['khaled'], 0.55)                                 # وصول رسالة خالد
add(swish(0.3), T['kbUp'], 0.35)                                        # صعود لوحة المفاتيح
for c in range(24): add(key(), T['typeA'] + c * (T['typeB'] - T['typeA']) / 24, 0.6, pan=np.random.uniform(-.15, .15))
add(swish(0.35), T['typeB'] + 3 / FPS, 0.5); add(pop(1250), T['typeB'] + 10 / FPS, 0.45)   # إرسال + معاينة
add(chime((86, 93)), T['notif'], 0.75)                                  # إشعار النظام
add(key() * 2.2, T['tap'], 0.8)                                         # لمسة على الإشعار
add(swish(0.45), T['app'], 0.6)                                         # فتح التطبيق
add(pop(1000), T['team'], 0.5)
for i, at in enumerate(T['stages']): add(pop(900 + 120 * i), at, 0.5)
add(swish(0.4), T['scroll'], 0.35)
for at in T['steps']: add(pop(1050), at, 0.5)
add(swish(0.4), T['comm'], 0.5); add(M.riser(0.45), T['pct'] - 0.45, 0.25); add(M.impact(1.1) * 0.45, T['pct'], 0.55)
add(swish(0.45), T['share'], 0.55); add(chime((84, 88, 91)), W(5, 2) - 4 / FPS, 0.5)
add(pop(1050), W(5, 0), 0.5); add(pop(1300), A(6), 0.4)
out = M.reverb(trk.buf, 0.7, 0.08); out = out / max(1e-6, np.abs(out).max()) * 0.89
wavfile.write(str(HERE / 'voice' / 'sfx.wav'), SR, (out * 32767).astype(np.int16)); print('✅ sfx')
