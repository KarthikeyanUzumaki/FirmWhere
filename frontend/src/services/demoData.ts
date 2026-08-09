import { Project, AnalysisResult, MCUSpecification } from '../types';

/**
 * Offline Sample Demo Data strictly for UI development preview or when the backend server is unreachable.
 * NOTE: The frontend performs NO independent validation logic. The FastAPI backend is the sole validation authority.
 */

export const SAMPLE_STM32_DEMO_PROJECT: Project = {
  id: "sample-stm32-demo",
  name: "STM32F446RE Hardware Mismatch Demo",
  description: "Official sample bring-up project demonstrating pin conflicts, I2C mode mismatches, and DMA collisions.",
  mcuTarget: "STM32F446RE",
  boardRevision: "Rev B (Demo)",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  hardwareMapFileName: "hardware.csv",
  firmwareFiles: ["gpio.c"],
  hardwareResources: [
    { component: "MPU6050", interface: "I2C1", signal: "SDA", pin: "PB7", line_number: 2, source_file: "hardware.csv" },
    { component: "MPU6050", interface: "I2C1", signal: "SCL", pin: "PB6", line_number: 3, source_file: "hardware.csv" },
    { component: "OLED_DISPLAY", interface: "I2C1", signal: "SDA", pin: "PB7", line_number: 4, source_file: "hardware.csv" },
    { component: "OLED_DISPLAY", interface: "I2C1", signal: "SCL", pin: "PB6", line_number: 5, source_file: "hardware.csv" },
    { component: "STATUS_LED", interface: "GPIO", signal: "OUTPUT", pin: "PA5", line_number: 6, source_file: "hardware.csv" },
    { component: "USER_BUTTON", interface: "GPIO", signal: "INPUT", pin: "PC13", line_number: 7, source_file: "hardware.csv" },
    { component: "MPU6050_INT", interface: "EXTI", signal: "INT_LINE", pin: "PC13", line_number: 8, source_file: "hardware.csv" }
  ],
  firmwareResources: [
    { resource: "PA5", function: "ALTERNATE_FUNCTION (AF5_SPI1)", peripheral: "SPI1", source_file: "gpio.c", line_number: 16, raw_code: "GPIO_InitStruct.Pin = GPIO_PIN_5; GPIO_InitStruct.Mode = GPIO_MODE_AF_PP; GPIO_InitStruct.Alternate = GPIO_AF5_SPI1;" },
    { resource: "PB6", function: "GPIO_OUTPUT", peripheral: "GPIO", source_file: "gpio.c", line_number: 22, raw_code: "GPIO_InitStruct.Pin = GPIO_PIN_6; GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;" },
    { resource: "DMA1_Stream5", function: "DMA_ALLOCATION (hdma_spi1_rx)", peripheral: "hdma_spi1_rx", source_file: "gpio.c", line_number: 26, raw_code: "hdma_spi1_rx.Instance = DMA1_Stream5;" },
    { resource: "DMA1_Stream5", function: "DMA_ALLOCATION (hdma_usart2_rx)", peripheral: "hdma_usart2_rx", source_file: "gpio.c", line_number: 27, raw_code: "hdma_usart2_rx.Instance = DMA1_Stream5;" }
  ]
};

export const SAMPLE_ANALYSIS_RESULT: AnalysisResult = {
  projectId: "sample-stm32-demo",
  timestamp: new Date().toISOString(),
  healthScore: 45,
  summary: {
    criticalCount: 2,
    warningCount: 3,
    passedCount: 2,
    totalChecks: 7
  },
  findings: [
    {
      id: "find-pa5-conflict",
      severity: "critical",
      confidence: "confirmed",
      category: "pin_conflict",
      title: "Hardware-Firmware Pin Conflict on PA5",
      resource: "PA5",
      hardwareAssignment: "STATUS_LED (GPIO Output)",
      firmwareAssignment: "SPI1_SCK (AF05)",
      reason: "Pin PA5 is wired to STATUS_LED in hardware map, but firmware initializes it as SPI1_SCK alternate function. Physical LED will distort SPI clock bus.",
      recommendation: "Reassign STATUS_LED in hardware map to unassigned GPIO pin PA0, or update firmware gpio.c line 16 to set GPIO_MODE_OUTPUT_PP.",
      evidence: [
        { type: "hardware", source: "hardware.csv:6", line: 6, content: "STATUS_LED,GPIO,OUTPUT,PA5" },
        { type: "firmware", source: "gpio.c:16", line: 16, content: "GPIO_InitStruct.Pin = GPIO_PIN_5; GPIO_InitStruct.Alternate = GPIO_AF5_SPI1;" }
      ],
      codeSnippet: {
        file: "gpio.c",
        lineStart: 14,
        lineEnd: 18,
        currentCode: "GPIO_InitStruct.Pin = GPIO_PIN_5;\nGPIO_InitStruct.Mode = GPIO_MODE_AF_PP;\nGPIO_InitStruct.Alternate = GPIO_AF5_SPI1;\nHAL_GPIO_Init(GPIOA, &GPIO_InitStruct);",
        suggestedFix: "/* Fix: Configure PA5 as GPIO Output for STATUS_LED */\nGPIO_InitStruct.Pin = GPIO_PIN_5;\nGPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;\nHAL_GPIO_Init(GPIOA, &GPIO_InitStruct);"
      },
      status: "open"
    },
    {
      id: "find-pb6-mode",
      severity: "critical",
      confidence: "confirmed",
      category: "gpio_config_mismatch",
      title: "Pin Configuration Conflict on PB6 (I2C1_SCL)",
      resource: "PB6",
      hardwareAssignment: "MPU6050 / OLED (I2C1 SCL)",
      firmwareAssignment: "GPIO_OUTPUT (Push-Pull)",
      reason: "PB6 expects open-drain I2C1_SCL clock line, but firmware initializes it as push-pull GPIO Output. This will block I2C bus arbitration.",
      recommendation: "Change GPIO mode in gpio.c:22 to GPIO_MODE_AF_OD and set Alternate = GPIO_AF4_I2C1.",
      evidence: [
        { type: "hardware", source: "hardware.csv:3", line: 3, content: "MPU6050,I2C1,SCL,PB6" },
        { type: "firmware", source: "gpio.c:22", line: 22, content: "GPIO_InitStruct.Pin = GPIO_PIN_6; GPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;" }
      ],
      codeSnippet: {
        file: "gpio.c",
        lineStart: 20,
        lineEnd: 24,
        currentCode: "GPIO_InitStruct.Pin = GPIO_PIN_6;\nGPIO_InitStruct.Mode = GPIO_MODE_OUTPUT_PP;\nHAL_GPIO_Init(GPIOB, &GPIO_InitStruct);",
        suggestedFix: "/* Fix: Configure PB6 as open-drain I2C1_SCL line */\nGPIO_InitStruct.Pin = GPIO_PIN_6;\nGPIO_InitStruct.Mode = GPIO_MODE_AF_OD;\nGPIO_InitStruct.Alternate = GPIO_AF4_I2C1;\nHAL_GPIO_Init(GPIOB, &GPIO_InitStruct);"
      },
      status: "open"
    },
    {
      id: "find-dma-collision",
      severity: "critical",
      confidence: "confirmed",
      category: "dma_conflict",
      title: "DMA Stream Collision on DMA1_Stream5",
      resource: "DMA1_Stream5",
      hardwareAssignment: "N/A (Internal Bus)",
      firmwareAssignment: "Shared by hdma_spi1_rx and hdma_usart2_rx",
      reason: "Both SPI1_RX and USART2_RX attempt to allocate DMA1_Stream5 concurrently without stream multiplexing. This will corrupt DMA buffer pointers.",
      recommendation: "Reassign hdma_usart2_rx to DMA1_Stream6 in stm32f4xx_hal_msp.c.",
      evidence: [
        { type: "firmware", source: "gpio.c:26", line: 26, content: "hdma_spi1_rx.Instance = DMA1_Stream5;" },
        { type: "firmware", source: "gpio.c:27", line: 27, content: "hdma_usart2_rx.Instance = DMA1_Stream5;" }
      ],
      status: "open"
    },
    {
      id: "find-pass-i2c-sda",
      severity: "passed",
      confidence: "confirmed",
      category: "pin_conflict",
      title: "Legal Shared Bus on PB7 (I2C1_SDA)",
      resource: "PB7",
      hardwareAssignment: "MPU6050 (SDA), OLED_DISPLAY (SDA)",
      firmwareAssignment: "I2C1 Bus Configuration",
      reason: "Multiple components (MPU6050, OLED_DISPLAY) correctly share the open-drain I2C1 SDA bus line on PB7.",
      recommendation: "No action required. Hardware bus design is compliant.",
      evidence: [
        { type: "hardware", source: "hardware.csv:2", line: 2, content: "MPU6050,I2C1,SDA,PB7" },
        { type: "hardware", source: "hardware.csv:4", line: 4, content: "OLED_DISPLAY,I2C1,SDA,PB7" }
      ],
      status: "resolved"
    },
    {
      id: "find-pass-i2c-scl",
      severity: "passed",
      confidence: "confirmed",
      category: "pin_conflict",
      title: "Legal Shared Bus on PB6 (I2C1_SCL)",
      resource: "PB6",
      hardwareAssignment: "MPU6050 (SCL), OLED_DISPLAY (SCL)",
      firmwareAssignment: "I2C1 Bus Configuration",
      reason: "Multiple components (MPU6050, OLED_DISPLAY) correctly share the open-drain I2C1 SCL bus line on PB6.",
      recommendation: "No action required. Hardware bus design is compliant.",
      evidence: [
        { type: "hardware", source: "hardware.csv:3", line: 3, content: "MPU6050,I2C1,SCL,PB6" },
        { type: "hardware", source: "hardware.csv:5", line: 5, content: "OLED_DISPLAY,I2C1,SCL,PB6" }
      ],
      status: "resolved"
    },
    {
      id: "find-warn-exti",
      severity: "warning",
      confidence: "probable",
      category: "hardware_missing",
      title: "Unconfigured Hardware Signal: MPU6050_INT (PC13)",
      resource: "PC13",
      hardwareAssignment: "MPU6050_INT (EXTI_INT_LINE)",
      firmwareAssignment: "No EXTI HAL Init Found",
      reason: "Hardware map specifies MPU6050_INT interrupt line on pin PC13, but no corresponding HAL EXTI line initialization was found in uploaded firmware source code.",
      recommendation: "Add EXTI_Config() or HAL_GPIO_Init() for PC13 with GPIO_MODE_IT_RISING in gpio.c.",
      evidence: [
        { type: "hardware", source: "hardware.csv:8", line: 8, content: "MPU6050_INT,EXTI,INT_LINE,PC13" }
      ],
      status: "open"
    }
  ],
  pinStatusMap: {
    PA5: { pin: "PA5", name: "PA5", isGpioCapable: true, pinType: "gpio", activeSignal: "STATUS_LED", status: "conflict", activeFindingId: "find-pa5-conflict" },
    PB6: { pin: "PB6", name: "PB6", isGpioCapable: true, pinType: "gpio", activeSignal: "I2C1_SCL", status: "conflict", activeFindingId: "find-pb6-mode" },
    PB7: { pin: "PB7", name: "PB7", isGpioCapable: true, pinType: "gpio", activeSignal: "I2C1_SDA", status: "ok" },
    PC13: { pin: "PC13", name: "PC13", isGpioCapable: true, pinType: "gpio", activeSignal: "MPU6050_INT", status: "warning", activeFindingId: "find-warn-exti" }
  }
};
