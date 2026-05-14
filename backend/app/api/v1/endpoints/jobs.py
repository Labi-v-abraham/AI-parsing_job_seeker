from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.api import deps
from app.models.job import JobDescription
from app.models.user import User
from app.schemas.job import JobDescription as JobDescriptionSchema, JobDescriptionCreate

from app.services.jsearch import jsearch_service
from app.models.resume import Resume

router = APIRouter()

@router.get("/search", response_model=List[Any])
async def search_external_jobs(
    *,
    query: str,
    page: int = 1,
    current_user: User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Search for jobs using JSearch API.
    """
    jobs = await jsearch_service.search_jobs(query=query, page=page)
    return jobs

@router.get("/search-by-resume/{resume_id}", response_model=List[Any])
async def search_jobs_by_resume(
    *,
    db: AsyncSession = Depends(deps.get_db),
    resume_id: int,
    current_user: User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Search for jobs that match the candidate's resume data.
    """
    result = await db.execute(
        select(Resume).filter(Resume.id == resume_id, Resume.user_id == current_user.id)
    )
    resume = result.scalars().first()
    if not resume or not resume.parsed_data:
        raise HTTPException(status_code=404, detail="Resume not found or not processed")

    # Construct a high-signal query from skills and possibly job title if we can guess it
    skills = resume.parsed_data.get("skills", [])
    # Filter out very short words or common noise from skills
    clean_skills = [s for s in skills if len(s) > 2]
    
    # Use top 6 skills for a more targeted search
    query_parts = clean_skills[:6]
    
    # Try to extract a job title from the first experience entry if it looks like one
    experience = resume.parsed_data.get("experience", [])
    if experience and len(experience[0]) < 50:
        query_parts.insert(0, experience[0])
    
    query = " ".join(query_parts)
    if not query:
        query = "Software Engineer" # Fallback
    
    logging.info(f"Searching jobs with query: {query}")
    jobs = await jsearch_service.search_jobs(query=query)
    return jobs

@router.post("/", response_model=JobDescriptionSchema)
async def create_job_description(
    *,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
    job_in: JobDescriptionCreate
) -> Any:
    """
    Create a new job description.
    """
    db_obj = JobDescription(
        user_id=current_user.id,
        title=job_in.title,
        description_text=job_in.description_text
    )
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

@router.get("/", response_model=List[JobDescriptionSchema])
async def list_jobs(
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
    skip: int = 0,
    limit: int = 100,
) -> Any:
    """
    Retrieve job descriptions for current user.
    """
    result = await db.execute(
        select(JobDescription)
        .filter(JobDescription.user_id == current_user.id)
        .offset(skip)
        .limit(limit)
    )
    return result.scalars().all()

@router.get("/{job_id}", response_model=JobDescriptionSchema)
async def get_job(
    *,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
    job_id: int,
) -> Any:
    """
    Get a specific job description by ID.
    """
    result = await db.execute(
        select(JobDescription).filter(JobDescription.id == job_id, JobDescription.user_id == current_user.id)
    )
    job = result.scalars().first()
    if not job:
        raise HTTPException(status_code=404, detail="Job description not found")
    return job
