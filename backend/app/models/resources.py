from typing import Optional, List, Dict, Any
from pydantic import BaseModel

class HardwareAssignment(BaseModel):
    pin: str                   # e.g. "PA5", "PB6", "PB7", "PA4"
    component: str             # e.g. "SPI_FLASH", "MPU6050", "OLED"
    interface: str             # e.g. "SPI1", "I2C1", "GPIO"
    signal: str                # e.g. "SCK", "SDA", "SCL", "NSS", "OUTPUT"
    userLabel: str             # e.g. "Flash memory — Clock signal"
    line_number: int           # e.g. 2
    source_file: str = "hardware_map_conflict.csv"

class FirmwareAssignment(BaseModel):
    pin: str                   # e.g. "PA5", "PB6", "PB7", "PA4", "DMA2_Stream2"
    function: str              # e.g. "GPIO_OUTPUT", "SPI1_SCK", "I2C1_SDA"
    userLabel: str             # e.g. "General-purpose output", "I2C1 SCL Clock"
    mode: Optional[str] = None # e.g. "GPIO_MODE_OUTPUT_PP", "GPIO_MODE_AF_OD"
    alternate_function: Optional[str] = None # e.g. "GPIO_AF5_SPI1"
    nss_mode: Optional[str] = None           # e.g. "SPI_NSS_SOFT"
    dma_channel: Optional[str] = None        # e.g. "DMA_CHANNEL_3"
    peripheral: Optional[str] = None         # e.g. "SPI1_RX", "USART1_RX"
    source_file: str = "firmware_conflict.c"
    line_number: int = 1
    raw_code: Optional[str] = None

class MCUCapability(BaseModel):
    pin: str
    isGpioCapable: bool
    pinType: str
    alternateFunctions: List[str] = [] # e.g. ["SPI1_SCK", "TIM2_CH1"]

class EvidenceItem(BaseModel):
    type: str       # "hardware" | "firmware"
    source: str     # e.g. "hardware_map_conflict.csv:2" or "firmware_conflict.c:21"
    line: int
    content: str    # Raw line content from actual file
