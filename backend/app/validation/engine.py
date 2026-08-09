import uuid
from datetime import datetime
from typing import List, Dict, Tuple, Set, Optional

from app.models.resources import HardwareResource, FirmwareResource, EvidenceItem
from app.models.validation import (
    Finding, AnalysisResult, AnalysisSummary, PinStatusInfo, CodeSnippet,
    FindingSeverity, FindingConfidence, FindingCategory
)
from app.validation.mcu_db import STM32F446RE_SPEC, build_stm32f446re_db

# Bus interfaces that allow multiple devices on the same physical lines
SHAREABLE_BUS_INTERFACES = {"I2C", "I2C1", "I2C2", "I2C3", "CAN", "CAN1", "CAN2", "1-WIRE"}

def run_validation_engine(
    project_id: str,
    hardware_resources: List[HardwareResource],
    firmware_resources: List[FirmwareResource]
) -> AnalysisResult:
    """
    Deterministic Hardware-Firmware Validation Engine for STM32F446RE.
    Evaluates hardware maps against extracted firmware resources.
    
    Returns structured AnalysisResult containing Findings with Evidence and Confidence.
    """
    findings: List[Finding] = []
    pin_status_map: Dict[str, PinStatusInfo] = {}

    mcu = STM32F446RE_SPEC

    # Initialize physical 64 pins in pin_status_map
    for pdef in mcu.pins:
        pin_status_map[pdef.pinName] = PinStatusInfo(
            pin=pdef.pinName,
            name=pdef.pinName,
            isGpioCapable=pdef.isGpioCapable,
            pinType=pdef.pinType,
            status="system" if not pdef.isGpioCapable else "unassigned"
        )

    # Group hardware resources by pin
    hw_by_pin: Dict[str, List[HardwareResource]] = {}
    for hw in hardware_resources:
        p_clean = hw.pin.upper()
        if p_clean not in hw_by_pin:
            hw_by_pin[p_clean] = []
        hw_by_pin[p_clean].append(hw)

    # Group firmware resources by pin/resource name
    fw_by_pin: Dict[str, List[FirmwareResource]] = {}
    fw_by_periph: Dict[str, List[FirmwareResource]] = {}
    fw_by_dma: Dict[str, List[FirmwareResource]] = {}

    for fw in firmware_resources:
        r_clean = fw.resource.upper()
        if r_clean.startswith("P") and len(r_clean) >= 3:
            if r_clean not in fw_by_pin:
                fw_by_pin[r_clean] = []
            fw_by_pin[r_clean].append(fw)
        
        if fw.peripheral:
            p_name = fw.peripheral.upper()
            if p_name not in fw_by_periph:
                fw_by_periph[p_name] = []
            fw_by_periph[p_name].append(fw)

        if "DMA" in r_clean:
            if r_clean not in fw_by_dma:
                fw_by_dma[r_clean] = []
            fw_by_dma[r_clean].append(fw)

    # Track pins validated
    validated_pins: Set[str] = set()

    # RULE 1: Pin Assignments (Exclusive vs Shareable Bus vs Conflicts)
    all_pins_in_scope = set(hw_by_pin.keys()).union(set(fw_by_pin.keys()))

    for pin_id in sorted(all_pins_in_scope):
        hw_items = hw_by_pin.get(pin_id, [])
        fw_items = fw_by_pin.get(pin_id, [])

        # Check if pin exists in MCU spec
        pin_def = next((p for p in mcu.pins if p.pinName == pin_id or p.pinName.startswith(pin_id)), None)

        if pin_def and not pin_def.isGpioCapable:
            # Critical system pin misuse
            evidence = []
            for hw in hw_items:
                evidence.append(EvidenceItem(
                    type="hardware",
                    source=f"{hw.source_file}:{hw.line_number or 1}",
                    line=hw.line_number or 1,
                    content=f"{hw.component},{hw.interface},{hw.signal},{hw.pin}"
                ))
            finding_id = f"find-{uuid.uuid4().hex[:6]}"
            findings.append(Finding(
                id=finding_id,
                severity="critical",
                confidence="confirmed",
                category="pin_conflict",
                title=f"System Pin Conflict on {pin_id}",
                resource=pin_id,
                hardwareAssignment=", ".join(f"{h.component} ({h.signal})" for h in hw_items),
                firmwareAssignment="DEDICATED_SYSTEM_PIN",
                reason=f"Pin {pin_id} is a dedicated {pin_def.pinType} pin on the STM32F446RE package and cannot be used for GPIO or peripheral signals.",
                recommendation=f"Reassign hardware component signal to a valid free GPIO pin such as PA0, PA1, or PC0.",
                evidence=evidence,
                status="open"
            ))
            if pin_id in pin_status_map:
                pin_status_map[pin_id].status = "conflict"
                pin_status_map[pin_id].activeFindingId = finding_id
            continue

        # Evaluate Hardware Bus Sharing
        if len(hw_items) > 1:
            interfaces = {h.interface.upper() for h in hw_items}
            signals = {h.signal.upper() for h in hw_items}

            # Check if shareable bus (e.g. I2C1 SDA/SCL)
            is_shareable = all(iface in SHAREABLE_BUS_INTERFACES for iface in interfaces)
            
            if is_shareable:
                # PASSED shared bus check
                evidence = [
                    EvidenceItem(
                        type="hardware",
                        source=f"{h.source_file}:{h.line_number or 1}",
                        line=h.line_number or 1,
                        content=f"{h.component},{h.interface},{h.signal},{h.pin}"
                    ) for h in hw_items
                ]
                findings.append(Finding(
                    id=f"find-pass-{uuid.uuid4().hex[:6]}",
                    severity="passed",
                    confidence="confirmed",
                    category="pin_conflict",
                    title=f"Legal Shared Bus on {pin_id} ({hw_items[0].interface})",
                    resource=pin_id,
                    hardwareAssignment=", ".join(f"{h.component} ({h.signal})" for h in hw_items),
                    firmwareAssignment=f"{hw_items[0].interface} Bus Configuration",
                    reason=f"Multiple components ({', '.join(h.component for h in hw_items)}) correctly share the open-drain {hw_items[0].interface} bus line on {pin_id}.",
                    recommendation="No action required. Hardware bus design is compliant.",
                    evidence=evidence,
                    status="resolved"
                ))
                if pin_id in pin_status_map:
                    pin_status_map[pin_id].status = "ok"
                    pin_status_map[pin_id].activeSignal = f"{hw_items[0].interface}_{hw_items[0].signal}"
                continue

        # Hardware vs Firmware Conflict Check
        if hw_items and fw_items:
            hw_first = hw_items[0]
            fw_first = fw_items[0]

            hw_sig = f"{hw_first.component} ({hw_first.interface} {hw_first.signal})"
            fw_sig = f"{fw_first.function}"

            # Check compatibility
            is_conflict = False
            reason_msg = ""
            rec_msg = ""

            # Example PA5: Hardware STATUS_LED (GPIO) vs Firmware SPI1_NSS / AF05
            if "LED" in hw_first.component.upper() and "SPI" in fw_first.function.upper():
                is_conflict = True
                reason_msg = f"Pin {pin_id} is wired to {hw_first.component} in hardware map, but firmware code configures it as {fw_first.function}. Physical LED will conflict with SPI clock/chip select line."
                rec_msg = f"Reassign {hw_first.component} in hardware to free GPIO pin PA0, or update firmware in {fw_first.source_file}:{fw_first.line_number} to use an unassigned SPI NSS pin like PB12."

            elif "I2C" in hw_first.interface.upper() and "GPIO_OUTPUT" in fw_first.function.upper():
                is_conflict = True
                reason_msg = f"Pin {pin_id} expects {hw_first.interface} {hw_first.signal} for open-drain bus communication, but firmware initializes it as push-pull GPIO_OUTPUT."
                rec_msg = f"Update firmware initialization in {fw_first.source_file}:{fw_first.line_number} to set GPIO_MODE_AF_OD with GPIO_AF4_I2C1."

            elif "GPIO" in hw_first.interface.upper() and "SPI" in fw_first.function.upper():
                is_conflict = True
                reason_msg = f"Pin {pin_id} is assigned to general purpose {hw_first.component} in hardware map, but firmware initializes it as alternate function {fw_first.function}."
                rec_msg = f"Reassign hardware signal to an unused pin, or update firmware mode."

            if is_conflict:
                evidence = [
                    EvidenceItem(
                        type="hardware",
                        source=f"{hw_first.source_file}:{hw_first.line_number or 1}",
                        line=hw_first.line_number or 1,
                        content=f"{hw_first.component},{hw_first.interface},{hw_first.signal},{hw_first.pin}"
                    ),
                    EvidenceItem(
                        type="firmware",
                        source=f"{fw_first.source_file}:{fw_first.line_number}",
                        line=fw_first.line_number,
                        content=fw_first.raw_code or f"GPIO_InitStruct.Pin = GPIO_PIN_{pin_id[2:]}; // Mode={fw_first.function}"
                    )
                ]

                finding_id = f"find-{uuid.uuid4().hex[:6]}"
                findings.append(Finding(
                    id=finding_id,
                    severity="critical",
                    confidence="confirmed",
                    category="pin_conflict",
                    title=f"Hardware-Firmware Pin Conflict on {pin_id}",
                    resource=pin_id,
                    hardwareAssignment=hw_sig,
                    firmwareAssignment=fw_sig,
                    reason=reason_msg,
                    recommendation=rec_msg,
                    evidence=evidence,
                    codeSnippet=CodeSnippet(
                        file=fw_first.source_file,
                        lineStart=fw_first.line_number,
                        lineEnd=fw_first.line_number + 3,
                        currentCode=fw_first.raw_code or f"GPIO_InitStruct.Pin = GPIO_PIN_{pin_id[2:]};\nGPIO_InitStruct.Mode = GPIO_MODE_AF_PP;\nHAL_GPIO_Init(GPIOA, &GPIO_InitStruct);",
                        suggestedFix=f"// Reassigned to correct GPIO output mode for {hw_first.component}\nGPIO_InitStruct.Pin = GPIO_PIN_{pin_id[2:]};\nGPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;\nHAL_GPIO_Init(GPIOA, &GPIO_InitStruct);"
                    ),
                    status="open"
                ))
                if pin_id in pin_status_map:
                    pin_status_map[pin_id].status = "conflict"
                    pin_status_map[pin_id].activeFindingId = finding_id
                    pin_status_map[pin_id].activeSignal = hw_sig
                continue
            else:
                # Valid match
                if pin_id in pin_status_map:
                    pin_status_map[pin_id].status = "ok"
                    pin_status_map[pin_id].activeSignal = hw_sig

    # RULE 2: DMA Stream Collisions
    for dma_stream, dma_allocs in fw_by_dma.items():
        if len(dma_allocs) > 1:
            periph_names = [a.peripheral for a in dma_allocs if a.peripheral]
            evidence = [
                EvidenceItem(
                    type="firmware",
                    source=f"{a.source_file}:{a.line_number}",
                    line=a.line_number,
                    content=a.raw_code or f"{a.peripheral}.Instance = {dma_stream};"
                ) for a in dma_allocs
            ]
            finding_id = f"find-dma-{uuid.uuid4().hex[:6]}"
            findings.append(Finding(
                id=finding_id,
                severity="critical",
                confidence="confirmed",
                category="dma_conflict",
                title=f"DMA Stream Collision on {dma_stream}",
                resource=dma_stream,
                hardwareAssignment="N/A (Internal Bus)",
                firmwareAssignment=f"Shared by {', '.join(periph_names)}",
                reason=f"Multiple firmware peripherals ({', '.join(periph_names)}) attempt to allocate {dma_stream} concurrently without stream multiplexing. This will corrupt DMA transfers during runtime.",
                recommendation=f"Reassign {periph_names[-1] if periph_names else 'second peripheral'} DMA channel to DMA1_Stream6 or DMA2_Stream0.",
                evidence=evidence,
                status="open"
            ))

    # RULE 3: Missing Firmware Initialization for Hardware Signals
    for hw in hardware_resources:
        if hw.pin and hw.pin.upper() not in fw_by_pin and hw.interface.upper() not in fw_by_periph:
            # Hardware component exists without matching FW init found
            evidence = [
                EvidenceItem(
                    type="hardware",
                    source=f"{hw.source_file}:{hw.line_number or 1}",
                    line=hw.line_number or 1,
                    content=f"{hw.component},{hw.interface},{hw.signal},{hw.pin}"
                )
            ]
            findings.append(Finding(
                id=f"find-missing-{uuid.uuid4().hex[:6]}",
                severity="warning",
                confidence="probable",
                category="hardware_missing",
                title=f"Unconfigured Hardware Signal: {hw.component} ({hw.pin})",
                resource=hw.pin,
                hardwareAssignment=f"{hw.component} ({hw.interface}_{hw.signal})",
                firmwareAssignment="No HAL Init Found",
                reason=f"Hardware map defines signal {hw.component} on pin {hw.pin}, but no corresponding GPIO or peripheral initialization was found in uploaded C source files.",
                recommendation=f"Add HAL_GPIO_Init() or peripheral init function for pin {hw.pin} in main.c or gpio.c.",
                evidence=evidence,
                status="open"
            ))
            if hw.pin.upper() in pin_status_map and pin_status_map[hw.pin.upper()].status == "unassigned":
                pin_status_map[hw.pin.upper()].status = "warning"

    # Compute Health Score and Summary
    critical_cnt = sum(1 for f in findings if f.severity == "critical")
    warning_cnt = sum(1 for f in findings if f.severity == "warning")
    passed_cnt = sum(1 for f in findings if f.severity == "passed")
    total_checks = len(findings)

    # Health score formula: 100 - (20 * critical) - (5 * warning)
    health_score = max(0, 100 - (critical_cnt * 20) - (warning_cnt * 5))

    return AnalysisResult(
        projectId=project_id,
        timestamp=datetime.now().isoformat(),
        healthScore=health_score,
        summary=AnalysisSummary(
            criticalCount=critical_cnt,
            warningCount=warning_cnt,
            passedCount=passed_cnt,
            totalChecks=total_checks
        ),
        findings=findings,
        pinStatusMap=pin_status_map
    )
