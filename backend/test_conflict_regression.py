"""
REGRESSION TEST: test_conflict_demo_detects_expected_findings
=====================================================
Tests the complete validation pipeline with the known conflict dataset:
  hardware_map_conflict.csv + firmware_conflict.c → STM32F446RE

Expected output:
  4 CRITICAL: PA5, PB6, PB7, DMA2_Stream2 / Channel 3
  0 WARNING
  1+ PASSED: PA4 (SPI_NSS_SOFT)
  criticalCount == 4
  healthScore != 100

Run this test if the validation engine behavior is suspected to have regressed.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.parsers.hardware.csv_json_parser import parse_hardware_map
from app.parsers.firmware.stm32_hal_parser import parse_firmware_file
from app.validation.engine import run_validation_engine

HW_CSV = """component,interface,signal,pin
SPI_FLASH,SPI1,SCK,PA5
SPI_FLASH,SPI1,MISO,PA6
SPI_FLASH,SPI1,MOSI,PA7
SPI_FLASH,SPI1,NSS,PA4
MPU6050,I2C1,SCL,PB6
MPU6050,I2C1,SDA,PB7
OLED,I2C1,SCL,PB6
OLED,I2C1,SDA,PB7
USER_LED,GPIO,OUTPUT,PC13
"""

FW_C = r"""#include "stm32f4xx_hal.h"
#include "main.h"

DMA_HandleTypeDef hdma_spi1_rx;
DMA_HandleTypeDef hdma_usart1_rx;

void MX_GPIO_Init(void)
{
  GPIO_InitTypeDef GPIO_InitStruct = {0};

  /* PA5 - configured as GPIO_OUTPUT (conflict: should be SPI SCK) */
  GPIO_InitStruct.Pin = GPIO_PIN_5;
  GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
  GPIO_InitStruct.Pull = GPIO_NOPULL;
  HAL_GPIO_Init(GPIOA, &GPIO_InitStruct);

  /* PA6, PA7 - SPI MISO/MOSI - correct alternate function */
  GPIO_InitStruct.Pin = GPIO_PIN_6 | GPIO_PIN_7;
  GPIO_InitStruct.Mode = GPIO_MODE_AF_PP;
  GPIO_InitStruct.Alternate = GPIO_AF5_SPI1;
  HAL_GPIO_Init(GPIOA, &GPIO_InitStruct);

  /* PA4 - NSS soft (software chip select, compatible) */
  GPIO_InitStruct.Pin = GPIO_PIN_4;
  GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
  GPIO_InitStruct.NSS = SPI_NSS_SOFT;
  HAL_GPIO_Init(GPIOA, &GPIO_InitStruct);

  /* PB6 - configured as GPIO_OUTPUT (conflict: should be I2C SCL) */
  GPIO_InitStruct.Pin = GPIO_PIN_6;
  GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
  GPIO_InitStruct.Pull = GPIO_NOPULL;
  HAL_GPIO_Init(GPIOB, &GPIO_InitStruct);

  /* PB7 - configured as GPIO_OUTPUT (conflict: should be I2C SDA) */
  GPIO_InitStruct.Pin = GPIO_PIN_7;
  GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
  GPIO_InitStruct.Pull = GPIO_NOPULL;
  HAL_GPIO_Init(GPIOB, &GPIO_InitStruct);

  /* PC13 - User LED */
  GPIO_InitStruct.Pin = GPIO_PIN_13;
  GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
  GPIO_InitStruct.Pull = GPIO_NOPULL;
  HAL_GPIO_Init(GPIOC, &GPIO_InitStruct);
}

void MX_DMA_Init(void)
{
  /* DMA2_Stream2 assigned to SPI1 RX */
  hdma_spi1_rx.Instance = DMA2_Stream2;
  hdma_spi1_rx.Init.Channel = DMA_CHANNEL_3;
  HAL_DMA_Init(&hdma_spi1_rx);

  /* DMA2_Stream2 assigned to USART1 RX - SAME stream/channel = COLLISION */
  hdma_usart1_rx.Instance = DMA2_Stream2;
  hdma_usart1_rx.Init.Channel = DMA_CHANNEL_3;
  HAL_DMA_Init(&hdma_usart1_rx);
}
"""

def test_conflict_demo_detects_expected_findings():
    """
    ACCEPTANCE TEST: The known conflict dataset MUST produce exactly the expected findings.
    If this test fails, the validation engine has regressed.
    """
    hw_assignments = parse_hardware_map(HW_CSV, "hardware_map_conflict.csv")
    fw_assignments = parse_firmware_file(FW_C, "firmware_conflict.c")

    result = run_validation_engine(
        "test-conflict",
        hw_assignments,
        fw_assignments,
        "STM32F446RE",
        raw_firmware_files={"firmware_conflict.c": FW_C}
    )

    errors = []

    # Architecture gate must pass
    if result.status == "architecture_mismatch":
        errors.append("FAIL: Architecture gate incorrectly rejected STM32 files for STM32F446RE")

    # Health score must NOT be 100
    if result.healthScore == 100:
        errors.append(f"FAIL: healthScore is 100 but should not be (critical findings exist)")

    # Critical count
    if result.summary.criticalCount != 4:
        errors.append(f"FAIL: criticalCount = {result.summary.criticalCount}, expected 4")

    # Passed count must include PA4
    if result.summary.passedCount < 1:
        errors.append(f"FAIL: passedCount = {result.summary.passedCount}, expected >= 1")

    # Warning count must be 0
    if result.summary.warningCount != 0:
        errors.append(f"FAIL: warningCount = {result.summary.warningCount}, expected 0")

    critical_resources = {f.resource.upper() for f in result.findings if f.severity == "critical"}
    passed_resources = {f.resource.upper() for f in result.findings if f.severity == "passed"}

    # PA5 must be critical
    if "PA5" not in critical_resources:
        errors.append(f"FAIL: PA5 not in critical findings. Found: {critical_resources}")

    # PB6 must be critical
    if "PB6" not in critical_resources:
        errors.append(f"FAIL: PB6 not in critical findings. Found: {critical_resources}")

    # PB7 must be critical
    if "PB7" not in critical_resources:
        errors.append(f"FAIL: PB7 not in critical findings. Found: {critical_resources}")

    # DMA collision must be critical
    dma_critical = any("DMA2_STREAM2" in r or "DMA2_Stream2" in r for r in [f.resource for f in result.findings if f.severity == "critical"])
    if not dma_critical:
        errors.append(f"FAIL: DMA2_Stream2 / Channel 3 not in critical findings. Found: {critical_resources}")

    # PA4 must be passed (not critical - SPI_NSS_SOFT is valid)
    if "PA4" in critical_resources:
        errors.append(f"FAIL: PA4 incorrectly flagged as CRITICAL. SPI_NSS_SOFT should be PASSED.")
    if "PA4" not in passed_resources:
        errors.append(f"FAIL: PA4 not found as PASSED. SPI_NSS_SOFT software chip-select must be a valid check.")

    # I2C bus sharing (PB6/PB7 having 2 HW components) must NOT generate a separate conflict
    i2c_sharing_finding = [f for f in result.findings if "bus_sharing" in f.category or "i2c_sharing" in f.category]
    if i2c_sharing_finding:
        errors.append(f"FAIL: I2C bus sharing generated an unexpected finding: {i2c_sharing_finding[0].title}")

    if errors:
        print("REGRESSION TEST FAILED:")
        for err in errors:
            print(f"  {err}")
        return False
    else:
        print("REGRESSION TEST PASSED")
        print(f"  criticalCount = {result.summary.criticalCount} (expected 4)")
        print(f"  warningCount  = {result.summary.warningCount} (expected 0)")
        print(f"  passedCount   = {result.summary.passedCount} (expected >= 1)")
        print(f"  totalChecks   = {result.summary.totalChecks}")
        print(f"  healthScore   = {result.healthScore} (expected != 100)")
        print(f"  PA5  = CRITICAL  {'OK' if 'PA5' in critical_resources else 'MISSING'}")
        print(f"  PB6  = CRITICAL  {'OK' if 'PB6' in critical_resources else 'MISSING'}")
        print(f"  PB7  = CRITICAL  {'OK' if 'PB7' in critical_resources else 'MISSING'}")
        print(f"  DMA  = CRITICAL  {'OK' if dma_critical else 'MISSING'}")
        print(f"  PA4  = PASSED    {'OK' if 'PA4' in passed_resources else 'MISSING'}")
        return True


if __name__ == "__main__":
    passed = test_conflict_demo_detects_expected_findings()
    sys.exit(0 if passed else 1)
