# backend/main.py
from collections import Counter
from typing import List

from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from .db import Base, engine, get_db, SessionLocal
from .models import Project
from .routers import projects as projects_router

# Create DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Builders Portal Backend")

# CORS so Vite frontend can talk to FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(projects_router.router)


# ─────────────────────────────
# Seed demo data if DB is empty
# ─────────────────────────────

def seed_demo_projects():
    db = SessionLocal()
    try:
        existing_count = db.query(Project).count()
        if existing_count > 0:
            return

        demo_projects: List[Project] = [
            Project(
                code="EST01235 A",
                name="Wharf Refurb Project",
                phase="Delivery",
                budget_m=3.30,
                forecast_m=2.50,
                committed_m=2.10,
                start="2025-01-12",
                completion="2027-07-01",
                lat=-31.95,
                lng=115.86,
                health_scope="Green",
                health_time="Red",
                health_cost="Green",
                health_risk="Red",
                health_safety="Amber",
                health_quality="Green",
            ),
            Project(
                code="EST01236 B",
                name="Tower Project",
                phase="Delivery",
                budget_m=0.85,
                forecast_m=1.05,
                committed_m=0.75,
                start="2024-02-24",
                completion="2026-12-05",
                lat=-33.87,
                lng=151.21,
                health_scope="Green",
                health_time="Green",
                health_cost="Amber",
                health_risk="Green",
                health_safety="Green",
                health_quality="Green",
            ),
            Project(
                code="EST01237 C",
                name="Wastewater Project",
                phase="Delivery",
                budget_m=0.57,
                forecast_m=0.45,
                committed_m=0.40,
                start="2025-01-01",
                completion="2025-10-15",
                lat=-37.81,
                lng=144.96,
                health_scope="Green",
                health_time="Green",
                health_cost="Green",
                health_risk="Green",
                health_safety="Green",
                health_quality="Green",
            ),
            Project(
                code="EST01238 D",
                name="Disaster Recovery Project",
                phase="Design",
                budget_m=0.79,
                forecast_m=1.07,
                committed_m=0.50,
                start="2025-03-10",
                completion="2026-12-31",
                lat=-34.93,
                lng=138.60,
                health_scope="Amber",
                health_time="Amber",
                health_cost="Red",
                health_risk="Red",
                health_safety="Green",
                health_quality="Amber",
            ),
            Project(
                code="EST01239 E",
                name="Pipeline Upgrade",
                phase="Initiation",
                budget_m=1.65,
                forecast_m=1.60,
                committed_m=0.20,
                start="2025-08-01",
                completion="2027-02-20",
                lat=-27.47,
                lng=153.02,
                health_scope="Green",
                health_time="Green",
                health_cost="Green",
                health_risk="Green",
                health_safety="Green",
                health_quality="Green",
            ),
        ]
        db.add_all(demo_projects)
        db.commit()
    finally:
        db.close()


seed_demo_projects()


# ─────────────────────────────
# Dashboard endpoint
# ─────────────────────────────

@app.get("/api/dashboard")
def get_dashboard(db: Session = Depends(get_db)):
    projects = db.query(Project).order_by(Project.id).all()

    if not projects:
        # fallback to avoid crashes
        return {
            "summary": {
                "total_projects": 0,
                "committed_m": 0.0,
                "budget_m": 0.0,
                "variance_m": 0.0,
            },
            "phase_breakdown": [],
            "projects": [],
            "cashflow": [],
        }

    total_projects = len(projects)
    total_committed = sum(p.committed_m for p in projects)
    total_budget = sum(p.budget_m for p in projects)
    variance = round(total_committed - total_budget, 1)

    # Phase breakdown
    phase_counts = Counter(p.phase for p in projects)
    phase_breakdown = [
        {"name": phase, "value": count}
        for phase, count in phase_counts.items()
    ]

    # Map ORM -> dict in shape expected by frontend
    project_items = []
    for p in projects:
        project_items.append(
            {
                "id": p.id,
                "code": p.code,
                "name": p.name,
                "phase": p.phase,
                "budget_m": p.budget_m,
                "forecast_m": p.forecast_m,
                "committed_m": p.committed_m,
                "start": p.start,
                "completion": p.completion,
                "lat": p.lat,
                "lng": p.lng,
                "health": {
                    "scope": p.health_scope,
                    "time": p.health_time,
                    "cost": p.health_cost,
                    "risk": p.health_risk,
                    "safety": p.health_safety,
                    "quality": p.health_quality,
                },
            }
        )

    # Simple demo cashflow – you can later derive from actual data
    cashflow = [
        {"month": "Jan 25", "spend": 50, "cumulative": 50},
        {"month": "Feb 25", "spend": 80, "cumulative": 130},
        {"month": "Mar 25", "spend": 120, "cumulative": 250},
        {"month": "Apr 25", "spend": 160, "cumulative": 410},
        {"month": "May 25", "spend": 200, "cumulative": 610},
        {"month": "Jun 25", "spend": 240, "cumulative": 850},
    ]

    summary = {
        "total_projects": total_projects,
        "committed_m": round(total_committed, 1),
        "budget_m": round(total_budget, 1),
        "variance_m": variance,
    }

    return {
        "summary": summary,
        "phase_breakdown": phase_breakdown,
        "projects": project_items,
        "cashflow": cashflow,
    }
