# Packs the tree ring record for the handbook: two bytes (percent of average) for each year, with its low and high limit.
import json, base64, zlib, sys, numpy as np
k = json.load(open(sys.argv[1]))
rows = np.array([k['merced'], k['mercedLow'], k['mercedHigh']], float).round().astype('<u2')
json.dump({'y0': k['y0'], 'n': rows.shape[1], 'average': k['mercedAverageAcreFeet'],
           'd': base64.b64encode(zlib.compress(rows.tobytes(), 9)).decode()}, open(sys.argv[2], 'w'), separators=(',', ':'))
print(rows.shape, rows.max(1))
