#!/bin/bash
# Makes the data of the three Breeding Bird Survey pictures again, from the first download to data/d_bbs.json.
#   bash all.sh SURVEY_FOLDER HEIGHTS.tif PARK_BOUNDARY.geojson SEVERITY_2013.tif WORK_FOLDER
#
# SURVEY_FOLDER         the 2026 release of the survey (doi.org/10.5066/P144YU3S), unpacked as survey.py describes
# HEIGHTS.tif           heights of the park on 10 m squares, in meters (USGS 3DEP, 1/3 arc-second)
# PARK_BOUNDARY.geojson the National Park Service boundary
# SEVERITY_2013.tif     burn severity of 2013 for California (Monitoring Trends in Burn Severity, burnseverity.gov)
#
# roads.json holds the line and the 50 stops of each road in meters (UTM 11N), and the height of each stop in feet. The
# stops stand half a mile apart from the start point that the survey publishes. Seven lines come from the route map of the
# California Department of Fish and Wildlife (BIOS layer 60), the Tuolumne Grove road from Overture Maps (OpenStreetMap).
# The real stops may stand a little off.
#
# Needs Python 3.13:  pip install bpy numpy pandas scipy pillow rasterio geopandas
# About 5 minutes on four cores, most of it for the satellite images and the Blender picture.
set -e
cd "$(dirname "$0")"
survey=$1 heights=$2 park=$3 severity=$4 work=$5
mkdir -p "$work"
python strip.py roads.json "$heights" "$severity" "$work"
python ground.py roads.json "$park" "$work"
python block.py roads.json "$work" "$work"
python survey.py "$survey" roads.json "$work/strip.json" "$work/numbers.json"
python pack.py "$work/numbers.json" "$work/cloth.png" "$work/block.png" "$work/places.json" faces ../../data/d_bbs.json
# checks that only print: the table in the research notes, and whether the roads for comparison burned
python compare.py "$survey"
python compare.py "$survey" 2019
python check_roads.py roads.json
