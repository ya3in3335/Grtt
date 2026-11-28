#!/usr/bin/env python3
"""يكشف الإطارات المعطوبة (رسم ناقص/مربعات): إطار يختلف بقوّة عن جاريه بينما الجاران متشابهان."""
import subprocess, sys, numpy as np
W, H = 135, 240
raw = subprocess.run((['ffmpeg', '-v', 'error', '-start_number', '0', '-i', sys.argv[1]] if '%' in sys.argv[1] else ['ffmpeg', '-v', 'error', '-i', sys.argv[1]]) + [ '-vf', f'scale={W}:{H},format=gray', '-f', 'rawvideo', '-'],
                     capture_output=True).stdout
f = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
B = 15  # مربعات 15×15 بكسل (بعد التصغير)
def blocks(x): return np.abs(x).reshape(H // B, B, W // B, B).mean(axis=(1, 3))
bad = []
for i in range(1, len(f) - 1):
    a, b, around = blocks(f[i] - f[i-1]), blocks(f[i+1] - f[i]), blocks(f[i+1] - f[i-1])
    m = np.minimum(a, b)
    hit = (m > 10) & (around < m / 3)          # مربع ظهر/اختفى في إطار واحد فقط
    if hit.sum() >= 2:
        bad.append((i, int(hit.sum())))
if '--json' in sys.argv:
    # المعطوب فعلاً: مربعات كثيرة (العدّادات المتغيّرة تعطي 2–4 فقط)
    import json; print(json.dumps([i for i, n in bad if n >= 6]))
else:
    print('frames', len(f), 'suspect', len(bad)); print(bad[:60])
