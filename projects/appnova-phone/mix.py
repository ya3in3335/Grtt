#!/usr/bin/env python3
"""يضع جمل الصوت في لحظاتها + المؤثرات → الفيديو النهائي. python mix.py video.mp4 out.mp4"""
import json, subprocess, sys
from pathlib import Path
HERE = Path(__file__).parent; VO = HERE / 'voice'
cue = json.load(open(HERE / 'video' / 'src' / 'cues.json')); video, out = sys.argv[1], sys.argv[2]
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]))
args, ch, lab = ['-i', video], [], ''
for i, c in enumerate(cue['clips']):
    args += ['-i', str(VO / c['file'])]; ms = int(round(c['at'] * 1000))
    ch.append(f"[{i+1}:a]adelay={ms}|{ms}[c{i}]"); lab += f"[c{i}]"
n = len(cue['clips']); args += ['-i', str(VO / 'sfx.wav')]
fc = ';'.join(ch) + f""";{lab}amix=inputs={n}:normalize=0,apad=whole_dur={dur},highpass=f=80,
acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=2,equalizer=f=3000:t=q:w=1.2:g=2,asplit[v][sc];
[{n+1}:a]volume=-7dB,aresample=48000[fx];[fx][sc]sidechaincompress=threshold=0.03:ratio=2.5:attack=10:release=250[duck];
[v][duck]amix=inputs=2:normalize=0,loudnorm=I=-13.6:TP=-1.5:LRA=9,aresample=48000[a]"""
subprocess.run(['ffmpeg', '-v', 'error', '-y', *args, '-filter_complex', fc, '-map', '0:v', '-map', '[a]',
                '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', str(dur), out], check=True)
print('✅', out)
