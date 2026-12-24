# Renders both pictures. Needs Python 3.13 with bpy 5.3, numpy, scipy, rasterio and pillow (pip install bpy ...).
# DEM_10M_TIF: heights of the park on 10 m squares (USGS 3DEP, 1/3 arc-second). Renders one at a time: each takes up to
# 11 GB of memory, 2 to 5 minutes on four cores.
python ../laser/dtm.py 261500 4173000 284500 4189000 5 dtm5.npy
python fetch_color.py
python step1_grids.py
python step2_block.py
python step3_ground.py
mkdir -p out
python block.py out/rock.png 1600 40 1 id
for s in t0 big t1 t2 t3; do python glacier.py $s x 1600 1 3 map; done
for s in now big t0 t1 t2 t3; do python glacier.py $s out/$s.png 1600 20 2; done
python pack.py
