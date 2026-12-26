# The 3D meadow

A wetland cut open like a cake, 25 feet wide and 4 feet deep. One scene in Blender gives the whole picture with low and with high
water, and five close views from the same camera. The close views fit exactly over the whole picture, so the page can fly in.

| File | What it does |
|---|---|
| `render_all.sh` | Everything in the right order, about 45 minutes on four cores |
| `scene.py` | Builds the meadow and saves it. The tables at its top say how much ground each plant covers |
| `shoot.py` | Takes one picture: light, water level, close views |
| `plants.py` | 17 kinds of plants, blade by blade |
| `beasts.py`, `bugs.py` | Great gray owl, montane vole, and mountain pocket gopher with feathers and fur; leafhoppers, planthopper, fly, and spider |
| `land.py`, `far.py`, `things.py`, `mats.py` | Soil and water; forest, ridge, and sky; wells, stump, nest, and tunnel; materials |

`kit3d.py` and `kit_np.py` come from `scripts/climbing/styles/`. Plants and animals stand alone as functions and can be used in other
scenes: `mats.place(mats.build('holm', plants.holm(1)), (0, 0, 0), 0, 1, (0, 0))` plants a clump of Holm's sedge.

## What is real and what is not

- Real: the two soil cores (depth, layers, and the crew's soil colors), the height of the water at both wells, the share of ground of
  each plant (rounded, from the plots at the two wells), and the size of plants and animals.
- The ground right of the cut's middle has no recorded color below 27 inches. Its brown is a guess.
- Made up: the shape of the land, the pool, the forest, and the ridge. The place does not exist. In life the two wells stand farther
  apart, the flowers do not all open in the same week, and an owl, a vole, and a gopher do not sit for one portrait.
- Charcoal, wood, and stones in the cut stand for finds in other cores. Runway, nest, tunnel, and mound follow Grinnell and Storer 1924.
- The light has two suns, one for the meadow and one for the cut, which would lie in the shade.
- The insects stand 2 inches in front of the cut and are shown about 160 times larger than in the whole picture.
