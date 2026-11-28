#!/usr/bin/env python3
"""التعليق المتواصل (بلا تقطيع) + اسم الموقع بالإنجليزية + المؤثرات والأجواء → الفيديو النهائي"""
import json, subprocess, sys
from pathlib import Path
HERE = Path(__file__).parent; VO = HERE / 'voice'
cue = json.load(open(HERE / 'video' / 'src' / 'cues.json')); video, out = sys.argv[1], sys.argv[2]
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]))
v, e = cue['audio']
fc = (f"[1:a]adelay={int(v['at']*1000)}|{int(v['at']*1000)}[v1];"
      f"[2:a]atrim={e['ss']}:{e['ss']+e['dur']},asetpts=PTS-STARTPTS,afade=t=out:st={e['dur']-0.06}:d=0.06,adelay={int(e['at']*1000)}|{int(e['at']*1000)}[v2];"
      f"[v1][v2]amix=inputs=2:normalize=0,apad=whole_dur={dur},highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=150:makeup=2,"
      f"equalizer=f=3000:t=q:w=1.2:g=1.5,asplit[v][sc];"
      f"[3:a]volume=-8dB,aresample=48000[fx];[fx][sc]sidechaincompress=threshold=0.03:ratio=2.5:attack=10:release=300[duck];"
      f"[v][duck]amix=inputs=2:normalize=0,loudnorm=I=-13.6:TP=-1.5:LRA=9,aresample=48000[a]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-i', str(VO / v['file']), '-i', str(VO / e['file']), '-i', str(VO / 'sfx.wav'),
                '-filter_complex', fc, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', str(dur), out], check=True)
print('✅', out)
