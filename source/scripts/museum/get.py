"""Step 2. Fetch the chosen Smithsonian pictures at full size from the public bucket smithsonian-open-access."""

import subprocess, concurrent.futures as cf, os

B = "https://smithsonian-open-access.s3-us-west-2.amazonaws.com/media/"
L = dict(
    saam="""SAAM-1994.91.281_1 SAAM-1994.89.1_1 SAAM-1992.78_2 SAAM-1994.91.283_1 SAAM-2009.36.2_1 SAAM-1994.91.279_2 SAAM-1994.91.282_2 SAAM-1994.89.5_1 SAAM-2006.1.2_1 SAAM-2006.1.1_1 SAAM-1994.91.248_1 SAAM-1994.91.276_2 SAAM-2004.29.50_1 SAAM-2004.29.51_1 SAAM-1994.91.280_2 SAAM-1994.91.278_2 SAAM-1994.91.50_1 SAAM-1966.48.66_1 SAAM-1998.148_1""".split(),
    npg="NPG-NPG_65_79MuirS_d1 NPG-NPG_2007_92Muybridge-000001 NPG-S_NPG_2007_59_ext".split(),
    npm="NPM-0_242263_15919 NPM-2013_2019_1a".split(),
    chndm="CHSDM-CHP4098 CHSDM-BD66E0763AF42-000001 CHSDM-CHP4575 CHSDM-CHP4570 CHSDM-CHP4615 CHSDM-B1B54F1FE7212-000001 CHSDM-CHP4639 CHSDM-1C7012CBABD12-000001 CHSDM-5E7614C9378B2-000001 CHSDM-21728_02-000004".split(),
    nmaahc="NMAAHC-2014_37_7_16_001 NMAAHC-2014_37_7_16_002".split(),
    nmah=["NMAH-AHB2016q083563"],
)


def g(a):
    u, i = a
    for ext in (".jpg", ".tif"):
        o = f"img/{i}{ext}"
        if os.path.exists(o):
            return i, "have"
        r = subprocess.run(["curl", "-s", "-m", "60", "-f", "-o", o, B + u + "/" + i + ext])
        if r.returncode == 0 and os.path.getsize(o) > 1000:
            return i, os.path.getsize(o)
        if os.path.exists(o):
            os.remove(o)
    return i, "MISSING"


with cf.ThreadPoolExecutor(12) as ex:
    for r in ex.map(g, [(u, i) for u in L for i in L[u]]):
        print(*r)
