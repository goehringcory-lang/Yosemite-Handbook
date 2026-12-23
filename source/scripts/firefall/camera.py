"""A camera for the bare ground: what stands behind every point of a picture.

The picture plane is upright, as in an old view camera with a raised lens, so that vertical cliffs stay vertical.
"""

import math

import numpy as np

EYE = 1.7  # metres above the ground


class Camera:
    def __init__(self, ground, place, direction, left, right, bottom, top, scale):
        """place: east, north. direction: the middle of the picture, in degrees from true north.

        left, right, bottom, top: the picture's edges, in parts of the distance to the wall. scale: pixels for one part.
        """
        from ground import turn_of_the_grid

        self.ground, self.place = ground, place
        self.eye = float(ground(np.array([place[0]], float), np.array([place[1]], float))[0]) + EYE
        angle = math.radians(direction - turn_of_the_grid(*place))
        self.forward = np.array([math.sin(angle), math.cos(angle)])
        self.side = np.array([math.cos(angle), -math.sin(angle)])
        self.box = (left, right, bottom, top)
        self.width, self.height = round((right - left) * scale), round((top - bottom) * scale)
        self.across = left + (np.arange(self.width) + 0.5) / self.width * (right - left)
        self.up = top - (np.arange(self.height) + 0.5) / self.height * (top - bottom)

    def look(self, far=7000):
        """East, north and height of the ground behind every pixel; not-a-number for the sky."""
        steps = np.concatenate([np.arange(3, 1500, 1.0), np.arange(1500, far, 4.0)])
        picture = np.full((self.height, self.width, 3), np.nan, "f4")
        for column, across in enumerate(self.across):
            way = self.forward + across * self.side
            z = self.ground(self.place[0] + steps * way[0], self.place[1] + steps * way[1])
            slope = (z - self.eye) / steps
            seen = np.maximum.accumulate(slope)
            i = np.searchsorted(seen, self.up)
            sky = i >= len(steps)
            i = np.clip(i, 1, len(steps) - 1)
            rise = slope[i] - slope[i - 1]
            part = np.clip((self.up - slope[i - 1]) / np.where(np.abs(rise) > 1e-9, rise, 1), 0, 1)
            away = steps[i - 1] + part * (steps[i] - steps[i - 1])
            points = np.stack(
                [self.place[0] + away * way[0], self.place[1] + away * way[1], self.eye + self.up * away], 1
            )
            points[sky] = np.nan
            picture[:, column] = points
        return picture

    def where(self, east, north, z):
        """The place of a point in the picture: across and down, in pixels."""
        away = np.array([east - self.place[0], north - self.place[1]])
        depth = away @ self.forward
        left, right, bottom, top = self.box
        a = (away @ self.side) / depth
        b = (z - self.eye) / depth
        return (a - left) / (right - left) * self.width, (top - b) / (top - bottom) * self.height


def normals(picture):
    """The direction in which the ground faces, for every pixel."""
    across, down = np.gradient(picture, axis=1), np.gradient(picture, axis=0)
    n = np.cross(down, across)
    return n / (np.linalg.norm(n, axis=2, keepdims=True) + 1e-9)


def skyline(picture):
    """For every column: the first row with ground in it."""
    ground = ~np.isnan(picture[..., 2])
    return np.where(ground.any(0), ground.argmax(0), picture.shape[0]).tolist()
