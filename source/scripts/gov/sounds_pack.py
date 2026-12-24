"""The recordings for "Listen to the park": python sounds_pack.py PLAN.json FOLDER_WITH_THE_MP3_FILES OUT.json
PLAN: [{"k": short name, "file": "x.mp3", "name": "Canyon wren", "latin": "Catherpes mexicanus", "line": where and by whom,
        "steady": 1 for water, thunder, engines and falling rock, "from": second, "long": seconds}]
Without "from" the liveliest part of the recording is taken. The sounds are in the public domain (National Park Service).
"""

import base64
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

RATE, LONG = 44100, 18


def read(path, low):
    """The recording as numbers. The rumble of wind below `low` hertz is taken out: nobody hears it, and it would decide
    how loud the rest may be."""
    raw = subprocess.run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-nostdin",
            "-i",
            str(path),
            "-af",
            f"highpass=f={low},highpass=f={low}",
            "-ac",
            "1",
            "-ar",
            str(RATE),
            "-f",
            "f32le",
            "-",
        ],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(raw, "<f4").copy()


def lively(a, long):
    """The start of the window with the most ups and downs in its loudness above 300 hertz."""
    step = RATE // 10
    n = len(a) // step
    if n / 10 <= long:
        return 0.0
    w = a[: n * step].reshape(n, step) * np.hanning(step)
    s = np.abs(np.fft.rfft(w, axis=1)) ** 2
    e = np.log10(s[:, 30:1100].max(1) + 1e-9)
    e = np.clip(e - np.percentile(e, 30), 0, None)
    k = int(long * 10)
    c = np.concatenate([[0], np.cumsum(e)])
    return int(np.argmax(c[k:] - c[:-k])) / 10


def main(plan, folder, out):
    res = []
    for p in json.load(open(plan)):
        a = read(Path(folder) / p["file"], 35 if p.get("steady") else 110)
        long = min(p.get("long", LONG), len(a) / RATE)
        start = p["from"] if "from" in p else lively(a, long)
        b = a[int(start * RATE) : int((start + long) * RATE)]
        b -= b.mean()
        # as loud as the others: by the loudest moments, and never beyond the limit
        rms = np.sqrt(np.convolve(b**2, np.ones(RATE // 5) / (RATE // 5), "same"))
        b *= min(0.16 / (np.percentile(rms, 95) + 1e-9), 0.95 / (np.abs(b).max() + 1e-9))
        n = min(len(b) // 4, int(0.35 * RATE))
        ramp = 0.5 - 0.5 * np.cos(np.pi * np.arange(n) / n)
        b[:n] *= ramp
        b[-n:] *= ramp[::-1]
        mp3 = subprocess.run(
            [
                "ffmpeg",
                "-v",
                "error",
                "-f",
                "f32le",
                "-ar",
                str(RATE),
                "-ac",
                "1",
                "-i",
                "-",
                "-map_metadata",
                "-1",
                "-c:a",
                "libmp3lame",
                "-q:a",
                "6",
                "-f",
                "mp3",
                "-",
            ],
            input=b.astype("<f4").tobytes(),
            capture_output=True,
            check=True,
        ).stdout
        print(
            f"{p['name']:28} {len(a) / RATE:6.1f} s, from {start:5.1f} for {len(b) / RATE:4.1f} s, {len(mp3) // 1000} kB"
        )
        one = {k: p[k] for k in ("k", "name", "latin", "line", "photo") if k in p}
        sound = "data:audio/mpeg;base64," + base64.b64encode(mp3).decode()  # a file of its own on the website
        res.append({**one, "steady": p.get("steady", 0), "a": sound})
    json.dump({"list": res}, open(out, "w"), separators=(",", ":"), ensure_ascii=False)
    print(len(res), "sounds,", Path(out).stat().st_size // 1000, "kB")


if __name__ == "__main__":
    main(*sys.argv[1:4])
