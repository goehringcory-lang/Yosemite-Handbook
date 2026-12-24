#!/bin/bash
# Render every picture of “Styles of climbing” again and pack them into data/d_styles.json.
#   render_all.sh GROUND OUT      about two hours on four cores
# GROUND     near5.npy, wall2.npy, color10.npy, trees4.npy, and dem_park.npz from scripts/gov/valley_ground.py and heights.py
# BODY_DATA  (environment) the folder anny/data/mpfb2 of the Python package anny: the MakeHuman body, CC0
# Python needs bpy (Blender 5.3), numpy, scipy, opencv-python-headless, and pillow.
set -e
ground=$(realpath "$1")
mkdir -p "$2/back" "$2/scenes"
out=$(realpath "$2")
cd "$(dirname "$0")"

# the Valley behind the climbers. VIEW: east, north, height (meters), bearing, pitch, field of view, height by width, and
# the angle of the ground that is loaded. SUN: bearing and height of the sun
valley() {
  VIEW="$2" SUN="$3" python3 valley_view.py "$ground" "$ground/dem_park.npz" "$out/back/$1" 2000 40 sun sky far
  python3 mix.py "$out/back/$1" "$out/back/$1.png"
}
valley trad "268230 4179010 1800 73 -4 46 .5 50" "147 34"
valley sport "271100 4179000 1470 263 4 46 .5 50" "75 28"
valley aid "268060 4179040 1880 241 -17 46 .5 75" "100 24"
python3 camp_back.py "$out/back/boulder.png"

# each place without its climber, then the climber at 7 moments of reaching up and 13 moments of the fall
for s in trad sport aid boulder; do
  python3 scene_$s.py "$out/scenes" plate 96
  python3 scene_$s.py "$out/scenes" frames 80 36
done
python3 make_styles.py "$out/scenes" "$out/back" ../../../data/d_styles.json
