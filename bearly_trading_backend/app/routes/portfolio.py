from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app import schemas, crud, auth, models
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/portfolio", tags=["Portfolio"])


@router.get("/me", response_model=schemas.PortfolioSummary)
def get_my_portfolio(
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get current user's portfolio"""
    try:
        return crud.get_portfolio(db, current_user.id)
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching portfolio: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch portfolio"
        )


@router.get("/{user_id}", response_model=schemas.PortfolioSummary)
def get_user_portfolio(
    user_id: int,
    db: Session = Depends(get_db)
):
    """Get any user's portfolio (public view)"""
    try:
        # Verify user exists
        user = crud.get_user_by_id(db, user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        return crud.get_portfolio(db, user_id)
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching portfolio for user {user_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch portfolio"
        )


@router.get("/analytics/me")
def get_my_portfolio_analytics(
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get comprehensive portfolio analytics including diversification and sector allocation"""
    try:
        return crud.get_portfolio_analytics(db, current_user.id)
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching portfolio analytics: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch portfolio analytics"
        )
