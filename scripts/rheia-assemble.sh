#!/usr/bin/env bash
# Assemble a Rheia's Morning Show episode: intro song, then the episode.
#
# Usage: scripts/rheia-assemble.sh <raw-episode.mp3> <output.mp3>
# Run from the repo root.
#
# The intro plays IN FULL, then the episode starts. They never overlap.
# Do not use amix, acrossfade, or -shortest: those mash the intro on top
# of the opening line and butcher both. Concat only.
set -euo pipefail

RAW="$1"
OUT="$2"
INTRO="public/podcasts/rheia/intro.mp3"

ffmpeg -y -v error \
  -i "$INTRO" \
  -i "$RAW" \
  -filter_complex "[0:a][1:a]concat=n=2:v=0:a=1,dynaudnorm=f=150:g=21:p=0.95,loudnorm=I=-16:TP=-1.5:LRA=11[out]" \
  -map "[out]" -ar 44100 -b:a 128k "$OUT"

# Verify: output duration must equal intro + raw, give or take a second.
dur() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1"; }
INTRO_D=$(dur "$INTRO")
RAW_D=$(dur "$RAW")
OUT_D=$(dur "$OUT")
python3 - "$INTRO_D" "$RAW_D" "$OUT_D" <<'PY'
import sys
intro, raw, out = map(float, sys.argv[1:4])
expected = intro + raw
print(f"intro {intro:.1f}s + episode {raw:.1f}s = {expected:.1f}s expected, output {out:.1f}s")
if abs(out - expected) > 1.5:
    sys.exit("FAIL: durations do not add up. The intro and episode overlapped or got cut. Do not publish.")
print("duration check passed: intro and episode are back to back, no overlap")
PY

# Verify loudness lands near -16 LUFS.
ffmpeg -i "$OUT" -af loudnorm=print_format=json -f null - 2>&1 \
  | grep -E '"input_i"|"input_tp"'
echo "input_i should read about -16. Then add the feed item and push."
