import { Project, AnalysisResult } from '../types';

export const DEMO_FIRMWARE_C_CODE = `/* STM32F446RE Firmware Bringup - firmware_conflict.c */
#include "stm32f4xx_hal.h"

void MX_GPIO_Init(void)
{
  GPIO_InitTypeDef GPIO_InitStruct = {0};

  __HAL_RCC_GPIOA_CLK_ENABLE();
  __HAL_RCC_GPIOB_CLK_ENABLE();
  __HAL_RCC_GPIOC_CLK_ENABLE();

  /* PA4: Configured as GPIO Output for software SPI NSS (SPI_NSS_SOFT) */
  GPIO_InitStruct.Pin = GPIO_PIN_4;
  GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
  GPIO_InitStruct.Pull = GPIO_NOPULL;
  GPIO_InitStruct.Speed = GPIO_SPEED_FREQ_LOW;
  HAL_GPIO_Init(GPIOA, &GPIO_InitStruct);

  /* PA5: Configured as GPIO_MODE_OUTPUT_PP instead of SPI1_SCK AF05 */
  GPIO_InitStruct.Pin = GPIO_PIN_5;
  GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
  GPIO_InitStruct.Pull = GPIO_NOPULL;
  GPIO_InitStruct.Speed = GPIO_SPEED_FREQ_VERY_HIGH;
  HAL_GPIO_Init(GPIOA, &GPIO_InitStruct);

  /* PB6: Configured as GPIO_MODE_OUTPUT_PP instead of I2C1_SCL */
  GPIO_InitStruct.Pin = GPIO_PIN_6;
  GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
  GPIO_InitStruct.Pull = GPIO_NOPULL;
  GPIO_InitStruct.Speed = GPIO_SPEED_FREQ_HIGH;
  HAL_GPIO_Init(GPIOB, &GPIO_InitStruct);

  /* PB7: Configured as GPIO_MODE_OUTPUT_PP instead of I2C1_SDA */
  GPIO_InitStruct.Pin = GPIO_PIN_7;
  GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
  GPIO_InitStruct.Pull = GPIO_NOPULL;
  GPIO_InitStruct.Speed = GPIO_SPEED_FREQ_HIGH;
  HAL_GPIO_Init(GPIOB, &GPIO_InitStruct);

  /* DMA Conflict: Both SPI1 RX and USART1 RX attempt to use DMA2_Stream2 Channel 3 */
  hdma_spi1_rx.Instance = DMA2_Stream2;
  hdma_spi1_rx.Init.Channel = DMA_CHANNEL_3;

  hdma_usart1_rx.Instance = DMA2_Stream2;
  hdma_usart1_rx.Init.Channel = DMA_CHANNEL_3;
}

void MX_SPI1_Init(void)
{
  hspi1.Instance = SPI1;
  hspi1.Init.Mode = SPI_MODE_MASTER;
  hspi1.Init.Direction = SPI_DIRECTION_2LINES;
  hspi1.Init.DataSize = SPI_DATASIZE_8BIT;
  hspi1.Init.CLKPolarity = SPI_POLARITY_LOW;
  hspi1.Init.CLKPhase = SPI_PHASE_1EDGE;
  hspi1.Init.NSS = SPI_NSS_SOFT;
  HAL_SPI_Init(&hspi1);
}`;

export const SAMPLE_STM32_DEMO_PROJECT: Project = {
  id: "sample-stm32-demo",
  name: "STM32F446RE Hardware Bringup Project",
  description: "Bring-up validation pass comparing hardware PCB map against firmware C configuration.",
  mcuTarget: "STM32F446RE",
  boardRevision: "Rev B",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  hardwareMapFileName: "hardware_map_conflict.csv",
  firmwareFiles: ["firmware_conflict.c"],
  hardwareResources: [
    { pin: "PA5", component: "SPI_FLASH", interface: "SPI1", signal: "SCK",    userLabel: "Flash memory — Clock signal",      line_number: 2, source_file: "hardware_map_conflict.csv" },
    { pin: "PA6", component: "SPI_FLASH", interface: "SPI1", signal: "MISO",   userLabel: "Flash memory — MISO data",         line_number: 3, source_file: "hardware_map_conflict.csv" },
    { pin: "PA7", component: "SPI_FLASH", interface: "SPI1", signal: "MOSI",   userLabel: "Flash memory — MOSI data",         line_number: 4, source_file: "hardware_map_conflict.csv" },
    { pin: "PA4", component: "SPI_FLASH", interface: "SPI1", signal: "NSS",    userLabel: "Flash memory — Chip select",       line_number: 5, source_file: "hardware_map_conflict.csv" },
    { pin: "PB7", component: "MPU6050",   interface: "I2C1", signal: "SDA",    userLabel: "MPU6050 — I2C Data line",          line_number: 6, source_file: "hardware_map_conflict.csv" },
    { pin: "PB6", component: "MPU6050",   interface: "I2C1", signal: "SCL",    userLabel: "MPU6050 — I2C Clock line",         line_number: 7, source_file: "hardware_map_conflict.csv" },
    { pin: "PB7", component: "OLED",      interface: "I2C1", signal: "SDA",    userLabel: "OLED — I2C Data line",             line_number: 8, source_file: "hardware_map_conflict.csv" },
    { pin: "PB6", component: "OLED",      interface: "I2C1", signal: "SCL",    userLabel: "OLED — I2C Clock line",            line_number: 9, source_file: "hardware_map_conflict.csv" },
  ],
  firmwareResources: [
    { pin: "PA4", function: "GPIO_OUTPUT", userLabel: "General-purpose output (Software SPI CS)", nss_mode: "SPI_NSS_SOFT", source_file: "firmware_conflict.c", line_number: 16 },
    { pin: "PA5", function: "GPIO_OUTPUT", userLabel: "General-purpose output",                    source_file: "firmware_conflict.c", line_number: 23 },
    { pin: "PB6", function: "GPIO_OUTPUT", userLabel: "General-purpose output",                    source_file: "firmware_conflict.c", line_number: 30 },
    { pin: "PB7", function: "GPIO_OUTPUT", userLabel: "General-purpose output",                    source_file: "firmware_conflict.c", line_number: 37 },
    { pin: "DMA2_Stream2 / Channel 3", function: "DMA_ALLOCATION", userLabel: "DMA Stream Allocation (SPI1 RX)",    dma_channel: "DMA_CHANNEL_3", peripheral: "SPI1 RX",    source_file: "firmware_conflict.c", line_number: 44 },
    { pin: "DMA2_Stream2 / Channel 3", function: "DMA_ALLOCATION", userLabel: "DMA Stream Allocation (USART1 RX)", dma_channel: "DMA_CHANNEL_3", peripheral: "USART1 RX",  source_file: "firmware_conflict.c", line_number: 47 },
  ],
  rawFirmwareFiles: {
    "firmware_conflict.c": DEMO_FIRMWARE_C_CODE
  }
};

/**
 * Offline fallback demo result.
 * Matches the exact expected backend output for hardware_map_conflict.csv + firmware_conflict.c:
 *   - 4 CRITICAL findings: PA5, PB6, PB7, DMA2_Stream2 / Channel 3
 *   - 0 WARNING findings
 *   - 1 PASSED finding: PA4
 *   - 5 total findings
 *   - I2C bus sharing (MPU6050 + OLED) is NOT a separate finding
 */
export const SAMPLE_ANALYSIS_RESULT: AnalysisResult = {
  projectId: "sample-stm32-demo",
  timestamp: new Date().toISOString(),
  healthScore: 0,
  summary: {
    criticalCount: 4,
    warningCount: 0,
    passedCount: 1,
    totalChecks: 5
  },
  findings: [
    {
      id: "find-mismatch-pa5",
      severity: "critical",
      confidence: "confirmed",
      category: "pin_mismatch",
      title: "Hardware and firmware don't match",
      resource: "PA5",
      hardwareAssignment: "Flash memory — Clock signal",
      firmwareAssignment: "General-purpose output",
      reason: "The hardware expects pin PA5 to carry the flash memory clock signal, but your firmware configures PA5 as a push-pull general-purpose output.",
      recommendation: "Configure PA5 for the SPI1 clock peripheral function in firmware, or reassign the flash memory clock to a different pin.",
      evidence: [
        { type: "hardware", source: "hardware_map_conflict.csv:2", line: 2,  content: "SPI_FLASH,SPI1,SCK,PA5,OUTPUT" },
        { type: "firmware", source: "firmware_conflict.c:23",      line: 23, content: "GPIO_InitStruct.Pin = GPIO_PIN_5;\nGPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;\nHAL_GPIO_Init(GPIOA, &GPIO_InitStruct);" }
      ],
      codeSnippet: {
        file: "firmware_conflict.c",
        lineStart: 21,
        lineEnd: 25,
        currentCode: "GPIO_InitStruct.Pin = GPIO_PIN_5;\nGPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;\nHAL_GPIO_Init(GPIOA, &GPIO_InitStruct);",
        suggestedFix: "/* Fix: Configure PA5 for SPI1_SCK peripheral function */\nGPIO_InitStruct.Pin = GPIO_PIN_5;\nGPIO_InitStruct.Mode = GPIO_MODE_AF_PP;\n/* Set GPIO_InitStruct.Alternate = GPIO_AF5_SPI1 */\nHAL_GPIO_Init(GPIOA, &GPIO_InitStruct);"
      },
      status: "open"
    },
    {
      id: "find-mismatch-pb6",
      severity: "critical",
      confidence: "confirmed",
      category: "pin_mismatch",
      title: "Hardware and firmware don't match",
      resource: "PB6",
      hardwareAssignment: "MPU6050 / OLED — I2C1 SCL",
      firmwareAssignment: "General-purpose output",
      reason: "The hardware expects pin PB6 to carry the I2C clock signal, but your firmware configures PB6 as a push-pull general-purpose output.",
      recommendation: "Configure PB6 for the I2C1 SCL peripheral function using open-drain mode, or reassign the I2C clock to a different pin.",
      evidence: [
        { type: "hardware", source: "hardware_map_conflict.csv:7",  line: 7,  content: "MPU6050,I2C1,SCL,PB6,OPEN_DRAIN" },
        { type: "hardware", source: "hardware_map_conflict.csv:9",  line: 9,  content: "OLED,I2C1,SCL,PB6,OPEN_DRAIN" },
        { type: "firmware", source: "firmware_conflict.c:30",       line: 30, content: "GPIO_InitStruct.Pin = GPIO_PIN_6;\nGPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;\nHAL_GPIO_Init(GPIOB, &GPIO_InitStruct);" }
      ],
      codeSnippet: {
        file: "firmware_conflict.c",
        lineStart: 28,
        lineEnd: 32,
        currentCode: "GPIO_InitStruct.Pin = GPIO_PIN_6;\nGPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;\nHAL_GPIO_Init(GPIOB, &GPIO_InitStruct);",
        suggestedFix: "/* Fix: Configure PB6 for open-drain I2C1_SCL */\nGPIO_InitStruct.Pin = GPIO_PIN_6;\nGPIO_InitStruct.Mode = GPIO_MODE_AF_OD;\n/* Set GPIO_InitStruct.Alternate = GPIO_AF4_I2C1 */\nHAL_GPIO_Init(GPIOB, &GPIO_InitStruct);"
      },
      status: "open"
    },
    {
      id: "find-mismatch-pb7",
      severity: "critical",
      confidence: "confirmed",
      category: "pin_mismatch",
      title: "Hardware and firmware don't match",
      resource: "PB7",
      hardwareAssignment: "MPU6050 / OLED — I2C1 SDA",
      firmwareAssignment: "General-purpose output",
      reason: "The hardware expects pin PB7 to carry the I2C data signal, but your firmware configures PB7 as a push-pull general-purpose output.",
      recommendation: "Configure PB7 for the I2C1 SDA peripheral function using open-drain mode, or reassign the I2C data line to a different pin.",
      evidence: [
        { type: "hardware", source: "hardware_map_conflict.csv:6",  line: 6,  content: "MPU6050,I2C1,SDA,PB7,OPEN_DRAIN" },
        { type: "hardware", source: "hardware_map_conflict.csv:8",  line: 8,  content: "OLED,I2C1,SDA,PB7,OPEN_DRAIN" },
        { type: "firmware", source: "firmware_conflict.c:37",       line: 37, content: "GPIO_InitStruct.Pin = GPIO_PIN_7;\nGPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;\nHAL_GPIO_Init(GPIOB, &GPIO_InitStruct);" }
      ],
      codeSnippet: {
        file: "firmware_conflict.c",
        lineStart: 35,
        lineEnd: 39,
        currentCode: "GPIO_InitStruct.Pin = GPIO_PIN_7;\nGPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;\nHAL_GPIO_Init(GPIOB, &GPIO_InitStruct);",
        suggestedFix: "/* Fix: Configure PB7 for open-drain I2C1_SDA */\nGPIO_InitStruct.Pin = GPIO_PIN_7;\nGPIO_InitStruct.Mode = GPIO_MODE_AF_OD;\n/* Set GPIO_InitStruct.Alternate = GPIO_AF4_I2C1 */\nHAL_GPIO_Init(GPIOB, &GPIO_InitStruct);"
      },
      status: "open"
    },
    {
      id: "find-dma-stream2-ch3",
      severity: "critical",
      confidence: "confirmed",
      category: "dma_collision",
      title: "Two features are using the same resource",
      resource: "DMA2_Stream2 / Channel 3",
      hardwareAssignment: "N/A (Internal DMA Bus)",
      firmwareAssignment: "Shared by SPI1 RX ↔ USART1 RX",
      reason: "Both SPI1 RX and USART1 RX are configured to use DMA2 Stream 2 Channel 3 concurrently. This will cause DMA request collisions and may result in data loss or corrupted transfers.",
      recommendation: "Reassign USART1 RX to a different DMA stream or channel. Check firmware_conflict.c near line 47.",
      evidence: [
        { type: "firmware", source: "firmware_conflict.c:44", line: 44, content: "hdma_spi1_rx.Instance = DMA2_Stream2;\nhdma_spi1_rx.Init.Channel = DMA_CHANNEL_3;" },
        { type: "firmware", source: "firmware_conflict.c:47", line: 47, content: "hdma_usart1_rx.Instance = DMA2_Stream2;\nhdma_usart1_rx.Init.Channel = DMA_CHANNEL_3;" }
      ],
      status: "open"
    },
    {
      id: "find-pass-pa4",
      severity: "passed",
      confidence: "informational",
      category: "bus_sharing",
      title: "Configuration looks good",
      resource: "PA4",
      hardwareAssignment: "Flash memory — Chip select (SPI1_NSS)",
      firmwareAssignment: "General-purpose output (Software SPI CS)",
      reason: "Software-controlled SPI chip select using GPIO output on PA4 is compatible with SPI1_NSS.",
      recommendation: "No action required. Software SPI chip-select design is valid.",
      evidence: [
        { type: "hardware", source: "hardware_map_conflict.csv:5", line: 5, content: "SPI_FLASH,SPI1,NSS,PA4,OUTPUT" },
        { type: "firmware", source: "firmware_conflict.c:16",      line: 16, content: "GPIO_InitStruct.Pin = GPIO_PIN_4;\nGPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP; /* SPI_NSS_SOFT */" }
      ],
      status: "resolved"
    }
  ],
  pinStatusMap: {
    PA5: { pin: "PA5", name: "PA5", isGpioCapable: true, pinType: "gpio", hardwareSignal: "Flash memory — Clock signal",  firmwareSignal: "General-purpose output", status: "conflict", activeFindingId: "find-mismatch-pa5" },
    PB6: { pin: "PB6", name: "PB6", isGpioCapable: true, pinType: "gpio", hardwareSignal: "MPU6050 / OLED — I2C1 SCL",  firmwareSignal: "General-purpose output", status: "conflict", activeFindingId: "find-mismatch-pb6" },
    PB7: { pin: "PB7", name: "PB7", isGpioCapable: true, pinType: "gpio", hardwareSignal: "MPU6050 / OLED — I2C1 SDA",  firmwareSignal: "General-purpose output", status: "conflict", activeFindingId: "find-mismatch-pb7" },
    PA4: { pin: "PA4", name: "PA4", isGpioCapable: true, pinType: "gpio", hardwareSignal: "Flash memory — Chip select", firmwareSignal: "General-purpose output (Software CS)", status: "ok" }
  }
};
