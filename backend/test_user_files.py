import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.parsers.hardware.csv_json_parser import parse_hardware_map
from app.parsers.firmware.stm32_hal_parser import parse_firmware_file
from app.parsers.firmware.esp32_parser import parse_esp32_firmware_file
from app.validation.engine import run_validation_engine

USER_HW_CSV = """component,interface,signal,pin,role
MPU6050,I2C1,SDA,PB7,INPUT_OUTPUT
MPU6050,I2C1,SCL,PB6,INPUT_OUTPUT
OLED,I2C1,SDA,PB7,INPUT_OUTPUT
OLED,I2C1,SCL,PB6,INPUT_OUTPUT
STATUS_LED,GPIO,OUTPUT,PA5,OUTPUT
USER_BUTTON,GPIO,INPUT,PC13,INPUT
SPI_FLASH,SPI1,NSS,PA4,OUTPUT
SPI_FLASH,SPI1,SCK,PA5,OUTPUT
SPI_FLASH,SPI1,MISO,PA6,INPUT
SPI_FLASH,SPI1,MOSI,PA7,OUTPUT
"""

USER_FW_C = r"""/* FirmWhere STM32F446RE test firmware
 * Intentionally contains hardware/firmware inconsistencies for validation testing.
 */

#include "main.h"

/* Peripheral handles */
SPI_HandleTypeDef hspi1;
I2C_HandleTypeDef hi2c1;
UART_HandleTypeDef huart1;
DMA_HandleTypeDef hdma_spi1_rx;
DMA_HandleTypeDef hdma_usart1_rx;

void SystemClock_Config(void);
static void MX_GPIO_Init(void);
static void MX_DMA_Init(void);
static void MX_I2C1_Init(void);
static void MX_SPI1_Init(void);
static void MX_USART1_UART_Init(void);

int main(void)
{
    HAL_Init();
    SystemClock_Config();

    MX_GPIO_Init();
    MX_DMA_Init();
    MX_I2C1_Init();
    MX_SPI1_Init();
    MX_USART1_UART_Init();

    while (1)
    {
    }
}

void SystemClock_Config(void)
{
    RCC_OscInitTypeDef RCC_OscInitStruct = {0};
    RCC_ClkInitTypeDef RCC_ClkInitStruct = {0};

    RCC_OscInitStruct.OscillatorType = RCC_OSCILLATORTYPE_HSI;
    RCC_OscInitStruct.HSIState = RCC_HSI_ON;
    RCC_OscInitStruct.PLL.PLLState = RCC_PLL_ON;
    RCC_OscInitStruct.PLL.PLLSource = RCC_PLLSOURCE_HSI;
    RCC_OscInitStruct.PLL.PLLM = 16;
    RCC_OscInitStruct.PLL.PLLN = 180;
    RCC_OscInitStruct.PLL.PLLP = RCC_PLLP_DIV2;
    HAL_RCC_OscConfig(&RCC_OscInitStruct);

    RCC_ClkInitStruct.ClockType = RCC_CLOCKTYPE_HCLK |
                                   RCC_CLOCKTYPE_SYSCLK |
                                   RCC_CLOCKTYPE_PCLK1 |
                                   RCC_CLOCKTYPE_PCLK2;
    RCC_ClkInitStruct.SYSCLKSource = RCC_SYSCLKSOURCE_PLLCLK;
    RCC_ClkInitStruct.AHBCLKDivider = RCC_SYSCLK_DIV1;
    RCC_ClkInitStruct.APB1CLKDivider = RCC_HCLK_DIV4;
    RCC_ClkInitStruct.APB2CLKDivider = RCC_HCLK_DIV2;
    HAL_RCC_ClockConfig(&RCC_ClkInitStruct, FLASH_LATENCY_5);
}

static void MX_GPIO_Init(void)
{
    GPIO_InitTypeDef GPIO_InitStruct = {0};

    __HAL_RCC_GPIOA_CLK_ENABLE();
    __HAL_RCC_GPIOB_CLK_ENABLE();
    __HAL_RCC_GPIOC_CLK_ENABLE();

    /* INTENTIONAL MISMATCH:
       Hardware says PA5 = SPI1_SCK.
       Firmware configures PA5 as STATUS_LED GPIO output. */
    GPIO_InitStruct.Pin = GPIO_PIN_5;
    GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
    GPIO_InitStruct.Pull = GPIO_NOPULL;
    GPIO_InitStruct.Speed = GPIO_SPEED_FREQ_LOW;
    HAL_GPIO_Init(GPIOA, &GPIO_InitStruct);

    /* INTENTIONAL MISMATCH:
       Hardware says PB6 = I2C1_SCL.
       Firmware configures PB6 as GPIO output. */
    GPIO_InitStruct.Pin = GPIO_PIN_6;
    GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
    GPIO_InitStruct.Pull = GPIO_NOPULL;
    GPIO_InitStruct.Speed = GPIO_SPEED_FREQ_LOW;
    HAL_GPIO_Init(GPIOB, &GPIO_InitStruct);

    /* INTENTIONAL MISMATCH:
       Hardware says PB7 = I2C1_SDA.
       Firmware configures PB7 as GPIO output. */
    GPIO_InitStruct.Pin = GPIO_PIN_7;
    GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
    GPIO_InitStruct.Pull = GPIO_NOPULL;
    GPIO_InitStruct.Speed = GPIO_SPEED_FREQ_LOW;
    HAL_GPIO_Init(GPIOB, &GPIO_InitStruct);

    /* PA4 is used as a GPIO chip-select style output.
       This is intentionally not labeled as a hard conflict. */
    GPIO_InitStruct.Pin = GPIO_PIN_4;
    GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
    GPIO_InitStruct.Pull = GPIO_NOPULL;
    GPIO_InitStruct.Speed = GPIO_SPEED_FREQ_HIGH;
    HAL_GPIO_Init(GPIOA, &GPIO_InitStruct);
}

static void MX_DMA_Init(void)
{
    __HAL_RCC_DMA2_CLK_ENABLE();

    /* INTENTIONAL DMA RESOURCE COLLISION for FirmWhere testing. */
    hdma_spi1_rx.Instance = DMA2_Stream2;
    hdma_spi1_rx.Init.Channel = DMA_CHANNEL_3;

    hdma_usart1_rx.Instance = DMA2_Stream2;
    hdma_usart1_rx.Init.Channel = DMA_CHANNEL_3;
}

static void MX_I2C1_Init(void)
{
    hi2c1.Instance = I2C1;
    hi2c1.Init.Timing = 0x2000090E;
    hi2c1.Init.OwnAddress1 = 0;
    hi2c1.Init.AddressingMode = I2C_ADDRESSINGMODE_7BIT;
    hi2c1.Init.DualAddressMode = I2C_DUALADDRESS_DISABLE;
    hi2c1.Init.OwnAddress2 = 0;
    hi2c1.Init.GeneralCallMode = I2C_GENERALCALL_DISABLE;
    hi2c1.Init.NoStretchMode = I2C_NOSTRETCH_DISABLE;
    HAL_I2C_Init(&hi2c1);
}

static void MX_SPI1_Init(void)
{
    hspi1.Instance = SPI1;
    hspi1.Init.Mode = SPI_MODE_MASTER;
    hspi1.Init.Direction = SPI_DIRECTION_2LINES;
    hspi1.Init.DataSize = SPI_DATASIZE_8BIT;
    hspi1.Init.CLKPolarity = SPI_POLARITY_LOW;
    hspi1.Init.CLKPhase = SPI_PHASE_1EDGE;
    hspi1.Init.NSS = SPI_NSS_SOFT;
    hspi1.Init.BaudRatePrescaler = SPI_BAUDRATEPRESCALER_8;
    HAL_SPI_Init(&hspi1);
}

static void MX_USART1_UART_Init(void)
{
    huart1.Instance = USART1;
    huart1.Init.BaudRate = 115200;
    huart1.Init.WordLength = UART_WORDLENGTH_8B;
    huart1.Init.StopBits = UART_STOPBITS_1;
    huart1.Init.Parity = UART_PARITY_NONE;
    huart1.Init.Mode = UART_MODE_TX_RX;
    HAL_UART_Init(&huart1);
}
"""

hw_list = parse_hardware_map(USER_HW_CSV, "user_hw.csv")
print("HW Assignments:", len(hw_list))
for h in hw_list:
    print(f"  [{h.pin}] comp={h.component} iface={h.interface} sig={h.signal}")

fw_list = parse_firmware_file(USER_FW_C, "user_fw.c")
print("\nFW Assignments:", len(fw_list))
for f in fw_list:
    print(f"  [{f.pin}] func={f.function} mode={f.mode} periph={f.peripheral}")

print("\n--- Running Validation Engine (STM32F446RE) ---")
res_stm = run_validation_engine("test-stm", hw_list, fw_list, "STM32F446RE", raw_firmware_files={"user_fw.c": USER_FW_C})
print("Health:", res_stm.healthScore)
print("Summary:", res_stm.summary)
for f in res_stm.findings:
    print(f"  [{f.severity.upper()}] {f.resource}: {f.title}")

print("\n--- Running Validation Engine (ESP32-WROOM-32) ---")
res_esp = run_validation_engine("test-esp", hw_list, fw_list, "ESP32-WROOM-32", raw_firmware_files={"user_fw.c": USER_FW_C})
print("Health:", res_esp.healthScore)
print("Summary:", res_esp.summary)
for f in res_esp.findings:
    print(f"  [{f.severity.upper()}] {f.resource}: {f.title}")
