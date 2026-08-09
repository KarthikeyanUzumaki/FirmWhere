import uuid
from datetime import datetime
from typing import Dict, Optional, List
from app.models.project import Project, CreateProjectRequest
from app.models.resources import HardwareAssignment, FirmwareAssignment
from app.models.validation import AnalysisResult
from app.parsers.hardware.csv_json_parser import parse_hardware_map
from app.parsers.firmware.stm32_hal_parser import parse_firmware_file as parse_stm32_firmware
from app.parsers.firmware.esp32_parser import parse_esp32_firmware_file as parse_esp32_firmware
from app.validation.engine import run_validation_engine

class ProjectService:
    def __init__(self):
        self._projects: Dict[str, Project] = {}
        # Pre-seed with official 1-Click STM32 Demo Project and ESP32 Demo Project
        self.load_sample_demo_project()
        self.load_sample_esp32_demo_project()

    def list_projects(self) -> List[Project]:
        return list(self._projects.values())

    def get_project(self, project_id: str) -> Optional[Project]:
        return self._projects.get(project_id)

    def create_project(self, req: CreateProjectRequest) -> Project:
        pid = f"proj-{uuid.uuid4().hex[:8]}"
        now = datetime.now().isoformat()
        project = Project(
            id=pid,
            name=req.name,
            description=req.description,
            mcuTarget=req.mcuTarget,
            boardRevision=req.boardRevision,
            createdAt=now,
            updatedAt=now
        )
        self._projects[pid] = project
        return project

    def _parse_firmware(self, project: Project, content: str, filename: str) -> List[FirmwareAssignment]:
        assignments: List[FirmwareAssignment] = []
        has_stm = "HAL_GPIO_Init" in content or "GPIO_PIN_" in content or "GPIO_InitTypeDef" in content or "#include \"stm32" in content or "HAL_DMA_Init" in content
        has_esp = "Wire.begin" in content or "SPI.begin" in content or "pinMode" in content or "gpio_set_direction" in content or filename.endswith(".cpp") or filename.endswith(".ino")

        if has_stm:
            assignments.extend(parse_stm32_firmware(content, filename))
        if has_esp:
            assignments.extend(parse_esp32_firmware(content, filename))

        if not assignments:
            # Fallback: try both parsers
            assignments = parse_stm32_firmware(content, filename) or parse_esp32_firmware(content, filename)

        return assignments

    def update_hardware_map(self, project_id: str, content: str, filename: str) -> Project:
        project = self.get_project(project_id)
        if not project:
            raise ValueError(f"Project {project_id} not found")

        assignments = parse_hardware_map(content, filename)
        project.hardwareMapFileName = filename
        project.hardwareResources = assignments
        project.updatedAt = datetime.now().isoformat()
        return project

    def add_firmware_file(self, project_id: str, content: str, filename: str) -> Project:
        project = self.get_project(project_id)
        if not project:
            raise ValueError(f"Project {project_id} not found")

        parsed = self._parse_firmware(project, content, filename)
        if filename not in project.firmwareFiles:
            project.firmwareFiles.append(filename)
        project.firmwareResources.extend(parsed)
        project.rawFirmwareFiles[filename] = content
        project.updatedAt = datetime.now().isoformat()
        return project

    def update_firmware_content(self, project_id: str, filename: str, content: str) -> AnalysisResult:
        project = self.get_project(project_id)
        if not project:
            raise ValueError(f"Project {project_id} not found")

        parsed = self._parse_firmware(project, content, filename)
        project.firmwareResources = [
            fw for fw in project.firmwareResources if fw.source_file != filename
        ]
        project.firmwareResources.extend(parsed)
        if filename not in project.firmwareFiles:
            project.firmwareFiles.append(filename)
        project.rawFirmwareFiles[filename] = content

        result = run_validation_engine(
            project_id=project_id,
            hardware_assignments=project.hardwareResources,
            firmware_assignments=project.firmwareResources,
            mcu_target=project.mcuTarget,
            raw_firmware_files=project.rawFirmwareFiles
        )
        project.lastAnalysisResult = result
        project.updatedAt = datetime.now().isoformat()
        return result

    def analyze_project(self, project_id: str) -> AnalysisResult:
        project = self.get_project(project_id)
        if not project:
            raise ValueError(f"Project {project_id} not found")

        result = run_validation_engine(
            project_id=project_id,
            hardware_assignments=project.hardwareResources,
            firmware_assignments=project.firmwareResources,
            mcu_target=project.mcuTarget,
            raw_firmware_files=project.rawFirmwareFiles
        )
        project.lastAnalysisResult = result
        project.updatedAt = datetime.now().isoformat()
        return result

    def load_sample_demo_project(self) -> Project:
        pid = "demo-stm32f446re"
        now = datetime.now().isoformat()

        demo_hw_csv = """component,interface,signal,pin
SPI_FLASH,SPI1,SCK,PA5
SPI_FLASH,SPI1,NSS,PA4
MPU6050,I2C1,SCL,PB6
MPU6050,I2C1,SDA,PB7
OLED,I2C1,SCL,PB6
OLED,I2C1,SDA,PB7
"""
        demo_fw_c = """#include "stm32f4xx_hal.h"

void SystemClock_Config(void);
static void MX_GPIO_Init(void);
static void MX_DMA_Init(void);

int main(void) {
  HAL_Init();
  SystemClock_Config();
  MX_GPIO_Init();
  MX_DMA_Init();

  while (1) {
  }
}

static void MX_GPIO_Init(void) {
  GPIO_InitTypeDef GPIO_InitStruct = {0};

  __HAL_RCC_GPIOA_CLK_ENABLE();
  __HAL_RCC_GPIOB_CLK_ENABLE();

  /* PA5 output mode mismatch */
  GPIO_InitStruct.Pin = GPIO_PIN_5;
  GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
  HAL_GPIO_Init(GPIOA, &GPIO_InitStruct);

  /* PB6/PB7 output mode mismatch */
  GPIO_InitStruct.Pin = GPIO_PIN_6 | GPIO_PIN_7;
  GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
  HAL_GPIO_Init(GPIOB, &GPIO_InitStruct);

  /* PA4 correct SPI NSS soft (software-controlled chip select) */
  GPIO_InitStruct.Pin = GPIO_PIN_4;
  GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
  GPIO_InitStruct.NSS = SPI_NSS_SOFT;
  HAL_GPIO_Init(GPIOA, &GPIO_InitStruct);
}

static void MX_DMA_Init(void) {
  DMA_HandleTypeDef hdma_spi1_rx;
  DMA_HandleTypeDef hdma_usart1_rx;

  hdma_spi1_rx.Instance = DMA2_Stream2;
  hdma_spi1_rx.Init.Channel = DMA_CHANNEL_3;

  hdma_usart1_rx.Instance = DMA2_Stream2;
  hdma_usart1_rx.Init.Channel = DMA_CHANNEL_3;
}
"""
        hw_assignments = parse_hardware_map(demo_hw_csv, "hardware_map_conflict.csv")
        fw_assignments = parse_stm32_firmware(demo_fw_c, "firmware_conflict.c")

        project = Project(
            id=pid,
            name="STM32F446RE Bringup Demo",
            description="Official FirmWhere 1-Click STM32 Validation Demo Project",
            mcuTarget="STM32F446RE",
            boardRevision="Rev B",
            createdAt=now,
            updatedAt=now,
            hardwareMapFileName="hardware_map_conflict.csv",
            firmwareFiles=["firmware_conflict.c"],
            hardwareResources=hw_assignments,
            firmwareResources=fw_assignments,
            rawFirmwareFiles={"firmware_conflict.c": demo_fw_c}
        )

        result = run_validation_engine(
            pid, hw_assignments, fw_assignments, "STM32F446RE", raw_firmware_files={"firmware_conflict.c": demo_fw_c}
        )
        project.lastAnalysisResult = result

        self._projects[pid] = project
        return project

    def load_sample_esp32_demo_project(self) -> Project:
        pid = "demo-esp32-wroom32"
        now = datetime.now().isoformat()

        demo_esp32_hw_csv = """component,interface,signal,pin
MPU6050,I2C,SDA,GPIO21
MPU6050,I2C,SCL,GPIO22
OLED,I2C,SDA,GPIO21
OLED,I2C,SCL,GPIO22
SPI_FLASH,SPI,SCK,GPIO18
SPI_FLASH,SPI,MISO,GPIO19
SPI_FLASH,SPI,MOSI,GPIO23
SPI_FLASH,SPI,CS,GPIO5
STATUS_LED,GPIO,OUTPUT,GPIO2
"""
        demo_esp32_fw = """#include <Arduino.h>
#include <Wire.h>
#include <SPI.h>

void setup() {
  // Intentional Firmware Mismatch: Wire configured on GPIO18 instead of GPIO21!
  Wire.begin(18, 22);
  SPI.begin(18, 19, 23, 5);
  pinMode(2, OUTPUT);
}

void loop() {
  digitalWrite(2, HIGH);
  delay(1000);
  digitalWrite(2, LOW);
  delay(1000);
}
"""
        hw_assignments = parse_hardware_map(demo_esp32_hw_csv, "esp32_hardware.csv")
        fw_assignments = parse_esp32_firmware(demo_esp32_fw, "main.cpp")

        project = Project(
            id=pid,
            name="ESP32-WROOM-32 Sensor Demo",
            description="Official FirmWhere ESP32-WROOM-32 Arduino Validation Project",
            mcuTarget="ESP32-WROOM-32",
            boardRevision="Rev A",
            createdAt=now,
            updatedAt=now,
            hardwareMapFileName="esp32_hardware.csv",
            firmwareFiles=["main.cpp"],
            hardwareResources=hw_assignments,
            firmwareResources=fw_assignments,
            rawFirmwareFiles={"main.cpp": demo_esp32_fw}
        )

        result = run_validation_engine(
            pid, hw_assignments, fw_assignments, "ESP32-WROOM-32", raw_firmware_files={"main.cpp": demo_esp32_fw}
        )
        project.lastAnalysisResult = result

        self._projects[pid] = project
        return project


project_service = ProjectService()
