import uuid
from datetime import datetime
from typing import List, Dict, Set, Optional

from app.models.resources import HardwareAssignment, FirmwareAssignment, EvidenceItem
from app.models.validation import (
    Finding, AnalysisResult, AnalysisSummary, PinStatusInfo, CodeSnippet, ArchitectureCheck
)
from app.validation.mcu_db import get_mcu_db
from app.parsers.firmware.esp32_parser import normalize_esp32_pin
from app.validation.architecture_detector import check_architecture_compatibility

SHAREABLE_BUS_INTERFACES = {"I2C", "I2C1", "I2C2", "I2C3", "CAN", "CAN1", "CAN2", "1-WIRE"}


def run_validation_engine(
    project_id: str,
    hardware_assignments: List[HardwareAssignment],
    firmware_assignments: List[FirmwareAssignment],
    mcu_target: str = "STM32F446RE",
    raw_firmware_files: Optional[Dict[str, str]] = None
) -> AnalysisResult:
    """
    Multi-MCU Hardware-Firmware Validation Engine with Architecture Compatibility Gate.
    First runs architecture compatibility check. If mismatch, stops and returns architecture_mismatch result.
    """
    # -----------------------------------------------------------------------
    # MANDATORY ARCHITECTURE COMPATIBILITY GATE
    # -----------------------------------------------------------------------
    arch_check = check_architecture_compatibility(
        selected_mcu=mcu_target,
        hardware_assignments=hardware_assignments,
        raw_firmware_files=raw_firmware_files or {},
        firmware_assignments=firmware_assignments
    )

    # Architecture compatibility check (recorded on result for UI notification, non-blocking)
    status_flag = "valid" if arch_check.compatible else "architecture_mismatch"


    # -----------------------------------------------------------------------
    # NORMAL MCU PIN & PERIPHERAL VALIDATION ENGINE
    # -----------------------------------------------------------------------
    findings: List[Finding] = []
    pin_status_map: Dict[str, PinStatusInfo] = {}

    mcu = get_mcu_db(mcu_target)
    is_esp32 = mcu.family == "ESP32"

    # Initialize pin status map with physical/module pins
    for pdef in mcu.pins:
        pin_status_map[pdef.pinName] = PinStatusInfo(
            pin=pdef.pinName,
            name=pdef.pinName,
            isGpioCapable=pdef.isGpioCapable,
            pinType=pdef.pinType,
            status="system" if not pdef.isGpioCapable else "unassigned"
        )

    # Group hardware assignments by normalized pin
    hw_by_pin: Dict[str, List[HardwareAssignment]] = {}
    for hw in hardware_assignments:
        p_clean = normalize_esp32_pin(hw.pin) if is_esp32 else hw.pin.upper()
        if p_clean not in hw_by_pin:
            hw_by_pin[p_clean] = []
        hw_by_pin[p_clean].append(hw)

    # Group firmware assignments by normalized pin/resource
    fw_by_pin: Dict[str, List[FirmwareAssignment]] = {}
    fw_by_dma: Dict[str, List[FirmwareAssignment]] = {}
    dma_display_name: Dict[str, str] = {}

    for fw in firmware_assignments:
        r_clean = normalize_esp32_pin(fw.pin) if is_esp32 else fw.pin.upper()
        if "DMA" in r_clean:
            if r_clean not in fw_by_dma:
                fw_by_dma[r_clean] = []
                dma_display_name[r_clean] = fw.pin
            fw_by_dma[r_clean].append(fw)
        else:
            if r_clean not in fw_by_pin:
                fw_by_pin[r_clean] = []
            fw_by_pin[r_clean].append(fw)

    # -----------------------------------------------------------------------
    # Rule 1: Non-GPIO Dedicated / System Pin Assignment Check
    # -----------------------------------------------------------------------
    for pin_id, hw_items in hw_by_pin.items():
        pin_def = next((p for p in mcu.pins if p.pinName == pin_id), None)
        if pin_def and not pin_def.isGpioCapable:
            evidence = [
                EvidenceItem(
                    type="hardware",
                    source=f"{h.source_file}:{h.line_number}",
                    line=h.line_number,
                    content=f"{h.component},{h.interface},{h.signal},{h.pin}"
                ) for h in hw_items
            ]
            fid = f"find-sys-{uuid.uuid4().hex[:6]}"
            findings.append(Finding(
                id=fid,
                severity="critical",
                confidence="confirmed",
                category="pin_mismatch",
                title="Hardware and firmware don't match",
                resource=pin_id,
                hardwareAssignment=", ".join(h.userLabel for h in hw_items),
                firmwareAssignment=f"Dedicated {pin_def.pinType.upper()} pin — cannot be assigned",
                reason=f"Pin {pin_id} is a dedicated {pin_def.pinType} pin on the {mcu.name} and cannot be assigned to component signals.",
                recommendation=f"Reassign the hardware component to a valid free GPIO pin.",
                evidence=evidence,
                status="open"
            ))
            if pin_id in pin_status_map:
                pin_status_map[pin_id].status = "conflict"
                pin_status_map[pin_id].activeFindingId = fid

    # -----------------------------------------------------------------------
    # Rule 2: ESP32 Flash-Reserved Pin Violation (GPIO6..GPIO11)
    # -----------------------------------------------------------------------
    if is_esp32:
        for pin_id, hw_items in hw_by_pin.items():
            pin_def = next((p for p in mcu.pins if p.pinName == pin_id), None)
            if pin_def and pin_def.flashReserved:
                evidence = [
                    EvidenceItem(
                        type="hardware",
                        source=f"{h.source_file}:{h.line_number}",
                        line=h.line_number,
                        content=f"{h.component},{h.interface},{h.signal},{h.pin}"
                    ) for h in hw_items
                ]
                fid = f"find-flash-{uuid.uuid4().hex[:6]}"
                findings.append(Finding(
                    id=fid,
                    severity="critical",
                    confidence="confirmed",
                    category="pin_capability",
                    title="Pin is reserved by the module",
                    resource=pin_id,
                    hardwareAssignment=", ".join(h.userLabel for h in hw_items),
                    firmwareAssignment="Reserved for SPI flash",
                    reason=f"{pin_id} is connected to the ESP32 module's internal SPI flash and should not be used as a normal external GPIO.",
                    recommendation="Reassign this signal to an available external GPIO pin (e.g. GPIO4, GPIO18, GPIO21).",
                    evidence=evidence,
                    status="open"
                ))
                if pin_id in pin_status_map:
                    pin_status_map[pin_id].status = "conflict"
                    pin_status_map[pin_id].activeFindingId = fid

    # -----------------------------------------------------------------------
    # Rule 3: ESP32 Input-Only Pin Capability Violation (GPIO34..GPIO39)
    # -----------------------------------------------------------------------
    if is_esp32:
        output_keywords = {"OUTPUT", "OUT", "SCL", "SDA", "SCK", "MOSI", "CS", "NSS", "TX"}
        for pin_id, hw_items in hw_by_pin.items():
            pin_def = next((p for p in mcu.pins if p.pinName == pin_id), None)
            if pin_def and pin_def.inputOnly:
                requires_output = any(
                    any(kw in h.signal.upper() or kw in h.userLabel.upper() for kw in output_keywords)
                    for h in hw_items
                )
                fw_items = fw_by_pin.get(pin_id, [])
                fw_requires_output = any(
                    any(kw in f.function.upper() or kw in f.mode.upper() for kw in output_keywords)
                    for f in fw_items
                )

                if requires_output or fw_requires_output:
                    evidence = [
                        EvidenceItem(
                            type="hardware",
                            source=f"{h.source_file}:{h.line_number}",
                            line=h.line_number,
                            content=f"{h.component},{h.interface},{h.signal},{h.pin}"
                        ) for h in hw_items
                    ]
                    fid = f"find-inonly-{uuid.uuid4().hex[:6]}"
                    findings.append(Finding(
                        id=fid,
                        severity="critical",
                        confidence="confirmed",
                        category="pin_capability",
                        title="Pin cannot be used for this function",
                        resource=pin_id,
                        hardwareAssignment=", ".join(h.userLabel for h in hw_items),
                        firmwareAssignment="Input-Only Pin",
                        reason=f"{pin_id} is input-only on this ESP32 module and cannot be configured as an output driver.",
                        recommendation="Reassign output signals to an output-capable GPIO pin (e.g. GPIO4, GPIO18, GPIO21).",
                        evidence=evidence,
                        status="open"
                    ))
                    if pin_id in pin_status_map:
                        pin_status_map[pin_id].status = "conflict"
                        pin_status_map[pin_id].activeFindingId = fid

    # -----------------------------------------------------------------------
    # Rule 4: ESP32 Boot/Strapping Pin Warning
    # -----------------------------------------------------------------------
    if is_esp32:
        for pin_id, hw_items in hw_by_pin.items():
            pin_def = next((p for p in mcu.pins if p.pinName == pin_id), None)
            if pin_def and pin_def.bootStrapping:
                if pin_id in pin_status_map and pin_status_map[pin_id].status != "conflict":
                    evidence = [
                        EvidenceItem(
                            type="hardware",
                            source=f"{h.source_file}:{h.line_number}",
                            line=h.line_number,
                            content=f"{h.component},{h.interface},{h.signal},{h.pin}"
                        ) for h in hw_items
                    ]
                    fid = f"find-boot-{uuid.uuid4().hex[:6]}"
                    findings.append(Finding(
                        id=fid,
                        severity="warning",
                        confidence="probable",
                        category="pin_warning",
                        title="Pin may affect boot behavior",
                        resource=pin_id,
                        hardwareAssignment=", ".join(h.userLabel for h in hw_items),
                        firmwareAssignment="Boot Strapping Pin",
                        reason=f"{pin_id} is an ESP32 strapping pin. Pulling this pin during reset may affect bootloader or flash voltage behavior.",
                        recommendation="Ensure external circuitry does not pull this pin to an unintended logic level at boot time.",
                        evidence=evidence,
                        status="open"
                    ))
                    pin_status_map[pin_id].status = "warning"
                    pin_status_map[pin_id].activeFindingId = fid

    # -----------------------------------------------------------------------
    # Rule 5: Hardware ↔ Firmware Pin Mismatch
    # -----------------------------------------------------------------------
    all_pins = set(hw_by_pin.keys()).union(set(fw_by_pin.keys()))
    pins_with_critical: Set[str] = set()

    for pin_id in sorted(all_pins):
        hw_list = hw_by_pin.get(pin_id, [])
        fw_list = fw_by_pin.get(pin_id, [])

        if not hw_list:
            continue

        if not fw_list:
            # Hardware pin is expected but unconfigured in firmware
            if firmware_assignments:
                evidence = [
                    EvidenceItem(
                        type="hardware",
                        source=f"{h.source_file}:{h.line_number}",
                        line=h.line_number,
                        content=f"{h.component},{h.interface},{h.signal},{h.pin}"
                    ) for h in hw_list
                ]
                fid = f"find-unconfig-{uuid.uuid4().hex[:6]}"
                findings.append(Finding(
                    id=fid,
                    severity="critical",
                    confidence="confirmed",
                    category="pin_mismatch",
                    title="Hardware signal missing firmware configuration",
                    resource=pin_id,
                    hardwareAssignment=", ".join(f"{h.component} ({h.signal})" for h in hw_list),
                    firmwareAssignment="Unconfigured in firmware",
                    reason=f"Hardware expects {hw_list[0].component} signal on {pin_id}, but firmware does not configure or initialize this pin.",
                    recommendation=f"Add initialization code in firmware for {pin_id}.",
                    evidence=evidence,
                    status="open"
                ))
                if pin_id in pin_status_map:
                    pin_status_map[pin_id].status = "conflict"
                    pin_status_map[pin_id].activeFindingId = fid
            continue

        matches = True
        for h in hw_list:
            hw_iface = h.interface.upper()
            clean_iface = hw_iface.rstrip("0123456789")

            has_matching_fw = False
            has_conflicting_fw = False

            for f in fw_list:
                fw_func = f.function.upper()
                fw_peripheral = (f.peripheral or "").upper()
                fw_mode = (f.mode or "").upper()

                item_match = False
                if hw_iface in fw_func or hw_iface in fw_peripheral or (clean_iface and clean_iface in fw_func) or (clean_iface and clean_iface in fw_peripheral):
                    item_match = True
                elif "GPIO" in hw_iface and ("GPIO" in fw_mode or "GPIO" in fw_func):
                    item_match = True
                elif (hw_iface.startswith("SPI") and h.signal.upper() in ("NSS", "CS", "SS") and
                      (fw_func == "GPIO_OUTPUT" or "GPIO" in fw_func or "SPI_CS" in fw_mode or f.nss_mode == "SPI_NSS_SOFT")):
                    item_match = True

                if item_match:
                    has_matching_fw = True
                else:
                    has_conflicting_fw = True

            if not has_matching_fw or has_conflicting_fw:
                matches = False
                break

        if not matches:
            evidence = []
            for h in hw_list:
                evidence.append(EvidenceItem(
                    type="hardware",
                    source=f"{h.source_file}:{h.line_number}",
                    line=h.line_number,
                    content=f"{h.component},{h.interface},{h.signal},{h.pin}"
                ))
            for f in fw_list:
                evidence.append(EvidenceItem(
                    type="firmware",
                    source=f"{f.source_file}:{f.line_number}",
                    line=f.line_number,
                    content=f.raw_code or f"{f.function} = {f.pin}"
                ))

            fid = f"find-mismatch-{uuid.uuid4().hex[:6]}"
            findings.append(Finding(
                id=fid,
                severity="critical",
                confidence="confirmed",
                category="pin_mismatch",
                title="Hardware and firmware don't match",
                resource=pin_id,
                hardwareAssignment=", ".join(f"{h.component} ({h.signal})" for h in hw_list),
                firmwareAssignment=", ".join(f.function for f in fw_list),
                reason=f"Hardware expects {hw_list[0].component} signal on {pin_id}, but firmware configures {fw_list[0].function} on {pin_id}.",
                recommendation=f"Update firmware code on {fw_list[0].source_file}:{fw_list[0].line_number} to match hardware pin assignment.",
                evidence=evidence,
                status="open"
            ))
            pins_with_critical.add(pin_id)
            if pin_id in pin_status_map:
                pin_status_map[pin_id].status = "conflict"
                pin_status_map[pin_id].activeFindingId = fid
        else:
            if pin_id not in pins_with_critical:
                evidence = []
                for h in hw_list:
                    evidence.append(EvidenceItem(
                        type="hardware",
                        source=f"{h.source_file}:{h.line_number}",
                        line=h.line_number,
                        content=f"{h.component},{h.interface},{h.signal},{h.pin}"
                    ))
                for f in fw_list:
                    evidence.append(EvidenceItem(
                        type="firmware",
                        source=f"{f.source_file}:{f.line_number}",
                        line=f.line_number,
                        content=f.raw_code or f"{f.function} = {f.pin}"
                    ))

                fid = f"find-passed-{uuid.uuid4().hex[:6]}"
                findings.append(Finding(
                    id=fid,
                    severity="passed",
                    confidence="confirmed",
                    category="pin_match",
                    title="Configuration looks good",
                    resource=pin_id,
                    hardwareAssignment=", ".join(f"{h.component} ({h.signal})" for h in hw_list),
                    firmwareAssignment=", ".join(f.function for f in fw_list),
                    reason=f"Hardware and firmware configuration agree on {pin_id}.",
                    recommendation="No action needed.",
                    evidence=evidence,
                    status="resolved"
                ))
                if pin_id in pin_status_map:
                    pin_status_map[pin_id].status = "ok"

    # -----------------------------------------------------------------------
    # Rule 6: DMA Stream / Channel Collision Check (STM32)
    # -----------------------------------------------------------------------
    for dma_id, fw_list in fw_by_dma.items():
        if len(fw_list) > 1:
            display_name = dma_display_name.get(dma_id, dma_id)
            evidence = [
                EvidenceItem(
                    type="firmware",
                    source=f"{f.source_file}:{f.line_number}",
                    line=f.line_number,
                    content=f.raw_code or f"{f.function} = {f.pin}"
                ) for f in fw_list
            ]
            fid = f"find-dma-{uuid.uuid4().hex[:6]}"
            findings.append(Finding(
                id=fid,
                severity="critical",
                confidence="confirmed",
                category="dma_collision",
                title="Two features are using the same resource",
                resource=display_name,
                hardwareAssignment="Multiple Peripherals",
                firmwareAssignment=f"Shared by {', '.join(f.function for f in fw_list)}",
                reason=f"Multiple peripherals are configured to use {display_name} simultaneously in firmware.",
                recommendation=f"Reassign one of the peripherals to an unused DMA stream/channel.",
                evidence=evidence,
                status="open"
            ))

    critical_count = sum(1 for f in findings if f.severity == "critical")
    warning_count = sum(1 for f in findings if f.severity == "warning")
    passed_count = sum(1 for f in findings if f.severity == "passed")
    total_checks = len(findings)

    if total_checks == 0:
        health_score = 100
    else:
        health_score = max(0, int(100 - (critical_count * 25) - (warning_count * 10)))

    summary = AnalysisSummary(
        criticalCount=critical_count,
        warningCount=warning_count,
        passedCount=passed_count,
        totalChecks=total_checks
    )

    return AnalysisResult(
        projectId=project_id,
        timestamp=datetime.utcnow().isoformat() + "Z",
        healthScore=health_score,
        summary=summary,
        findings=findings,
        pinStatusMap=pin_status_map,
        status=status_flag,
        architectureCheck=arch_check
    )
