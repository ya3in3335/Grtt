#!/usr/bin/env python3
"""مؤثرات الحركة (motion sounds) فقط — بلا موسيقى. كل صوت في لحظة حركته من cues.json.
الاستعمال: python sfx_gen.py v3/sfx.wav"""
import json, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
ROOT = Path(__file__).resolve().parents[3]; sys.path.insert(0, str(ROOT))
import music_gen as M  # whoosh, impact, riser, Track, bp, hp, lp, reverb, midi_hz, SR
np.random.seed(11)
SR = M.SR; FPS = 30
HERE = Path(__file__).parent
cues = json.load(open(HERE.parent / 'video' / 'src' / 'cues.json'))
spec = json.load(open(HERE.parent / 'video' / 'src' / 'spec.json'))
AT = {k: v / FPS for k, v in cues['at'].items()}; DUR = {k: v / FPS for k, v in cues['dur'].items()}
SC = {k: (a / FPS, b / FPS) for k, (a, b) in spec['scenes'].items()}
T = 10 / FPS  # مدة الانتقال

def tone(f, length, decay, kind='sine'):
    n = int(length * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) if kind == 'sine' else np.sign(np.sin(2 * np.pi * f * t)) * 0.4
    return s * np.exp(-t * decay) * np.minimum(1, t / 0.002)

def mix(*sigs):               # جمع أصوات بأطوال مختلفة
    out = np.zeros(max(len(x) for x in sigs))
    for x in sigs: out[:len(x)] += x
    return out

def pop(pitch=900):           # فقاعة رسالة / ظهور بطاقة
    n = int(0.14 * SR); t = np.arange(n) / SR
    f = pitch * (1.6 - 0.6 * np.exp(-t * 60))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 32) * 0.5

def tick():                   # نقرة لوحة مفاتيح
    n = int(0.03 * SR); t = np.arange(n) / SR
    return mix(M.bp(np.random.randn(n), 2500, 7000) * np.exp(-t * 300) * 0.35, tone(1800, 0.03, 220) * 0.08)

def click():                  # زر «انسخ»
    a, b = tick() * 1.6, tone(1200, 0.06, 90) * 0.25
    out = np.zeros(max(len(a), len(b))); out[:len(a)] += a; out[:len(b)] += b
    return out

def chime(notes=(84, 91)):    # إشعار
    out = np.zeros(int(0.9 * SR))
    for i, m in enumerate(notes):
        s = mix(tone(M.midi_hz(m), 0.8, 6) * 0.35, tone(M.midi_hz(m) * 2, 0.5, 10) * 0.08)
        k = int(i * 0.09 * SR); out[k:k + len(s)] += s[:len(out) - k]
    return out

def coin():                   # عدّاد / عمولة
    return mix(tone(M.midi_hz(96), 0.25, 18) * 0.25, tone(M.midi_hz(103), 0.2, 22) * 0.18)

def soft_whoosh(l=0.5): return M.whoosh(l) * 0.8

trk = M.Track(spec['durationInFrames'] / FPS + 1)
add = trk.add

# انتقالات المشاهد
for name in ['premise', 'slam', 'dash', 'steps', 'lockup']:
    a = SC[name][0]; add(M.whoosh(0.7), a - T - 0.25, 0.9, pan=0.3)

# البداية: الرسائل
add(soft_whoosh(0.45), AT['h0'] - 0.1, 0.5)
for k, p in (('h1', 900), ('h2', 1050), ('h3', 1200)): add(pop(p), AT[k], 0.9, pan=-0.2)
add(M.impact(1.2) * 0.5, AT['h4'], 0.45)

# الرابط: بطاقة + كتابة + نسخ
p1 = AT['p1']; add(soft_whoosh(0.4), p1 + 10 / FPS - 0.15, 0.6)
for c in range(24): add(tick(), p1 + (22 + c * 36 / 24) / FPS, 0.55, pan=np.random.uniform(-.2, .2))
add(click(), p1 + 64 / FPS, 1.0); add(chime((88, 95)), p1 + 66 / FPS, 0.6)
add(pop(700), AT['p2'], 0.5)

# 10%: صعود ثم ضربة
add(M.riser(1.1), AT['s1'] - 1.1, 0.7); add(M.impact(2.0), AT['s1'], 1.0)
add(pop(1300), AT['s3'], 0.8)

# اللوحة: دخول + عدّاد + إشعارات
d0 = AT['d0']; add(soft_whoosh(0.5), d0 + 6 / FPS - 0.2, 0.7)
# عدّاد الزيارات والطلبات: نقرات خفيفة (بلا صوت نقود)
t = d0 + 20 / FPS
while t < AT['d1']:
    add(tick(), t, 0.25); t += 0.16
for k, off in (('d0', 40), ('d1', 4), ('d2', 4)): add(pop(850), AT[k] + off / FPS, 0.45)  # أسطر حالة الطلبات
for k in ('d1', 'd2'): add(chime(), AT[k], 0.75)

# الخطوات
for k, p in (('t1', 800), ('t2', 950), ('t3', 1100)): add(soft_whoosh(0.35), AT[k] - 0.1, 0.5); add(pop(p), AT[k] + 0.05, 0.7)
for i in range(3): add(pop(1200 + i * 150), AT['t4'] + i * DUR['t4'] / 3, 0.7)

# الختام: الشعار، الرمز، الدعوة
a = SC['lockup'][0]; add(M.impact(1.6) * 0.6, a, 0.7)
add(M.riser(0.6), AT['l0'] + 12 / FPS - 0.6, 0.4); add(chime((84, 88, 91)), AT['l0'] + 12 / FPS, 0.6)
add(pop(1000), AT['l1'], 0.7); add(pop(1250), AT['l2'], 0.5)

out = M.reverb(trk.buf, 1.2, 0.15)
out = out / max(1e-6, np.abs(out).max()) * 0.89
wavfile.write(sys.argv[1] if len(sys.argv) > 1 else str(HERE / 'v3' / 'sfx.wav'), SR, (out * 32767).astype(np.int16))
print('✅ sfx', round(len(out) / SR, 1), 's')
