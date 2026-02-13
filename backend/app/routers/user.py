from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from app.database import get_db
from app.models.user import User
from datetime import datetime
from app.models.content import UserRoadmap, Roadmap, Module, Topic, Problem, TopicBlock, Article, VideoResource, InterviewQuestion
from app.models.progress import UserProgress, ProblemStatus, UserTopicProgress
from app.schemas import (
    RoadmapOut, ModuleOut, TopicOut, ProblemOut,
    UserProgressUpdate, UserProgressOut, UserRoadmapOut,
    ModuleProgress, RoadmapProgress,
    UserTopicProgressUpdate, UserTopicProgressOut
)

from app.routers.auth import get_current_active_user

router = APIRouter(
    prefix="/users",
    tags=["users"],
    dependencies=[Depends(get_current_active_user)]
)

@router.get("/roadmaps", response_model=List[RoadmapOut])
def get_roadmaps(db: Session = Depends(get_db)):
    return db.query(Roadmap).filter(Roadmap.is_active == True).all()

@router.get("/roadmaps/{slug}", response_model=RoadmapOut)
def get_roadmap_by_slug(slug: str, db: Session = Depends(get_db)):
    roadmap = db.query(Roadmap).filter(Roadmap.slug == slug, Roadmap.is_active == True).first()
    if not roadmap:
        raise HTTPException(status_code=404, detail="Roadmap not found")
    return roadmap

@router.post("/enroll", response_model=UserRoadmapOut)
def enroll_roadmap(roadmap_id: int, current_user: User = Depends(get_current_active_user), db: Session = Depends(get_db)):
    # Check if roadmap exists and is active
    roadmap = db.query(Roadmap).filter(Roadmap.id == roadmap_id, Roadmap.is_active == True).first()
    if not roadmap:
        raise HTTPException(status_code=404, detail="Roadmap not found or inactive")

    # Check if already enrolled
    user_roadmap = db.query(UserRoadmap).filter(UserRoadmap.user_id == current_user.id, UserRoadmap.roadmap_id == roadmap_id).first()
    if user_roadmap:
        return user_roadmap # Already enrolled

    # Enroll
    new_enrollment = UserRoadmap(
        user_id=current_user.id,
        roadmap_id=roadmap_id,
        status="active",
        enrolled_at=datetime.utcnow().isoformat()
    )
    db.add(new_enrollment)
    db.commit()
    db.refresh(new_enrollment)
    return new_enrollment

@router.post("/progress", response_model=UserProgressOut)
def update_progress(progress: UserProgressUpdate, current_user: User = Depends(get_current_active_user), db: Session = Depends(get_db)):
    db_progress = db.query(UserProgress).filter(
        UserProgress.user_id == current_user.id,
        UserProgress.problem_id == progress.problem_id
    ).first()

    if db_progress:
        db_progress.status = progress.status
    else:
        db_progress = UserProgress(
            user_id=current_user.id,
            problem_id=progress.problem_id,
            status=progress.status
        )
        db.add(db_progress)
    
    db.commit()
    db.refresh(db_progress)
    return db_progress

@router.get("/progress", response_model=List[UserProgressOut])
def get_user_progress(current_user: User = Depends(get_current_active_user), db: Session = Depends(get_db)):
    return db.query(UserProgress).filter(UserProgress.user_id == current_user.id).all()

@router.get("/enrollments", response_model=List[UserRoadmapOut])
def get_user_enrollments(current_user: User = Depends(get_current_active_user), db: Session = Depends(get_db)):
    return db.query(UserRoadmap).filter(UserRoadmap.user_id == current_user.id).all()

# ==========================================
# New Hierarchy Endpoints
# ==========================================

@router.get("/modules/{module_id}", response_model=ModuleOut)
def get_module(module_id: int, db: Session = Depends(get_db)):
    module = db.query(Module).filter(Module.id == module_id).first()
    if not module:
        raise HTTPException(status_code=404, detail="Module not found")
    
    # Fetch roadmap slug
    roadmap = db.query(Roadmap).filter(Roadmap.id == module.roadmap_id).first()
    
    # Create response manually to include extra field
    response = ModuleOut.from_orm(module)
    if roadmap:
        response.roadmap_slug = roadmap.slug
        
    return response

@router.get("/topics/{topic_id}/content", response_model=TopicOut)
def get_topic_content(topic_id: int, current_user: User = Depends(get_current_active_user), db: Session = Depends(get_db)):
    # Verify topic exists
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    
    # Blocks
    blocks = db.query(TopicBlock).filter(
        TopicBlock.topic_id == topic_id
    ).order_by(TopicBlock.order_index).all()

    # Problems with status
    problems = db.query(Problem).filter(
        Problem.topic_id == topic_id,
        Problem.is_active == True
    ).order_by(Problem.order_index).all()
    
    problems_with_status = []
    for problem in problems:
        progress = db.query(UserProgress).filter(
            UserProgress.user_id == current_user.id,
            UserProgress.problem_id == problem.id
        ).first()
        
        problem_out = ProblemOut.from_orm(problem)
        problem_out.user_status = progress.status if progress else ProblemStatus.NOT_STARTED
        problems_with_status.append(problem_out)
        
    # Articles
    articles = db.query(Article).filter(
        Article.topic_id == topic_id,
        Article.is_published == True
    ).order_by(Article.order_index).all()

    # Videos
    videos = db.query(VideoResource).filter(
        VideoResource.topic_id == topic_id
    ).order_by(VideoResource.order_index).all()

    # Interview Questions
    interview_questions = db.query(InterviewQuestion).filter(
        InterviewQuestion.topic_id == topic_id
    ).order_by(InterviewQuestion.order_index).all()

    # Construct response
    return TopicOut(
        id=topic.id,
        module_id=topic.module_id,
        title=topic.title,
        description=topic.description,
        order_index=topic.order_index,
        slug=topic.slug,
        problems=problems_with_status,
        articles=articles,
        videos=videos,
        interview_questions=interview_questions,
        blocks=blocks
    )

@router.post("/problems/{problem_id}/status", response_model=UserProgressOut)
def update_problem_status(
    problem_id: int, 
    status: ProblemStatus,
    current_user: User = Depends(get_current_active_user), 
    db: Session = Depends(get_db)
):
    # Verify problem exists
    problem = db.query(Problem).filter(Problem.id == problem_id).first()
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found")
    
    # Upsert user_progress
    db_progress = db.query(UserProgress).filter(
        UserProgress.user_id == current_user.id,
        UserProgress.problem_id == problem_id
    ).first()
    
    if db_progress:
        db_progress.status = status
    else:
        db_progress = UserProgress(
            user_id=current_user.id,
            problem_id=problem_id,
            status=status
        )
        db.add(db_progress)
    
    db.commit()
    db.refresh(db_progress)
    return db_progress

# ==========================================
# Statistics / Progress Aggregation
# ==========================================

@router.get("/modules/{module_id}/progress", response_model=ModuleProgress)
def get_module_progress(module_id: int, current_user: User = Depends(get_current_active_user), db: Session = Depends(get_db)):
    # Verify module exists
    module = db.query(Module).filter(Module.id == module_id).first()
    if not module:
        raise HTTPException(status_code=404, detail="Module not found")
    
    # Get all topics in module
    topics = db.query(Topic).filter(Topic.module_id == module_id).all()
    topic_ids = [t.id for t in topics]

    if not topic_ids:
         return ModuleProgress(
            module_id=module_id,
            module_title=module.title,
            total_problems=0,
            solved_problems=0,
            progress_percentage=0.0
        )

    # Get total active problems in these topics
    total_problems = db.query(Problem).filter(
        Problem.topic_id.in_(topic_ids),
        Problem.is_active == True
    ).count()
    
    if total_problems == 0:
        return ModuleProgress(
            module_id=module_id,
            module_title=module.title,
            total_problems=0,
            solved_problems=0,
            progress_percentage=0.0
        )
    
    # Get solved problems
    solved_problems = db.query(Problem).join(UserProgress).filter(
        Problem.topic_id.in_(topic_ids),
        Problem.is_active == True,
        UserProgress.user_id == current_user.id,
        UserProgress.status == ProblemStatus.SOLVED
    ).count()
    
    progress_percentage = (solved_problems / total_problems) * 100 if total_problems > 0 else 0.0
    
    return ModuleProgress(
        module_id=module_id,
        module_title=module.title,
        total_problems=total_problems,
        solved_problems=solved_problems,
        progress_percentage=round(progress_percentage, 2)
    )

@router.get("/roadmaps/{roadmap_id}/progress", response_model=RoadmapProgress)
def get_roadmap_progress(roadmap_id: int, current_user: User = Depends(get_current_active_user), db: Session = Depends(get_db)):
    # Verify roadmap exists
    roadmap = db.query(Roadmap).filter(Roadmap.id == roadmap_id).first()
    if not roadmap:
        raise HTTPException(status_code=404, detail="Roadmap not found")
    
    # Get all modules
    modules = db.query(Module).filter(Module.roadmap_id == roadmap_id).order_by(Module.order_index).all()
    
    module_progress_list = []
    total_progress = 0.0
    
    for module in modules:
        # Check if module has topics
        # We reused get_module_progress logic here internally or call it
        # But for performance better to do inline or separate query if needed
        # For now, let's keep it simple
        
        # Get topics for this module
        topics = db.query(Topic).filter(Topic.module_id == module.id).all()
        topic_ids = [t.id for t in topics]

        if not topic_ids:
            module_progress_list.append(ModuleProgress(
                module_id=module.id,
                module_title=module.title,
                total_problems=0,
                solved_problems=0,
                progress_percentage=0.0
            ))
            continue

        total_problems = db.query(Problem).filter(
            Problem.topic_id.in_(topic_ids),
            Problem.is_active == True
        ).count()
        
        solved_problems = 0
        progress_percentage = 0.0

        if total_problems > 0:
            solved_problems = db.query(Problem).join(UserProgress).filter(
                Problem.topic_id.in_(topic_ids),
                Problem.is_active == True,
                UserProgress.user_id == current_user.id,
                UserProgress.status == ProblemStatus.SOLVED
            ).count()
            
            progress_percentage = (solved_problems / total_problems) * 100
        
        module_progress_list.append(ModuleProgress(
            module_id=module.id,
            module_title=module.title,
            total_problems=total_problems,
            solved_problems=solved_problems,
            progress_percentage=round(progress_percentage, 2)
        ))
        
        total_progress += progress_percentage
    
    # Calculate overall roadmap progress as average of module progress
    overall_progress = (total_progress / len(modules)) if len(modules) > 0 else 0.0
    
    return RoadmapProgress(
        roadmap_id=roadmap_id,
        roadmap_title=roadmap.title,
        total_modules=len(modules),
        modules=module_progress_list,
        overall_progress=round(overall_progress, 2)
    )


# ==========================================
# User Topic Progress (Blocks)
# ==========================================

@router.post("/topics/{topic_id}/progress", response_model=UserTopicProgressOut)
def update_topic_progress(
    topic_id: int, 
    progress: UserTopicProgressUpdate, 
    current_user: User = Depends(get_current_active_user), 
    db: Session = Depends(get_db)
):
    # Verify topic exists
    topic = db.query(Topic).filter(Topic.id == topic_id).first()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    
    # Check if entry exists
    db_progress = db.query(UserTopicProgress).filter(
        UserTopicProgress.user_id == current_user.id,
        UserTopicProgress.topic_id == topic_id
    ).first()
    
    if db_progress:
        db_progress.completed_blocks_json = progress.completed_blocks_json
    else:
        db_progress = UserTopicProgress(
            user_id=current_user.id,
            topic_id=topic_id,
            completed_blocks_json=progress.completed_blocks_json
        )
        db.add(db_progress)
    
    db.commit()
    db.refresh(db_progress)
    return db_progress

@router.get("/topics/{topic_id}/progress", response_model=UserTopicProgressOut)
def get_topic_progress(
    topic_id: int, 
    current_user: User = Depends(get_current_active_user), 
    db: Session = Depends(get_db)
):
    db_progress = db.query(UserTopicProgress).filter(
        UserTopicProgress.user_id == current_user.id,
        UserTopicProgress.topic_id == topic_id
    ).first()
    
    if not db_progress:
        # Return empty progress if not found
        return UserTopicProgressOut(
            id=0, # Dummy ID
            user_id=current_user.id,
            topic_id=topic_id,
            completed_blocks_json=[]
        )
        
    return db_progress
