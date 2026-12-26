#!/bin/bash
# Builds the meadow, takes every picture of it, and packs them with the photographs into data/d_meadowpics.json.
#   render_all.sh OUT PHOTOS      about 45 minutes on four cores
# OUT        a folder for the scene (half a gigabyte) and the pictures
# PHOTOS     the folder "photos" that choose_photos.py wrote
# Python needs bpy (Blender 5.3), numpy, scikit-image, and pillow.
set -e
mkdir -p "$1"
out=$(realpath "$1")
photos=$(realpath "$2")
cd "$(dirname "$0")"
export PYTHONPATH=../../climbing/styles # kit3d.py and kit_np.py
export PYTHONHASHSEED=0                 # the same plants in the same places each time
python3 scene.py "$out/meadow.blend" fine

shot() {
  name=$1
  shift
  python3 shoot.py "$out/meadow.blend" "$out/P_$name.png" 100 "$@"
}
shot dry 80
shot wet 80 wet box=0,0.565,1,1 # only the lower part changes with the water
shot plants 72 at=0.10,0.15,1.5 hole=13
shot vole 72 at=0.76,0.02,0.75 hole=26
shot gopher 64 at=3.10,-0.08,0.95 hole=26
shot owl 72 at=2.14,0.93,1.7 hole=48
shot bugs 72 bugs=-0.55,0.20 hole=70
python3 ../pack_pictures.py "$out" "$photos" ../../../data/d_meadowpics.json
