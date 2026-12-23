#!/bin/bash
# stream iNaturalist open data, keep records in the Yosemite box only
set -o pipefail
S=https://inaturalist-open-data.s3.amazonaws.com
curl -s --retry 5 $S/observations.csv.gz | gzip -dc | mawk -F'\t' 'NR==1||($3>=37.45&&$3<=38.22&&$4>=-119.93&&$4<=-119.17)' > obs.tsv && echo obs-ok $(wc -l < obs.tsv) >> status

set -o pipefail
S=https://inaturalist-open-data.s3.amazonaws.com
curl -s --retry 5 $S/photos.csv.gz | gzip -dc | mawk -F'\t' 'NR==FNR{k[$1]=1;next} ($3 in k)' obs.tsv - > pho.tsv && echo pho-ok $(wc -l < pho.tsv) >> status

set -o pipefail
S=https://inaturalist-open-data.s3.amazonaws.com
curl -s --retry 5 $S/observations.csv.gz | gzip -dc | mawk -F'\t' 'NR==FNR{k[$1]=1;next} ($6 in k) && $7=="research" && $3>32 && $3<49 && $4>-125 && $4<-104' want.txt - > obs2.tsv && echo obs2-ok $(wc -l < obs2.tsv) >> status
curl -s --retry 5 $S/photos.csv.gz | gzip -dc | mawk -F'\t' 'NR==FNR{k[$1]=1;next} ($3 in k) && ($6=="CC0"||$6=="CC-BY"||$6=="PD")' obs2.tsv - > pho2.tsv && echo pho2-ok $(wc -l < pho2.tsv) >> status
