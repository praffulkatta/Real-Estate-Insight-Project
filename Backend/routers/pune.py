"""
FastAPI Router — Pune Real Estate Analytics
=============================================
Mount this in your main.py:
    from routers.pune import router as pune_router
    app.include_router(pune_router)

All endpoints are prefixed with /pune
"""

from fastapi import APIRouter, HTTPException, UploadFile, File, Query, Body
from fastapi.responses import JSONResponse
import pandas as pd
import numpy as np
import shutil
from pathlib import Path
from typing import Optional

# ── Make sure pipeline package is importable ──────────────────────────────────
try:
    from pipeline.pune_pipeline import PunePipeline
except ModuleNotFoundError:
    from ..pipeline.pune_pipeline import PunePipeline

router = APIRouter(prefix="/pune", tags=["Pune Real Estate"])

# ── Cached pipeline instance (loaded once per process) ───────────────────────
_pipeline: Optional[PunePipeline] = None


def sanitize_records(records):
    """Convert pandas NaN values to JSON-safe None."""
    return pd.DataFrame(records).replace({np.nan: None}).to_dict(orient="records")


def get_pipeline() -> PunePipeline:
    global _pipeline
    if _pipeline is None:
        _pipeline = PunePipeline()
        _pipeline.collect()
        _pipeline.clean()
    return _pipeline


def reset_pipeline():
    """Force reload — call after uploading new CSV."""
    global _pipeline
    _pipeline = None


# =============================================================================
# ENDPOINTS
# =============================================================================

@router.get("/")
def city_info():
    """Basic info about the Pune pipeline."""
    return {
        "city": "Pune",
        "description": "Real estate analytics for Pune areas",
        "endpoints": [
            "/pune/summary",
            "/pune/stats",
            "/pune/areas",
            "/pune/graphs/all",
            "/pune/graphs/{graph_name}",
            "/pune/search",
            "/pune/upload-csv",
        ]
    }


# ── 1. EDA SUMMARY ────────────────────────────────────────────────────────────
@router.get("/summary")
def eda_summary():
    """
    Returns EDA summary:
    - total areas, segment distribution
    - price stats (min, max, mean, median)
    - top 5 expensive, affordable, highest appreciation
    """
    try:
        pipe = get_pipeline()
        return JSONResponse(content=pipe.eda_summary())
    except FileNotFoundError:
        raise HTTPException(404, detail="Pune CSV not found. Upload it via POST /pune/upload-csv")
    except Exception as e:
        raise HTTPException(500, detail=str(e))


# ── 2. STATISTICAL ANALYSIS ───────────────────────────────────────────────────
@router.get("/stats")
def statistical_analysis():
    """
    Returns statistical analysis:
    - avg, median, std by segment
    - price vs appreciation correlation
    - rental yield stats
    """
    try:
        pipe = get_pipeline()
        return JSONResponse(content=pipe.statistical_analysis())
    except FileNotFoundError:
        raise HTTPException(404, detail="Pune CSV not found.")
    except Exception as e:
        raise HTTPException(500, detail=str(e))


# ── 3. ALL AREAS (with feature engineering) ───────────────────────────────────
@router.get("/areas")
def all_areas(
    segment: str = Query(None, description="Filter by segment e.g. PREMIUM, AFFORDABLE"),
    sort_by: str = Query("value_score", description="Sort by: price_per_sqft | trend_pct | rental_yield_pct | value_score"),
    order: str = Query("desc", description="asc | desc"),
    limit: int = Query(100, ge=1, le=500),
):
    """
    Returns all areas with engineered features.
    Supports filtering by segment and sorting.
    """
    try:
        pipe = get_pipeline()
        records = pipe.feature_engineering()
        df = pd.DataFrame(records)

        if segment:
            df = df[df["segment"].str.upper() == segment.upper()]

        ascending = order.lower() == "asc"
        if sort_by in df.columns:
            df = df.sort_values(sort_by, ascending=ascending, na_position="last")

        return JSONResponse(content={
            "city": "Pune",
            "total": len(df),
            "areas": sanitize_records(df.head(limit).to_dict(orient="records"))
        })
    except Exception as e:
        raise HTTPException(500, detail=str(e))


# ── 4. SEARCH AREAS ───────────────────────────────────────────────────────────
@router.get("/search")
def search_areas(q: str = Query(..., description="Area name to search (partial match)")):
    """Search for specific area by name."""
    try:
        pipe = get_pipeline()
        records = pipe.feature_engineering()
        df = pd.DataFrame(records)
        results = df[df["area"].str.contains(q, case=False, na=False)]
        return JSONResponse(content={
            "query": q,
            "results": sanitize_records(results.to_dict(orient="records"))
        })
    except Exception as e:
        raise HTTPException(500, detail=str(e))


@router.post("/recommend")
def recommend_areas(payload: dict = Body(default={})):
    try:
        pipe = get_pipeline()
        result = pipe.recommend_areas(
            goal=payload.get("goal", "self_use"),
            max_price_per_sqft=payload.get("max_price_per_sqft"),
            segment_preference=payload.get("segment_preference"),
            risk_appetite=payload.get("risk_appetite", "medium"),
            limit=payload.get("limit", 8),
        )
        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(500, detail=str(e))


# ── 5. ALL GRAPHS ─────────────────────────────────────────────────────────────
@router.get("/graphs/all")
def all_graphs():
    """
    Returns ALL graphs as base64 PNG images.
    Keys: price_by_segment, top_expensive, top_affordable,
          segment_avg_price, price_distribution, appreciation_rank,
          rental_yield, price_vs_appreciation, segment_pie,
          value_score_top, heatmap
    """
    try:
        pipe = get_pipeline()
        graphs = pipe.all_graphs()
        # Remove empty strings (graphs with no data)
        graphs = {k: v for k, v in graphs.items() if v}
        return JSONResponse(content={"city": "Pune", "graphs": graphs})
    except FileNotFoundError:
        raise HTTPException(404, detail="Pune CSV not found.")
    except Exception as e:
        raise HTTPException(500, detail=str(e))


# ── 6. SINGLE GRAPH ───────────────────────────────────────────────────────────
GRAPH_MAP = {
    "price_by_segment":     "graph_price_by_segment",
    "top_expensive":        "graph_top_expensive",
    "top_affordable":       "graph_top_affordable",
    "segment_avg_price":    "graph_segment_avg_price",
    "price_distribution":   "graph_price_distribution",
    "appreciation_rank":    "graph_appreciation_ranking",
    "rental_yield":         "graph_rental_yield",
    "price_vs_appreciation":"graph_price_vs_appreciation",
    "segment_pie":          "graph_segment_pie",
    "value_score_top":      "graph_value_score_top",
    "heatmap":              "graph_heatmap_price_segment",
}

@router.get("/graphs/{graph_name}")
def single_graph(graph_name: str):
    """
    Returns a single graph as base64 PNG.
    Available: price_by_segment, top_expensive, top_affordable,
               segment_avg_price, price_distribution, appreciation_rank,
               rental_yield, price_vs_appreciation, segment_pie,
               value_score_top, heatmap
    """
    if graph_name not in GRAPH_MAP:
        raise HTTPException(
            404,
            detail=f"Graph '{graph_name}' not found. Available: {list(GRAPH_MAP.keys())}"
        )
    try:
        pipe = get_pipeline()
        method = getattr(pipe, GRAPH_MAP[graph_name])
        img = method()
        return JSONResponse(content={"city": "Pune", "graph": graph_name, "image": img})
    except Exception as e:
        raise HTTPException(500, detail=str(e))


# ── 7. UPLOAD / REPLACE CSV ───────────────────────────────────────────────────
@router.post("/upload-csv")
async def upload_csv(file: UploadFile = File(...)):
    """
    Upload a new Pune CSV to replace existing data.
    The pipeline will reload automatically.
    """
    if not file.filename.endswith(".csv"):
        raise HTTPException(400, detail="Only CSV files are accepted.")

    dest = Path(__file__).parent.parent / "data" / "pune.csv"
    dest.parent.mkdir(parents=True, exist_ok=True)
    previous_content = dest.read_bytes() if dest.exists() else None

    try:
        with dest.open("wb") as f:
            shutil.copyfileobj(file.file, f)

        reset_pipeline()
        pipe = PunePipeline()
        pipe.collect()
        pipe.clean()
    except Exception as e:
        if previous_content is not None:
            dest.write_bytes(previous_content)
        elif dest.exists():
            dest.unlink()
        reset_pipeline()
        raise HTTPException(400, detail=f"Uploaded CSV is invalid: {e}")

    return JSONResponse(content={
        "message": "pune.csv updated successfully. Pipeline will reload on next request.",
        "saved_to": str(dest)
    })


# ── 8. FULL PIPELINE RUN (all steps in one shot) ─────────────────────────────
@router.get("/pipeline/run")
def run_full_pipeline():
    """
    Runs the complete pipeline:
    collect → clean → EDA → stats → feature engineering
    Returns JSON with all results (no graphs).
    """
    try:
        pipe = PunePipeline()
        result = pipe.run()
        return JSONResponse(content=result)
    except FileNotFoundError:
        raise HTTPException(404, detail="Pune CSV not found. Upload via POST /pune/upload-csv")
    except Exception as e:
        raise HTTPException(500, detail=str(e))
