from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import uuid

from app.api import deps
from app.models.resume import Resume
from app.models.user import User
from app.schemas.resume import Resume as ResumeSchema, ResumeUpdate
from app.services.storage import storage_service
from app.worker.celery_app import celery_app

router = APIRouter()

@router.post("/upload", response_model=ResumeSchema)
async def upload_resume(
    *,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
    file: UploadFile = File(...)
) -> Any:
    """
    Upload a resume and start processing.
    """
    if file.content_type not in ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]:
        raise HTTPException(status_code=400, detail="Invalid file type. Only PDF and DOCX are supported.")

    file_content = await file.read()
    unique_filename = f"{uuid.uuid4()}_{file.filename}"
    
    # Upload to storage
    s3_key = storage_service.upload_file(
        file_content=file_content,
        file_name=unique_filename,
        content_type=file.content_type
    )

    # Create DB entry
    db_obj = Resume(
        user_id=current_user.id,
        filename=file.filename,
        s3_key=s3_key,
        file_type=file.content_type,
        status="processing"
    )
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)

    # Trigger async processing (kept for matching/history)
    celery_app.send_task(
        "app.worker.tasks.process_resume_task",
        args=[db_obj.id, s3_key]
    )

    # For faster user experience, we can also parse synchronously here 
    # and return the data immediately if it's small enough
    try:
        from app.worker.parsers.pdf_parser import extract_text_from_pdf
        from app.worker.parsers.docx_parser import extract_text_from_docx
        from app.worker.ai.extractor import extractor
        
        text = ""
        if file.content_type == "application/pdf":
            text = extract_text_from_pdf(file_content)
        elif file.content_type == "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
            text = extract_text_from_docx(file_content)
        
        if text:
            parsed_data = extractor.extract_info(text)
            db_obj.raw_text = text
            db_obj.parsed_data = parsed_data
            db_obj.status = "completed"
            db.add(db_obj)
            await db.commit()
            await db.refresh(db_obj)
    except Exception as e:
        import logging
        logging.error(f"Sync parsing failed: {e}")
        # Status remains "processing" for Celery to pick up if sync fails

    return db_obj

@router.get("/", response_model=List[ResumeSchema])
async def list_resumes(
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
    skip: int = 0,
    limit: int = 100,
) -> Any:
    """
    Retrieve resumes for current user.
    """
    result = await db.execute(
        select(Resume)
        .filter(Resume.user_id == current_user.id)
        .offset(skip)
        .limit(limit)
    )
    return result.scalars().all()

@router.get("/{resume_id}", response_model=ResumeSchema)
async def get_resume(
    *,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
    resume_id: int,
) -> Any:
    """
    Get a specific resume by ID.
    """
    result = await db.execute(
        select(Resume).filter(Resume.id == resume_id, Resume.user_id == current_user.id)
    )
    resume = result.scalars().first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    return resume

@router.put("/{resume_id}", response_model=ResumeSchema)
async def update_resume(
    *,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
    resume_id: int,
    resume_in: ResumeUpdate,
) -> Any:
    """
    Update a resume.
    """
    result = await db.execute(
        select(Resume).filter(Resume.id == resume_id, Resume.user_id == current_user.id)
    )
    resume = result.scalars().first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    update_data = resume_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(resume, field, value)
    
    db.add(resume)
    await db.commit()
    await db.refresh(resume)
    return resume
