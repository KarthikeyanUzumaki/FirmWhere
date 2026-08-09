from typing import Dict, List, Any
from app.models.mcu import MCUSpecification, MCUPinDefinition

def build_stm32f446re_db() -> MCUSpecification:
    """
    Constructs accurate STM32F446RE LQFP64 pinout resource database.
    Package: LQFP64 (64 physical pins)
    GPIO Pins: 50 (PA0-15, PB0-15, PC0-15, PD2, PH0, PH1)
    Dedicated/Power/System: 14 pins
    """
    
    # 64 Physical LQFP64 Pins Map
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
            pinName=name.split('-')[0], # Base pin name e.g. "PB6", "PA5", "NRST"
            isGpioCapable=is_gpio,
            pinType=ptype,
            alternateFunctions=afs
        ))

    return MCUSpecification(
        mcuId="STM32F446RE",
        name="STM32F446RE",
        family="STM32F4",
        package="LQFP64",
        totalPhysicalPins=64,
        gpioPinCount=gpio_count, # 50
        core="ARM Cortex-M4 @ 180MHz",
        flashKb=512,
        sramKb=128,
        pins=pin_defs
    )

# Singleton MCU spec cache
STM32F446RE_SPEC = build_stm32f446re_db()
