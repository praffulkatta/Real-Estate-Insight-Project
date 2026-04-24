"""
Base Data Analytics Pipeline
==============================
Reusable pipeline for real estate data analysis.
To add a new city: subclass CityPipeline, set CITY_NAME and CSV_PATH.
"""

import pandas as pd
import numpy as np
import json
import re
import io
import base64
import warnings
from pathlib import Path
from typing import Optional, List
import matplotlib
matplotlib.use("Agg")  # non-interactive backend
import matplotlib.pyplot as plt
import matplotlib.ticker as mticker
import seaborn as sns

warnings.filterwarnings("ignore")

# ── Shared plot style ──────────────────────────────────────────────────────────
PALETTE = ["#E63946", "#457B9D", "#1D3557", "#F4A261", "#2A9D8F", "#E9C46A",
           "#264653", "#A8DADC", "#F1FAEE", "#06D6A0"]

sns.set_theme(style="darkgrid", palette=PALETTE)
plt.rcParams.update({
    "figure.facecolor": "#0f1117",
    "axes.facecolor":   "#1a1d27",
    "axes.edgecolor":   "#2e3250",
    "grid.color":       "#2e3250",
    "text.color":       "#e0e0e0",
    "axes.labelcolor":  "#e0e0e0",
    "xtick.color":      "#9a9ab0",
    "ytick.color":      "#9a9ab0",
    "axes.titlecolor":  "#ffffff",
    "figure.dpi":       110,
})


def _fig_to_base64(fig) -> str:
    """Convert matplotlib figure → base64 PNG string."""
    buf = io.BytesIO()
    fig.savefig(buf, format="png", bbox_inches="tight", facecolor=fig.get_facecolor())
    buf.seek(0)
    encoded = base64.b64encode(buf.read()).decode("utf-8")
    plt.close(fig)
    return encoded


# ── Pipeline base class ────────────────────────────────────────────────────────
class CityPipeline:
    """
    Override these two attributes in each city subclass:
        CITY_NAME = "Pune"
        CSV_PATH  = Path(__file__).parent / "data" / "pune.csv"
    """
    CITY_NAME: str = "City"
    CSV_PATH:  Path = Path("data.csv")

    def __init__(self):
        self._raw: Optional[pd.DataFrame] = None
        self._df:  Optional[pd.DataFrame] = None

    def _coalesce_columns(self, df: pd.DataFrame, column_name: str) -> pd.DataFrame:
        matches = [col for col in df.columns if col == column_name]
        if len(matches) <= 1:
            return df

        merged = df.loc[:, matches].bfill(axis=1).iloc[:, 0]
        df = df.drop(columns=matches)
        df[column_name] = merged
        return df

    # ── 1. DATA COLLECTION ────────────────────────────────────────────────────
    def collect(self) -> pd.DataFrame:
        """Load CSV from disk."""
        csv_path = Path(self.CSV_PATH)
        if not csv_path.exists():
            fallback_path = csv_path.parent.parent / csv_path.name
            if fallback_path.exists():
                csv_path = fallback_path
        self._raw = pd.read_csv(csv_path)
        return self._raw

    # ── 2. DATA CLEANING ─────────────────────────────────────────────────────
    def clean(self) -> pd.DataFrame:
        df = self._raw.copy()

        # Normalise column names
        df.columns = [c.strip().lower().replace(" ", "_") for c in df.columns]

        # Rename to standard names (handles slight variations in headers)
        rename = {}
        for col in df.columns:
            if "area" in col:        rename[col] = "area"
            elif "segment" in col:   rename[col] = "segment"
            elif "price" in col and "sqft" in col: rename[col] = "price_per_sqft_raw"
            elif "trend" in col:     rename[col] = "trend_raw"
            elif "rent" in col:      rename[col] = "rental_yield_raw"
        df.rename(columns=rename, inplace=True)

        for column_name in ["area", "segment", "price_per_sqft_raw", "trend_raw", "rental_yield_raw"]:
            df = self._coalesce_columns(df, column_name)

        missing = [col for col in ["area", "segment", "price_per_sqft_raw"] if col not in df.columns]
        if missing:
            raise ValueError(f"CSV is missing required columns: {', '.join(missing)}")

        # Parse price_per_sqft → float
        def parse_price(val):
            if pd.isna(val):
                return np.nan
            s = str(val).replace("₹", "").replace(",", "").replace("/", " ").split()[0]
            s = re.sub(r"[^\d.]", "", s)
            return float(s) if s else np.nan

        df["price_per_sqft"] = df["price_per_sqft_raw"].apply(parse_price)

        # Parse trend % → float
        def parse_trend(val):
            if pd.isna(val):
                return np.nan
            s = str(val).strip()
            m = re.search(r"([\d.]+)\s*%", s)
            if m:
                return float(m.group(1))
            m = re.search(r"([\d.]+)", s)
            return float(m.group(1)) if m else np.nan

        df["trend_pct"] = df["trend_raw"].apply(parse_trend) if "trend_raw" in df.columns else np.nan

        # Parse rental yield → float
        def parse_yield(val):
            s = str(val).strip().upper()
            if s in ("NA", "NAN", "N/A", ""):
                return np.nan
            m = re.search(r"([\d.]+)", s)
            return float(m.group(1)) if m else np.nan

        df["rental_yield_pct"] = (
            df["rental_yield_raw"].apply(parse_yield)
            if "rental_yield_raw" in df.columns else np.nan
        )

        # Segment → uppercase
        df["segment"] = df["segment"].str.strip().str.upper()

        # Drop rows with no price
        df = df.dropna(subset=["price_per_sqft"]).reset_index(drop=True)

        self._df = df
        return df

    # ── 3. EDA ────────────────────────────────────────────────────────────────
    def eda_summary(self) -> dict:
        df = self._df
        total = len(df)
        segments = df["segment"].value_counts().to_dict()
        price_stats = df["price_per_sqft"].describe().round(2).to_dict()

        top5_expensive = (
            df.nlargest(5, "price_per_sqft")[["area", "price_per_sqft", "segment"]]
            .to_dict(orient="records")
        )
        top5_affordable = (
            df.nsmallest(5, "price_per_sqft")[["area", "price_per_sqft", "segment"]]
            .to_dict(orient="records")
        )
        top5_trend = (
            df.dropna(subset=["trend_pct"])
            .nlargest(5, "trend_pct")[["area", "trend_pct", "segment"]]
            .to_dict(orient="records")
        )

        return {
            "city": self.CITY_NAME,
            "total_areas": total,
            "segment_distribution": segments,
            "price_stats": price_stats,
            "top5_expensive": top5_expensive,
            "top5_affordable": top5_affordable,
            "top5_appreciation": top5_trend,
        }

    # ── 4. STATISTICAL ANALYSIS ───────────────────────────────────────────────
    def statistical_analysis(self) -> dict:
        df = self._df
        by_seg = (
            df.groupby("segment")["price_per_sqft"]
            .agg(["mean", "median", "std", "min", "max", "count"])
            .round(2)
            .rename(columns={"mean": "avg_price", "median": "median_price",
                             "std": "std_dev", "count": "areas"})
            .reset_index()
            .to_dict(orient="records")
        )

        # Correlation between price and trend
        sub = df.dropna(subset=["price_per_sqft", "trend_pct"])
        corr = round(float(sub["price_per_sqft"].corr(sub["trend_pct"])), 4) if len(sub) > 1 else None

        # Rental yield stats
        ry = df.dropna(subset=["rental_yield_pct"])
        rental_stats = ry["rental_yield_pct"].describe().round(2).to_dict() if len(ry) else {}

        return {
            "city": self.CITY_NAME,
            "by_segment": by_seg,
            "price_vs_trend_correlation": corr,
            "rental_yield_stats": rental_stats,
        }

    # ── 5. FEATURE ENGINEERING ────────────────────────────────────────────────
    def feature_engineering(self) -> List[dict]:
        df = self._df.copy()

        # Price tier
        q33 = df["price_per_sqft"].quantile(0.33)
        q66 = df["price_per_sqft"].quantile(0.66)
        def tier(p):
            if p <= q33:  return "Budget"
            elif p <= q66: return "Mid-Range"
            else:          return "Premium"
        df["price_tier"] = df["price_per_sqft"].apply(tier)

        # Value score: high appreciation + high yield = best value
        df["value_score"] = (
            df["trend_pct"].fillna(0) * 0.6 +
            df["rental_yield_pct"].fillna(0) * 0.4 * 10
        ).round(2)

        cols = ["area", "segment", "price_per_sqft", "trend_pct",
                "rental_yield_pct", "price_tier", "value_score"]
        return df[cols].sort_values("value_score", ascending=False).to_dict(orient="records")

    # ── 6. RUN FULL PIPELINE ─────────────────────────────────────────────────
    def run(self) -> dict:
        self.collect()
        self.clean()
        return {
            "eda":        self.eda_summary(),
            "stats":      self.statistical_analysis(),
            "engineered": self.feature_engineering(),
        }

    # =========================================================================
    # GRAPH GENERATORS  (each returns base64 PNG)
    # =========================================================================

    def graph_price_by_segment(self) -> str:
        df = self._df
        fig, ax = plt.subplots(figsize=(9, 5))
        order = df.groupby("segment")["price_per_sqft"].median().sort_values(ascending=False).index
        colors = {s: PALETTE[i % len(PALETTE)] for i, s in enumerate(order)}
        sns.boxplot(data=df, x="segment", y="price_per_sqft",
                    order=order, palette=colors, ax=ax, linewidth=1.2,
                    flierprops=dict(marker="o", color="#E63946", markersize=4))
        ax.set_title(f"{self.CITY_NAME} — Price Distribution by Segment", fontsize=14, pad=12)
        ax.set_xlabel("Segment"); ax.set_ylabel("Price (₹/sqft)")
        ax.yaxis.set_major_formatter(mticker.FuncFormatter(lambda x, _: f"₹{x:,.0f}"))
        fig.tight_layout()
        return _fig_to_base64(fig)

    def graph_top_expensive(self, n: int = 15) -> str:
        df = self._df.nlargest(n, "price_per_sqft").sort_values("price_per_sqft")
        fig, ax = plt.subplots(figsize=(10, 6))
        bars = ax.barh(df["area"], df["price_per_sqft"],
                       color=[PALETTE[i % len(PALETTE)] for i in range(len(df))],
                       edgecolor="none", height=0.6)
        for bar, val in zip(bars, df["price_per_sqft"]):
            ax.text(bar.get_width() + 100, bar.get_y() + bar.get_height() / 2,
                    f"₹{val:,.0f}", va="center", fontsize=8, color="#e0e0e0")
        ax.set_title(f"{self.CITY_NAME} — Top {n} Most Expensive Areas", fontsize=14, pad=12)
        ax.set_xlabel("Price (₹/sqft)")
        ax.xaxis.set_major_formatter(mticker.FuncFormatter(lambda x, _: f"₹{x:,.0f}"))
        fig.tight_layout()
        return _fig_to_base64(fig)

    def graph_top_affordable(self, n: int = 15) -> str:
        df = self._df.nsmallest(n, "price_per_sqft").sort_values("price_per_sqft", ascending=False)
        fig, ax = plt.subplots(figsize=(10, 6))
        bars = ax.barh(df["area"], df["price_per_sqft"],
                       color=["#2A9D8F"] * len(df), edgecolor="none", height=0.6)
        for bar, val in zip(bars, df["price_per_sqft"]):
            ax.text(bar.get_width() + 50, bar.get_y() + bar.get_height() / 2,
                    f"₹{val:,.0f}", va="center", fontsize=8, color="#e0e0e0")
        ax.set_title(f"{self.CITY_NAME} — Top {n} Most Affordable Areas", fontsize=14, pad=12)
        ax.set_xlabel("Price (₹/sqft)")
        ax.xaxis.set_major_formatter(mticker.FuncFormatter(lambda x, _: f"₹{x:,.0f}"))
        fig.tight_layout()
        return _fig_to_base64(fig)

    def graph_segment_avg_price(self) -> str:
        df = self._df
        seg_avg = df.groupby("segment")["price_per_sqft"].mean().sort_values(ascending=False)
        fig, ax = plt.subplots(figsize=(8, 5))
        bars = ax.bar(seg_avg.index, seg_avg.values,
                      color=PALETTE[:len(seg_avg)], edgecolor="none", width=0.5)
        for bar, val in zip(bars, seg_avg.values):
            ax.text(bar.get_x() + bar.get_width() / 2, bar.get_height() + 100,
                    f"₹{val:,.0f}", ha="center", fontsize=9, color="#e0e0e0")
        ax.set_title(f"{self.CITY_NAME} — Average Price per Segment", fontsize=14, pad=12)
        ax.set_ylabel("Avg Price (₹/sqft)")
        ax.yaxis.set_major_formatter(mticker.FuncFormatter(lambda x, _: f"₹{x:,.0f}"))
        fig.tight_layout()
        return _fig_to_base64(fig)

    def graph_price_distribution(self) -> str:
        df = self._df
        fig, ax = plt.subplots(figsize=(9, 5))
        ax.hist(df["price_per_sqft"], bins=25, color="#457B9D",
                edgecolor="#1D3557", alpha=0.85)
        ax.axvline(df["price_per_sqft"].mean(),   color="#E63946", lw=2, label="Mean")
        ax.axvline(df["price_per_sqft"].median(), color="#F4A261", lw=2, linestyle="--", label="Median")
        ax.set_title(f"{self.CITY_NAME} — Price Distribution Histogram", fontsize=14, pad=12)
        ax.set_xlabel("Price (₹/sqft)"); ax.set_ylabel("Number of Areas")
        ax.xaxis.set_major_formatter(mticker.FuncFormatter(lambda x, _: f"₹{x:,.0f}"))
        ax.legend()
        fig.tight_layout()
        return _fig_to_base64(fig)

    def graph_appreciation_ranking(self, n: int = 20) -> str:
        df = self._df.dropna(subset=["trend_pct"]).nlargest(n, "trend_pct").sort_values("trend_pct")
        if df.empty:
            return ""
        fig, ax = plt.subplots(figsize=(10, 7))
        colors = ["#E63946" if v >= df["trend_pct"].median() else "#457B9D"
                  for v in df["trend_pct"]]
        bars = ax.barh(df["area"], df["trend_pct"], color=colors, edgecolor="none", height=0.65)
        for bar, val in zip(bars, df["trend_pct"]):
            ax.text(bar.get_width() + 0.5, bar.get_y() + bar.get_height() / 2,
                    f"{val:.1f}%", va="center", fontsize=8, color="#e0e0e0")
        ax.set_title(f"{self.CITY_NAME} — Top {n} Areas by 10Y Appreciation", fontsize=14, pad=12)
        ax.set_xlabel("Appreciation (%)")
        fig.tight_layout()
        return _fig_to_base64(fig)

    def graph_rental_yield(self) -> str:
        df = self._df.dropna(subset=["rental_yield_pct"])
        if df.empty:
            return ""
        fig, ax = plt.subplots(figsize=(9, 5))
        seg_ry = df.groupby("segment")["rental_yield_pct"].mean().sort_values(ascending=False)
        bars = ax.bar(seg_ry.index, seg_ry.values, color=PALETTE[:len(seg_ry)],
                      edgecolor="none", width=0.5)
        for bar, val in zip(bars, seg_ry.values):
            ax.text(bar.get_x() + bar.get_width() / 2, bar.get_height() + 0.05,
                    f"{val:.2f}%", ha="center", fontsize=9, color="#e0e0e0")
        ax.set_title(f"{self.CITY_NAME} — Average Rental Yield by Segment", fontsize=14, pad=12)
        ax.set_ylabel("Rental Yield (%)")
        fig.tight_layout()
        return _fig_to_base64(fig)

    def graph_price_vs_appreciation(self) -> str:
        df = self._df.dropna(subset=["trend_pct"])
        if df.empty:
            return ""
        fig, ax = plt.subplots(figsize=(10, 6))
        segments = df["segment"].unique()
        seg_colors = {s: PALETTE[i % len(PALETTE)] for i, s in enumerate(segments)}
        for seg, grp in df.groupby("segment"):
            ax.scatter(grp["price_per_sqft"], grp["trend_pct"],
                       label=seg, color=seg_colors[seg], s=60, alpha=0.8, edgecolors="none")
        # Trend line
        m, b = np.polyfit(df["price_per_sqft"], df["trend_pct"], 1)
        x_line = np.linspace(df["price_per_sqft"].min(), df["price_per_sqft"].max(), 100)
        ax.plot(x_line, m * x_line + b, color="#ffffff", lw=1.5, linestyle="--", alpha=0.5, label="Trend")
        ax.set_title(f"{self.CITY_NAME} — Price vs 10Y Appreciation", fontsize=14, pad=12)
        ax.set_xlabel("Price (₹/sqft)"); ax.set_ylabel("10Y Appreciation (%)")
        ax.xaxis.set_major_formatter(mticker.FuncFormatter(lambda x, _: f"₹{x:,.0f}"))
        ax.legend(fontsize=8)
        fig.tight_layout()
        return _fig_to_base64(fig)

    def graph_segment_pie(self) -> str:
        df = self._df
        counts = df["segment"].value_counts()
        fig, ax = plt.subplots(figsize=(7, 7))
        wedges, texts, autotexts = ax.pie(
            counts.values, labels=counts.index,
            autopct="%1.1f%%", startangle=140,
            colors=PALETTE[:len(counts)],
            pctdistance=0.82,
            wedgeprops=dict(edgecolor="#0f1117", linewidth=2)
        )
        for t in texts + autotexts:
            t.set_color("#e0e0e0")
        ax.set_title(f"{self.CITY_NAME} — Area Count by Segment", fontsize=14, pad=12)
        fig.tight_layout()
        return _fig_to_base64(fig)

    def graph_value_score_top(self, n: int = 15) -> str:
        features = self.feature_engineering()
        df = pd.DataFrame(features).head(n).sort_values("value_score")
        if df.empty:
            return ""
        fig, ax = plt.subplots(figsize=(10, 6))
        bars = ax.barh(df["area"], df["value_score"],
                       color=["#06D6A0"] * len(df), edgecolor="none", height=0.65)
        for bar, val in zip(bars, df["value_score"]):
            ax.text(bar.get_width() + 0.3, bar.get_y() + bar.get_height() / 2,
                    f"{val:.1f}", va="center", fontsize=8, color="#e0e0e0")
        ax.set_title(f"{self.CITY_NAME} — Top {n} Areas by Value Score", fontsize=14, pad=12)
        ax.set_xlabel("Value Score (Appreciation × 0.6 + Yield × 0.4)")
        fig.tight_layout()
        return _fig_to_base64(fig)

    def graph_heatmap_price_segment(self) -> str:
        df = self._df.copy()
        df["price_tier"] = pd.qcut(df["price_per_sqft"], q=4,
                                   labels=["Q1 Budget", "Q2 Mid", "Q3 Upper", "Q4 Premium"],
                                   duplicates="drop")
        pivot = pd.crosstab(df["segment"], df["price_tier"])
        fig, ax = plt.subplots(figsize=(9, 5))
        sns.heatmap(pivot, annot=True, fmt="d", cmap="YlOrRd",
                    linewidths=0.5, linecolor="#1a1d27", ax=ax,
                    cbar_kws={"shrink": 0.7})
        ax.set_title(f"{self.CITY_NAME} — Segment × Price Tier Heatmap", fontsize=14, pad=12)
        fig.tight_layout()
        return _fig_to_base64(fig)

    def all_graphs(self) -> dict:
        """Return all graphs as base64 images."""
        return {
            "price_by_segment":    self.graph_price_by_segment(),
            "top_expensive":       self.graph_top_expensive(),
            "top_affordable":      self.graph_top_affordable(),
            "segment_avg_price":   self.graph_segment_avg_price(),
            "price_distribution":  self.graph_price_distribution(),
            "appreciation_rank":   self.graph_appreciation_ranking(),
            "rental_yield":        self.graph_rental_yield(),
            "price_vs_appreciation": self.graph_price_vs_appreciation(),
            "segment_pie":         self.graph_segment_pie(),
            "value_score_top":     self.graph_value_score_top(),
            "heatmap":             self.graph_heatmap_price_segment(),
        }
