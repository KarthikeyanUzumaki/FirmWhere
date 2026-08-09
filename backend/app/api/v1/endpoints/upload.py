from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from fastapi.responses import JSONResponse
from app.models.project import Project, UpdateFirmwareContentRequest
from app.models.validation import AnalysisResult
from app.services.project_service import project_service
from app.parsers.firmware.stm32_hal_parser import FirmwareParseError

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
    except FirmwareParseError as e:
        return JSONResponse(status_code=422, content={"error": "parse_error", "file": e.filename, "line": e.line_number, "detail": e.detail})
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.post("/projects/{project_id}/update-firmware", response_model=AnalysisResult)
def update_firmware_content(
    project_id: str,
    req: UpdateFirmwareContentRequest
):
    try:
        return project_service.update_firmware_content(project_id, req.filename, req.content)
    except FirmwareParseError as e:
        return JSONResponse(status_code=422, content={"error": "parse_error", "file": e.filename, "line": e.line_number, "detail": e.detail})
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
