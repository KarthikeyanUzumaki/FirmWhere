from fastapi import APIRouter, HTTPException
from app.validation.mcu_db import get_mcu_db

router = APIRouter()

@router.get("/mcu/{mcu_id}")
def get_mcu_specification(mcu_id: str):
    mcu = get_mcu_db(mcu_id)
    if mcu:
        return mcu
    raise HTTPException(status_code=404, detail=f"MCU target '{mcu_id}' not supported.")
