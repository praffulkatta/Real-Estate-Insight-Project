"""
main.py — Real Estate Analytics API
=====================================
Mount this into your existing FastAPI backend, OR run standalone.

To integrate into your existing app:
    from main import app   # import and use directly
    OR copy the router lines into your own main.py

Run standalone:
    uvicorn main:app --reload --port 8000

Swagger docs: http://localhost:8000/docs
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
try:
    from routers import all_routers
except ModuleNotFoundError:
    from .routers import all_routers

app = FastAPI(
    title="Real Estate Analytics API",
    description="Multi-city real estate data analytics pipeline",
    version="1.0.0",
)

# ── CORS (adjust origins for your frontend) ───────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],       # tighten in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Mount all city routers automatically ──────────────────────────────────────
for router in all_routers:
    app.include_router(router)


# ── Root ─────────────────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {
        "message": "Real Estate Analytics API",
        "cities_available": ["pune", "mumbai", "bangalore"],
        "docs": "/docs",
        "city_endpoints": {
            "pune": {
                "info":       "GET  /pune",
                "summary":    "GET  /pune/summary",
                "stats":      "GET  /pune/stats",
                "areas":      "GET  /pune/areas?segment=PREMIUM&sort_by=price_per_sqft",
                "search":     "GET  /pune/search?q=kothrud",
                "all_graphs": "GET  /pune/graphs/all",
                "one_graph":  "GET  /pune/graphs/top_expensive",
                "upload_csv": "POST /pune/upload-csv",
                "run_pipeline": "GET /pune/pipeline/run",
            },
            "mumbai": {
                "info":       "GET  /mumbai",
                "summary":    "GET  /mumbai/summary",
                "stats":      "GET  /mumbai/stats",
                "areas":      "GET  /mumbai/areas?segment=PREMIUM&sort_by=price_per_sqft",
                "search":     "GET  /mumbai/search?q=bandra",
                "all_graphs": "GET  /mumbai/graphs/all",
                "one_graph":  "GET  /mumbai/graphs/top_expensive",
                "upload_csv": "POST /mumbai/upload-csv",
                "run_pipeline": "GET /mumbai/pipeline/run",
            },
            "bangalore": {
                "info":       "GET  /bangalore",
                "summary":    "GET  /bangalore/summary",
                "stats":      "GET  /bangalore/stats",
                "areas":      "GET  /bangalore/areas?segment=PREMIUM&sort_by=price_per_sqft",
                "search":     "GET  /bangalore/search?q=whitefield",
                "all_graphs": "GET  /bangalore/graphs/all",
                "one_graph":  "GET  /bangalore/graphs/top_expensive",
                "upload_csv": "POST /bangalore/upload-csv",
                "run_pipeline": "GET /bangalore/pipeline/run",
            }
        }
    }


# ── Standalone entry point ────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
