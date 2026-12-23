"""The borders of Yosemite in 1864, 1890, 1905, 1906 and today, as polygons in longitude and latitude.

Usage:  python3 -I borders.py PARK_BOUNDARY.geojson OUTPUT.geojson

Where each line comes from
  1864   The state park line printed on the USGS sheets Yosemite (1897) and Mt. Lyell (1901).
  1890   The township lines named in the act of October 1, 1890 (26 Stat. 650). Their places were read
         off the same two sheets and Dardanelles (1898), which print the park line, and Bridgeport (1911).
  1905   The act of February 7, 1905 (33 Stat. 702; 16 U.S.C. 46). It follows section lines on the west, the
         South Fork of the Merced on the south, and the watershed on the east and north, as the park still does.
  1906   The joint resolution of June 11, 1906 (34 Stat. 831), read off Yosemite (1909, reprinted 1929).
  today  PAD-US 4.1, U.S. Geological Survey.

The printed sheets are good to about 200 meters, which is less than two pixels on the map in the guide.
"""

import json
import sys

import pyproj
import shapely
from shapely.geometry import Point, Polygon, mapping, shape
from shapely.ops import nearest_points, unary_union

SQUARE_METERS_IN_A_SQUARE_MILE = 2589988.11
to_meters = pyproj.Transformer.from_crs("EPSG:4326", "EPSG:26911", always_xy=True).transform


def square_miles(polygon):
    return shapely.transform(polygon, to_meters, interleaved=False).area / SQUARE_METERS_IN_A_SQUARE_MILE


class Township:
    """Six miles by six, from its four corners. at(3, 2) is 3 miles east and 2 miles south of the northwest corner."""

    def __init__(self, nw, ne, sw, se):
        self.corners = nw, ne, sw, se

    def at(self, east, south):
        nw, ne, sw, se = self.corners
        u, v = east / 6, south / 6
        return tuple(
            (1 - v) * ((1 - u) * nw[i] + u * ne[i]) + v * ((1 - u) * sw[i] + u * se[i]) for i in (0, 1)
        )


T1S_R20E = Township((-119.8285, 37.8915), (-119.7194, 37.8902), (-119.8288, 37.7963), (-119.7194, 37.7953))
T2S_R19E = Township((-119.9285, 37.7955), (-119.8168, 37.7958), (-119.9285, 37.7090), (-119.8163, 37.7083))
T2S_R20E = Township((-119.8168, 37.7958), (-119.7070, 37.7950), (-119.8163, 37.7083), (-119.7064, 37.7069))

STATE_GRANT_VALLEY = [
    (-119.7045, 37.7330), (-119.6609, 37.7494), (-119.6153, 37.7652), (-119.5522, 37.7812), (-119.5007, 37.7695),
    (-119.4910, 37.7675), (-119.4945, 37.7565), (-119.5009, 37.7425), (-119.5073, 37.7232), (-119.5182, 37.7018),
    (-119.5758, 37.7084), (-119.6304, 37.6878), (-119.6736, 37.6875), (-119.6964, 37.7020),
]  # fmt: skip
STATE_GRANT_GROVE = [(-119.6230, 37.5217), (-119.5873, 37.5217), (-119.5833, 37.4926), (-119.6201, 37.4926)]

PARK_1890 = [
    (-119.9443, 38.0640), (-119.5010, 38.0633), (-119.3966, 38.0650), (-119.3966, 38.0579), (-119.2692, 38.0579),
    (-119.2703, 37.8948), (-119.1623, 37.8946), (-119.1618, 37.8072), (-119.1600, 37.7215), (-119.0482, 37.7215),
    (-119.0480, 37.5356), (-119.5011, 37.5358), (-119.9285, 37.5357), (-119.9288, 37.7955), (-119.9408, 37.7955),
    (-119.9414, 37.8800),
]  # fmt: skip

# the west side as the 1905 act gives it, from the middle of township 1 north down to the South Fork
WEST_SIDE_1905 = [
    (-119.8862, 37.8922),
    T1S_R20E.at(0, 0), T1S_R20E.at(0, 3), T1S_R20E.at(2, 3), T1S_R20E.at(2, 6), T2S_R20E.at(3, 0),
    T2S_R20E.at(3, 2), T2S_R20E.at(1, 2), T2S_R20E.at(1, 1.5), T2S_R20E.at(0, 1.5), T2S_R19E.at(6, 2),
    T2S_R19E.at(5, 2), T2S_R19E.at(5, 2.5), T2S_R19E.at(4, 2.5), T2S_R19E.at(4, 4), T2S_R19E.at(5.5, 4),
    T2S_R19E.at(5.5, 3.5), T2S_R19E.at(6, 3.5), T2S_R20E.at(0, 3), T2S_R20E.at(2, 3), T2S_R20E.at(2, 6),
    (-119.7605, 37.7075),
]  # fmt: skip
QUARTER_CORNER_21_22 = (-119.7604, 37.6560)  # township 3 south, range 20 east: where the 1906 line leaves the old one
SOUTH_1905 = [(-119.7600, 37.6212), (-119.7590, 37.6087)]
SOUTH_1906 = [
    (-119.7162, 37.6560), (-119.7162, 37.6433), (-119.7245, 37.6433), (-119.7245, 37.6291), (-119.6974, 37.6291),
    (-119.6968, 37.5857), (-119.6879, 37.5856), (-119.6879, 37.5712), (-119.6955, 37.5712), (-119.6964, 37.5640),
    (-119.6872, 37.5640), (-119.6873, 37.5508), (-119.6306, 37.5507), (-119.6306, 37.5440),
]  # fmt: skip
# the South Fork of the Merced, from the 1905 starting point up to the township line in range 23 east
SOUTH_FORK = [
    (-119.7590, 37.6087), (-119.7547, 37.6110), (-119.7445, 37.6113), (-119.7303, 37.6115), (-119.7206, 37.6063),
    (-119.7153, 37.6035), (-119.7141, 37.5986), (-119.7155, 37.5930), (-119.7127, 37.5881), (-119.7083, 37.5831),
    (-119.7063, 37.5740), (-119.7047, 37.5691), (-119.7021, 37.5641), (-119.6950, 37.5564), (-119.6897, 37.5529),
    (-119.6862, 37.5473), (-119.6774, 37.5444), (-119.6712, 37.5409), (-119.6668, 37.5388), (-119.6615, 37.5370),
    (-119.6544, 37.5367), (-119.6456, 37.5416), (-119.6385, 37.5444), (-119.6306, 37.5440), (-119.6270, 37.5430),
    (-119.6235, 37.5395), (-119.6156, 37.5364), (-119.6068, 37.5345), (-119.5979, 37.5327), (-119.5865, 37.5289),
    (-119.5803, 37.5310), (-119.5644, 37.5338), (-119.5547, 37.5359), (-119.5467, 37.5368), (-119.5361, 37.5351),
    (-119.5276, 37.5320), (-119.5185, 37.5351), (-119.5114, 37.5362), (-119.5010, 37.5358),
]  # fmt: skip
# the ground added south of the river in 1906: the Mariposa Grove and what lay between it and the park
GROVE_1906 = [
    (-119.6225, 37.5385), (-119.5785, 37.5312), (-119.5785, 37.5176), (-119.5833, 37.5176), (-119.5833, 37.4926),
    (-119.6201, 37.4926),
]  # fmt: skip


def along_ring(ring, start, end, through):
    """The part of a closed ring that runs from start to end past the point named through."""
    points = list(ring.coords)[:-1]

    def index(p):
        return min(range(len(points)), key=lambda i: Point(points[i]).distance(Point(p)))

    a, b, c = index(start), index(end), index(through)
    forward = [(a + i) % len(points) for i in range((b - a) % len(points) + 1)]
    if c not in forward:
        forward = [(a - i) % len(points) for i in range((a - b) % len(points) + 1)]
    return [points[i] for i in forward]


def main(boundary_file, output):
    features = json.load(open(boundary_file))["features"]
    today = next(shape(f["geometry"]) for f in features if f["properties"]["NAME"] == "Yosemite National Park")
    today = max(today.geoms, key=lambda g: g.area)
    ring = today.exterior
    northwest = (-119.8862, 37.93)
    southeast = nearest_points(ring, Point(-119.40, 37.5358))[0].coords[0]
    watershed = along_ring(ring, southeast, northwest, (-119.31, 38.0))

    upper_river = SOUTH_FORK[SOUTH_FORK.index((-119.6306, 37.5440)) :]
    park_1905 = Polygon(
        watershed + WEST_SIDE_1905 + [QUARTER_CORNER_21_22] + SOUTH_1905 + SOUTH_FORK[1:] + [southeast]
    ).buffer(0)
    park_1906 = Polygon(
        watershed + WEST_SIDE_1905 + [QUARTER_CORNER_21_22] + SOUTH_1906 + upper_river[1:] + [southeast]
    ).buffer(0)
    park_1906 = unary_union([park_1906, Polygon(GROVE_1906).buffer(0.0003)])

    shapes = {
        "1864": unary_union([Polygon(STATE_GRANT_VALLEY), Polygon(STATE_GRANT_GROVE)]),
        "1890": Polygon(PARK_1890),
        "1905": park_1905,
        "1906": park_1906,
        "today": today,
    }
    json.dump(
        {
            "type": "FeatureCollection",
            "features": [
                {"type": "Feature", "properties": {"year": k}, "geometry": mapping(v)} for k, v in shapes.items()
            ],
        },
        open(output, "w"),
    )
    for name, polygon in shapes.items():
        print(name, round(square_miles(polygon), 1), "square miles", polygon.geom_type)
    grant = shapes["1864"]
    print("valley grant", round(square_miles(Polygon(STATE_GRANT_VALLEY)), 1), "grove", round(square_miles(Polygon(STATE_GRANT_GROVE)), 1))
    print("cut in 1905", round(square_miles(shapes["1890"].difference(park_1905)), 1), "added", round(square_miles(park_1905.difference(shapes["1890"])), 1))
    print("cut in 1906", round(square_miles(park_1905.difference(park_1906)), 1), "added", round(square_miles(park_1906.difference(park_1905)), 1), "with the valley grant", round(square_miles(unary_union([grant, park_1906.difference(park_1905)])), 1))
    print("added since 1906", round(square_miles(today.difference(park_1906)), 1), "left out", round(square_miles(park_1906.difference(today)), 1))


if __name__ == "__main__":
    main(*sys.argv[1:3])
