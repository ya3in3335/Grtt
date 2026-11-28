#!/usr/bin/env python3
"""يضع كل جملة صوتية في لحظة ظهور نصّها (cues.json) ويدمجها مع الموسيقى في الفيديو.
الاستعمال: python mix_cues.py video.mp4 out.mp4"""
import json, subprocess, sys
from pathlib import Path
HERE = Path(__file__).parent; V3 = HERE / 'v3'
cues = json.load(open(HERE.parent / 'video' / 'src' / 'cues.json'))
video, out = sys.argv[1], sys.argv[2]
# الخلفية: مؤثرات الحركة فقط (افتراضي) أو الموسيقى القديمة بـ --music
BED, BED_DB, DUCK = ('music.wav', -16, 8) if '--music' in sys.argv else ('sfx.wav', -7, 2.5)
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]))
args, chains, labels = ['-i', video], [], ''
for i, c in enumerate(cues['clips']):
    args += ['-i', str(V3 / c['file'])]
    ms = int(round(c['at'] * 1000))
    chains.append(f"[{i+1}:a]adelay={ms}|{ms}[c{i}]"); labels += f"[c{i}]"
n = len(cues['clips'])
args += ['-i', str(V3 / BED)]
fc = ';'.join(chains) + f""";{labels}amix=inputs={n}:normalize=0,apad=whole_dur={dur},highpass=f=80,
acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=2,equalizer=f=3000:t=q:w=1.2:g=2,asplit[v][sc];
[{n+1}:a]volume={BED_DB}dB,aresample=48000[mu];[mu][sc]sidechaincompress=threshold=0.03:ratio={DUCK}:attack=10:release=250[duck];
[v][duck]amix=inputs=2:normalize=0,loudnorm=I=-13.6:TP=-1.5:LRA=9,aresample=48000[a]"""
subprocess.run(['ffmpeg', '-v', 'error', '-y', *args, '-filter_complex', fc, '-map', '0:v', '-map', '[a]',
                '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', str(dur), out], check=True)
print('✅', out)
