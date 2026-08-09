from typing import List, Dict, Optional
from pydantic import BaseModel

class MCUPinDefinition(BaseModel):
    pinNumber: int          # 1 to 64
    pinName: str            # "PA5", "VBAT", "NRST", "PB6"
    isGpioCapable: bool     # True for PA0-15, PB0-15, PC0-15, PD2, PH0-1
    pinType: str            # "gpio", "power", "ground", "system", "reset", "oscillator"
    defaultSignal: Optional[str] = None
    alternateFunctions: Dict[str, str] = {} # e.g. {"AF05": "SPI1_SCK", "AF01": "TIM2_CH1"}

class MCUSpecification(BaseModel):
    mcuId: str              # "STM32F446RE"
    name: str               # "STM32F446RE"
    family: str             # "STM32F4"
    package: str            # "LQFP64"
    totalPhysicalPins: int  # 64
    gpioPinCount: int       # 50
    core: str               # "ARM Cortex-M4 @ 180MHz"
    flashKb: int            # 512
    sramKb: int             # 128
    pins: List[MCUPinDefinition]
