from typing import Optional, List, Dict, Literal
from pydantic import BaseModel
from app.models.resources import EvidenceItem

FindingSeverity = Literal["critical", "warning", "info", "passed"]
FindingConfidence = Literal["confirmed", "probable", "informational"]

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
    category: str                  # e.g. "pin_mismatch", "dma_collision", "bus_sharing"
    title: str                     # Plain language e.g. "Hardware and firmware don't match"
    resource: str                  # e.g. "PA5", "PB6", "PB7", "DMA2_Stream2 / Channel 3"
    hardwareAssignment: str        # e.g. "Flash memory — Clock signal"
    firmwareAssignment: str        # e.g. "General-purpose output"
    reason: str                    # Human explanation e.g. "The hardware expects this pin to be used for the flash memory clock..."
    recommendation: str            # Plain language suggestion e.g. "Update firmware configuration in firmware_conflict.c line 21 to use SPI alternate function."
    evidence: List[EvidenceItem]
    codeSnippet: Optional[CodeSnippet] = None
    status: Literal["open", "resolved", "ignored"] = "open"

class AnalysisSummary(BaseModel):
    criticalCount: int = 0         # Problems
    warningCount: int = 0          # Things to check
    passedCount: int = 0           # Checks passed
    totalChecks: int = 0

class PinStatusInfo(BaseModel):
    pin: str
    name: str
    isGpioCapable: bool
    pinType: str
    hardwareSignal: Optional[str] = None
    firmwareSignal: Optional[str] = None
    status: Literal["ok", "conflict", "warning", "unassigned", "system"] = "unassigned"
    activeFindingId: Optional[str] = None

class ArchitectureCheck(BaseModel):
    selectedMCU: str
    selectedArchitecture: str                     # "stm32" | "esp32"
    detectedHardwareArchitecture: str             # "stm32" | "esp32" | "unknown"
    detectedFirmwareArchitecture: str             # "stm32" | "esp32" | "unknown"
    compatible: bool                              # True | False
    reason: str

class AnalysisResult(BaseModel):
    projectId: str
    timestamp: str
    healthScore: int
    summary: AnalysisSummary
    findings: List[Finding]
    pinStatusMap: Dict[str, PinStatusInfo]
    status: Literal["valid", "architecture_mismatch", "unknown_architecture"] = "valid"
    architectureCheck: Optional[ArchitectureCheck] = None
