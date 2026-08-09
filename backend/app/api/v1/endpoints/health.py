from fastapi import APIRouter

router = APIRouter()

@router.get("/health")
def get_health():
    return {
        "status": "healthy",
        "service": "FirmWhere Engine API",
        "target_mcu": "STM32F446RE",
        "validation_engine": "deterministic_rule_v1"
    }
