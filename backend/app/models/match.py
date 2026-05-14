from sqlalchemy import Column, Integer, DateTime, ForeignKey, JSON, Float
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.models.base_class import Base

class MatchReport(Base):
    __tablename__ = "match_report"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user.id"))
    resume_id = Column(Integer, ForeignKey("resume.id"))
    job_id = Column(Integer, ForeignKey("job_description.id"))
    ats_score = Column(Float, nullable=True)
    similarity_score = Column(Float, nullable=True)
    missing_keywords = Column(JSON, nullable=True)
    suggestions = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", backref="matches")
    resume = relationship("Resume", backref="matches")
    job = relationship("JobDescription", backref="matches")
