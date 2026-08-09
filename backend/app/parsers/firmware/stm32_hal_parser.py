import re
from typing import List, Dict, Any, Optional
from app.models.resources import FirmwareResource

def parse_firmware_file(content: str, filename: str = "gpio.c") -> List[FirmwareResource]:
    """
    Constrained STM32 HAL Firmware Parser.
    Extracts normalized FirmwareResource entities from C/C++ source code.
    
    Recognizes STM32 HAL patterns:
    - GPIO_InitStruct.Pin = GPIO_PIN_x;
    - GPIO_InitStruct.Mode = GPIO_MODE_x;
    - GPIO_InitStruct.Alternate = GPIO_AFx_y;
    - HAL_GPIO_Init(GPIOx, &GPIO_InitStruct);
    - MX_SPI1_Init(), MX_I2C1_Init(), MX_USART2_UART_Init()
    - hdma_xxx.Instance = DMA1_StreamX;
    """
    resources: List[FirmwareResource] = []
    lines = content.splitlines()

    current_port: Optional[str] = None
    current_pins: List[str] = []
    current_mode: Optional[str] = None
    current_alternate: Optional[str] = None
    current_pull: Optional[str] = None
    current_speed: Optional[str] = None
    init_start_line = 0

    # Pattern matchers
    pin_pattern = re.compile(r'GPIO_InitStruct\.Pin\s*=\s*([^;]+);')
    mode_pattern = re.compile(r'GPIO_InitStruct\.Mode\s*=\s*([^;]+);')
    af_pattern = re.compile(r'GPIO_InitStruct\.Alternate\s*=\s*([^;]+);')
    pull_pattern = re.compile(r'GPIO_InitStruct\.Pull\s*=\s*([^;]+);')
    speed_pattern = re.compile(r'GPIO_InitStruct\.Speed\s*=\s*([^;]+);')
    init_call_pattern = re.compile(r'HAL_GPIO_Init\s*\(\s*(GPIO[A-H])\s*,\s*&GPIO_InitStruct\s*\)')
    
    peripheral_init_pattern = re.compile(r'void\s+MX_([A-Z0-9]+)_Init\s*\(\s*void\s*\)')
    dma_instance_pattern = re.compile(r'(\w+)\.Instance\s*=\s*(DMA[12]_Stream[0-7]);')

    for line_idx, raw_line in enumerate(lines, 1):
        line = raw_line.strip()
        if not line or line.startswith("//"):
            continue

        # Check for Peripheral Inits (e.g. MX_SPI1_Init, MX_I2C1_Init)
        periph_match = peripheral_init_pattern.search(line)
        if periph_match:
            periph_name = periph_match.group(1)
            resources.append(FirmwareResource(
                resource=periph_name,
                function="PERIPHERAL_INIT",
                peripheral=periph_name,
                source_file=filename,
                line_number=line_idx,
                raw_code=line
            ))
            continue

        # Check for DMA allocations
        dma_match = dma_instance_pattern.search(line)
        if dma_match:
            handle_name = dma_match.group(1)
            dma_stream = dma_match.group(2)
            resources.append(FirmwareResource(
                resource=dma_stream,
                function=f"DMA_ALLOCATION ({handle_name})",
                peripheral=handle_name,
                source_file=filename,
                line_number=line_idx,
                raw_code=line
            ))
            continue

        # Check for Pin assignments
        m_pin = pin_pattern.search(line)
        if m_pin:
            init_start_line = line_idx
            raw_pins = m_pin.group(1)
            # e.g. GPIO_PIN_5 | GPIO_PIN_6 or GPIO_PIN_5
            found = re.findall(r'GPIO_PIN_(\d+|[0-1][0-5])', raw_pins)
            current_pins = found
            continue

        m_mode = mode_pattern.search(line)
        if m_mode:
            current_mode = m_mode.group(1).strip()
            continue

        m_af = af_pattern.search(line)
        if m_af:
            current_alternate = m_af.group(1).strip()
            continue

        m_pull = pull_pattern.search(line)
        if m_pull:
            current_pull = m_pull.group(1).strip()
            continue

        m_speed = speed_pattern.search(line)
        if m_speed:
            current_speed = m_speed.group(1).strip()
            continue

        # Check for HAL_GPIO_Init(GPIOx, &GPIO_InitStruct)
        m_init = init_call_pattern.search(line)
        if m_init:
            gpio_port_name = m_init.group(1) # e.g. "GPIOA" -> "PA"
            port_letter = gpio_port_name.replace("GPIO", "") # "A", "B", "C"

            for pin_num in current_pins:
                pin_id = f"P{port_letter}{pin_num}" # e.g. "PA5"
                
                func_str = "GPIO_UNKNOWN"
                if current_mode:
                    if "OUTPUT" in current_mode:
                        func_str = "GPIO_OUTPUT"
                    elif "INPUT" in current_mode:
                        func_str = "GPIO_INPUT"
                    elif "AF" in current_mode:
                        af_name = current_alternate or "AF"
                        # Clean up GPIO_AF5_SPI1 -> SPI1_NSS / SPI1_SCK
                        clean_af = af_name.replace("GPIO_", "")
                        func_str = f"ALTERNATE_FUNCTION ({clean_af})"
                    elif "ANALOG" in current_mode:
                        func_str = "ANALOG_INPUT"

                resources.append(FirmwareResource(
                    resource=pin_id,
                    function=func_str,
                    peripheral=current_alternate if current_alternate else None,
                    alternate_function=current_alternate,
                    mode=current_mode,
                    pull=current_pull,
                    speed=current_speed,
                    source_file=filename,
                    line_number=init_start_line or line_idx,
                    raw_code=line
                ))

            # Reset struct state for next block
            current_pins = []
            current_mode = None
            current_alternate = None
            current_pull = None
            current_speed = None

    return resources
