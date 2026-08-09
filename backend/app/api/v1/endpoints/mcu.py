from fastapi import APIRouter, HTTPException
from app.validation.mcu_db import STM32F446RE_SPEC

router = APIRouter()

@router.get("/mcu/{mcu_id}")
def get_mcu_specification(mcu_id: str):
    if mcu_id.upper() in ["STM32F446RE", "STM32F446"]:
        return STM32F446RE_SPEC
    raise HTTPException(status_code=404, detail=f"MCU target '{mcu_id}' not supported in MVP. Target MCU is STM32F446RE.")
