"""Renders the whole film, piece by piece, at 1600 x 900. Finished pictures are skipped, so it can be stopped and started again.
python plan.py [WIDTH]
Pieces: scene, from second, to second, pictures per second (more where things move fast), samples per point."""

import subprocess, sys, os

PIECES = [
    ("slice", 0, 9, 6, 5),
    ("slice", 9, 15.5, 16, 5),
    ("slice", 15.5, 36, 8, 5),
    ("slice", 40.375, 66, 8, 5),
    ("slice", 66, 77, 6, 5),
    ("slice", 77, 85.5, 8, 5),
    ("crystals", 35, 41.5, 8, 5),
    ("valley", 83.75, 91.5, 8, 5),
    ("valley", 91.5, 121, 6, 3),
    ("valley", 121, 129.25, 8, 3),
    ("valley", 121, 127, 16, 3),
]
if __name__ == "__main__":
    W = sys.argv[1] if len(sys.argv) > 1 else "1600"
    for scene, a, b, fps, spp in PIECES:
        if os.path.exists("STOP"):
            break
        print("---", scene, a, b, fps, flush=True)
        subprocess.run([sys.executable, "run.py", scene, "raw_" + scene, W, str(spp), str(a), str(b), str(fps)])
