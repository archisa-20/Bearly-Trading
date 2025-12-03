from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app import schemas, crud, auth, models
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/challenges", tags=["Challenges"])


@router.get("/daily")
def get_daily_challenges(
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get today's daily challenges with user progress"""
    try:
        return crud.get_user_challenges(db, current_user.id, models.ChallengeType.DAILY)
    except Exception as e:
        logger.error(f"Error fetching daily challenges: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch daily challenges"
        )


@router.get("/weekly")
def get_weekly_challenges(
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get this week's challenges with user progress"""
    try:
        return crud.get_user_challenges(db, current_user.id, models.ChallengeType.WEEKLY)
    except Exception as e:
        logger.error(f"Error fetching weekly challenges: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch weekly challenges"
        )


@router.get("/special")
def get_special_challenges(
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get special/permanent challenges with user progress"""
    try:
        return crud.get_user_challenges(db, current_user.id, models.ChallengeType.SPECIAL)
    except Exception as e:
        logger.error(f"Error fetching special challenges: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch special challenges"
        )


@router.get("/all")
def get_all_challenges(
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get all active challenges with user progress"""
    try:
        return {
            "daily": crud.get_user_challenges(db, current_user.id, models.ChallengeType.DAILY),
            "weekly": crud.get_user_challenges(db, current_user.id, models.ChallengeType.WEEKLY),
            "special": crud.get_user_challenges(db, current_user.id, models.ChallengeType.SPECIAL),
            "stats": crud.get_challenge_stats(db, current_user.id)
        }
    except Exception as e:
        logger.error(f"Error fetching all challenges: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch challenges"
        )


@router.post("/check")
def check_challenges(
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Check and update progress on all active challenges"""
    try:
        newly_completed = crud.update_challenge_progress(db, current_user.id)
        return {
            "message": "Challenges updated",
            "newly_completed": newly_completed
        }
    except Exception as e:
        logger.error(f"Error checking challenges: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to check challenges"
        )
