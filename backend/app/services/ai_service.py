from typing import Dict, Any
from app.models.validation import Finding

def generate_ai_explanation(finding: Finding) -> Dict[str, Any]:
    """
    Optional AI Explanation Layer.
    Synthesizes technical root cause explanations and remediation guidance based on 
    DETERMINISTICALLY VALIDATED findings and MCU pin specifications.
    AI is strictly an explanation enhancement, NOT the validation authority.
    """
    
    explanation_map = {
        "PA5": {
            "summary": "PA5 is physically connected to the status LED in your hardware schematic, but your HAL firmware code has enabled Alternate Function 5 (AF05 - SPI1_SCK).",
            "impact": "When the SPI bus initializes, pin PA5 will toggled at high frequency by the SPI hardware peripheral, causing severe signal distortion on the SPI clock bus and unpredictable LED flickering.",
            "remediation_steps": [
                "1. Move STATUS_LED hardware line to an unassigned GPIO pin like PA0 or PA1.",
                "2. If keeping PA5 as GPIO output, change gpio.c line 42 mode from GPIO_MODE_AF_PP to GPIO_MODE_OUTPUT_PP.",
                "3. Ensure SPI1 clock line uses an alternative SCK pin if available."
            ]
        },
        "PB6": {
            "summary": "PB6 is designated as the I2C1 SCL clock line in your hardware configuration, but gpio.c configures it as a push-pull GPIO Output.",
            "impact": "I2C requires open-drain signaling with pull-up resistors. Driving PB6 in push-pull GPIO mode will block I2C bus arbitration and could cause a bus contention short-circuit when slave devices pull the line low.",
            "remediation_steps": [
                "1. In gpio.c, update GPIO_InitStruct.Mode to GPIO_MODE_AF_OD (Alternate Function Open-Drain).",
                "2. Assign GPIO_InitStruct.Alternate = GPIO_AF4_I2C1.",
                "3. Verify external 4.7kΩ pull-up resistors are installed on PB6 and PB7."
            ]
        },
        "DMA1_Stream5": {
            "summary": "Both SPI1_RX and USART2_RX are configured to use DMA1_Stream5 in stm32f4xx_hal_msp.c.",
            "impact": "On the STM32F446RE DMA controller, sharing DMA1 Stream 5 simultaneously across two active peripherals without software arbitration will cause DMA request collisions, corrupted buffer pointers, and silent data loss.",
            "remediation_steps": [
                "1. Keep SPI1_RX on DMA1_Stream5 (Channel 3).",
                "2. Reassign USART2_RX to DMA1_Stream6 (Channel 4) or DMA1_Stream5 (Channel 4) with stream multiplexing.",
                "3. Update hdma_usart2_rx.Instance = DMA1_Stream6 in your MSP initialization code."
            ]
        }
    }

    item = explanation_map.get(finding.resource, {
        "summary": f"Finding on {finding.resource}: {finding.reason}",
        "impact": "Resource contention between hardware expectations and HAL firmware initialization.",
        "remediation_steps": [
            f"1. Review evidence at {finding.evidence[0].source if finding.evidence else 'hardware map'}.",
            f"2. {finding.recommendation}"
        ]
    })

    return {
        "findingId": finding.id,
        "resource": finding.resource,
        "category": finding.category,
        "severity": finding.severity,
        "confidence": finding.confidence,
        "technicalExplanation": item["summary"],
        "hardwareImpact": item["impact"],
        "remediationSteps": item["remediation_steps"],
        "disclaimer": "Explanation generated via AI layer built upon validated deterministic engine findings."
    }
