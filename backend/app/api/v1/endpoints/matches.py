from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.api import deps
from app.models.match import MatchReport
from app.models.resume import Resume
from app.models.job import JobDescription
from app.models.user import User
from app.schemas.match import MatchReport as MatchReportSchema, MatchReportCreate
from app.worker.celery_app import celery_app

from app.schemas.token import Msg

router = APIRouter()

@router.post("/", response_model=Msg, status_code=202)
async def create_match(
    *,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
    match_in: MatchReportCreate
) -> Any:
    """
    Create a new match request.
    """
    # Verify ownership
    resume_res = await db.execute(select(Resume).filter(Resume.id == match_in.resume_id, Resume.user_id == current_user.id))
    resume = resume_res.scalars().first()
    
    job_res = await db.execute(select(JobDescription).filter(JobDescription.id == match_in.job_id, JobDescription.user_id == current_user.id))
    job = job_res.scalars().first()
    
    if not resume or not job:
        raise HTTPException(status_code=404, detail="Resume or Job not found")

    if resume.status != "completed":
        raise HTTPException(status_code=400, detail="Resume is still processing")

    # Trigger matching task
    celery_app.send_task(
        "app.worker.tasks.run_matching_task",
        args=[resume.id, job.id, current_user.id]
    )

    return {"msg": "Matching task triggered"}

@router.get("/", response_model=List[MatchReportSchema])
async def list_matches(
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
    skip: int = 0,
    limit: int = 100,
) -> Any:
    """
    Retrieve match reports for current user.
    """
    result = await db.execute(
        select(MatchReport)
        .filter(MatchReport.user_id == current_user.id)
        .offset(skip)
        .limit(limit)
    )
    return result.scalars().all()

@router.get("/{match_id}", response_model=MatchReportSchema)
async def get_match(
    *,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
    match_id: int,
) -> Any:
    """
    Get a specific match report by ID.
    """
    result = await db.execute(
        select(MatchReport).filter(MatchReport.id == match_id, MatchReport.user_id == current_user.id)
    )
    match = result.scalars().first()
    if not match:
        raise HTTPException(status_code=404, detail="Match report not found")
    return match
