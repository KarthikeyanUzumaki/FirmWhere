from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field

class HardwareResource(BaseModel):
    component: str  # e.g. "MPU6050", "OLED", "STATUS_LED"
    interface: str  # e.g. "I2C1", "GPIO", "SPI1"
    signal: str     # e.g. "SDA", "SCL", "OUTPUT", "NSS", "TX"
    pin: str        # e.g. "PB7", "PB6", "PA5", "PA9"
    line_number: Optional[int] = None
    source_file: Optional[str] = "hardware.csv"

class FirmwareResource(BaseModel):
    resource: str           # e.g. "PA5", "PB6", "I2C1", "SPI1", "DMA1_Stream5"
    function: str           # e.g. "GPIO_OUTPUT", "SPI1_NSS", "I2C1_SCL", "USART2_RX"
    peripheral: Optional[str] = None # e.g. "SPI1", "I2C1", "USART2"
    alternate_function: Optional[str] = None # e.g. "AF05", "AF04"
    mode: Optional[str] = None       # e.g. "GPIO_MODE_AF_PP", "GPIO_MODE_OUTPUT_PP"
    pull: Optional[str] = None       # e.g. "GPIO_NOPULL", "GPIO_PULLUP"
    speed: Optional[str] = None      # e.g. "GPIO_SPEED_FREQ_VERY_HIGH"
    source_file: str                 # e.g. "gpio.c", "main.c", "spi.c"
    line_number: int                 # e.g. 42
    raw_code: Optional[str] = None   # exact string snippet

class EvidenceItem(BaseModel):
    type: str  # "hardware" | "firmware"
    source: str # e.g. "hardware.csv:6" or "gpio.c:42"
    line: int
    content: str # Raw line content
