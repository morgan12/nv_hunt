"""
Pandas helpers for Nevada big game hunting data.

Each function here takes an already-filtered DataFrame and returns
plain Python (list/dict) that Flask can jsonify.
"""

from pathlib import Path

import pandas as pd

DATA_PATH = (
    Path(__file__).resolve().parent.parent
    / "data"
    / "nevada_big_game_hunt_data.csv"
)

# Columns the browse table shows. Add/remove names to change the table.
TABLE_COLUMNS = [
    "year",
    "Hunt",
    "Species",
    "Weapon",
    "Unit Group",
    "Season",
    "Residency",
    "Apps",
    "Quota",
    "Draw Rate",
    "Hunter Success",
    "Effort Days",
    "Demand",
]


def to_json_rows(df: pd.DataFrame) -> list[dict]:
    """DataFrame -> list of dicts. NaN becomes None so JSON stays valid."""
    clean = df.astype(object).where(pd.notnull(df), None)
    return clean.to_dict(orient="records")


def load_hunting_data() -> pd.DataFrame:
    df = pd.read_csv(DATA_PATH)
    df["Quota"] = pd.to_numeric(df["Quota"], errors="coerce").fillna(0).astype(int)
    df["year"] = pd.to_numeric(df["year"], errors="coerce")
    df["Species"] = df["Species"].astype(str).str.strip()
    df.loc[df["Species"].isin(["", "nan", "None"]), "Species"] = pd.NA
    return df

def load_precip_data() -> pd.DataFrame:
    precip_path = (
        Path(__file__).resolve().parent.parent
        / "data"
        / "ndow_unit_monthly_precip.csv"
    )
    df = pd.read_csv(precip_path)
    return df

def load_cover_data() -> pd.DataFrame:
    cover_path = (
        Path(__file__).resolve().parent.parent
        / "data"
        / "ndow_rap_vegetation_cover.csv"
    )
    df = pd.read_csv(cover_path)
    return df

def filter_hunting_data(df: pd.DataFrame, species=None, year=None) -> pd.DataFrame:
    if species:
        df = df[df["Species"] == species]
    if year not in (None, ""):
        df = df[df["year"] == int(year)]
    return df


def filter_options(df: pd.DataFrame) -> dict:
    species = sorted(s for s in df["Species"].dropna().unique().tolist() if s)
    years = sorted(int(y) for y in df["year"].dropna().unique().tolist())
    return {"species": species, "years": years}


def quotas_by_animal(df: pd.DataFrame) -> list[dict]:
    df = df.dropna(subset=["Species"])
    if df.empty:
        return []
    grouped = (
        df.groupby("Species")["Quota"]
        .sum()
        .sort_values(ascending=False)
        .reset_index()
    )
    grouped.columns = ["animal", "quota"]
    return to_json_rows(grouped)


def by_year_and_animal(df: pd.DataFrame, column: str, how: str = "sum") -> dict:
    """
    One line per species, one point per year.

    how: "sum" (quota tags) or "mean" (rates).
    """
    work = df.copy()
    work[column] = pd.to_numeric(work[column], errors="coerce")
    work = work.dropna(subset=["Species", "year", column])
    if work.empty:
        return {"years": [], "series": []}

    grouped = work.groupby(["year", "Species"])[column]
    values = grouped.sum() if how == "sum" else grouped.mean()
    pivot = values.unstack(fill_value=0).sort_index()

    # Biggest totals first so the legend is stable
    order = pivot.sum().sort_values(ascending=False).index.tolist()
    pivot = pivot[order]

    return {
        "years": [int(y) for y in pivot.index.tolist()],
        "series": [
            {
                "animal": str(animal),
                "values": [round(float(v), 4) for v in pivot[animal].tolist()],
            }
            for animal in order
        ],
    }


def success_by_weapon(df: pd.DataFrame) -> dict:
    work = df.copy()
    work["Effort Days"] = pd.to_numeric(work["Effort Days"], errors="coerce")
    work["Hunter Success"] = pd.to_numeric(work["Hunter Success"], errors="coerce")
    work["Weapon"] = work["Weapon"].astype(str).str.strip()
    work = work.dropna(subset=["Weapon", "Effort Days", "Hunter Success"])
    work = work[~work["Weapon"].isin(["", "nan", "None", "`"])]
    if work.empty:
        return {"series": []}
    group = work.groupby(["Weapon", "year"]).agg({"Effort Days": "median", "Hunter Success": "median"})
    piv = group.reset_index().pivot(index="Weapon", columns="year", values="Hunter Success").fillna(0)
    res = {
        "years": piv.columns.tolist(),
        "series": [
            {
                "weapon": getWeaponName(weapon),
                "values": [v for v in piv.loc[weapon].tolist()],
            }
            for weapon in piv.index.tolist()
        ],
    }
    return res

def precip_data(df: pd.DataFrame) -> dict:
    work = df.copy()
    work["precip_mm"] = pd.to_numeric(work["precip_mm"], errors="coerce")
    work = work.dropna(subset=["hunt_unit", "year_month", "precip_mm"])
    if work.empty:
        return {"years": [], "series": []}

    grouped = work.groupby(["year_month", "hunt_unit"])["precip_mm"].mean()
    pivot = grouped.unstack("hunt_unit").sort_index()

    res = {
        "years": pivot.index.tolist(),
        "series": [
            {
                "unit": str(unit),
                "values": [
                    None if pd.isna(value) else round(float(value), 4)
                    for value in pivot[unit].tolist()
                ],
            }
            for unit in pivot.columns.tolist()
        ],
    }

    print(res)
    return res

def cover_data(df: pd.DataFrame) -> dict:
    work = df.copy().where(df["hunt_unit"] == "011").dropna(subset=["year", "AFG", "PFG", "SHR", "TRE", "LTR", "BGR"]).sort_values(by=["year"])
    print(work)
    res = {
        "years": work["year"].unique().tolist(),
        "series": [
            {"cover":"AFG",
             "values": work["AFG"].tolist()},
            {"cover":"PFG",
             "values": work["PFG"].tolist()},
            {"cover":"SHR",
             "values": work["SHR"].tolist()},
            {"cover":"TRE",
             "values": work["TRE"].tolist()},
            {"cover":"LTR",
             "values": work["LTR"].tolist()},
            {"cover":"BGR",
             "values": work["BGR"].tolist()}
            ]}
    print("Cover Data:", res)
    return res

def getWeaponName(weapon: str) -> str:
    if weapon == "ALW": return "Any Legal Weapon"
    elif weapon == "AR": return "Archery"
    elif weapon == "M": return "Muzzleloader"
    elif weapon == "SWR": return "Seasonal Weapon Restriction"
    elif weapon == "SWR-Prmtve": return "Seasonal Weapon Restriction - Primitive"
    elif weapon == "WR": return "Weapon Restriction"
    else: return weapon

def hunting_table(df: pd.DataFrame) -> list[dict]:
    cols = [c for c in TABLE_COLUMNS if c in df.columns]
    return to_json_rows(df[cols])
