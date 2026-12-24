#!/bin/sh
# Copies the two tables of the iNaturalist Open Dataset that build_data.py needs into the folder named first.
# observations.csv.gz is about 14 GB. It is read as a stream, and only rows around Yosemite are kept.
set -e
to=${1:?a folder}
mkdir -p "$to"
from=https://inaturalist-open-data.s3.amazonaws.com
curl -sSf "$from/taxa.csv.gz" -o "$to/taxa.csv.gz"
tab=$(printf '\t')
curl -sSf "$from/observations.csv.gz" | zcat | LC_ALL=C grep -E "$tab(37\.[4-9]|38\.[0-3])[0-9]*$tab-(119|120)\." >"$to/sierra.tsv"
