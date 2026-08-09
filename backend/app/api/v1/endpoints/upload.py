from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from app.models.project import Project
from app.services.project_service import project_service

router = APIRouter()

@router.post("/projects/{project_id}/upload-hardware", response_model=Project)
async def upload_hardware_map(
    project_id: str,
    file: UploadFile = File(...)
):
    content = await file.read()
    text = content.decode("utf-8", errors="ignore")
    try:
        return project_service.update_hardware_map(project_id, text, file.filename or "hardware.csv")
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.post("/projects/{project_id}/upload-firmware", response_model=Project)
async def upload_firmware_file(
    project_id: str,
    file: UploadFile = File(...)
):
    content = await file.read()
    text = content.decode("utf-8", errors="ignore")
    try:
        return project_service.add_firmware_file(project_id, text, file.filename or "main.c")
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
