#!/bin/sh
# Turn out/master.mkv into the films for the handbook and the website.   sh encode.sh
# small.webm    960 x 540, about 2.7 MB: stands inside the one-file handbook, which must stay below GitHub's limit for a file
# how_yosemite_formed.webm   1600 x 900, about 17 MB, and .mp4, 1280 x 720, for browsers without VP9: for the website
# still.webp    the picture that is shown before the film starts
set -e
IN=out/master.mkv

vp9() { # size, bits per second, pictures from one key frame to the next, name, coarsest step (63: no limit)
  for PASS in 1 2; do
    if [ $PASS = 1 ]; then OUT="-f null /dev/null"; else OUT="-cues_to_front 1 $4"; fi
    ffmpeg -y -loglevel error -i $IN -vf "scale=$1:flags=lanczos" -an -c:v libvpx-vp9 -b:v $2 -g $3 -qmax $5 -pix_fmt yuv420p \
      -deadline good -cpu-used $((PASS == 1 ? 4 : 1)) -row-mt 1 -threads 4 -tile-columns 1 -auto-alt-ref 6 -lag-in-frames 25 \
      -pass $PASS -passlogfile out/pass $OUT
  done
}
# at 163 kbit/s, steps above 52 left squares of a wrong color where the picture changes fast
vp9 960:540 163k 120 out/small.webm 52
vp9 1600:900 1250k 48 out/how_yosemite_formed.webm 63
ffmpeg -y -loglevel error -i $IN -vf "scale=1280:720:flags=lanczos" -an -c:v libx264 -preset slow -crf 26 -maxrate 1800k \
  -bufsize 3600k -g 48 -profile:v high -pix_fmt yuv420p -movflags +faststart out/how_yosemite_formed.mp4
python film.py still 53.02 1280 out/still.webp
ls -l out/small.webm out/how_yosemite_formed.webm out/how_yosemite_formed.mp4 out/still.webp
