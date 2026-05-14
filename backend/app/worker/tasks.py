import asyncio
from app.worker.celery_app import celery_app
from app.db.session import SessionLocal
from app.models.resume import Resume
from app.models.job import JobDescription
from app.models.match import MatchReport
from app.services.storage import storage_service
from app.worker.parsers.pdf_parser import extract_text_from_pdf
from app.worker.parsers.docx_parser import extract_text_from_docx
from app.worker.ai.extractor import extractor
from app.worker.ai.matcher import matcher
from sqlalchemy import select
import logging

@celery_app.task(name="app.worker.tasks.process_resume_task")
def process_resume_task(resume_id: int, s3_key: str):
    asyncio.run(_process_resume(resume_id, s3_key))

@celery_app.task(name="app.worker.tasks.run_matching_task")
def run_matching_task(resume_id: int, job_id: int, user_id: int):
    asyncio.run(_run_matching(resume_id, job_id, user_id))

async def _process_resume(resume_id: int, s3_key: str):
    async with SessionLocal() as db:
        try:
            # 1. Get Resume from DB
            result = await db.execute(select(Resume).filter(Resume.id == resume_id))
            resume = result.scalars().first()
            if not resume:
                logging.error(f"Resume {resume_id} not found")
                return

            # 2. Get file from storage
            file_content = storage_service.get_file(s3_key)

            # 3. Extract text
            text = ""
            if resume.file_type == "application/pdf":
                text = extract_text_from_pdf(file_content)
            elif resume.file_type == "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
                text = extract_text_from_docx(file_content)

            # 4. Parse info using AI
            parsed_data = extractor.extract_info(text)

            # 5. Update DB (Re-fetch to ensure fresh object in this session)
            result = await db.execute(select(Resume).filter(Resume.id == resume_id))
            resume = result.scalars().first()
            if resume:
                resume.raw_text = text
                resume.parsed_data = parsed_data
                resume.status = "completed"
                db.add(resume)
                await db.commit()
                logging.info(f"Successfully processed resume {resume_id}")

        except Exception as e:
            logging.error(f"Error processing resume {resume_id}: {str(e)}")
            await db.rollback()
            try:
                result = await db.execute(select(Resume).filter(Resume.id == resume_id))
                resume = result.scalars().first()
                if resume:
                    resume.status = "failed"
                    db.add(resume)
                    await db.commit()
            except Exception as inner_e:
                logging.error(f"Failed to set status to failed: {str(inner_e)}")

async def _run_matching(resume_id: int, job_id: int, user_id: int):
    async with SessionLocal() as db:
        try:
            # 1. Get Resume and Job
            resume_res = await db.execute(select(Resume).filter(Resume.id == resume_id))
            resume = resume_res.scalars().first()
            
            job_res = await db.execute(select(JobDescription).filter(JobDescription.id == job_id))
            job = job_res.scalars().first()
            
            if not resume or not job:
                logging.error("Resume or Job not found")
                return

            # 2. Extract keywords from Job if not already done
            if not job.extracted_keywords:
                job.extracted_keywords = extractor.extract_keywords(job.description_text)
                db.add(job)
                await db.commit()
                await db.refresh(job)

            # 3. Calculate similarity and ATS score
            similarity = matcher.calculate_similarity(resume.raw_text, job.description_text)
            ats_score, missing_keywords, suggestions = matcher.analyze_ats(resume.parsed_data, job.extracted_keywords)

            # 4. Save Match Report
            match_report = MatchReport(
                user_id=user_id,
                resume_id=resume_id,
                job_id=job_id,
                ats_score=ats_score,
                similarity_score=similarity,
                missing_keywords=missing_keywords,
                suggestions=suggestions
            )
            db.add(match_report)
            await db.commit()
            
            logging.info(f"Successfully ran matching for resume {resume_id} and job {job_id}")

        except Exception as e:
            logging.error(f"Error running matching: {str(e)}")
            await db.rollback()
