from fastapi import APIRouter, HTTPException
from typing import List
from app.models.project import Project, CreateProjectRequest
from app.services.project_service import project_service

router = APIRouter()

@router.get("/projects", response_model=List[Project])
def get_projects():
    return project_service.list_projects()

@router.post("/projects", response_model=Project)
def create_project(req: CreateProjectRequest):
    return project_service.create_project(req)

@router.get("/projects/{project_id}", response_model=Project)
def get_project_by_id(project_id: str):
    proj = project_service.get_project(project_id)
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")
    return proj

@router.post("/projects/demo/load", response_model=Project)
def load_demo_project():
    return project_service.load_sample_demo_project()
