"""
Pune Real Estate Pipeline
==========================
To add another city, copy this file and change CITY_NAME + CSV_PATH.
Example for Mumbai:
    class MumbaiPipeline(CityPipeline):
        CITY_NAME = "Mumbai"
        CSV_PATH  = Path(__file__).parent.parent / "data" / "mumbai.csv"
"""

from pathlib import Path
from .base_pipeline import CityPipeline


class PunePipeline(CityPipeline):
    CITY_NAME = "Pune"
    CSV_PATH  = Path(__file__).parent.parent / "data" / "pune.csv"