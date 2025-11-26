# backend/routers/projects.py
from typing import List, Optional, Dict, Any

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field, validator
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Project

router = APIRouter(prefix="/api/projects", tags=["projects"])


# ─────────────────────────────
# Pydantic Schemas
# ─────────────────────────────

HEALTH_VALUES = {"Green", "Amber", "Red"}


class HealthModel(BaseModel):
    scope: str = Field("Green")
    time: str = Field("Green")
    cost: str = Field("Green")
    risk: str = Field("Green")
    safety: str = Field("Green")
    quality: str = Field("Green")

    @validator("*")
    def validate_health(cls, v: str) -> str:
        v_normalised = v.capitalize()
        if v_normalised not in HEALTH_VALUES:
            raise ValueError("Health must be Green, Amber or Red")
        return v_normalised


class ProjectBase(BaseModel):
    code: str = Field(..., min_length=2, max_length=50)
    name: str = Field(..., min_length=2, max_length=200)
    phase: str = Field(..., min_length=2, max_length=50)

    budget_m: float = Field(..., ge=0)
    forecast_m: float = Field(..., ge=0)
    committed_m: float = Field(..., ge=0)

    start: str
    completion: str

    lat: Optional[float] = None
    lng: Optional[float] = None

    health: HealthModel = Field(default_factory=HealthModel)


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    # all optional, for PATCH-style updates
    code: Optional[str] = None
    name: Optional[str] = None
    phase: Optional[str] = None
    budget_m: Optional[float] = Field(None, ge=0)
    forecast_m: Optional[float] = Field(None, ge=0)
    committed_m: Optional[float] = Field(None, ge=0)
    start: Optional[str] = None
    completion: Optional[str] = None
    lat: Optional[float] = None
    lng: Optional[float] = None
    health: Optional[HealthModel] = None


class ProjectOut(ProjectBase):
    id: int

    class Config:
        orm_mode = True


# ─────────────────────────────
# Helper functions
# ─────────────────────────────

def project_to_out(model: Project) -> ProjectOut:
    health = HealthModel(
        scope=model.health_scope,
        time=model.health_time,
        cost=model.health_cost,
        risk=model.health_risk,
        safety=model.health_safety,
        quality=model.health_quality,
    )
    return ProjectOut(
        id=model.id,
        code=model.code,
        name=model.name,
        phase=model.phase,
        budget_m=model.budget_m,
        forecast_m=model.forecast_m,
        committed_m=model.committed_m,
        start=model.start,
        completion=model.completion,
        lat=model.lat,
        lng=model.lng,
        health=health,
    )


def apply_update(model: Project, data: ProjectUpdate):
    data_dict: Dict[str, Any] = data.dict(exclude_unset=True)
    health_data = data_dict.pop("health", None)

    for field, value in data_dict.items():
        setattr(model, field, value)

    if health_data is not None:
        model.health_scope = health_data.scope
        model.health_time = health_data.time
        model.health_cost = health_data.cost
        model.health_risk = health_data.risk
        model.health_safety = health_data.safety
        model.health_quality = health_data.quality


# ─────────────────────────────
# CRUD Routes
# ─────────────────────────────

@router.get("/", response_model=List[ProjectOut])
def list_projects(db: Session = Depends(get_db)):
    projects = db.query(Project).order_by(Project.id).all()
    return [project_to_out(p) for p in projects]


@router.get("/{project_id}", response_model=ProjectOut)
def get_project(project_id: int, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project_to_out(project)


@router.post("/", response_model=ProjectOut, status_code=status.HTTP_201_CREATED)
def create_project(payload: ProjectCreate, db: Session = Depends(get_db)):
    # ensure unique code
    existing = (
        db.query(Project).filter(Project.code == payload.code).first()
    )
    if existing:
        raise HTTPException(
            status_code=400, detail="Project code already exists"
        )

    p = Project(
        code=payload.code,
        name=payload.name,
        phase=payload.phase,
        budget_m=payload.budget_m,
        forecast_m=payload.forecast_m,
        committed_m=payload.committed_m,
        start=payload.start,
        completion=payload.completion,
        lat=payload.lat,
        lng=payload.lng,
        health_scope=payload.health.scope,
        health_time=payload.health.time,
        health_cost=payload.health.cost,
        health_risk=payload.health.risk,
        health_safety=payload.health.safety,
        health_quality=payload.health.quality,
    )
    db.add(p)
    db.commit()
    db.refresh(p)
    return project_to_out(p)


@router.put("/{project_id}", response_model=ProjectOut)
def update_project(
    project_id: int, payload: ProjectUpdate, db: Session = Depends(get_db)
):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    apply_update(project, payload)
    db.commit()
    db.refresh(project)
    return project_to_out(project)


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(project_id: int, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    db.delete(project)
    db.commit()
    return None
