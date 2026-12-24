# The 3D pictures of “Styles of climbing”

Four scenes in Blender: bouldering, sport, traditional, and aid climbing. The page (`app/src/climbing/styles.js`) shows each place without its climber and puts the climber over it, moment by moment.

| File | What it does |
|---|---|
| `render_all.sh` | Everything in the right order, about two hours on four cores |
| `make_styles.py` | Packs the renderings into `data/d_styles.json`. Its text explains the file |
| `scene_boulder.py`, `scene_sport.py`, `scene_trad.py`, `scene_aid.py` | One scene each: rock, gear, climber, light, camera, and the places that the page points at. `scene_trad.py OUT test 40 12 c0 f6` renders two moments small and fast |
| `stage.py` | What the scenes share: hands and feet on the rock, the rope, gear on the harness, falling and hanging |
| `climber.py`, `human.py` | The figures: a body, clothes, shoes, helmet, harness. Limbs are placed by naming where hands and feet go |
| `gear.py`, `rock.py`, `kit3d.py`, `kit_np.py` | Carabiners, cams, nuts, bolts, ladders, and pads; granite with cracks and edges; small helpers |
| `valley_view.py`, `mix.py` | The Valley behind the climbers, seen from any place. A version of `scripts/gov/valley_render.py` with a free camera |
| `camp_back.py` | The forest behind the boulder |

## What is real and what is not

- The climbers are made-up figures, not portraits. The body is the MakeHuman base mesh (CC0).
- The cliffs in front are made up. They show the kind of rock each style needs: a crack, a face without cracks, a boulder.
- The Valley behind three of them is real ground: USGS 3DEP airborne laser survey (2019), colors from a Sentinel-2 satellite image (July 2025), and tree heights from the canopy map of Meta and World Resources Institute. Rock tones and light are artistic.
- The lengths of the falls are measured in the scenes, from hip to hip. In life they depend on slack, rope stretch, and the belayer.
