from sqlalchemy import Column, Integer, String, ForeignKey, Enum, DateTime, UniqueConstraint, JSON

from sqlalchemy.orm import relationship
from ..database import Base
from datetime import datetime
import enum

class ProblemStatus(str, enum.Enum):
    NOT_STARTED = "NOT_STARTED"
    SOLVED = "SOLVED"
    REVISE = "REVISE"

class UserProgress(Base):
    __tablename__ = "user_progress"
    __table_args__ = (
        UniqueConstraint('user_id', 'problem_id', name='unique_user_problem'),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    problem_id = Column(Integer, ForeignKey("problems.id"), nullable=False)
    status = Column(Enum(ProblemStatus), default=ProblemStatus.NOT_STARTED)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="progress")
    problem = relationship("Problem")

class UserTopicProgress(Base):
    __tablename__ = "user_topic_progress"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    topic_id = Column(Integer, ForeignKey("topics.id"), nullable=False)
    completed_blocks_json = Column(JSON, default=list) # List of block IDs
    
    user = relationship("User", back_populates="topic_progress")
    topic = relationship("Topic")
