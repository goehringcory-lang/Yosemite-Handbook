// Two cliffs, made from the laser scan of 2019 (see scripts/firefall/make_walls.py): Glacier Point and the east side of
// El Capitan. The relief is grey. The scenes color it with the light of the hour.
import { img, LZ, once } from '../data.js';

const sheet = (w, h) => {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  return [cv, cv.getContext('2d')];
};

const loaded = {};
// { w, h, relief: a canvas with the rock and nothing where the sky is, and what the data file says about the picture }
export function wall(key) {
  return (loaded[key] ||= once(async () => {
    const data = LZ('walls')[key],
      [relief, x] = sheet(data.w, data.h);
    x.beginPath();
    x.moveTo(0, data.h);
    data.sky.forEach((row, column) => x.lineTo(column + 0.5, row + 0.5));
    x.lineTo(data.w, data.h);
    x.clip();
    x.drawImage(await img(data.img), 0, 0);
    return { ...data, relief };
  }))();
}

// the rock in light of one color. With near = [across, down, radius] only the rock around a point is lit.
export function lit(rock, color, near) {
  const [cv, x] = sheet(rock.w, rock.h);
  x.drawImage(rock.relief, 0, 0);
  x.globalCompositeOperation = 'multiply';
  x.fillStyle = color;
  x.fillRect(0, 0, rock.w, rock.h);
  x.globalCompositeOperation = 'destination-in';
  x.drawImage(rock.relief, 0, 0);
  if (near) {
    const [a, b, r] = near,
      fade = x.createRadialGradient(a, b, r * 0.04, a, b, r);
    fade.addColorStop(0, '#000');
    fade.addColorStop(0.35, 'rgba(0,0,0,.45)');
    fade.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = fade;
    x.fillRect(0, 0, rock.w, rock.h);
  }
  return cv;
}

// a color between the colors of a list [[at, [r, g, b]], ...]
export function mix(list, v) {
  let i = 1;
  while (i < list.length - 1 && v > list[i][0]) i++;
  const [a, from] = list[i - 1],
    [b, to] = list[i],
    k = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return `rgb(${from.map((c, j) => Math.round(c + (to[j] - c) * k)).join(',')})`;
}
