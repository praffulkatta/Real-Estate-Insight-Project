"""
Mumbai Real Estate Pipeline
===========================
Uses the shared city pipeline with the Mumbai dataset.
"""

from pathlib import Path
from .base_pipeline import CityPipeline


class MumbaiPipeline(CityPipeline):
    CITY_NAME = "Mumbai"
    CSV_PATH = Path(__file__).parent.parent / "data" / "mumbai.csv"
