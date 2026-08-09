import re
from typing import List, Dict, Any, Optional
from app.models.resources import FirmwareAssignment

def normalize_esp32_pin(raw: str) -> str:
    """
    Normalizes ESP32 pin string variations into canonical 'GPIOxx' format.
    e.g. "GPIO21", "GPIO_21", "21", "21u", "gpio21" -> "GPIO21"
    """
    s = raw.strip().upper()
    m = re.search(r'^(?:GPIO_?|NUM_?)?(\d{1,2})U?$', s)
    if m:
        return f"GPIO{m.group(1)}"
    if s.startswith("GPIO"):
        return s
    return s

def parse_esp32_firmware_file(content: str, filename: str = "main.cpp") -> List[FirmwareAssignment]:
    """
    Parses ESP32 C/C++/Arduino/ESP-IDF source code into normalized FirmwareAssignment entities.
    Recognizes:
      - Wire.begin(sda_pin, scl_pin)
      - SPI.begin(sck_pin, miso_pin, mosi_pin, ss_pin)
      - pinMode(pin, mode)
      - Serial1.begin(baud, config, rx_pin, tx_pin)
      - gpio_set_direction(GPIO_NUM_x, mode)
    """
    lines = content.splitlines()
    assignments: List[FirmwareAssignment] = []
    seen_pins: set = set()

    # Pattern 1: Wire.begin(21, 22) or Wire.begin(GPIO_NUM_21, GPIO_NUM_22)
    wire_pattern = re.compile(r'Wire\.begin\s*\(\s*(?:GPIO_NUM_)?(\w+)\s*,\s*(?:GPIO_NUM_)?(\w+)\s*\)', re.IGNORECASE)

    # Pattern 2: SPI.begin(18, 19, 23, 5) -> SCLK, MISO, MOSI, SS
    spi_pattern = re.compile(r'SPI\.begin\s*\(\s*(?:GPIO_NUM_)?(\w+)\s*,\s*(?:GPIO_NUM_)?(\w+)\s*,\s*(?:GPIO_NUM_)?(\w+)(?:\s*,\s*(?:GPIO_NUM_)?(\w+))?\s*\)', re.IGNORECASE)

    # Pattern 3: pinMode(2, OUTPUT) or pinMode(GPIO_NUM_2, INPUT)
    pinmode_pattern = re.compile(r'pinMode\s*\(\s*(?:GPIO_NUM_)?(\w+)\s*,\s*(OUTPUT|INPUT|INPUT_PULLUP|INPUT_PULLDOWN)\s*\)', re.IGNORECASE)

    # Pattern 4: Serial1.begin(9600, SERIAL_8N1, 16, 17) -> rx, tx
    serial_pattern = re.compile(r'Serial\d*\.begin\s*\([^,]+,[^,]+,\s*(?:GPIO_NUM_)?(\w+)\s*,\s*(?:GPIO_NUM_)?(\w+)\s*\)', re.IGNORECASE)

    # Pattern 5: ESP-IDF gpio_set_direction(GPIO_NUM_21, GPIO_MODE_OUTPUT)
    espidf_gpio_pattern = re.compile(r'gpio_set_direction\s*\(\s*(?:GPIO_NUM_)?(\w+)\s*,\s*GPIO_MODE_(\w+)\s*\)', re.IGNORECASE)

    for line_idx, raw_line in enumerate(lines, 1):
        line = raw_line.strip()
        if not line or line.startswith("//") or line.startswith("/*"):
            continue

        # Check Wire.begin(sda, scl)
        m_wire = wire_pattern.search(line)
        if m_wire:
            sda_pin = normalize_esp32_pin(m_wire.group(1))
            scl_pin = normalize_esp32_pin(m_wire.group(2))

            assignments.append(FirmwareAssignment(
                pin=sda_pin,
                function="I2C SDA",
                userLabel="I2C Data Line",
                mode="I2C_SDA",
                peripheral="I2C",
                source_file=filename,
                line_number=line_idx,
                raw_code=line
            ))
            assignments.append(FirmwareAssignment(
                pin=scl_pin,
                function="I2C SCL",
                userLabel="I2C Clock Line",
                mode="I2C_SCL",
                peripheral="I2C",
                source_file=filename,
                line_number=line_idx,
                raw_code=line
            ))
            continue

        # Check SPI.begin(sck, miso, mosi, ss)
        m_spi = spi_pattern.search(line)
        if m_spi:
            sck_pin = normalize_esp32_pin(m_spi.group(1))
            miso_pin = normalize_esp32_pin(m_spi.group(2))
            mosi_pin = normalize_esp32_pin(m_spi.group(3))
            ss_pin = normalize_esp32_pin(m_spi.group(4)) if m_spi.group(4) else None

            assignments.append(FirmwareAssignment(
                pin=sck_pin,
                function="SPI SCK",
                userLabel="SPI Clock",
                mode="SPI_SCK",
                peripheral="SPI",
                source_file=filename,
                line_number=line_idx,
                raw_code=line
            ))
            assignments.append(FirmwareAssignment(
                pin=miso_pin,
                function="SPI MISO",
                userLabel="SPI MISO Data",
                mode="SPI_MISO",
                peripheral="SPI",
                source_file=filename,
                line_number=line_idx,
                raw_code=line
            ))
            assignments.append(FirmwareAssignment(
                pin=mosi_pin,
                function="SPI MOSI",
                userLabel="SPI MOSI Data",
                mode="SPI_MOSI",
                peripheral="SPI",
                source_file=filename,
                line_number=line_idx,
                raw_code=line
            ))
            if ss_pin:
                assignments.append(FirmwareAssignment(
                    pin=ss_pin,
                    function="SPI CS",
                    userLabel="SPI Chip Select",
                    mode="SPI_CS",
                    peripheral="SPI",
                    source_file=filename,
                    line_number=line_idx,
                    raw_code=line
                ))
            continue

        # Check pinMode(pin, mode)
        m_pm = pinmode_pattern.search(line)
        if m_pm:
            p_num = normalize_esp32_pin(m_pm.group(1))
            p_mode = m_pm.group(2).upper()
            assignments.append(FirmwareAssignment(
                pin=p_num,
                function=f"GPIO_{p_mode}",
                userLabel=f"Digital {p_mode}",
                mode=f"GPIO_{p_mode}",
                peripheral="GPIO",
                source_file=filename,
                line_number=line_idx,
                raw_code=line
            ))
            continue

        # Check Serial.begin(rx, tx)
        m_ser = serial_pattern.search(line)
        if m_ser:
            rx_pin = normalize_esp32_pin(m_ser.group(1))
            tx_pin = normalize_esp32_pin(m_ser.group(2))
            assignments.append(FirmwareAssignment(
                pin=rx_pin,
                function="UART RX",
                userLabel="Serial Receive",
                mode="UART_RX",
                peripheral="UART",
                source_file=filename,
                line_number=line_idx,
                raw_code=line
            ))
            assignments.append(FirmwareAssignment(
                pin=tx_pin,
                function="UART TX",
                userLabel="Serial Transmit",
                mode="UART_TX",
                peripheral="UART",
                source_file=filename,
                line_number=line_idx,
                raw_code=line
            ))
            continue

        # Check ESP-IDF gpio_set_direction
        m_idf = espidf_gpio_pattern.search(line)
        if m_idf:
            p_num = normalize_esp32_pin(m_idf.group(1))
            p_mode = m_idf.group(2).upper()
            assignments.append(FirmwareAssignment(
                pin=p_num,
                function=f"GPIO_{p_mode}",
                userLabel=f"ESP-IDF {p_mode}",
                mode=f"GPIO_{p_mode}",
                peripheral="GPIO",
                source_file=filename,
                line_number=line_idx,
                raw_code=line
            ))
            continue

    return assignments
