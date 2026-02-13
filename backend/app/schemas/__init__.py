from pydantic import BaseModel, EmailStr
from typing import List, Optional, Any
from datetime import datetime
from app.models.user import UserRole
from app.models.progress import ProblemStatus
from app.models.content import BlockType


# Token
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# User
class UserBase(BaseModel):
    email: EmailStr

class UserCreate(UserBase):
    password: str
    role: UserRole = UserRole.USER

class UserLogin(UserBase):
    password: str

class UserOut(UserBase):
    id: int
    full_name: Optional[str] = None
    learning_goal: Optional[str] = None
    role: UserRole
    is_active: bool

    class Config:
        from_attributes = True

# Problem
class ProblemBase(BaseModel):
    title: str
    description: Optional[str] = None
    difficulty: str = "medium"
    link: Optional[str] = None

class ProblemCreate(ProblemBase):
    topic_id: int

class ProblemUpdate(ProblemBase):
    title: Optional[str] = None
    topic_id: Optional[int] = None
    is_active: Optional[bool] = None
    order_index: Optional[int] = None

class ProblemOut(ProblemBase):
    id: int
    topic_id: int
    is_active: bool
    order_index: int
    user_status: Optional[ProblemStatus] = None
    
    class Config:
        from_attributes = True

# Article Schemas
class ArticleBase(BaseModel):
    title: str
    content: str
    is_published: bool = True

class ArticleCreate(ArticleBase):
    pass

class ArticleUpdate(ArticleBase):
    title: Optional[str] = None
    content: Optional[str] = None
    is_published: Optional[bool] = None
    order_index: Optional[int] = None

class ArticleOut(ArticleBase):
    id: int
    topic_id: int
    order_index: int
    
    class Config:
        from_attributes = True

# Video Schemas
class VideoBase(BaseModel):
    title: str
    youtube_url: str

class VideoCreate(VideoBase):
    pass

class VideoUpdate(VideoBase):
    title: Optional[str] = None
    youtube_url: Optional[str] = None
    order_index: Optional[int] = None

class VideoOut(VideoBase):
    id: int
    topic_id: int
    order_index: int

    class Config:
        from_attributes = True

# Interview Schemas
class InterviewQuestionBase(BaseModel):
    question: str
    answer: str

class InterviewCreate(InterviewQuestionBase):
    pass

class InterviewUpdate(InterviewQuestionBase):
    question: Optional[str] = None
    answer: Optional[str] = None
    order_index: Optional[int] = None

class InterviewOut(InterviewQuestionBase):
    id: int
    topic_id: int
    order_index: int

    class Config:
        from_attributes = True

# Topic Block Schemas
class TopicBlockBase(BaseModel):
    type: BlockType
    title: str
    content_json: Any
    order_index: int = 0

class TopicBlockCreate(TopicBlockBase):
    topic_id: int

class TopicBlockUpdate(BaseModel):
    type: Optional[BlockType] = None
    title: Optional[str] = None
    content_json: Optional[Any] = None
    order_index: Optional[int] = None

class TopicBlockOut(TopicBlockBase):
    id: int
    topic_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# Topic (New Entity)
class TopicBase(BaseModel):
    title: str
    slug: Optional[str] = None
    description: Optional[str] = None
    order_index: int = 0

class TopicCreate(TopicBase):
    module_id: int

class TopicUpdate(TopicBase):
    title: Optional[str] = None
    slug: Optional[str] = None
    module_id: Optional[int] = None
    order_index: Optional[int] = None

class TopicOut(TopicBase):
    id: int
    module_id: int
    problems: List[ProblemOut] = []
    articles: List[ArticleOut] = []
    videos: List[VideoOut] = []
    interview_questions: List[InterviewOut] = []
    blocks: List[TopicBlockOut] = []

    class Config:
        from_attributes = True

# Module (Formerly Topic)
class ModuleBase(BaseModel):
    title: str
    description: Optional[str] = None
    order_index: int = 0

class ModuleCreate(ModuleBase):
    roadmap_id: int

class ModuleUpdate(ModuleBase):
    title: Optional[str] = None
    roadmap_id: Optional[int] = None
    order_index: Optional[int] = None

class ModuleOut(ModuleBase):
    id: int
    roadmap_id: int
    roadmap_slug: Optional[str] = None
    topics: List[TopicOut] = []

    class Config:
        from_attributes = True

# Roadmap
class RoadmapBase(BaseModel):
    slug: str
    title: str
    description: Optional[str] = None
    is_active: bool = True

class RoadmapCreate(RoadmapBase):
    pass

class RoadmapUpdate(RoadmapBase):
    slug: Optional[str] = None
    title: Optional[str] = None

class RoadmapOut(RoadmapBase):
    id: int
    modules: List[ModuleOut] = [] # Renamed from topics

    class Config:
        from_attributes = True

# Progress
class UserProgressBase(BaseModel):
    problem_id: int
    status: ProblemStatus

class UserProgressUpdate(UserProgressBase):
    pass

class UserProgressOut(UserProgressBase):
    id: int
    user_id: int
    updated_at: datetime

    class Config:
        orm_mode = True

class UserTopicProgressBase(BaseModel):
    topic_id: int
    completed_blocks_json: List[int]

class UserTopicProgressUpdate(UserTopicProgressBase):
    pass

class UserTopicProgressOut(UserTopicProgressBase):
    id: int
    user_id: int
    
    class Config:
        from_attributes = True

# User Roadmap / Enrollment
class UserRoadmapBase(BaseModel):
    roadmap_id: int
    status: str = "active"
    enrolled_at: Optional[str] = None

class UserRoadmapCreate(BaseModel):
    roadmap_id: int

class UserRoadmapOut(UserRoadmapBase):
    user_id: int

    class Config:
        from_attributes = True

# Reorder Schemas
class ReorderItem(BaseModel):
    id: int
    order_index: int

class ReorderProblems(BaseModel):
    items: List[ReorderItem]

class ReorderModules(BaseModel):
    items: List[ReorderItem]

class ReorderBlocks(BaseModel):
    items: List[ReorderItem]


# Progress Response Schemas
class ModuleProgress(BaseModel):
    module_id: int
    module_title: str
    total_problems: int
    solved_problems: int
    progress_percentage: float

class RoadmapProgress(BaseModel):
    roadmap_id: int
    roadmap_title: str
    total_modules: int
    modules: List[ModuleProgress]
    overall_progress: float
