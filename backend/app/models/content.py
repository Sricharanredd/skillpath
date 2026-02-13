from sqlalchemy import Column, Integer, String, Text, ForeignKey, Table, Boolean, Enum, JSON, DateTime
from sqlalchemy.orm import relationship
from ..database import Base
from datetime import datetime
import enum


class Roadmap(Base):
    __tablename__ = "roadmaps"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(255), unique=True, index=True, nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)

    modules = relationship("Module", back_populates="roadmap", order_by="Module.order_index", cascade="all, delete-orphan")

class Problem(Base):
    __tablename__ = "problems"

    id = Column(Integer, primary_key=True, index=True)
    topic_id = Column(Integer, ForeignKey("topics.id"), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    difficulty = Column(String(50), default="medium")
    link = Column(String(512), nullable=True)
    is_active = Column(Boolean, default=True)
    order_index = Column(Integer, default=0)

    topic = relationship("Topic", back_populates="problems")

# New Content Models for Universal Learning
class Article(Base):
    __tablename__ = "articles"

    id = Column(Integer, primary_key=True, index=True)
    topic_id = Column(Integer, ForeignKey("topics.id"), nullable=False)
    title = Column(String(255), nullable=False)
    content = Column(Text, nullable=False) # Markdown content
    order_index = Column(Integer, default=0)
    is_published = Column(Boolean, default=True)
    # created_at = Column(DateTime, default=datetime.utcnow) # datetime import needed if used
    
    topic = relationship("Topic", back_populates="articles")

class VideoResource(Base):
    __tablename__ = "video_resources"

    id = Column(Integer, primary_key=True, index=True)
    topic_id = Column(Integer, ForeignKey("topics.id"), nullable=False)
    title = Column(String(255), nullable=False)
    youtube_url = Column(String(512), nullable=False)
    order_index = Column(Integer, default=0)
    
    topic = relationship("Topic", back_populates="videos")

class InterviewQuestion(Base):
    __tablename__ = "interview_questions"

    id = Column(Integer, primary_key=True, index=True)
    topic_id = Column(Integer, ForeignKey("topics.id"), nullable=False)
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    order_index = Column(Integer, default=0)
    
    topic = relationship("Topic", back_populates="interview_questions")

class BlockType(str, enum.Enum):
    CONCEPT = "concept"
    EXAMPLE = "example"
    CHALLENGE = "challenge"
    MISTAKE = "mistake"
    PRACTICE = "practice"
    INTERVIEW = "interview"

class TopicBlock(Base):
    __tablename__ = "topic_blocks"

    id = Column(Integer, primary_key=True, index=True)
    topic_id = Column(Integer, ForeignKey("topics.id"), nullable=False)
    type = Column(Enum(BlockType), nullable=False)
    title = Column(String(255), nullable=False)
    content_json = Column(JSON, nullable=False)
    order_index = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    topic = relationship("Topic", back_populates="blocks")


class Topic(Base):
    __tablename__ = "topics"

    id = Column(Integer, primary_key=True, index=True)
    module_id = Column(Integer, ForeignKey("modules.id"), nullable=False)
    title = Column(String(255), nullable=False)
    slug = Column(String(255), unique=True, index=True, nullable=True)
    description = Column(Text, nullable=True)
    order_index = Column(Integer, default=0)

    module = relationship("Module", back_populates="topics")
    
    problems = relationship("Problem", back_populates="topic", order_by="Problem.order_index", cascade="all, delete-orphan")
    articles = relationship("Article", back_populates="topic", order_by="Article.order_index", cascade="all, delete-orphan")
    videos = relationship("VideoResource", back_populates="topic", order_by="VideoResource.order_index", cascade="all, delete-orphan")
    interview_questions = relationship("InterviewQuestion", back_populates="topic", order_by="InterviewQuestion.order_index", cascade="all, delete-orphan")
    blocks = relationship("TopicBlock", back_populates="topic", order_by="TopicBlock.order_index", cascade="all, delete-orphan")


class Module(Base):
    __tablename__ = "modules"

    id = Column(Integer, primary_key=True, index=True)
    roadmap_id = Column(Integer, ForeignKey("roadmaps.id"), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    order_index = Column(Integer, default=0)
    # Legacy fields (can be deprecated later or migrated)
    video_links = Column(Text, nullable=True) 
    interview_questions = Column(Text, nullable=True) 

    roadmap = relationship("Roadmap", back_populates="modules")
    topics = relationship("Topic", back_populates="module", order_by="Topic.order_index", cascade="all, delete-orphan")

class UserRoadmap(Base):
    __tablename__ = "user_roadmaps"

    user_id = Column(Integer, ForeignKey("users.id"), primary_key=True)
    roadmap_id = Column(Integer, ForeignKey("roadmaps.id"), primary_key=True)
    status = Column(String(50), default="active") # active, completed
    enrolled_at = Column(String(50), nullable=True) # ISO Date string or DateTime

