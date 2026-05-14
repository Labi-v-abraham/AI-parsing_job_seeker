from pydantic import BaseModel
from typing import Optional, Any, List
from datetime import datetime

class ResumeBase(BaseModel):
    filename: str
    file_type: str

class ResumeCreate(ResumeBase):
    pass

class ResumeUpdate(BaseModel):
    status: Optional[str] = None
    parsed_data: Optional[Any] = None
    raw_text: Optional[str] = None

class Resume(ResumeBase):
    id: int
    user_id: int
    s3_key: str
    status: str
    parsed_data: Optional[Any] = None
    created_at: datetime

    class Config:
        from_attributes = True
