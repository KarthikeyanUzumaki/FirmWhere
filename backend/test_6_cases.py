from app.validation.engine import run_validation_engine
from app.parsers.hardware.csv_json_parser import parse_hardware_map
from app.parsers.firmware.stm32_hal_parser import parse_firmware_file as parse_stm
from app.parsers.firmware.esp32_parser import parse_esp32_firmware_file as parse_esp

stm_hw_csv = "component,interface,signal,pin\nSPI_FLASH,SPI1,SCK,PA5\nMPU6050,I2C1,SCL,PB6\nMPU6050,I2C1,SDA,PB7\nPC13_BTN,GPIO,INPUT,PC13"
stm_fw_code = """#include "stm32f4xx_hal.h"
void MX_GPIO_Init(void) {
  GPIO_InitTypeDef GPIO_InitStruct = {0};
  GPIO_InitStruct.Pin = GPIO_PIN_5;
  GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
  HAL_GPIO_Init(GPIOA, &GPIO_InitStruct);
}
"""

esp_hw_csv = "component,interface,signal,pin\nMPU6050,I2C,SDA,GPIO21\nMPU6050,I2C,SCL,GPIO22\nSPI_FLASH,SPI,SCK,GPIO18"
esp_fw_code = """#include <Arduino.h>
#include <Wire.h>
void setup() {
  Wire.begin(21, 22);
}
"""

stm_hw = parse_hardware_map(stm_hw_csv, "stm_hw.csv")
stm_fw = parse_stm(stm_fw_code, "main.c")
esp_hw = parse_hardware_map(esp_hw_csv, "esp_hw.csv")
esp_fw = parse_esp(esp_fw_code, "main.cpp")

# Test 1: STM32F446RE + STM32 CSV + STM32 HAL
t1 = run_validation_engine("t1", stm_hw, stm_fw, "STM32F446RE", raw_firmware_files={"main.c": stm_fw_code})
print("Test 1 (STM32 MCU + STM32 CSV + STM32 HAL): status =", t1.status, "| findings count =", len(t1.findings))

# Test 2: ESP32-WROOM-32 + ESP32 CSV + ESP32 firmware
t2 = run_validation_engine("t2", esp_hw, esp_fw, "ESP32-WROOM-32", raw_firmware_files={"main.cpp": esp_fw_code})
print("Test 2 (ESP32 MCU + ESP32 CSV + ESP32 FW): status =", t2.status, "| findings count =", len(t2.findings))

# Test 3: ESP32-WROOM-32 + STM32 CSV + STM32 HAL
t3 = run_validation_engine("t3", stm_hw, stm_fw, "ESP32-WROOM-32", raw_firmware_files={"main.c": stm_fw_code})
print("Test 3 (ESP32 MCU + STM32 CSV + STM32 HAL): status =", t3.status, "| findings =", t3.findings, "| reason =", t3.architectureCheck.reason)

# Test 4: STM32F446RE + ESP32 CSV + ESP32 firmware
t4 = run_validation_engine("t4", esp_hw, esp_fw, "STM32F446RE", raw_firmware_files={"main.cpp": esp_fw_code})
print("Test 4 (STM32 MCU + ESP32 CSV + ESP32 FW): status =", t4.status, "| findings =", t4.findings, "| reason =", t4.architectureCheck.reason)

# Test 5: ESP32-WROOM-32 + STM32 CSV + ESP32 firmware
t5 = run_validation_engine("t5", stm_hw, esp_fw, "ESP32-WROOM-32", raw_firmware_files={"main.cpp": esp_fw_code})
print("Test 5 (ESP32 MCU + STM32 CSV + ESP32 FW): status =", t5.status, "| findings =", t5.findings, "| reason =", t5.architectureCheck.reason)

# Test 6: ESP32-WROOM-32 + ESP32 CSV + STM32 HAL
t6 = run_validation_engine("t6", esp_hw, stm_fw, "ESP32-WROOM-32", raw_firmware_files={"main.c": stm_fw_code})
print("Test 6 (ESP32 MCU + ESP32 CSV + STM32 HAL): status =", t6.status, "| findings =", t6.findings, "| reason =", t6.architectureCheck.reason)
