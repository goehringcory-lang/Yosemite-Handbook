#!/bin/bash
# Makes the data of the eight pictures again, from the first download to the files in data/.
#   ./all.sh park_boundary.geojson tree_ring_table.csv WORK_FOLDER
# Needs Python 3.13:  pip install -r requirements.txt bpy
# The park boundary is the National Park Service boundary as GeoJSON. The tree ring table is the northern one of the study
# for the California Department of Water Resources (the address is in tree_rings.py). The two Blender pictures take about
# 25 minutes on four cores and up to 10 GB of memory, so nothing else should run beside them.
set -e
cd "$(dirname "$0")"
park=$1 table=$2 work=$3 to=../../data
mkdir -p "$work/tiles"
python lightning.py --park "$park" --out "$work"
python smoke.py --out "$work"
python earthquakes.py --park "$park" --out "$work"
python tree_rings.py "$table" --out "$work"
python burn_severity.py --out "$work"
python ground_heat.py --out "$work"
python climate.py --park "$park" --work "$work" --out "$work"
python night_lights.py --out "$work"
python heights.py "$work"
# four of them only have to be packed
cp "$work/g_storms.json" $to/d_storms.json
cp "$work/g_smoke.json" $to/d_smoke.json
python quake_pack.py "$work" "$work/g_quakes.json" $to/d_quakes.json
python rings_pack.py "$work/g_treerings.json" $to/d_rings.json
python heat_pack.py "$work/g_heat.json" "$park" $to/d_heat.json
python warm_pack.py "$work/g_climate.json" $to/d_warm.json
python night_pack.py "$work/g_nightlights.json" "$park" "$work/tiles" $to/d_nightlights.json
# the Dome Fire, rendered
python dome_color.py "$work"
python dome_ground.py "$work"
python dome_prep.py "$work" "$work/g_domefire.json"
python dome_render.py "$work" dome 1800 40 1 1 before after hard
python dome_pack.py "$work" dome $to/d_domefire.json
# Yosemite Valley, rendered, for the sky of two centuries
python valley_ground.py "$work"
python valley_render.py "$work" "$work/dem_park.npz" "$work/valley" 1800 96 sun sky
python valley_render.py "$work" "$work/dem_park.npz" "$work/valley" 1800 24 far
python valley_pack.py "$work/valley" $to/d_valley.json 1800 74 70
