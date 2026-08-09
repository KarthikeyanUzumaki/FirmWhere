import csv
import json
import io
from typing import List
from app.models.resources import HardwareResource

def parse_hardware_map(content: str, filename: str = "hardware.csv") -> List[HardwareResource]:
    """
    Parses hardware CSV or JSON content into normalized HardwareResource objects.
    
    Expected CSV columns:
    component,interface,signal,pin
    
    Example CSV:
    MPU6050,I2C1,SDA,PB7
    MPU6050,I2C1,SCL,PB6
    OLED,I2C1,SDA,PB7
    OLED,I2C1,SCL,PB6
    STATUS_LED,GPIO,OUTPUT,PA5
    USER_BUTTON,GPIO,INPUT,PC13
    """
    resources: List[HardwareResource] = []
    
    content = content.strip()
    if not content:
        return resources

    if filename.endswith(".json") or content.startswith("{") or content.startswith("["):
        try:
            data = json.loads(content)
            items = data if isinstance(data, list) else data.get("resources", [])
            for idx, item in enumerate(items, 1):
                resources.append(HardwareResource(
                    component=str(item.get("component", "UNKNOWN")),
                    interface=str(item.get("interface", "GPIO")),
                    signal=str(item.get("signal", "SIGNAL")),
                    pin=str(item.get("pin", "")).upper().strip(),
                    line_number=idx,
                    source_file=filename
                ))
            return resources
        except Exception:
            pass # Fallback to CSV parsing

    # CSV Parser
    reader = csv.reader(io.StringIO(content))
    lines = list(reader)
    if not lines:
        return resources

    header = [h.strip().lower() for h in lines[0]]
    
    # Map header indices
    comp_idx = header.index("component") if "component" in header else 0
    iface_idx = header.index("interface") if "interface" in header else 1
    sig_idx = header.index("signal") if "signal" in header else 2
    pin_idx = header.index("pin") if "pin" in header else 3

    has_header = "pin" in header or "component" in header
    start_row = 1 if has_header else 0

    for line_num, row in enumerate(lines[start_row:], start=start_row + 1):
        if not row or len(row) < 2:
            continue
        try:
            comp = row[comp_idx].strip() if len(row) > comp_idx else "UNKNOWN"
            iface = row[iface_idx].strip() if len(row) > iface_idx else "GPIO"
            sig = row[sig_idx].strip() if len(row) > sig_idx else "OUTPUT"
            pin = row[pin_idx].strip().upper() if len(row) > pin_idx else ""

            if pin:
                resources.append(HardwareResource(
                    component=comp,
                    interface=iface,
                    signal=sig,
                    pin=pin,
                    line_number=line_num,
                    source_file=filename
                ))
        except Exception:
            continue

    return resources
