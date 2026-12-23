"""Which kind of tree leads a patch of the 1997 vegetation map.

The map gives every patch a number (field PIFINAL). The first name of the forest type is the tree that leads it:
type 3050 is "Ponderosa Pine Woodland Alliance", so ponderosa pine leads. Numbers that are not here have no leading
tree: meadow, brush, rock, water and buildings.
"""

LEAD = {
    "canyon live oak": [1020, 1022, 1023, 1024, 1026, 1029, 1510],
    "interior live oak": [1043, 1530, 5041],
    "blue oak": [1520],
    "aspen": [2010, 2011, 2013, 2014, 2015, 2016],
    "black oak": [2020, 2021, 2022, 2025],
    "valley oak": [2040],
    "cottonwood": [2050, 2052],
    "white alder": [2520],
    "lodgepole": [3010, 3012, 3020, 3022, 3026, 3027, 3028, 3047, 3048, 3049],
    "ponderosa": [3050, 3053, 3060, 3066],
    "jeffrey": [3070, 3072, 3073, 3075, 3076, 3081, 3082, 3083, 3084, 3085],
    "gray pine": [3090, 3097],
    "knobcone": [3101, 3102, 3105],
    "pinyon": [3110, 3112, 3113],
    "western white pine": [3131, 4510],
    "whitebark": [3140, 3143, 3147, 3149],
    "limber pine": [3150],
    "douglas-fir": [4012, 4014, 4550],
    "sequoia": [4020, 4021],
    "mountain hemlock": [4035],
    "red fir": [4056, 4069, 4070],
    "white fir": [4085, 4520, 4530],
    "juniper": [4100, 4101, 4107],
    "incense-cedar": [4111],
}
NAMES = sorted(LEAD)
CODE_TO_TREE = {code: tree for tree, codes in LEAD.items() for code in codes}
