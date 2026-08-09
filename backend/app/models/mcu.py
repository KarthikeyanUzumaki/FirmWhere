from typing import List, Dict, Optional
from pydantic import BaseModel

class MCUPinDefinition(BaseModel):
    pinNumber: int          # Physical pin index or GPIO number
    pinName: str            # "PA5", "PB6", "GPIO21", "GPIO34", "3V3"
    isGpioCapable: bool     # True for assignable GPIOs
    pinType: str            # "gpio", "power", "ground", "system", "reset", "oscillator"
    defaultSignal: Optional[str] = None
    alternateFunctions: Dict[str, str] = {} # STM32: {"AF05": "SPI1_SCK"}
    
    # ESP32 Specific Capability Flags & Restrictions
    gpioNumber: Optional[int] = None
    inputOnly: bool = False
    flashReserved: bool = False
    bootStrapping: bool = False
    adcCapable: bool = False
    touchCapable: bool = False
    uartCapable: bool = False
    spiCapable: bool = False
    i2cCapable: bool = False

class MCUSpecification(BaseModel):
    mcuId: str              # "STM32F446RE" or "ESP32-WROOM-32"
    name: str               # "STM32F446RE" or "ESP32-WROOM-32"
    family: str             # "STM32F4" or "ESP32"
    package: str            # "LQFP64" or "ESP32-WROOM-32 Module"
    routingModel: str = "alternate_function" # "alternate_function" or "gpio_matrix"
    totalPhysicalPins: int  # 64 or 38
    gpioPinCount: int       # 50 or 34
    core: str               # "ARM Cortex-M4 @ 180MHz" or "Dual-core Xtensa LX6 @ 240MHz"
    flashKb: int            # 512 or 4096
    sramKb: int             # 128 or 520
    pins: List[MCUPinDefinition]
