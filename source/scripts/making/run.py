"""Renders a stretch of the film and skips what is already there.  python run.py SCENE OUT WIDTH SAMPLES FROM TO FPS [raw]
SCENE: slice, valley, or crystals. Stop it at any time and start it again."""

import os, sys, time, importlib
import kit

scene, out, W, spp, a, b, fps = (
    sys.argv[1],
    sys.argv[2],
    int(sys.argv[3]),
    int(sys.argv[4]),
    float(sys.argv[5]),
    float(sys.argv[6]),
    float(sys.argv[7]),
)
raw = "raw" in sys.argv
os.makedirs(out, exist_ok=True)
T = [i / fps for i in range(int(round(a * fps)), int(round(b * fps)))]
T = [t for t in T if not os.path.exists(f"{out}/{t:07.3f}.exr")]
if not T:
    print("nothing left to do")
    sys.exit()
m = importlib.import_module(scene)
w = {"slice": "Slice", "valley": "Valley", "crystals": "Crystals"}[scene]
w = getattr(m, w)()
sc = kit.setup(W, round(W * 9 / 16), spp, black=scene == "slice")
c = sc.cycles
c.denoising_quality = "FAST" if raw else "BALANCED"
if raw:
    c.use_denoising = False
t0 = time.time()
for i, t in enumerate(T):
    if os.path.exists("STOP"):
        print("stopped")
        break
    w.frame(t)
    kit.picture(f"{out}/part_{scene}.exr")
    os.replace(f"{out}/part_{scene}.exr", f"{out}/{t:07.3f}.exr")
    if i % 10 == 0:
        print(f"{t:.2f} s  {i + 1} of {len(T)}  {(time.time() - t0) / (i + 1):.1f} s each", flush=True)
print("done", len(T), round(time.time() - t0))
