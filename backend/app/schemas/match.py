from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import datetime

class MatchReportBase(BaseModel):
    resume_id: int
    job_id: int

class MatchReportCreate(MatchReportBase):
    pass

class MatchReport(MatchReportBase):
    id: int
    user_id: int
    ats_score: float
    similarity_score: float
    missing_keywords: List[str]
    suggestions: List[str]
    created_at: datetime

    class Config:
        from_attributes = True
