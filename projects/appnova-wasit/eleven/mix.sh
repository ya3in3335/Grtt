#!/usr/bin/env bash
# يدمج صوت ElevenLabs (line0..5.wav) + الموسيقى المولّدة في الفيديو الصامت.
# الاستعمال: bash mix.sh video.mp4 out.mp4
set -euo pipefail
cd "$(dirname "$0")"
V="$1"; OUT="$2"
# بداية كل جملة (ث) = بداية مشهدها + 0.35
STARTS=(0.35 5.15 9.95 14.75 19.55 24.35)
in=(); dl=""; mx=""
for i in 0 1 2 3 4 5; do
  in+=(-i "line$i.wav")
  ms=$(python3 -c "print(int(${STARTS[$i]}*1000))")
  dl+="[$((i+1)):a]adelay=${ms}|${ms},apad=whole_dur=28.85[l$i];"
  mx+="[l$i]"
done
ffmpeg -v error -y -i "$V" "${in[@]}" -i music.wav -filter_complex "
${dl}${mx}amix=inputs=6:normalize=0,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=2,equalizer=f=3000:t=q:w=1.2:g=2,asplit[v][sc];
[7:a]volume=-16dB,aresample=48000[mu];
[mu][sc]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350[duck];
[v][duck]amix=inputs=2:normalize=0,loudnorm=I=-13.6:TP=-1.5:LRA=9,aresample=48000[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest "$OUT"
