from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app import schemas, models, auth
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/achievements", tags=["Achievements"])


@router.get("/all", response_model=List[schemas.AchievementResponse])
def get_all_achievements(db: Session = Depends(get_db)):
    """Get all available achievements"""
    try:
        achievements = db.query(models.Achievement).all()
        return achievements
    except Exception as e:
        logger.error(f"Error fetching achievements: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch achievements"
        )


@router.get("/me", response_model=List[schemas.AchievementProgress])
def get_user_achievements(
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get current user's achievement progress"""
    try:
        from app.crud import calculate_achievement_progress
        
        progress_list = calculate_achievement_progress(db, current_user.id)
        return progress_list
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching user achievements: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch user achievements"
        )


@router.get("/unlocked", response_model=List[schemas.UserAchievementResponse])
def get_unlocked_achievements(
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get user's unlocked achievements"""
    try:
        unlocked = db.query(models.UserAchievement).filter(
            models.UserAchievement.user_id == current_user.id,
            models.UserAchievement.progress >= 100.0
        ).all()
        return unlocked
    except Exception as e:
        logger.error(f"Error fetching unlocked achievements: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch unlocked achievements"
        )


@router.post("/check", status_code=status.HTTP_200_OK)
def check_achievements(
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Check and unlock any newly earned achievements"""
    try:
        from app.crud import check_and_unlock_achievements
        
        newly_unlocked = check_and_unlock_achievements(db, current_user.id)
        return {
            "newly_unlocked": len(newly_unlocked),
            "achievements": newly_unlocked
        }
    except Exception as e:
        logger.error(f"Error checking achievements: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to check achievements"
        )
