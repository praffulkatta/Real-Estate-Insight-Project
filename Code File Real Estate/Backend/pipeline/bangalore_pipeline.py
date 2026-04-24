"""
Bangalore Real Estate Pipeline
==============================
Uses the shared city pipeline with the Bangalore dataset.
"""

from pathlib import Path
from .base_pipeline import CityPipeline


class BangalorePipeline(CityPipeline):
    CITY_NAME = "Bangalore"
    CSV_PATH = Path(__file__).parent.parent / "data" / "Bangalore.csv"
