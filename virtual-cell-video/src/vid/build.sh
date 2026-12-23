#!/bin/bash
# build.sh voice.(wav|m4a|mp3) name  -> name.mp4 + name.srt, timed to that recording
set -e; cd "$(dirname "$0")"; V=$(realpath "$1"); N=$2; PY=../tts/v/bin/python
(cd ../tts && v/bin/python align.py "$V" ../vid/$N.json)
$PY music.py $N.json $N-m.wav & node render.js $N.json out_$N; wait
$PY srt.py $N.json $N.srt; D=$($PY -c "import json;print(json.load(open('$N.json'))['dur'])")
ffmpeg -y -loglevel error -i "$V" -i $N-m.wav -filter_complex "[0:a]aresample=48000,highpass=f=75,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=160,loudnorm=I=-16.5:TP=-2:LRA=9,aresample=48000,aformat=channel_layouts=stereo,apad,atrim=0:$D,asplit[v][k];[1:a]aresample=48000,volume=0.30[m];[m][k]sidechaincompress=threshold=0.03:ratio=3:attack=60:release=700[md];[v][md]amix=inputs=2:normalize=0,alimiter=limit=0.89[a]" -map "[a]" $N-a.wav
ffmpeg -y -loglevel error -f concat -safe 0 -i out_$N/list.txt -i $N-a.wav -c:v copy -c:a aac -b:a 192k -movflags +faststart -t $D $N.mp4; ls -la $N.mp4
