#!/bin/sh
# Finds openly licensed photographs of meadow insects and plants in the iNaturalist Open Dataset.
#     sh find_photos.sh FOLDER
# Reads the two large tables as streams (observations 14 GB, photos 21 GB) and keeps only what choose_photos.py needs:
# research grade observations of the wanted kinds in western North America, and their photographs under CC0 or CC BY that
# are at least 1,000 pixels wide. Takes about 20 minutes. Needs curl, mawk, and what choose_photos.py needs.
set -e
to=${1:?a folder}
here=$(dirname "$0")
mkdir -p "$to"
from=https://inaturalist-open-data.s3.amazonaws.com
get() { curl -sSf --retry 3 "$from/$1.csv.gz"; }
get taxa >"$to/taxa.csv.gz"
get observers >"$to/observers.csv.gz"
python3 "$here/choose_photos.py" kinds "$to"
get observations | zcat | mawk -F'\t' '
    NR == FNR { kind[$1] = $2 "\t" $3; next }
    $7 == "research" && ($6 in kind) && $3 >= 32 && $3 <= 60 && $4 >= -140 && $4 <= -103 {
        print $1 "\t" kind[$6] "\t" $2 "\t" $3 "\t" $4 "\t" $5 "\t" $8
    }' "$to/ids.tsv" - >"$to/ids_all.tsv"
get photos | zcat | mawk -F'\t' '
    NR == FNR { wanted[$1] = 1; next }
    ($3 in wanted) && ($6 == "CC0" || $6 == "CC-BY" || $6 == "PD") && $7 >= 1000' "$to/ids_all.tsv" - >"$to/photos.tsv"
