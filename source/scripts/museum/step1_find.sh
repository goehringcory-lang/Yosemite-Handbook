#!/bin/bash
# keep only Smithsonian open-access records that mention Yosemite
u=$1; f=$2; S=https://smithsonian-open-access.s3-us-west-2.amazonaws.com
curl -s --retry 4 "$S/metadata/edan/$u/$f.txt" | LC_ALL=C grep -i yosemite > hits/$u.$f 2>/dev/null; [ -s hits/$u.$f ] || rm -f hits/$u.$f
