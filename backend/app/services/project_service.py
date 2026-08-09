import uuid
from datetime import datetime
from typing import Dict, Optional, List
from app.models.project import Project, CreateProjectRequest
from app.models.resources import HardwareResource, FirmwareResource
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

        resources = parse_hardware_map(content, filename)
        project.hardwareMapFileName = filename
        project.hardwareResources = resources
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
        project.updatedAt = datetime.now().isoformat()
        return project

    def analyze_project(self, project_id: str) -> AnalysisResult:
        project = self.get_project(project_id)
        if not project:
            raise ValueError(f"Project {project_id} not found")

        result = run_validation_engine(
            project_id=project_id,
            hardware_resources=project.hardwareResources,
            firmware_resources=project.firmwareResources
        )
        project.lastAnalysisResult = result
        project.updatedAt = datetime.now().isoformat()
        return result

    def load_sample_demo_project(self) -> Project:
        """
        Loads the official sample demo project with intentionally designed STM32 hardware-firmware conflicts.
        """
        demo_id = "sample-stm32-demo"
        now = datetime.now().isoformat()

        demo_csv = """component,interface,signal,pin
MPU6050,I2C1,SDA,PB7
MPU6050,I2C1,SCL,PB6
OLED_DISPLAY,I2C1,SDA,PB7
OLED_DISPLAY,I2C1,SCL,PB6
STATUS_LED,GPIO,OUTPUT,PA5
USER_BUTTON,GPIO,INPUT,PC13
MPU6050_INT,EXTI,INT_LINE,PC13"""

        demo_c = """/* STM32F446RE HAL Initialization - gpio.c */
#include "main.h"

void MX_GPIO_Init(void)
{
  GPIO_InitTypeDef GPIO_InitStruct = {0};

  __HAL_RCC_GPIOA_CLK_ENABLE();
  __HAL_RCC_GPIOB_CLK_ENABLE();
  __HAL_RCC_GPIOC_CLK_ENABLE();

  /* Conflict 1: PA5 assigned to STATUS_LED in HW map, but initialized as SPI1_SCK AF05 */
  GPIO_InitStruct.Pin = GPIO_PIN_5;
  GPIO_InitStruct.Mode = GPIO_MODE_AF_PP;
  GPIO_InitStruct.Alternate = GPIO_AF5_SPI1;
  HAL_GPIO_Init(GPIOA, &GPIO_InitStruct);

  /* Conflict 2: PB6 is I2C1_SCL in HW map, but initialized as Push-Pull GPIO Output */
  GPIO_InitStruct.Pin = GPIO_PIN_6;
  GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;
  HAL_GPIO_Init(GPIOB, &GPIO_InitStruct);

  /* Conflict 3: DMA Stream Collision on DMA1_Stream5 */
  hdma_spi1_rx.Instance = DMA1_Stream5;
  hdma_usart2_rx.Instance = DMA1_Stream5;
}"""

        hw_res = parse_hardware_map(demo_csv, "hardware.csv")
        fw_res = parse_firmware_file(demo_c, "gpio.c")

        project = Project(
            id=demo_id,
            name="STM32F446RE Hardware Mismatch Demo",
            description="Sample board bring-up project featuring pin double-booking, I2C mode mismatches, and DMA collisions.",
            mcuTarget="STM32F446RE",
            boardRevision="Rev B (Demo)",
            createdAt=now,
            updatedAt=now,
            hardwareMapFileName="hardware.csv",
            firmwareFiles=["gpio.c"],
            hardwareResources=hw_res,
            firmwareResources=fw_res
        )

        # Run initial validation engine pass
        result = run_validation_engine(demo_id, hw_res, fw_res)
        project.lastAnalysisResult = result

        self._projects[demo_id] = project
        return project

# Singleton instance
project_service = ProjectService()
