from typing import Dict, List, Any, Optional
from app.models.mcu import MCUSpecification, MCUPinDefinition

def build_stm32f446re_db() -> MCUSpecification:
    """
    Constructs accurate STM32F446RE LQFP64 pinout resource database.
    Package: LQFP64 (64 physical pins)
    GPIO Pins: 50 (PA0-15, PB0-15, PC0-15, PD2, PH0, PH1)
    Dedicated/Power/System: 14 pins
    Routing Model: alternate_function
    """
    raw_pins = [
        (1, "VBAT", False, "power", {}),
        (2, "PC13", True, "gpio", {"AF00": "RTC_TAMP1", "AF01": "TIM1_CH1N", "AF02": "EVENTOUT"}),
        (3, "PC14-OSC32_IN", True, "gpio", {"AF00": "OSC32_IN"}),
        (4, "PC15-OSC32_OUT", True, "gpio", {"AF00": "OSC32_OUT"}),
        (5, "PH0-OSC_IN", True, "gpio", {"AF00": "OSC_IN"}),
        (6, "PH1-OSC_OUT", True, "gpio", {"AF00": "OSC_OUT"}),
        (7, "NRST", False, "reset", {}),
        (8, "PC0", True, "gpio", {"AF00": "ADC123_IN10", "AF01": "SAI1_MCLK_A", "AF02": "EVENTOUT"}),
        (9, "PC1", True, "gpio", {"AF00": "ADC123_IN11", "AF01": "SAI1_SD_A", "AF02": "EVENTOUT"}),
        (10, "PC2", True, "gpio", {"AF00": "ADC123_IN12", "AF05": "SPI2_MISO", "AF07": "USART2_EXTI"}),
        (11, "PC3", True, "gpio", {"AF00": "ADC123_IN13", "AF05": "SPI2_MOSI", "AF06": "I2S2_SD"}),
        (12, "VSSA", False, "ground", {}),
        (13, "VDDA", False, "power", {}),
        (14, "PA0", True, "gpio", {"AF01": "TIM2_CH1", "AF02": "TIM5_CH1", "AF07": "USART2_CTS", "AF08": "UART4_TX"}),
        (15, "PA1", True, "gpio", {"AF01": "TIM2_CH2", "AF02": "TIM5_CH2", "AF07": "USART2_RTS", "AF08": "UART4_RX"}),
        (16, "PA2", True, "gpio", {"AF01": "TIM2_CH3", "AF03": "TIM9_CH1", "AF07": "USART2_TX", "AF00": "ADC123_IN2"}),
        (17, "PA3", True, "gpio", {"AF01": "TIM2_CH4", "AF03": "TIM9_CH2", "AF07": "USART2_RX", "AF00": "ADC123_IN3"}),
        (18, "VSS", False, "ground", {}),
        (19, "VDD", False, "power", {}),
        (20, "PA4", True, "gpio", {"AF05": "SPI1_NSS", "AF06": "SPI3_NSS", "AF07": "USART2_CK", "AF00": "ADC12_IN4"}),
        (21, "PA5", True, "gpio", {"AF05": "SPI1_SCK", "AF01": "TIM2_CH1_ETR", "AF03": "TIM8_CH1N", "AF00": "ADC12_IN5"}),
        (22, "PA6", True, "gpio", {"AF05": "SPI1_MISO", "AF02": "TIM3_CH1", "AF03": "TIM8_BKIN", "AF01": "TIM13_CH1"}),
        (23, "PA7", True, "gpio", {"AF05": "SPI1_MOSI", "AF01": "TIM1_CH1N", "AF02": "TIM3_CH2", "AF03": "TIM8_CH1N"}),
        (24, "PC4", True, "gpio", {"AF00": "ADC12_IN14", "AF02": "EVENTOUT"}),
        (25, "PC5", True, "gpio", {"AF00": "ADC12_IN15", "AF02": "EVENTOUT"}),
        (26, "PB0", True, "gpio", {"AF01": "TIM1_CH2N", "AF02": "TIM3_CH3", "AF03": "TIM8_CH2N", "AF00": "ADC12_IN8"}),
        (27, "PB1", True, "gpio", {"AF01": "TIM1_CH3N", "AF02": "TIM3_CH4", "AF03": "TIM8_CH3N", "AF00": "ADC12_IN9"}),
        (28, "PB2", True, "gpio", {"AF00": "BOOT1", "AF02": "EVENTOUT"}),
        (29, "PB10", True, "gpio", {"AF01": "TIM2_CH3", "AF05": "SPI2_SCK", "AF04": "I2C2_SCL", "AF07": "USART3_TX"}),
        (30, "VCAP_1", False, "system", {}),
        (31, "VSS", False, "ground", {}),
        (32, "VDD", False, "power", {}),
        (33, "PB12", True, "gpio", {"AF05": "SPI2_NSS", "AF04": "I2C2_SMBA", "AF07": "USART3_CK", "AF09": "CAN2_RX"}),
        (34, "PB13", True, "gpio", {"AF05": "SPI2_SCK", "AF01": "TIM1_CH1N", "AF07": "USART3_CTS", "AF09": "CAN2_TX"}),
        (35, "PB14", True, "gpio", {"AF05": "SPI2_MISO", "AF01": "TIM1_CH2N", "AF03": "TIM8_CH2N", "AF07": "USART3_RTS"}),
        (36, "PB15", True, "gpio", {"AF05": "SPI2_MOSI", "AF01": "TIM1_CH3N", "AF03": "TIM8_CH3N", "AF00": "RTC_REFIN"}),
        (37, "PC6", True, "gpio", {"AF02": "TIM3_CH1", "AF03": "TIM8_CH1", "AF06": "I2S2_MCK", "AF08": "USART6_TX"}),
        (38, "PC7", True, "gpio", {"AF02": "TIM3_CH2", "AF03": "TIM8_CH2", "AF06": "I2S3_MCK", "AF08": "USART6_RX"}),
        (39, "PC8", True, "gpio", {"AF02": "TIM3_CH3", "AF03": "TIM8_CH3", "AF08": "USART6_CK"}),
        (40, "PC9", True, "gpio", {"AF02": "TIM3_CH4", "AF03": "TIM8_CH4", "AF04": "I2C3_SDA"}),
        (41, "PA8", True, "gpio", {"AF01": "TIM1_CH1", "AF04": "I2C3_SCL", "AF07": "USART1_CK"}),
        (42, "PA9", True, "gpio", {"AF01": "TIM1_CH2", "AF04": "I2C3_SMBA", "AF07": "USART1_TX"}),
        (43, "PA10", True, "gpio", {"AF01": "TIM1_CH3", "AF07": "USART1_RX"}),
        (44, "PA11", True, "gpio", {"AF01": "TIM1_CH4", "AF07": "USART1_CTS", "AF09": "CAN1_RX", "AF10": "USB_FS_DM"}),
        (45, "PA12", True, "gpio", {"AF01": "TIM1_ETR", "AF07": "USART1_RTS", "AF09": "CAN1_TX", "AF10": "USB_FS_DP"}),
        (46, "PA13", True, "gpio", {"AF00": "JTMS-SWDIO"}),
        (47, "VCAP_2", False, "system", {}),
        (48, "VDD", False, "power", {}),
        (49, "PA14", True, "gpio", {"AF00": "JTCK-SWCLK"}),
        (50, "PA15", True, "gpio", {"AF00": "JTDI", "AF01": "TIM2_CH1_ETR", "AF05": "SPI1_NSS", "AF06": "SPI3_NSS"}),
        (51, "PC10", True, "gpio", {"AF05": "SPI3_SCK", "AF06": "I2S3_CK", "AF07": "USART3_TX", "AF08": "UART4_TX"}),
        (52, "PC11", True, "gpio", {"AF05": "SPI3_MISO", "AF07": "USART3_RX", "AF08": "UART4_RX"}),
        (53, "PC12", True, "gpio", {"AF05": "SPI3_MOSI", "AF06": "I2S3_SD", "AF07": "USART3_CK", "AF08": "UART5_TX"}),
        (54, "PD2", True, "gpio", {"AF02": "TIM3_ETR", "AF08": "UART5_RX", "AF12": "FMC_NWE"}),
        (55, "PB3", True, "gpio", {"AF00": "JTDO-TRACESWO", "AF01": "TIM2_CH2", "AF05": "SPI1_SCK", "AF06": "SPI3_SCK"}),
        (56, "PB4", True, "gpio", {"AF00": "NJTRST", "AF02": "TIM3_CH1", "AF05": "SPI1_MISO", "AF06": "SPI3_MISO"}),
        (57, "PB5", True, "gpio", {"AF01": "TIM2_CH2", "AF02": "TIM3_CH2", "AF05": "SPI1_MOSI", "AF04": "I2C1_SMBA"}),
        (58, "PB6", True, "gpio", {"AF04": "I2C1_SCL", "AF01": "TIM4_CH1", "AF07": "USART1_TX"}),
        (59, "PB7", True, "gpio", {"AF04": "I2C1_SDA", "AF01": "TIM4_CH2", "AF07": "USART1_RX"}),
        (60, "BOOT0", False, "system", {}),
        (61, "PB8", True, "gpio", {"AF04": "I2C1_SCL", "AF01": "TIM4_CH3", "AF02": "TIM10_CH1", "AF09": "CAN1_RX"}),
        (62, "PB9", True, "gpio", {"AF04": "I2C1_SDA", "AF01": "TIM4_CH4", "AF02": "TIM11_CH1", "AF09": "CAN1_TX"}),
        (63, "VSS", False, "ground", {}),
        (64, "VDD", False, "power", {})
    ]

    pin_defs: List[MCUPinDefinition] = []
    gpio_count = 0
    for num, name, is_gpio, ptype, afs in raw_pins:
        if is_gpio:
            gpio_count += 1
        pin_defs.append(MCUPinDefinition(
            pinNumber=num,
            pinName=name.split('-')[0],
            isGpioCapable=is_gpio,
            pinType=ptype,
            alternateFunctions=afs
        ))

    return MCUSpecification(
        mcuId="STM32F446RE",
        name="STM32F446RE",
        family="STM32F4",
        package="LQFP64",
        routingModel="alternate_function",
        totalPhysicalPins=64,
        gpioPinCount=gpio_count,
        core="ARM Cortex-M4 @ 180MHz",
        flashKb=512,
        sramKb=128,
        pins=pin_defs
    )


def build_esp32_wroom32_db() -> MCUSpecification:
    """
    Constructs official Espressif ESP32-WROOM-32 module pinout database.
    Module Pins: 38 physical pins
    GPIO Pins: 34 (GPIO0-GPIO39 except flash/system)
    Routing Model: gpio_matrix (Flexible GPIO Matrix peripheral signal routing)
    Restrictions:
      - GPIO6-GPIO11: Flash Reserved (internal SPI flash)
      - GPIO34-GPIO39: Input-only (no output driver)
      - GPIO0, GPIO2, GPIO5, GPIO12, GPIO15: Boot Strapping Pins
    """
    # (pinNumber, pinName, isGpioCapable, pinType, gpioNum, inputOnly, flashReserved, bootStrapping, adc, touch, uart, spi, i2c)
    raw_esp32_pins = [
        (1, "GND", False, "ground", None, False, False, False, False, False, False, False, False),
        (2, "3V3", False, "power", None, False, False, False, False, False, False, False, False),
        (3, "EN", False, "reset", None, False, False, False, False, False, False, False, False),
        (4, "SENSOR_VP", True, "gpio", 36, True, False, False, True, False, False, False, False), # GPIO36 (Input Only)
        (5, "SENSOR_VN", True, "gpio", 39, True, False, False, True, False, False, False, False), # GPIO39 (Input Only)
        (6, "GPIO34", True, "gpio", 34, True, False, False, True, False, False, False, False),   # GPIO34 (Input Only)
        (7, "GPIO35", True, "gpio", 35, True, False, False, True, False, False, False, False),   # GPIO35 (Input Only)
        (8, "GPIO32", True, "gpio", 32, False, False, False, True, True, False, False, False),
        (9, "GPIO33", True, "gpio", 33, False, False, False, True, True, False, False, False),
        (10, "GPIO25", True, "gpio", 25, False, False, False, True, False, False, False, False),  # DAC1
        (11, "GPIO26", True, "gpio", 26, False, False, False, True, False, False, False, False),  # DAC2
        (12, "GPIO27", True, "gpio", 27, False, False, False, True, True, False, False, False),
        (13, "GPIO14", True, "gpio", 14, False, False, False, True, True, False, True, False),   # HSPI CLK
        (14, "GPIO12", True, "gpio", 12, False, False, True, True, True, False, True, False),    # MTDI Boot
        (15, "GND", False, "ground", None, False, False, False, False, False, False, False, False),
        (16, "GPIO13", True, "gpio", 13, False, False, False, True, True, False, True, False),   # MTCK
        (17, "GPIO9", True, "gpio", 9, False, True, False, False, False, False, True, False),    # Flash Reserved
        (18, "GPIO10", True, "gpio", 10, False, True, False, False, False, False, True, False),  # Flash Reserved
        (19, "GPIO11", True, "gpio", 11, False, True, False, False, False, False, True, False),  # Flash Reserved
        (20, "GPIO6", True, "gpio", 6, False, True, False, False, False, False, True, False),    # Flash Reserved
        (21, "GPIO7", True, "gpio", 7, False, True, False, False, False, False, True, False),    # Flash Reserved
        (22, "GPIO8", True, "gpio", 8, False, True, False, False, False, False, True, False),    # Flash Reserved
        (23, "GPIO15", True, "gpio", 15, False, False, True, True, True, False, True, False),    # MTDO Boot
        (24, "GPIO2", True, "gpio", 2, False, False, True, True, True, False, False, False),     # Boot
        (25, "GPIO0", True, "gpio", 0, False, False, True, True, True, False, False, False),     # Boot (Flashing)
        (26, "GPIO4", True, "gpio", 4, False, False, False, True, True, False, False, False),
        (27, "GPIO16", True, "gpio", 16, False, False, False, False, False, True, False, False),  # UART2 RX
        (28, "GPIO17", True, "gpio", 17, False, False, False, False, False, True, False, False),  # UART2 TX
        (29, "GPIO5", True, "gpio", 5, False, False, True, False, False, False, True, False),     # VSPI CS Boot
        (30, "GPIO18", True, "gpio", 18, False, False, False, False, False, False, True, False),  # VSPI SCK
        (31, "GPIO19", True, "gpio", 19, False, False, False, False, False, False, True, False),  # VSPI MISO
        (32, "GND", False, "ground", None, False, False, False, False, False, False, False, False),
        (33, "GPIO21", True, "gpio", 21, False, False, False, False, False, False, False, True),  # I2C SDA
        (34, "GPIO3", True, "gpio", 3, False, False, False, False, False, True, False, False),   # RXD0
        (35, "GPIO1", True, "gpio", 1, False, False, False, False, False, True, False, False),   # TXD0
        (36, "GPIO22", True, "gpio", 22, False, False, False, False, False, False, False, True),  # I2C SCL
        (37, "GPIO23", True, "gpio", 23, False, False, False, False, False, False, True, False),  # VSPI MOSI
        (38, "GND", False, "ground", None, False, False, False, False, False, False, False, False)
    ]

    pin_defs: List[MCUPinDefinition] = []
    gpio_count = 0

    for num, name, is_gpio, ptype, gnum, in_only, fl_res, boot_strap, adc, touch, uart, spi, i2c in raw_esp32_pins:
        if is_gpio:
            gpio_count += 1
        
        # Build peripheral matrix capabilities dictionary
        matrix_capabilities: Dict[str, str] = {}
        if is_gpio and not fl_res:
            matrix_capabilities["GPIO"] = "GPIO_MATRIX"
            if i2c:
                matrix_capabilities["I2C"] = "I2C_SDA_SCL"
            if spi:
                matrix_capabilities["SPI"] = "SPI_MATRIX"
            if uart:
                matrix_capabilities["UART"] = "UART_MATRIX"

        pin_defs.append(MCUPinDefinition(
            pinNumber=num,
            pinName=name,
            isGpioCapable=is_gpio,
            pinType=ptype,
            gpioNumber=gnum,
            inputOnly=in_only,
            flashReserved=fl_res,
            bootStrapping=boot_strap,
            adcCapable=adc,
            touchCapable=touch,
            uartCapable=uart,
            spiCapable=spi,
            i2cCapable=i2c,
            alternateFunctions=matrix_capabilities
        ))

    return MCUSpecification(
        mcuId="ESP32-WROOM-32",
        name="ESP32-WROOM-32",
        family="ESP32",
        package="ESP32-WROOM-32 Module",
        routingModel="gpio_matrix",
        totalPhysicalPins=38,
        gpioPinCount=gpio_count, # 34
        core="Dual-core Xtensa LX6 @ 240MHz",
        flashKb=4096,
        sramKb=520,
        pins=pin_defs
    )


# Singleton MCU database cache
STM32F446RE_SPEC = build_stm32f446re_db()
ESP32_WROOM32_SPEC = build_esp32_wroom32_db()

MCU_DATABASE: Dict[str, MCUSpecification] = {
    "STM32F446RE": STM32F446RE_SPEC,
    "ESP32-WROOM-32": ESP32_WROOM32_SPEC,
    "ESP32": ESP32_WROOM32_SPEC
}

def get_mcu_db(mcu_id: str) -> MCUSpecification:
    """
    Look up MCU specification by MCU ID.
    Defaults to STM32F446RE if mcu_id is unknown or empty.
    """
    if not mcu_id:
        return STM32F446RE_SPEC
    clean_id = mcu_id.upper().strip()
    if "ESP32" in clean_id:
        return ESP32_WROOM32_SPEC
    return MCU_DATABASE.get(clean_id, STM32F446RE_SPEC)
