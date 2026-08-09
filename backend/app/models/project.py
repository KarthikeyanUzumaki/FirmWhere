from typing import Optional, List, Dict
from pydantic import BaseModel
from app.models.resources import HardwareAssignment, FirmwareAssignment
from app.models.validation import AnalysisResult

class Project(BaseModel):
    id: str
    name: str
    description: Optional[str] = ""
    mcuTarget: str = "STM32F446RE"
    boardRevision: str = "Rev B"
    createdAt: str
    updatedAt: str
    hardwareMapFileName: Optional[str] = None
    firmwareFiles: List[str] = []
    hardwareResources: List[HardwareAssignment] = []
    firmwareResources: List[FirmwareAssignment] = []
    rawFirmwareFiles: Dict[str, str] = {}
    lastAnalysisResult: Optional[AnalysisResult] = None

class CreateProjectRequest(BaseModel):
    name: str
    description: Optional[str] = ""
    mcuTarget: str = "STM32F446RE"
    boardRevision: str = "Rev B"

class UpdateFirmwareContentRequest(BaseModel):
    filename: str
    content: str
