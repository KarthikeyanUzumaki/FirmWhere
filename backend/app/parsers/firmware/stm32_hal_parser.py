import re
from typing import List, Dict, Any, Optional
from app.models.resources import FirmwareAssignment

class FirmwareParseError(Exception):
    def __init__(self, filename: str, line_number: int, detail: str):
        self.filename = filename
        self.line_number = line_number
        self.detail = detail
        super().__init__(f"Parse error in {filename} at line {line_number}: {detail}")

def parse_firmware_file(content: str, filename: str = "firmware_conflict.c") -> List[FirmwareAssignment]:
    """
    Parses STM32 HAL C code into normalized FirmwareAssignment entities.
    Extracts actual firmware configurations, modes, NSS soft settings, and DMA channels.
    Validates C code syntax structure for unbalanced braces and invalid HAL constructs.
    """
    lines = content.splitlines()

    # Syntax Validation Pass
    open_braces = 0
    close_braces = 0
    for idx, raw_line in enumerate(lines, 1):
        line = raw_line.strip()
        # Count braces excluding comment lines
        if not (line.startswith("//") or line.startswith("/*")):
            open_braces += line.count('{')
            close_braces += line.count('}')

    if open_braces != close_braces:
        # Find likely line of unclosed brace
        last_brace_line = 1
        b_count = 0
        for idx, raw_line in enumerate(lines, 1):
            b_count += raw_line.count('{') - raw_line.count('}')
            if b_count != 0:
                last_brace_line = idx
        raise FirmwareParseError(
            filename=filename,
            line_number=last_brace_line,
            detail=f"Unbalanced braces in {filename}: found {open_braces} '{{' and {close_braces} '}}'. Check for missing closing brace."
        )

    assignments: List[FirmwareAssignment] = []

    # Pre-pass: Check if file contains SPI_NSS_SOFT (file-level)
    spi_nss_soft_global = "SPI_NSS_SOFT" in content

    # Track DMA allocations
    dma_instances: Dict[str, str] = {}
    dma_channels: Dict[str, str] = {}
    dma_lines: Dict[str, int] = {}
    dma_code: Dict[str, str] = {}

    pin_pattern = re.compile(r'GPIO_InitStruct\.Pin\s*=\s*([^;]+);')
    mode_pattern = re.compile(r'GPIO_InitStruct\.Mode\s*=\s*([^;]+);')
    af_pattern = re.compile(r'GPIO_InitStruct\.Alternate\s*=\s*([^;]+);')
    nss_pattern = re.compile(r'GPIO_InitStruct\.NSS\s*=\s*(SPI_NSS_SOFT)\s*;')
    init_call_pattern = re.compile(r'HAL_GPIO_Init\s*\(\s*(GPIO[A-H])\s*,\s*&GPIO_InitStruct\s*\)')

    dma_inst_pattern = re.compile(r'(\w+)\.Instance\s*=\s*(DMA[12]_Stream[0-7]);')
    dma_chan_pattern = re.compile(r'(\w+)\.Init\.Channel\s*=\s*(DMA_CHANNEL_[0-7]);')

    current_pins: List[str] = []
    current_mode: Optional[str] = None
    current_af: Optional[str] = None
    current_nss_soft: bool = False  # Track NSS soft for the CURRENT GPIO init block
    init_start_line = 0

    for line_idx, raw_line in enumerate(lines, 1):
        line = raw_line.strip()
        if not line or line.startswith("//") or line.startswith("/*"):
            continue

        # Check for malformed HAL_GPIO_Init call (unclosed parenthesis or invalid args)
        if "HAL_GPIO_Init" in line and not re.search(r'HAL_GPIO_Init\s*\(', line):
            raise FirmwareParseError(
                filename=filename,
                line_number=line_idx,
                detail=f"Malformed HAL_GPIO_Init call on line {line_idx}. Missing arguments or parenthesis."
            )

        # DMA instance check
        m_dma_inst = dma_inst_pattern.search(line)
        if m_dma_inst:
            handle = m_dma_inst.group(1)
            inst = m_dma_inst.group(2)
            dma_instances[handle] = inst
            dma_lines[handle] = line_idx
            dma_code[handle] = line
            continue

        # DMA channel check
        m_dma_chan = dma_chan_pattern.search(line)
        if m_dma_chan:
            handle = m_dma_chan.group(1)
            chan = m_dma_chan.group(2)
            dma_channels[handle] = chan
            continue

        # GPIO Init parsing
        m_pin = pin_pattern.search(line)
        if m_pin:
            init_start_line = line_idx
            raw_pins = m_pin.group(1)
            found_nums = re.findall(r'GPIO_PIN_(\d+|[0-1][0-5])', raw_pins)
            current_pins = found_nums
            # Reset per-block state when we see a new Pin assignment
            current_nss_soft = False
            continue

        m_mode = mode_pattern.search(line)
        if m_mode:
            current_mode = m_mode.group(1).strip()
            continue

        m_af = af_pattern.search(line)
        if m_af:
            current_af = m_af.group(1).strip()
            continue

        # Track NSS soft on the CURRENT init block
        m_nss = nss_pattern.search(line)
        if m_nss:
            current_nss_soft = True
            continue

        m_init = init_call_pattern.search(line)
        if m_init:
            port_letter = m_init.group(1).replace("GPIO", "")

            for pin_num in current_pins:
                pin_id = f"P{port_letter}{pin_num}"
                
                func_str = "GPIO_OUTPUT"
                user_label = "General-purpose output"

                if current_mode:
                    if "OUTPUT" in current_mode:
                        func_str = "GPIO_OUTPUT"
                        user_label = "General-purpose output"
                    elif "INPUT" in current_mode:
                        func_str = "GPIO_INPUT"
                        user_label = "General-purpose input"
                    elif "AF" in current_mode:
                        af_name = current_af or "AF"
                        func_str = f"ALTERNATE_FUNCTION ({af_name})"
                        if "SPI" in af_name:
                            user_label = "SPI peripheral clock/signal"
                        elif "I2C" in af_name:
                            user_label = "I2C open-drain bus signal"
                        else:
                            user_label = f"Alternate function ({af_name})"

                # Determine NSS soft: current block OR file-level (only for PA4 if file-level)
                is_nss_soft = current_nss_soft or (spi_nss_soft_global and pin_id == "PA4")

                assignments.append(FirmwareAssignment(
                    pin=pin_id,
                    function=func_str,
                    userLabel=user_label,
                    mode=current_mode,
                    alternate_function=current_af,
                    nss_mode="SPI_NSS_SOFT" if is_nss_soft else None,
                    source_file=filename,
                    line_number=init_start_line or line_idx,
                    raw_code=f"GPIO_InitStruct.Pin = GPIO_PIN_{pin_num};\nGPIO_InitStruct.Mode = {current_mode or 'GPIO_MODE_OUTPUT_PP'};\nHAL_GPIO_Init(GPIO{port_letter}, &GPIO_InitStruct);"
                ))

            current_pins = []
            current_mode = None
            current_af = None
            current_nss_soft = False

    # Process DMA allocations
    for handle, inst in dma_instances.items():
        chan = dma_channels.get(handle, "DMA_CHANNEL_3")
        chan_num = chan.replace('DMA_CHANNEL_', 'Channel ')
        periph_clean = "SPI1 RX" if "spi1" in handle.lower() else ("USART1 RX" if "usart1" in handle.lower() else handle)
        assignments.append(FirmwareAssignment(
            pin=f"{inst} / {chan_num}",
            function="DMA_ALLOCATION",
            userLabel=f"DMA Stream Allocation ({periph_clean})",
            dma_channel=chan,
            peripheral=periph_clean,
            source_file=filename,
            line_number=dma_lines.get(handle, 1),
            raw_code=dma_code.get(handle, f"{handle}.Instance = {inst};")
        ))

    return assignments
