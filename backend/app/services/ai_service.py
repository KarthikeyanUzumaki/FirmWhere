from typing import Dict, Any, List
from app.models.validation import Finding


def generate_ai_explanation(finding: Finding) -> Dict[str, Any]:
    """
    Optional AI Explanation Layer.

    Architecture:
        Uploaded files
            ↓
        Parsers
            ↓
        Deterministic Validation Engine
            ↓
        Verified Finding  ← THIS IS THE SOURCE OF TRUTH
            ↓
        AI Explanation   ← THIS FUNCTION (explanation only, never re-validates)
            ↓
        UI

    Rules:
    - NEVER change resource, hardwareAssignment, firmwareAssignment, or severity.
    - NEVER invent pins, components, source files, or alternate functions.
    - NEVER contradict the deterministic Finding.
    - MAY explain what the finding means, why it matters, and how to fix it.
    """

    resource = finding.resource
    category = finding.category

    # -----------------------------------------------------------------------
    # DMA Collision
    # -----------------------------------------------------------------------
    if category == "dma_collision":
        peripherals = finding.firmwareAssignment.replace("Shared by ", "").split(" ↔ ")
        p1 = peripherals[0].strip() if len(peripherals) > 0 else "Peripheral A"
        p2 = peripherals[1].strip() if len(peripherals) > 1 else "Peripheral B"

        return _build_response(
            finding=finding,
            what_we_found=(
                f"Your firmware configures both {p1} and {p2} to use the same DMA resource "
                f"({resource}) at the same time."
            ),
            why_it_matters=(
                f"The DMA controller can only service one peripheral per stream and channel simultaneously. "
                f"When both {p1} and {p2} request DMA transfers, the controller will produce request "
                f"collisions — resulting in corrupted data, missed bytes, or silent data loss during operation. "
                f"This is particularly dangerous in real-time embedded applications where data integrity is assumed."
            ),
            what_you_can_do=[
                f"1. Keep {p1} on the current DMA stream and channel.",
                f"2. Reassign {p2} to a different DMA stream or channel. "
                f"Check the STM32F446RE DMA request mapping table in the reference manual to find an available slot.",
                f"3. Update the DMA handle initialisation in your firmware source file.",
                f"4. Re-run FirmWhere to verify the conflict is resolved.",
            ]
        )

    # -----------------------------------------------------------------------
    # Pin Mismatch Explanations (PA5, PB6, PB7, and general)
    # -----------------------------------------------------------------------
    if category == "pin_mismatch":
        hw_label = finding.hardwareAssignment
        fw_label = finding.firmwareAssignment

        # --- PA5: Flash memory clock vs GPIO output ---
        if resource == "PA5":
            return _build_response(
                finding=finding,
                what_we_found=(
                    f"Your hardware expects pin PA5 to carry the flash memory clock signal "
                    f"({hw_label}), but your firmware configures PA5 as a {fw_label.lower()}."
                ),
                why_it_matters=(
                    "The flash memory relies on a proper SPI clock signal on PA5 to synchronise "
                    "data transfers. When PA5 is configured as a plain GPIO output instead, the "
                    "SPI peripheral cannot drive the clock signal. The flash memory will not "
                    "receive the clock it expects, and SPI communication will fail."
                ),
                what_you_can_do=[
                    "1. If PA5 should drive the flash memory clock: configure PA5 for the "
                    "SPI1 clock alternate function in your firmware. "
                    "Set GPIO_InitStruct.Mode to the SPI peripheral mode and assign the "
                    "appropriate alternate function constant for SPI1_SCK on PA5.",
                    "2. If PA5 should remain a GPIO output for a different purpose: "
                    "move the flash memory clock connection to another pin that supports "
                    "the SPI1 clock function, and update your hardware map accordingly.",
                    "3. Re-run FirmWhere after making changes to verify the conflict is resolved.",
                ]
            )

        # --- PB6: I2C SCL vs GPIO output ---
        if resource == "PB6":
            return _build_response(
                finding=finding,
                what_we_found=(
                    f"Your hardware expects PB6 to carry the I\u00b2C clock signal ({hw_label}), "
                    f"but your firmware configures PB6 as a {fw_label.lower()}."
                ),
                why_it_matters=(
                    "PB6 cannot be used by the I\u00b2C peripheral as intended while the firmware configures it "
                    "as a push-pull GPIO output. The I\u00b2C peripheral needs to control the clock line in "
                    "open-drain mode to communicate correctly. Devices connected to the I\u00b2C bus may therefore "
                    "fail to communicate correctly."
                ),
                what_you_can_do=[
                    "1. Configure PB6 for the appropriate I\u00b2C1 clock function in your firmware.",
                    "2. Make sure the GPIO configuration matches the I\u00b2C requirements of your hardware.",
                    "3. Verify that the I\u00b2C bus has the required pull-up resistors according to your hardware design.",
                    "4. Re-run FirmWhere after making the changes.",
                ]
            )

        # --- PB7: I2C SDA vs GPIO output ---
        if resource == "PB7":
            return _build_response(
                finding=finding,
                what_we_found=(
                    f"Your hardware expects PB7 to carry the I\u00b2C data signal ({hw_label}), "
                    f"but your firmware configures PB7 as a {fw_label.lower()}."
                ),
                why_it_matters=(
                    "PB7 cannot be used by the I\u00b2C peripheral as intended while the firmware configures it "
                    "as a push-pull GPIO output. The I\u00b2C peripheral needs to control the data line in "
                    "open-drain mode to send and receive data correctly. Data transfers between the "
                    "microcontroller and devices on the I\u00b2C bus may therefore fail."
                ),
                what_you_can_do=[
                    "1. Configure PB7 for the appropriate I\u00b2C1 data function in your firmware.",
                    "2. Make sure the GPIO configuration matches the I\u00b2C requirements of your hardware.",
                    "3. Verify that the I\u00b2C bus has the required pull-up resistors according to your hardware design.",
                    "4. Re-run FirmWhere after making the changes.",
                ]
            )

        # --- PA4 (Passed): Software SPI NSS ---
        if resource == "PA4":
            return _build_response(
                finding=finding,
                what_we_found=(
                    f"PA4 is designated as the SPI chip select in your hardware map ({hw_label}), "
                    f"and your firmware uses it as a {fw_label.lower()}."
                ),
                why_it_matters=(
                    "Software-managed SPI chip select (SPI_NSS_SOFT) is a standard and valid "
                    "embedded practice. Instead of letting the SPI hardware peripheral control "
                    "the NSS line automatically, the firmware manually drives PA4 high or low "
                    "as a regular GPIO output. This gives the engineer precise control over "
                    "when the chip select is asserted."
                ),
                what_you_can_do=[
                    "No action required. This configuration is compatible.",
                    "Ensure your SPI initialisation code sets SPI_NSS_SOFT and that "
                    "the firmware manually drives PA4 low before each SPI transaction.",
                ]
            )

        # --- Generic pin mismatch fallback ---
        return _build_response(
            finding=finding,
            what_we_found=finding.reason,
            why_it_matters=(
                f"When the hardware and firmware configurations for pin {resource} do not match, "
                f"the expected peripheral or signal will not function correctly at board bring-up."
            ),
            what_you_can_do=[
                f"1. Review the hardware expectation: {hw_label}.",
                f"2. Review the firmware configuration: {fw_label}.",
                f"3. {finding.recommendation}",
                "4. Re-run FirmWhere to confirm the conflict is resolved.",
            ]
        )

    # -----------------------------------------------------------------------
    # Generic fallback for any other category
    # -----------------------------------------------------------------------
    return _build_response(
        finding=finding,
        what_we_found=finding.reason,
        why_it_matters=(
            "A mismatch between your hardware map and firmware configuration was detected. "
            "This may cause the affected peripheral or signal to malfunction."
        ),
        what_you_can_do=[
            f"1. {finding.recommendation}",
            "2. Re-run FirmWhere to confirm the conflict is resolved.",
        ]
    )


def _build_response(
    finding: Finding,
    what_we_found: str,
    why_it_matters: str,
    what_you_can_do: List[str]
) -> Dict[str, Any]:
    """Build a standardised AI explanation response dict."""
    return {
        "findingId": finding.id,
        "resource": finding.resource,
        "category": finding.category,
        "severity": finding.severity,
        "confidence": finding.confidence,
        "whatWeFound": what_we_found,
        "whyItMatters": why_it_matters,
        "whatYouCanDo": what_you_can_do,
        "disclaimer": (
            "AI-assisted explanation based on FirmWhere's deterministic validation result. "
            "The validation engine — not AI — determines whether a problem exists."
        )
    }
