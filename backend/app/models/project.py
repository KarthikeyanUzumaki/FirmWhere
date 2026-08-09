from typing import Optional, List
from pydantic import BaseModel
from app.models.resources import HardwareResource, FirmwareResource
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
    hardwareResources: List[HardwareResource] = []
    firmwareResources: List[FirmwareResource] = []
    lastAnalysisResult: Optional[AnalysisResult] = None

class CreateProjectRequest(BaseModel):
    name: str
    description: Optional[str] = ""
    mcuTarget: str = "STM32F446RE"
    boardRevision: str = "Rev B"
