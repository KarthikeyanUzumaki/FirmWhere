from app.validation.engine import run_validation_engine
from app.parsers.hardware.csv_json_parser import parse_hardware_map
from app.parsers.firmware.stm32_hal_parser import parse_firmware_file as parse_stm
from app.parsers.firmware.esp32_parser import parse_esp32_firmware_file as parse_esp

stm_hw_csv = "component,interface,signal,pin\nSPI_FLASH,SPI1,SCK,PA5\nMPU6050,I2C1,SCL,PB6\nMPU6050,I2C1,SDA,PB7"
stm_fw_code = """#include "stm32f4xx_hal.h"
void MX_GPIO_Init(void) {
  GPIO_InitTypeDef GPIO_InitStruct = {0};
  GPIO_InitStruct.Pin = GPIO_PIN_5;
  GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
  HAL_GPIO_Init(GPIOA, &GPIO_InitStruct);
}
"""

esp_hw_csv = "component,interface,signal,pin\nMPU6050,I2C,SDA,GPIO21\nMPU6050,I2C,SCL,GPIO22"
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

# Case 1: STM32 MCU + STM32 files
r1 = run_validation_engine("p1", stm_hw, stm_fw, "STM32F446RE", raw_firmware_files={"main.c": stm_fw_code})
print("Case 1 (STM32 MCU + STM32 files): status =", r1.status, "| findings count =", len(r1.findings))

# Case 2: ESP32 MCU + ESP32 files
r2 = run_validation_engine("p2", esp_hw, esp_fw, "ESP32-WROOM-32", raw_firmware_files={"main.cpp": esp_fw_code})
print("Case 2 (ESP32 MCU + ESP32 files): status =", r2.status, "| findings count =", len(r2.findings))

# Case 3: ESP32 MCU + STM32 files
r3 = run_validation_engine("p3", stm_hw, stm_fw, "ESP32-WROOM-32", raw_firmware_files={"main.c": stm_fw_code})
print("Case 3 (ESP32 MCU + STM32 files): status =", r3.status, "| reason =", r3.architectureCheck.reason)

# Case 4: STM32 MCU + ESP32 files
r4 = run_validation_engine("p4", esp_hw, esp_fw, "STM32F446RE", raw_firmware_files={"main.cpp": esp_fw_code})
print("Case 4 (STM32 MCU + ESP32 files): status =", r4.status, "| reason =", r4.architectureCheck.reason)
