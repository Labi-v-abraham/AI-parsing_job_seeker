from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class JobDescriptionBase(BaseModel):
    title: str
    description_text: str

class JobDescriptionCreate(JobDescriptionBase):
    pass

class JobDescription(JobDescriptionBase):
    id: int
    user_id: int
    extracted_keywords: Optional[List[str]] = None
    created_at: datetime

    class Config:
        from_attributes = True
