import uuid
from datetime import datetime
from typing import Dict, Optional, List
from app.models.project import Project, CreateProjectRequest
from app.models.resources import HardwareAssignment, FirmwareAssignment
from app.models.validation import AnalysisResult
from app.parsers.hardware.csv_json_parser import parse_hardware_map
from app.parsers.firmware.stm32_hal_parser import parse_firmware_file
from app.validation.engine import run_validation_engine

class ProjectService:
    def __init__(self):
        self._projects: Dict[str, Project] = {}
        # Pre-seed with the official 1-Click STM32 Demo Project
        self.load_sample_demo_project()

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

        parsed = parse_firmware_file(content, filename)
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

        parsed = parse_firmware_file(content, filename)
        # Remove old parsed entries for this file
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
            firmware_assignments=project.firmwareResources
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
            firmware_assignments=project.firmwareResources
        )
        project.lastAnalysisResult = result
        project.updatedAt = datetime.now().isoformat()
        return result

    def load_sample_demo_project(self) -> Project:
        """
        Loads official test bring-up project featuring PA5/PB6/PB7 pin configuration mismatches,
        DMA2_Stream2 Channel 3 collision, and software SPI NSS PA4 compatibility.
        """
        demo_id = "sample-stm32-demo"
        now = datetime.now().isoformat()

        demo_csv = """component,interface,signal,pin,mode
SPI_FLASH,SPI1,SCK,PA5,OUTPUT
SPI_FLASH,SPI1,MISO,PA6,INPUT
SPI_FLASH,SPI1,MOSI,PA7,OUTPUT
SPI_FLASH,SPI1,NSS,PA4,OUTPUT
MPU6050,I2C1,SDA,PB7,OPEN_DRAIN
MPU6050,I2C1,SCL,PB6,OPEN_DRAIN
OLED,I2C1,SDA,PB7,OPEN_DRAIN
OLED,I2C1,SCL,PB6,OPEN_DRAIN
STATUS_LED,GPIO,OUTPUT,PA0,OUTPUT
USER_BUTTON,GPIO,INPUT,PC13,INPUT"""

        demo_c = """/* STM32F446RE Firmware Bringup - firmware_conflict.c */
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
}"""

        hw_res = parse_hardware_map(demo_csv, "hardware_map_conflict.csv")
        fw_res = parse_firmware_file(demo_c, "firmware_conflict.c")

        project = Project(
            id=demo_id,
            name="STM32F446RE Hardware Mismatch Demo",
            description="Official bring-up project featuring PA5/PB6/PB7 pin configuration mismatches, DMA2_Stream2 Channel 3 collision, and PA4 software SPI CS compatibility.",
            mcuTarget="STM32F446RE",
            boardRevision="Rev B (Demo)",
            createdAt=now,
            updatedAt=now,
            hardwareMapFileName="hardware_map_conflict.csv",
            firmwareFiles=["firmware_conflict.c"],
            hardwareResources=hw_res,
            firmwareResources=fw_res,
            rawFirmwareFiles={"firmware_conflict.c": demo_c}
        )

        result = run_validation_engine(demo_id, hw_res, fw_res)
        project.lastAnalysisResult = result

        self._projects[demo_id] = project
        return project

project_service = ProjectService()
