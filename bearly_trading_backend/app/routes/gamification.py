from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app import schemas, crud, auth, models
from datetime import datetime, timezone, timedelta
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/gamification", tags=["Gamification"])


@router.post("/daily-login")
def claim_daily_login(
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Claim daily login reward"""
    try:
        now = datetime.now(timezone.utc)
        today = now.date()
        
        # Check if already claimed today
        if current_user.last_login_date:
            last_login_date = current_user.last_login_date.date() if isinstance(current_user.last_login_date, datetime) else current_user.last_login_date
            
            if last_login_date == today:
                return {
                    "already_claimed": True,
                    "message": "Daily reward already claimed today",
                    "login_streak": current_user.login_streak,
                    "bear_coins": current_user.bear_coins,
                    "next_reward_in_hours": 24 - now.hour
                }
            
            # Check if streak continues (claimed yesterday)
            yesterday = today - timedelta(days=1)
            if last_login_date == yesterday:
                current_user.login_streak += 1
            else:
                # Streak broken
                current_user.login_streak = 1
        else:
            # First login
            current_user.login_streak = 1
        
        # Calculate reward based on streak
        base_reward = 100
        streak_bonus = min(current_user.login_streak * 50, 500)  # Max 500 bonus
        total_reward = base_reward + streak_bonus
        
        # Special milestone rewards
        milestone_bonus = 0
        if current_user.login_streak == 7:
            milestone_bonus = 1000
        elif current_user.login_streak == 30:
            milestone_bonus = 5000
        elif current_user.login_streak == 100:
            milestone_bonus = 20000
        
        total_reward += milestone_bonus
        
        # Update user
        current_user.bear_coins += total_reward
        current_user.total_login_days += 1
        current_user.last_login_date = now
        current_user.last_login = now
        
        db.commit()
        db.refresh(current_user)
        
        logger.info(f"User {current_user.id} claimed daily login: Streak {current_user.login_streak}, Reward {total_reward}")
        
        return {
            "already_claimed": False,
            "reward_claimed": total_reward,
            "base_reward": base_reward,
            "streak_bonus": streak_bonus,
            "milestone_bonus": milestone_bonus,
            "login_streak": current_user.login_streak,
            "total_login_days": current_user.total_login_days,
            "bear_coins": current_user.bear_coins,
            "milestone_reached": milestone_bonus > 0,
            "next_milestone": 7 if current_user.login_streak < 7 else (30 if current_user.login_streak < 30 else 100)
        }
        
    except Exception as e:
        logger.error(f"Error claiming daily login: {str(e)}")
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to claim daily login reward"
        )


@router.get("/stats")
def get_gamification_stats(
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get user's gamification stats"""
    try:
        now = datetime.now(timezone.utc)
        today = now.date()
        
        # Check if can claim today
        can_claim_today = True
        if current_user.last_login_date:
            last_login_date = current_user.last_login_date.date() if isinstance(current_user.last_login_date, datetime) else current_user.last_login_date
            can_claim_today = last_login_date != today
        
        return {
            "login_streak": current_user.login_streak,
            "total_login_days": current_user.total_login_days,
            "bear_coins": current_user.bear_coins,
            "trading_streak": current_user.trading_streak,
            "current_title": current_user.current_title,
            "can_claim_daily_reward": can_claim_today,
            "last_login_date": current_user.last_login_date
        }
    except Exception as e:
        logger.error(f"Error fetching gamification stats: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch gamification stats"
        )


@router.post("/update-trading-streak")
def update_trading_streak(
    profitable: bool,
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Update trading streak based on trade profitability"""
    try:
        if profitable:
            current_user.trading_streak += 1
        else:
            current_user.trading_streak = 0
        
        current_user.last_trade_profitable = profitable
        
        # Award bonus coins for streak milestones
        bonus_coins = 0
        if current_user.trading_streak > 0 and current_user.trading_streak % 5 == 0:
            bonus_coins = current_user.trading_streak * 10
            current_user.bear_coins += bonus_coins
        
        db.commit()
        db.refresh(current_user)
        
        return {
            "trading_streak": current_user.trading_streak,
            "profitable": profitable,
            "bonus_coins": bonus_coins,
            "bear_coins": current_user.bear_coins
        }
    except Exception as e:
        logger.error(f"Error updating trading streak: {str(e)}")
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update trading streak"
        )
