#!/bin/bash
# One continuous H.264 encode per master (no stream-copy joins), fresh AAC from the mix, capped bitrate, 2 s keyframes.
cd "$(dirname "$0")"
enc() { set -- $1; [ -s "$4" ] && { echo "skip $4"; return; }
  ffmpeg -y -v error -f concat -safe 0 -i "$1" -i "$2" -map 0:v:0 -map 1:a:0 \
    -c:v libx264 -preset medium -crf 18 -maxrate 35M -bufsize 70M -profile:v high -level 5.1 -pix_fmt yuv420p \
    -g 60 -keyint_min 60 -sc_threshold 0 -bf 2 -threads 2 \
    -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
    -c:a aac -b:a 256k -ar 48000 -ac 2 -t "$3" -movflags +faststart "$4.tmp.mp4" && mv "$4.tmp.mp4" "$4" && echo "done $4"; }
export -f enc
cat jobs_fix.txt | xargs -P 2 -I{} bash -c 'enc "{}"'
echo FIX_DONE
