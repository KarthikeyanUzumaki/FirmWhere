import re
from typing import List, Dict, Tuple, Optional
from app.models.resources import HardwareAssignment, FirmwareAssignment
from app.models.validation import ArchitectureCheck

def get_mcu_target_architecture(mcu_target: str) -> str:
    """
    Returns canonical target architecture string ('stm32' or 'esp32').
    """
    if not mcu_target:
        return "stm32"
    u = mcu_target.upper()
    if "ESP32" in u:
        return "esp32"
    if "STM32" in u:
        return "stm32"
    return "stm32"


def detect_hardware_architecture(hardware_assignments: List[HardwareAssignment]) -> str:
    """
    Deterministically detects hardware map architecture ('stm32', 'esp32', or 'unknown').
    Inspects pin names and interface identifiers.
    """
    if not hardware_assignments:
        return "unknown"

    stm32_score = 0
    esp32_score = 0

    stm32_pin_regex = re.compile(r'^(P[A-H]\d{1,2}|VBAT|NRST|BOOT0)$', re.IGNORECASE)
    stm32_interface_regex = re.compile(r'^(SPI[1-6]|I2C[1-4]|USART[1-6]|UART[1-8]|CAN[1-3]|TIM[1-9]|DMA[12]_Stream[0-7])$', re.IGNORECASE)
    esp32_pin_regex = re.compile(r'^(GPIO_?\d{1,2}|SENSOR_V[PN])$', re.IGNORECASE)

    for hw in hardware_assignments:
        pin = hw.pin.strip().upper()
        if stm32_pin_regex.match(pin):
            stm32_score += 3
        elif esp32_pin_regex.match(pin) or (pin.startswith("GPIO") and not pin.startswith("GPI_")):
            esp32_score += 3

        if stm32_interface_regex.match(hw.interface):
            stm32_score += 1

    if stm32_score > 0 and stm32_score > esp32_score:
        return "stm32"
    if esp32_score > 0 and esp32_score > stm32_score:
        return "esp32"
    return "unknown"


def detect_firmware_architecture(
    raw_firmware_files: Optional[Dict[str, str]] = None,
    firmware_assignments: Optional[List[FirmwareAssignment]] = None
) -> str:
    """
    Deterministically detects firmware code architecture ('stm32', 'esp32', or 'unknown').
    Inspects raw C/C++ source code and extracted firmware assignments.
    """
    combined_code = ""
    if raw_firmware_files:
        combined_code += "\n".join(raw_firmware_files.values())

    if firmware_assignments:
        for fw in firmware_assignments:
            if fw.raw_code:
                combined_code += f"\n{fw.raw_code}"
            if fw.function:
                combined_code += f"\n{fw.function}"
            if fw.mode:
                combined_code += f"\n{fw.mode}"

    if not combined_code.strip():
        return "unknown"

    stm32_score = 0
    esp32_score = 0

    # Strong STM32 HAL Indicators
    if re.search(r'#include\s+["<](?:stm32[fgh]\dxx(?:_hal)?|main)\.h[">]', combined_code, re.IGNORECASE):
        stm32_score += 10
    if "HAL_GPIO_Init" in combined_code or "GPIO_InitTypeDef" in combined_code:
        stm32_score += 10
    if "HAL_SPI_Init" in combined_code or "HAL_I2C_Init" in combined_code:
        stm32_score += 8
    if re.search(r'GPIO_PIN_\d{1,2}', combined_code):
        stm32_score += 5
    if re.search(r'GPIO_AF\d+_\w+', combined_code):
        stm32_score += 5
    if re.search(r'DMA[12]_Stream[0-7]', combined_code):
        stm32_score += 5
    if re.search(r'__HAL_RCC_\w+_CLK_ENABLE', combined_code):
        stm32_score += 5

    # Strong ESP32 / Arduino / ESP-IDF Indicators
    if re.search(r'#include\s+["<](?:Arduino|Wire|SPI|esp_system|driver/gpio|driver/i2c|driver/spi_master)\.h[">]', combined_code, re.IGNORECASE):
        esp32_score += 10
    if re.search(r'Wire\.begin\s*\(', combined_code):
        esp32_score += 8
    if re.search(r'SPI\.begin\s*\(', combined_code):
        esp32_score += 8
    if re.search(r'pinMode\s*\(\s*(?:GPIO_NUM_)?\d+', combined_code, re.IGNORECASE):
        esp32_score += 6
    if re.search(r'digitalWrite\s*\(\s*(?:GPIO_NUM_)?\d+', combined_code, re.IGNORECASE):
        esp32_score += 5
    if "gpio_set_direction" in combined_code or "gpio_config_t" in combined_code or "GPIO_NUM_" in combined_code:
        esp32_score += 8

    if stm32_score >= 3 and stm32_score > esp32_score:
        return "stm32"
    if esp32_score >= 3 and esp32_score > stm32_score:
        return "esp32"
    return "unknown"


def check_architecture_compatibility(
    selected_mcu: str,
    hardware_assignments: List[HardwareAssignment],
    raw_firmware_files: Dict[str, str] = None,
    firmware_assignments: List[FirmwareAssignment] = None
) -> ArchitectureCheck:
    """
    Performs deterministic architecture compatibility check BEFORE running pin validation engine.
    """
    selected_arch = get_mcu_target_architecture(selected_mcu)
    hw_arch = detect_hardware_architecture(hardware_assignments)
    fw_arch = detect_firmware_architecture(raw_firmware_files, firmware_assignments)

    is_compatible = True
    reason = "Target architecture and project files match."

    # Check 1: Hardware architecture mismatch
    if hw_arch != "unknown" and hw_arch != selected_arch:
        is_compatible = False
        reason = f"Selected MCU target is {selected_mcu} ({selected_arch.upper()}), but uploaded hardware map contains {hw_arch.upper()}-style pin assignments."

    # Check 2: Firmware architecture mismatch
    if fw_arch != "unknown" and fw_arch != selected_arch:
        is_compatible = False
        reason = f"FirmWhere detected {fw_arch.upper()} firmware code, but this project is configured for {selected_mcu}."

    # Check 3: Hardware & Firmware cross-mismatch (e.g. STM32 hw + ESP32 fw)
    if hw_arch != "unknown" and fw_arch != "unknown" and hw_arch != fw_arch:
        is_compatible = False
        reason = f"Hardware map ({hw_arch.upper()}) and firmware source code ({fw_arch.upper()}) appear to target different MCU architectures."

    print(f"[ArchitectureGate Debug] Selected MCU: {selected_mcu} ({selected_arch}) | HW Detected: {hw_arch} | FW Detected: {fw_arch} | Compatible: {is_compatible}")

    return ArchitectureCheck(
        selectedMCU=selected_mcu,
        selectedArchitecture=selected_arch,
        detectedHardwareArchitecture=hw_arch,
        detectedFirmwareArchitecture=fw_arch,
        compatible=is_compatible,
        reason=reason
    )
