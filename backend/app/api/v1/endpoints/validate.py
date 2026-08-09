from fastapi import APIRouter, HTTPException
from app.models.validation import AnalysisResult, Finding
from app.services.project_service import project_service
from app.services.ai_service import generate_ai_explanation

router = APIRouter()

@router.post("/projects/{project_id}/validate", response_model=AnalysisResult)
def validate_project(project_id: str):
    try:
        return project_service.analyze_project(project_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.post("/findings/{finding_id}/explain")
def explain_finding(finding_id: str):
    # Find finding in any project's analysis results
    target_finding: Finding = None
    for proj in project_service.list_projects():
        if proj.lastAnalysisResult:
            for f in proj.lastAnalysisResult.findings:
                if f.id == finding_id:
                    target_finding = f
                    break
        if target_finding:
            break

    if not target_finding:
        raise HTTPException(status_code=404, detail=f"Finding '{finding_id}' not found")

    return generate_ai_explanation(target_finding)
