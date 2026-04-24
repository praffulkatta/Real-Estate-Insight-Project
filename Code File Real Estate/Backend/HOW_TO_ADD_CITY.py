"""
HOW TO ADD A NEW CITY (e.g. Mumbai)
=====================================
Takes ~5 minutes. Only 3 files to create/edit.

STEP 1 — Create the pipeline file
──────────────────────────────────
Create:  pipeline/mumbai_pipeline.py

    from pathlib import Path
    from .base_pipeline import CityPipeline

    class MumbaiPipeline(CityPipeline):
        CITY_NAME = "Mumbai"
        CSV_PATH  = Path(__file__).parent.parent / "data" / "mumbai.csv"

Then add to pipeline/__init__.py:
    from .mumbai_pipeline import MumbaiPipeline


STEP 2 — Create the router file
────────────────────────────────
Copy routers/pune.py → routers/mumbai.py

Make these changes in the new file:
    Line 1:  Change docstring to Mumbai
    Import:  from pipeline import MumbaiPipeline
    Class:   _pipeline: MumbaiPipeline | None = None
             def get_pipeline() -> MumbaiPipeline
    prefix:  router = APIRouter(prefix="/mumbai", tags=["Mumbai Real Estate"])
    CSV path in upload endpoint: "mumbai.csv"
    All "Pune" strings → "Mumbai"


STEP 3 — Register the router
─────────────────────────────
Edit routers/__init__.py:
    from .mumbai import router as mumbai_router
    all_routers = [pune_router, mumbai_router]


STEP 4 — Add your CSV
──────────────────────
Place:  data/mumbai.csv

CSV must have these columns (exact names don't matter, pipeline auto-detects):
    AREA, Segment, Price per sqft, Pricing trends, rental yield

Price format:  ₹10,650/ sq.ft   OR   10650
Trend format:  195.8% in 10Y    OR   195.8%
Yield format:  3%                OR   NA


DONE. All endpoints are auto-available at /mumbai/...
Swagger docs update automatically at /docs
"""
