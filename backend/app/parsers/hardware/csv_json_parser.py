import csv
import json
import io
from typing import List
from app.models.resources import HardwareAssignment

def parse_hardware_map(content: str, filename: str = "hardware_map_conflict.csv") -> List[HardwareAssignment]:
    """
    Parses hardware CSV or JSON content into normalized HardwareAssignment entities.
    Expected CSV columns: component,interface,signal,pin,[mode]
    """
    assignments: List[HardwareAssignment] = []
    
    content = content.strip()
    if not content:
        return assignments

    if filename.endswith(".json") or content.startswith("{") or content.startswith("["):
        try:
            data = json.loads(content)
            items = data if isinstance(data, list) else data.get("resources", [])
            for idx, item in enumerate(items, 1):
                comp = str(item.get("component", "UNKNOWN"))
                iface = str(item.get("interface", "GPIO"))
                sig = str(item.get("signal", "SIGNAL"))
                pin = str(item.get("pin", "")).upper().strip()

                user_label = f"{comp} — {iface} {sig}"
                if "FLASH" in comp.upper() and "SCK" in sig.upper():
                    user_label = "Flash memory — Clock signal"
                elif "FLASH" in comp.upper() and "NSS" in sig.upper():
                    user_label = "Flash memory — Chip select"
                elif "SDA" in sig.upper():
                    user_label = f"{comp} — I2C Data line"
                elif "SCL" in sig.upper():
                    user_label = f"{comp} — I2C Clock line"

                if pin:
                    assignments.append(HardwareAssignment(
                        pin=pin,
                        component=comp,
                        interface=iface,
                        signal=sig,
                        userLabel=user_label,
                        line_number=idx,
                        source_file=filename
                    ))
            return assignments
        except Exception:
            pass

    # CSV Parser
    reader = csv.reader(io.StringIO(content))
    lines = list(reader)
    if not lines:
        return assignments

    header = [h.strip().lower() for h in lines[0]]
    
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

            user_label = f"{comp} — {sig}"
            if "FLASH" in comp.upper() and "SCK" in sig.upper():
                user_label = "Flash memory — Clock signal"
            elif "FLASH" in comp.upper() and "NSS" in sig.upper():
                user_label = "Flash memory — Chip select"
            elif "SDA" in sig.upper():
                user_label = f"{comp} — I2C Data line"
            elif "SCL" in sig.upper():
                user_label = f"{comp} — I2C Clock line"

            if pin:
                assignments.append(HardwareAssignment(
                    pin=pin,
                    component=comp,
                    interface=iface,
                    signal=sig,
                    userLabel=user_label,
                    line_number=line_num,
                    source_file=filename
                ))
        except Exception:
            continue

    return assignments
