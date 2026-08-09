from typing import Optional, List, Dict, Literal
from pydantic import BaseModel, Field
from app.models.resources import EvidenceItem

FindingSeverity = Literal["critical", "warning", "info", "passed"]
FindingConfidence = Literal["confirmed", "probable", "informational"]
FindingCategory = Literal[
    "pin_conflict",
    "peripheral_mismatch",
    "dma_conflict",
    "gpio_config_mismatch",
    "clock_violation",
    "hardware_missing",
    "firmware_missing"
]

class CodeSnippet(BaseModel):
    file: str
    lineStart: int
    lineEnd: int
    currentCode: str
    suggestedFix: str

class Finding(BaseModel):
    id: str
    severity: FindingSeverity
    confidence: FindingConfidence
    category: FindingCategory
    title: str
    resource: str                  # e.g. "PA5", "I2C1", "DMA1_Stream5"
    hardwareAssignment: str        # e.g. "STATUS_LED (GPIO Output)"
    firmwareAssignment: str        # e.g. "SPI1_NSS (AF05)"
    reason: str                    # Root cause explanation
    recommendation: str            # Deterministic resolution
    evidence: List[EvidenceItem]
    codeSnippet: Optional[CodeSnippet] = None
    status: Literal["open", "resolved", "ignored"] = "open"

class AnalysisSummary(BaseModel):
    criticalCount: int = 0
    warningCount: int = 0
    passedCount: int = 0
    totalChecks: int = 0

class PinStatusInfo(BaseModel):
    pin: str
    name: str
    isGpioCapable: bool
    pinType: Literal["gpio", "power", "ground", "system", "reset", "clock"]
    activeSignal: Optional[str] = None
    peripheral: Optional[str] = None
    alternateFunction: Optional[str] = None
    status: Literal["ok", "conflict", "warning", "unassigned", "system"] = "unassigned"
    activeFindingId: Optional[str] = None

class AnalysisResult(BaseModel):
    projectId: str
    timestamp: str
    healthScore: int
    summary: AnalysisSummary
    findings: List[Finding]
    pinStatusMap: Dict[str, PinStatusInfo]
