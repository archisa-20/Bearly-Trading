from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app import schemas, crud, auth, models
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/trading", tags=["Trading"])


@router.post("/trade", response_model=schemas.TradeResponse, status_code=status.HTTP_201_CREATED)
def execute_trade(
    trade: schemas.TradeCreate,
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Execute a buy or sell trade"""
    try:
        result = crud.execute_trade(db, current_user.id, trade)
        
        # Check for newly unlocked achievements after trade
        try:
            crud.check_and_unlock_achievements(db, current_user.id)
        except Exception as e:
            # Don't fail the trade if achievement check fails
            logger.warning(f"Achievement check failed after trade: {str(e)}")
        
        # Update challenge progress after trade
        try:
            crud.update_challenge_progress(db, current_user.id)
        except Exception as e:
            # Don't fail the trade if challenge update fails
            logger.warning(f"Challenge update failed after trade: {str(e)}")
        
        # Update trading streak for sell trades
        if trade.trade_type == "sell":
            try:
                # Calculate if this trade was profitable
                portfolio_item = db.query(models.PortfolioItem).filter(
                    models.PortfolioItem.user_id == current_user.id,
                    models.PortfolioItem.symbol == trade.symbol
                ).first()
                
                if portfolio_item:
                    # Check if the sell price is higher than average buy price
                    was_profitable = trade.price > portfolio_item.average_price
                    
                    # Update trading streak
                    from app.routes.gamification import update_trading_streak
                    update_trading_streak(current_user, was_profitable, db)
            except Exception as e:
                logger.warning(f"Trading streak update failed after trade: {str(e)}")
        
        return result
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Trade execution error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to execute trade"
        )


@router.get("/history", response_model=List[schemas.TradeResponse])
def get_trade_history(
    limit: int = Query(default=100, ge=1, le=1000),
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get user's trade history"""
    return crud.get_user_trades(db, current_user.id, limit)


@router.get("/quote/{symbol}")
def get_stock_quote(symbol: str, db: Session = Depends(get_db)):
    """Get comprehensive stock quote with current price, change, and company info"""
    try:
        from app.utils.stock_data import get_stock_quote
        
        quote = get_stock_quote(symbol.upper())
        if not quote:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Stock symbol '{symbol}' not found or no data available"
            )
        
        return quote
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching quote for {symbol}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Unable to fetch quote for {symbol}"
        )


@router.get("/validate/{symbol}")
def validate_stock_symbol(symbol: str, db: Session = Depends(get_db)):
    """Validate if a stock symbol exists"""
    try:
        from app.utils.stock_data import validate_symbol
        
        is_valid = validate_symbol(symbol.upper())
        return {
            "symbol": symbol.upper(),
            "valid": is_valid,
            "message": "Valid stock symbol" if is_valid else "Invalid stock symbol"
        }
    except Exception as e:
        logger.error(f"Error validating symbol {symbol}: {str(e)}")
        return {
            "symbol": symbol.upper(),
            "valid": False,
            "message": "Unable to validate symbol"
        }


@router.get("/statistics")
def get_trading_statistics(
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get user's trading statistics and performance metrics"""
    try:
        return crud.get_trade_statistics(db, current_user.id)
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching trade statistics: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch trade statistics"
        )