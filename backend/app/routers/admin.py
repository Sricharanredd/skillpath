from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User
from app.models.content import Roadmap, Module, Topic, Problem, TopicBlock
from app.schemas import (
    RoadmapCreate, RoadmapUpdate, RoadmapOut, 
    ModuleCreate, ModuleUpdate, ModuleOut,
    TopicCreate, TopicUpdate, TopicOut, 
    ProblemCreate, ProblemUpdate, ProblemOut,
    ReorderModules, ReorderProblems,
    TopicBlockCreate, TopicBlockUpdate, TopicBlockOut, ReorderBlocks
)

from app.routers.auth import get_current_admin_user

router = APIRouter(
    prefix="/admin",
    tags=["admin"],
    dependencies=[Depends(get_current_admin_user)]
)

# Roadmap CRUD
@router.post("/roadmaps", response_model=RoadmapOut)
def create_roadmap(roadmap: RoadmapCreate, db: Session = Depends(get_db)):
    db_roadmap = Roadmap(**roadmap.dict())
    db.add(db_roadmap)
    db.commit()
    db.refresh(db_roadmap)
    return db_roadmap

@router.get("/roadmaps", response_model=List[RoadmapOut])
def get_roadmaps(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(Roadmap).offset(skip).limit(limit).all()

@router.put("/roadmaps/{roadmap_id}", response_model=RoadmapOut)
def update_roadmap(roadmap_id: int, roadmap: RoadmapUpdate, db: Session = Depends(get_db)):
    db_roadmap = db.query(Roadmap).filter(Roadmap.id == roadmap_id).first()
    if not db_roadmap:
        raise HTTPException(status_code=404, detail="Roadmap not found")
    for key, value in roadmap.dict(exclude_unset=True).items():
        setattr(db_roadmap, key, value)
    db.commit()
    db.refresh(db_roadmap)
    return db_roadmap

@router.delete("/roadmaps/{roadmap_id}")
def delete_roadmap(roadmap_id: int, db: Session = Depends(get_db)):
    db_roadmap = db.query(Roadmap).filter(Roadmap.id == roadmap_id).first()
    if not db_roadmap:
        raise HTTPException(status_code=404, detail="Roadmap not found")
    db.delete(db_roadmap)
    db.commit()
    return {"status": "success", "message": "Roadmap deleted"}

# ==========================================
# Module CRUD (Renamed from Topic endpoints)
# ==========================================

@router.post("/roadmaps/{roadmap_id}/modules", response_model=ModuleOut)
def create_module(roadmap_id: int, module: ModuleCreate, db: Session = Depends(get_db)):
    # Verify roadmap exists
    roadmap = db.query(Roadmap).filter(Roadmap.id == roadmap_id).first()
    if not roadmap:
        raise HTTPException(status_code=404, detail="Roadmap not found")
    
    # Create module
    db_module = Module(**module.dict())
    if db_module.roadmap_id != roadmap_id:
         db_module.roadmap_id = roadmap_id 

    db.add(db_module)
    db.commit()
    db.refresh(db_module)
    return db_module

@router.get("/roadmaps/{roadmap_id}/modules", response_model=List[ModuleOut])
def get_roadmap_modules(roadmap_id: int, db: Session = Depends(get_db)):
    return db.query(Module).filter(Module.roadmap_id == roadmap_id).order_by(Module.order_index).all()

@router.put("/modules/{module_id}", response_model=ModuleOut)
def update_module(module_id: int, module: ModuleUpdate, db: Session = Depends(get_db)):
    db_module = db.query(Module).filter(Module.id == module_id).first()
    if not db_module:
        raise HTTPException(status_code=404, detail="Module not found")
    
    for key, value in module.dict(exclude_unset=True).items():
        setattr(db_module, key, value)
    
    db.commit()
    db.refresh(db_module)
    return db_module

@router.delete("/modules/{module_id}")
def delete_module(module_id: int, db: Session = Depends(get_db)):
    db_module = db.query(Module).filter(Module.id == module_id).first()
    if not db_module:
        raise HTTPException(status_code=404, detail="Module not found")
    
    db.delete(db_module)
    db.commit()
    return {"status": "success", "message": "Module deleted"}

# ==========================================
# Topic CRUD (New Entity)
# ==========================================

@router.post("/modules/{module_id}/topics", response_model=TopicOut)
def create_topic(module_id: int, topic: TopicCreate, db: Session = Depends(get_db)):
    module = db.query(Module).filter(Module.id == module_id).first()
    if not module:
        raise HTTPException(status_code=404, detail="Module not found")
        
    db_topic = Topic(**topic.dict())
    if db_topic.module_id != module_id:
        db_topic.module_id = module_id
        
    db.add(db_topic)
    db.commit()
    db.refresh(db_topic)
    return db_topic

@router.get("/modules/{module_id}/topics", response_model=List[TopicOut])
def get_module_topics(module_id: int, db: Session = Depends(get_db)):
    return db.query(Topic).filter(Topic.module_id == module_id).order_by(Topic.order_index).all()

@router.put("/topics/{topic_id}", response_model=TopicOut)
def update_topic(topic_id: int, topic: TopicUpdate, db: Session = Depends(get_db)):
    db_topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not db_topic:
        raise HTTPException(status_code=404, detail="Topic not found")
        
    for key, value in topic.dict(exclude_unset=True).items():
        setattr(db_topic, key, value)
        
    db.commit()
    db.refresh(db_topic)
    return db_topic

@router.delete("/topics/{topic_id}")
def delete_topic(topic_id: int, db: Session = Depends(get_db)):
    db_topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not db_topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    db.delete(db_topic)
    db.commit()
    return {"status": "success", "message": "Topic deleted"}


# ==========================================
# Problem CRUD (Moved to Topic Context)
# ==========================================

@router.post("/topics/{topic_id}/problems", response_model=ProblemOut)
def create_problem(topic_id: int, problem: ProblemCreate, db: Session = Depends(get_db)):
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    
    max_order = db.query(Problem).filter(Problem.topic_id == topic_id).count()
    
    problem_data = problem.dict()
    if 'topic_id' in problem_data:
        del problem_data['topic_id']
        
    db_problem = Problem(
        **problem_data,
        topic_id=topic_id,
        order_index=max_order
    )
    db.add(db_problem)
    db.commit()
    db.refresh(db_problem)
    return db_problem

@router.get("/topics/{topic_id}/problems", response_model=List[ProblemOut])
def get_topic_problems(topic_id: int, db: Session = Depends(get_db)):
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    return db.query(Problem).filter(Problem.topic_id == topic_id).order_by(Problem.order_index).all()

@router.put("/problems/{problem_id}", response_model=ProblemOut)
def update_problem(problem_id: int, problem: ProblemUpdate, db: Session = Depends(get_db)):
    db_problem = db.query(Problem).filter(Problem.id == problem_id).first()
    if not db_problem:
        raise HTTPException(status_code=404, detail="Problem not found")
    for key, value in problem.dict(exclude_unset=True).items():
        setattr(db_problem, key, value)
    db.commit()
    db.refresh(db_problem)
    return db_problem

@router.delete("/problems/{problem_id}")
def delete_problem(problem_id: int, db: Session = Depends(get_db)):
    db_problem = db.query(Problem).filter(Problem.id == problem_id).first()
    if not db_problem:
        raise HTTPException(status_code=404, detail="Problem not found")
    db.delete(db_problem)
    db.commit()
    return {"status": "success", "message": "Problem deleted"}


# ==========================================
# Article CRUD (In Topic Context)
# ==========================================
from app.models.content import Article, VideoResource, InterviewQuestion
from app.schemas import (
    ArticleCreate, ArticleUpdate, ArticleOut,
    VideoCreate, VideoUpdate, VideoOut,
    InterviewCreate, InterviewUpdate, InterviewOut
)

@router.post("/topics/{topic_id}/articles", response_model=ArticleOut)
def create_article(topic_id: int, article: ArticleCreate, db: Session = Depends(get_db)):
    db_article = Article(**article.dict(), topic_id=topic_id)
    db.add(db_article)
    db.commit()
    db.refresh(db_article)
    return db_article

@router.put("/articles/{id}", response_model=ArticleOut)
def update_article(id: int, article: ArticleUpdate, db: Session = Depends(get_db)):
    db_article = db.query(Article).filter(Article.id == id).first()
    if not db_article:
        raise HTTPException(status_code=404, detail="Article not found")
    for key, value in article.dict(exclude_unset=True).items():
        setattr(db_article, key, value)
    db.commit()
    db.refresh(db_article)
    return db_article

@router.delete("/articles/{id}")
def delete_article(id: int, db: Session = Depends(get_db)):
    db_article = db.query(Article).filter(Article.id == id).first()
    if not db_article:
        raise HTTPException(status_code=404, detail="Article not found")
    db.delete(db_article)
    db.commit()
    return {"status": "success", "message": "Article deleted"}

# ==========================================
# Video CRUD
# ==========================================
@router.post("/topics/{topic_id}/videos", response_model=VideoOut)
def create_video(topic_id: int, video: VideoCreate, db: Session = Depends(get_db)):
    db_video = VideoResource(**video.dict(), topic_id=topic_id)
    db.add(db_video)
    db.commit()
    db.refresh(db_video)
    return db_video

@router.put("/videos/{id}", response_model=VideoOut)
def update_video(id: int, video: VideoUpdate, db: Session = Depends(get_db)):
    db_video = db.query(VideoResource).filter(VideoResource.id == id).first()
    if not db_video:
        raise HTTPException(status_code=404, detail="Video not found")
    for key, value in video.dict(exclude_unset=True).items():
        setattr(db_video, key, value)
    db.commit()
    db.refresh(db_video)
    return db_video

@router.delete("/videos/{id}")
def delete_video(id: int, db: Session = Depends(get_db)):
    db_video = db.query(VideoResource).filter(VideoResource.id == id).first()
    if not db_video:
        raise HTTPException(status_code=404, detail="Video not found")
    db.delete(db_video)
    db.commit()
    return {"status": "success", "message": "Video deleted"}

# ==========================================
# Interview Question CRUD
# ==========================================
@router.post("/topics/{topic_id}/interview", response_model=InterviewOut)
def create_interview_question(topic_id: int, question: InterviewCreate, db: Session = Depends(get_db)):
    db_q = InterviewQuestion(**question.dict(), topic_id=topic_id)
    db.add(db_q)
    db.commit()
    db.refresh(db_q)
    return db_q

@router.put("/interview/{id}", response_model=InterviewOut)
def update_interview_question(id: int, question: InterviewUpdate, db: Session = Depends(get_db)):
    db_q = db.query(InterviewQuestion).filter(InterviewQuestion.id == id).first()
    if not db_q:
        raise HTTPException(status_code=404, detail="Question not found")
    for key, value in question.dict(exclude_unset=True).items():
        setattr(db_q, key, value)
    db.commit()
    db.refresh(db_q)
    return db_q

@router.delete("/interview/{id}")
def delete_interview_question(id: int, db: Session = Depends(get_db)):
    db_q = db.query(InterviewQuestion).filter(InterviewQuestion.id == id).first()
    if not db_q:
        raise HTTPException(status_code=404, detail="Question not found")
    db.delete(db_q)
    db.commit()
    return {"status": "success", "message": "Question deleted"}

# ==========================================
# Topic Block CRUD
# ==========================================
@router.post("/topic-blocks", response_model=TopicBlockOut)
def create_topic_block(block: TopicBlockCreate, db: Session = Depends(get_db)):
    # Verify topic exists
    topic = db.query(Topic).filter(Topic.id == block.topic_id).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    
    # Auto-assign order_index
    max_order = db.query(TopicBlock).filter(TopicBlock.topic_id == block.topic_id).count()
    
    db_block = TopicBlock(**block.dict(exclude={'order_index'}), order_index=max_order)
    db.add(db_block)
    db.commit()
    db.refresh(db_block)
    return db_block

@router.put("/topic-blocks/{id}", response_model=TopicBlockOut)
def update_topic_block(id: int, block: TopicBlockUpdate, db: Session = Depends(get_db)):
    db_block = db.query(TopicBlock).filter(TopicBlock.id == id).first()
    if not db_block:
        raise HTTPException(status_code=404, detail="Block not found")
    
    for key, value in block.dict(exclude_unset=True).items():
        setattr(db_block, key, value)
    
    db.commit()
    db.refresh(db_block)
    return db_block

@router.delete("/topic-blocks/{id}")
def delete_topic_block(id: int, db: Session = Depends(get_db)):
    db_block = db.query(TopicBlock).filter(TopicBlock.id == id).first()
    if not db_block:
        raise HTTPException(status_code=404, detail="Block not found")
    
    db.delete(db_block)
    db.commit()
    return {"status": "success", "message": "Block deleted"}

@router.put("/topic-blocks/reorder")
def reorder_topic_blocks(reorder: ReorderBlocks, db: Session = Depends(get_db)):
    for item in reorder.items:
        db_block = db.query(TopicBlock).filter(TopicBlock.id == item.id).first()
        if db_block:
            db_block.order_index = item.order_index
    
    db.commit()
    return {"status": "success", "message": "Blocks reordered"}

# Reordering Endpoints
@router.patch("/roadmaps/{roadmap_id}/reorder")
def reorder_modules(roadmap_id: int, reorder: ReorderModules, db: Session = Depends(get_db)):
    # Verify roadmap exists
    roadmap = db.query(Roadmap).filter(Roadmap.id == roadmap_id).first()
    if not roadmap:
        raise HTTPException(status_code=404, detail="Roadmap not found")
    
    for item in reorder.items:
        db_module = db.query(Module).filter(Module.id == item.id, Module.roadmap_id == roadmap_id).first()
        if db_module:
            db_module.order_index = item.order_index
    
    db.commit()
    return {"status": "success", "message": "Modules reordered"}

@router.patch("/problems/{topic_id}/reorder")
def reorder_problems(topic_id: int, reorder: ReorderProblems, db: Session = Depends(get_db)):
    # Verify topic exists
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    
    for item in reorder.items:
        db_problem = db.query(Problem).filter(Problem.id == item.id, Problem.topic_id == topic_id).first()
        if db_problem:
            db_problem.order_index = item.order_index
    
    db.commit()
    return {"status": "success", "message": "Problems reordered"}
