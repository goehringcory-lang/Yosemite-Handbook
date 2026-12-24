"""Pack laser points into few bytes: the points become the leaves of an octree, and only the tree is written, level by level,
one byte for each branch that is not empty (which of its eight parts hold points). The browser unpacks it in app/src/gov/points.js.
"""

import base64
import zlib

import numpy as np


def spread(v):
    """Put two empty bits between the bits of a number of up to 21 bits."""
    v = v.astype("u8")
    for shift, mask in (
        (32, 0x1F00000000FFFF),
        (16, 0x1F0000FF0000FF),
        (8, 0x100F00F00F00F00F),
        (4, 0x10C30C30C30C30C3),
        (2, 0x1249249249249249),
    ):
        v = (v | (v << np.uint64(shift))) & np.uint64(mask)
    return v


def keys(cells):
    return spread(cells[:, 0]) | (spread(cells[:, 1]) << np.uint64(1)) | (spread(cells[:, 2]) << np.uint64(2))


def pack(xyz, cell, levels):
    """xyz in meters from the corner of a cube with sides of cell * 2**levels meters. Points in one cell become one."""
    q = np.floor(xyz / cell).astype("i8")
    if q.min() < 0 or q.max() >= 1 << levels:
        raise ValueError(f"points outside of the cube: {q.min()} to {q.max()}")
    k = np.unique(keys(q))
    out = []
    for up in range(levels):  # from the leaves to the root
        parent = k >> np.uint64(3)
        first = np.r_[True, parent[1:] != parent[:-1]]
        mask = np.add.reduceat((1 << (k & np.uint64(7)).astype("i8")), np.nonzero(first)[0])
        out.append(mask.astype("u1").tobytes())
        k = parent[first]
    raw = b"".join(reversed(out))
    return base64.b64encode(zlib.compress(raw, 9)).decode(), len(np.unique(keys(q)))


def order(xyz, cell):
    """The order in which the browser gets the points of pack() back."""
    _, first = np.unique(keys(np.floor(xyz / cell).astype("i8")), return_index=True)
    return first


def thin(xyz, cell):
    """One point for every cell: the first in the list."""
    _, first = np.unique(keys(np.floor((xyz - xyz.min(0)) / cell).astype("i8")), return_index=True)
    return np.sort(first)
