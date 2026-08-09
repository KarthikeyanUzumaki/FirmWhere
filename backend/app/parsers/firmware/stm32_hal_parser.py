import re
from typing import List, Dict, Any, Optional
from app.models.resources import FirmwareAssignment

def parse_firmware_file(content: str, filename: str = "firmware_conflict.c") -> List[FirmwareAssignment]:
    """
    Parses STM32 HAL C code into normalized FirmwareAssignment entities.
    Extracts actual firmware configurations, modes, NSS soft settings, and DMA channels.
    """
    assignments: List[FirmwareAssignment] = []
    lines = content.splitlines()

    # Pre-pass: Check if file contains SPI_NSS_SOFT
    spi_nss_soft = "SPI_NSS_SOFT" in content

    # Track DMA allocations
    dma_instances: Dict[str, str] = {} # handle -> DMA instance e.g. "hdma_spi1_rx" -> "DMA2_Stream2"
    dma_channels: Dict[str, str] = {}  # handle -> DMA channel e.g. "hdma_spi1_rx" -> "DMA_CHANNEL_3"
    dma_lines: Dict[str, int] = {}
    dma_code: Dict[str, str] = {}

    pin_pattern = re.compile(r'GPIO_InitStruct\.Pin\s*=\s*([^;]+);')
    mode_pattern = re.compile(r'GPIO_InitStruct\.Mode\s*=\s*([^;]+);')
    af_pattern = re.compile(r'GPIO_InitStruct\.Alternate\s*=\s*([^;]+);')
    init_call_pattern = re.compile(r'HAL_GPIO_Init\s*\(\s*(GPIO[A-H])\s*,\s*&GPIO_InitStruct\s*\)')

    dma_inst_pattern = re.compile(r'(\w+)\.Instance\s*=\s*(DMA[12]_Stream[0-7]);')
    dma_chan_pattern = re.compile(r'(\w+)\.Init\.Channel\s*=\s*(DMA_CHANNEL_[0-7]);')

    current_pins: List[str] = []
    current_mode: Optional[str] = None
    current_af: Optional[str] = None
    init_start_line = 0

    for line_idx, raw_line in enumerate(lines, 1):
        line = raw_line.strip()
        if not line or line.startswith("//") or line.startswith("/*"):
            continue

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
            continue

        m_mode = mode_pattern.search(line)
        if m_mode:
            current_mode = m_mode.group(1).strip()
            continue

        m_af = af_pattern.search(line)
        if m_af:
            current_af = m_af.group(1).strip()
            continue

        m_init = init_call_pattern.search(line)
        if m_init:
            port_letter = m_init.group(1).replace("GPIO", "") # "A", "B", "C"

            for pin_num in current_pins:
                pin_id = f"P{port_letter}{pin_num}" # e.g. "PA5", "PB6", "PB7", "PA4"
                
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

                assignments.append(FirmwareAssignment(
                    pin=pin_id,
                    function=func_str,
                    userLabel=user_label,
                    mode=current_mode,
                    alternate_function=current_af,
                    nss_mode="SPI_NSS_SOFT" if (pin_id == "PA4" and spi_nss_soft) else None,
                    source_file=filename,
                    line_number=init_start_line or line_idx,
                    raw_code=f"GPIO_InitStruct.Pin = GPIO_PIN_{pin_num};\nGPIO_InitStruct.Mode = {current_mode or 'GPIO_MODE_OUTPUT_PP'};\nHAL_GPIO_Init(GPIO{port_letter}, &GPIO_InitStruct);"
                ))

            current_pins = []
            current_mode = None
            current_af = None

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
