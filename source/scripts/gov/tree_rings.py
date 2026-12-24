"""Eleven centuries of river flow, worked out from tree rings. Writes g_treerings.json.

Reads   the northern table of "Paleo-dendrochronological (tree-ring) hydroclimatic reconstructions for northern and southern
        California river basins", California Department of Water Resources. Download the CSV from data.cnra.ca.gov.
Usage   python tree_rings.py northern_table.csv --out ../data

The columns of the table: MRC is the Merced where it leaves the foothills, TLG the Tuolumne. The lower and upper columns hold the
middle half of the likely values for each year.
"""
import argparse

import pandas as pd

from common import write


def main():
    options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    options.add_argument("table")
    options.add_argument("--out", default="../data")
    o = options.parse_args()
    table = pd.read_csv(o.table, encoding="utf-8-sig", na_values=[-999])
    table.columns = [name.strip() for name in table.columns]
    table = table.set_index("Year")
    average = {river: table[f"{river}_Reconstruction_Flow_AF"].mean() for river in ("MRC", "TLG")}

    def percent(river, column):
        return (table[f"{river}_{column}_Flow_AF"] / average[river] * 100).round().astype(int).tolist()

    write(o.out, "g_treerings", {
        "y0": int(table.index[0]),
        "unit": f"percent of the {table.index[0]} to {table.index[-1]} average",
        "merced": percent("MRC", "Reconstruction"),
        "mercedLow": percent("MRC", "Lower_50_Percent"),
        "mercedHigh": percent("MRC", "Upper_50_Percent"),
        "tuolumne": percent("TLG", "Reconstruction"),
        "mercedAverageAcreFeet": int(average["MRC"]),
        "tuolumneAverageAcreFeet": int(average["TLG"]),
    })


if __name__ == "__main__":
    main()
