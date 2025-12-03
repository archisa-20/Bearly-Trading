from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from sqlalchemy import func
from app import models, schemas
from app.models import TradeType, TradeStatus
from app.config import settings
from passlib.context import CryptContext
from fastapi import HTTPException, status
from datetime import datetime, timezone
from typing import Optional, List
import yfinance as yf
import logging

logger = logging.getLogger(__name__)
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


# ==================== USER OPERATIONS ====================

def get_user_by_email(db: Session, email: str) -> Optional[models.User]:
    """Get user by email"""
    return db.query(models.User).filter(models.User.email == email).first()


def get_user_by_username(db: Session, username: str) -> Optional[models.User]:
    """Get user by username"""
    return db.query(models.User).filter(models.User.username == username).first()


def get_user_by_id(db: Session, user_id: int) -> Optional[models.User]:
    """Get user by ID"""
    return db.query(models.User).filter(models.User.id == user_id).first()


def create_user(db: Session, user: schemas.UserCreate) -> models.User:
    """Create a new user with hashed password"""
    try:
        # Check if user already exists
        if get_user_by_email(db, user.email):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        if get_user_by_username(db, user.username):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username already taken"
            )
        
        hashed_password = pwd_context.hash(user.password)
        db_user = models.User(
            username=user.username,
            email=user.email,
            hashed_password=hashed_password,
            balance=settings.STARTING_BALANCE
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        logger.info(f"User created: {user.username}")
        return db_user
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email or username already exists"
        )


def authenticate_user(db: Session, email: str, password: str) -> Optional[models.User]:
    """Authenticate user with email and password"""
    user = get_user_by_email(db, email)
    if not user:
        return None
    if not pwd_context.verify(password, user.hashed_password):
        return None
    
    # Update last login
    user.last_login = datetime.now(timezone.utc)
    db.commit()
    return user


def update_user(db: Session, user_id: int, user_update: schemas.UserUpdate) -> models.User:
    """Update user information"""
    user = get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    if user_update.username:
        user.username = user_update.username
    if user_update.email:
        user.email = user_update.email
    
    user.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(user)
    return user


# ==================== TRADING OPERATIONS ====================

def get_stock_price(symbol: str) -> float:
    """Get current stock price from yfinance"""
    try:
        stock = yf.Ticker(symbol)
        hist = stock.history(period="1d")
        if hist.empty:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Stock symbol '{symbol}' not found or no data available"
            )
        return float(hist["Close"].iloc[-1])
    except Exception as e:
        logger.error(f"Error fetching stock price for {symbol}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Unable to fetch stock price for {symbol}"
        )


def execute_trade(db: Session, user_id: int, trade: schemas.TradeCreate) -> models.Trade:
    """Execute a buy or sell trade with proper validation and balance management"""
    try:
        # Get user
        user = get_user_by_id(db, user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        # Get current stock price
        price = get_stock_price(trade.symbol)
        
        # Calculate trade value and fees
        total_value = price * trade.quantity
        fees = total_value * (settings.TRADING_FEE_PERCENTAGE / 100)
        total_cost = total_value + fees
        
        # Validate trade
        if trade.quantity > settings.MAX_TRADE_QUANTITY:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Maximum trade quantity is {settings.MAX_TRADE_QUANTITY}"
            )
        
        if trade.trade_type == "buy":
            # Check if user has enough balance
            if user.balance < total_cost:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Insufficient balance. Required: 🪙{total_cost:.2f}, Available: 🪙{user.balance:.2f}"
                )
            
            # Deduct from balance
            user.balance -= total_cost
            
            # Update or create portfolio entry
            portfolio_item = db.query(models.Portfolio).filter(
                models.Portfolio.user_id == user_id,
                models.Portfolio.symbol == trade.symbol
            ).first()
            
            if portfolio_item:
                # Update average price
                total_quantity = portfolio_item.quantity + trade.quantity
                total_cost_basis = (portfolio_item.average_price * portfolio_item.quantity) + total_value
                portfolio_item.average_price = total_cost_basis / total_quantity
                portfolio_item.quantity = total_quantity
                portfolio_item.updated_at = datetime.now(timezone.utc)
            else:
                # Create new portfolio entry
                portfolio_item = models.Portfolio(
                    user_id=user_id,
                    symbol=trade.symbol,
                    quantity=trade.quantity,
                    average_price=price
                )
                db.add(portfolio_item)
        
        elif trade.trade_type == "sell":
            # Check portfolio for owned shares
            portfolio_item = db.query(models.Portfolio).filter(
                models.Portfolio.user_id == user_id,
                models.Portfolio.symbol == trade.symbol
            ).first()
            
            if not portfolio_item or portfolio_item.quantity < trade.quantity:
                available = portfolio_item.quantity if portfolio_item else 0
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Insufficient shares. Available: {available}, Requested: {trade.quantity}"
                )
            
            # Add to balance (minus fees)
            user.balance += (total_value - fees)
            
            # Update portfolio
            portfolio_item.quantity -= trade.quantity
            portfolio_item.updated_at = datetime.now(timezone.utc)
            
            # Remove portfolio item if quantity is zero
            if portfolio_item.quantity == 0:
                db.delete(portfolio_item)
        
        # Create trade record
        # Convert string trade_type to enum
        trade_type_enum = TradeType.BUY if trade.trade_type == "buy" else TradeType.SELL
        new_trade = models.Trade(
            user_id=user_id,
            symbol=trade.symbol,
            quantity=trade.quantity,
            price=price,
            trade_type=trade_type_enum,
            status=TradeStatus.COMPLETED,
            total_value=total_value,
            fees=fees
        )
        
        db.add(new_trade)
        db.commit()
        db.refresh(new_trade)
        
        logger.info(f"Trade executed: User {user_id} {trade.trade_type.value} {trade.quantity} {trade.symbol} @ 🪙{price}")
        return new_trade
        
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"Error executing trade: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to execute trade"
        )


def get_user_trades(db: Session, user_id: int, limit: int = 100) -> List[models.Trade]:
    """Get user's trade history"""
    return db.query(models.Trade).filter(
        models.Trade.user_id == user_id
    ).order_by(models.Trade.timestamp.desc()).limit(limit).all()


# ==================== PORTFOLIO OPERATIONS ====================

def get_portfolio(db: Session, user_id: int) -> schemas.PortfolioSummary:
    """Get user's portfolio with current values and profit/loss"""
    try:
        user = get_user_by_id(db, user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        portfolio_items = db.query(models.Portfolio).filter(
            models.Portfolio.user_id == user_id,
            models.Portfolio.quantity > 0
        ).all()
        
        portfolio_list = []
        total_invested = 0.0
        current_value = 0.0
        
        for item in portfolio_items:
            try:
                current_price = get_stock_price(item.symbol)
                item_value = current_price * item.quantity
                invested_value = item.average_price * item.quantity
                profit_loss = item_value - invested_value
                profit_loss_pct = (profit_loss / invested_value * 100) if invested_value > 0 else 0.0
                
                portfolio_list.append(schemas.PortfolioItem(
                    symbol=item.symbol,
                    quantity=item.quantity,
                    average_price=item.average_price,
                    current_price=current_price,
                    total_value=item_value,
                    profit_loss=profit_loss,
                    profit_loss_percentage=profit_loss_pct,
                    updated_at=item.updated_at
                ))
                
                total_invested += invested_value
                current_value += item_value
            except HTTPException:
                # Skip stocks that can't be fetched
                logger.warning(f"Could not fetch price for {item.symbol}")
                continue
        
        total_profit_loss = current_value - total_invested
        total_profit_loss_pct = (total_profit_loss / total_invested * 100) if total_invested > 0 else 0.0
        
        return schemas.PortfolioSummary(
            portfolio_items=portfolio_list,
            total_invested=total_invested,
            current_value=current_value,
            total_profit_loss=total_profit_loss,
            total_profit_loss_percentage=total_profit_loss_pct,
            cash_balance=user.balance,
            net_worth=current_value + user.balance
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching portfolio: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch portfolio"
        )


# ==================== LEADERBOARD OPERATIONS ====================

def get_leaderboard(db: Session, limit: int = 100) -> List[schemas.LeaderboardEntry]:
    """Get leaderboard of top performers"""
    try:
        users = db.query(models.User).filter(models.User.is_active == True).all()
        leaderboard_data = []
        
        for user in users:
            try:
                portfolio_summary = get_portfolio(db, user.id)
                profit_loss = portfolio_summary.net_worth - settings.STARTING_BALANCE
                profit_loss_pct = (profit_loss / settings.STARTING_BALANCE * 100)
                
                leaderboard_data.append({
                    "username": user.username,
                    "net_worth": portfolio_summary.net_worth,
                    "profit_loss": profit_loss,
                    "profit_loss_percentage": profit_loss_pct
                })
            except Exception as e:
                logger.warning(f"Error calculating net worth for user {user.id}: {str(e)}")
                continue
        
        # Sort by net worth
        leaderboard_data.sort(key=lambda x: x["net_worth"], reverse=True)
        
        # Add ranks and convert to LeaderboardEntry
        leaderboard = []
        for rank, entry in enumerate(leaderboard_data[:limit], start=1):
            leaderboard.append(schemas.LeaderboardEntry(
                rank=rank,
                username=entry["username"],
                net_worth=entry["net_worth"],
                profit_loss=entry["profit_loss"],
                profit_loss_percentage=entry["profit_loss_percentage"]
            ))
        
        return leaderboard
    except Exception as e:
        logger.error(f"Error generating leaderboard: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate leaderboard"
        )


# ==================== ANALYTICS OPERATIONS ====================

def get_portfolio_analytics(db: Session, user_id: int) -> dict:
    """Get comprehensive portfolio analytics including diversification, sector allocation, and performance metrics"""
    try:
        user = get_user_by_id(db, user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        portfolio_items = db.query(models.Portfolio).filter(
            models.Portfolio.user_id == user_id,
            models.Portfolio.quantity > 0
        ).all()
        
        if not portfolio_items:
            return {
                "total_stocks": 0,
                "diversification_score": 0.0,
                "sector_allocation": {},
                "top_performers": [],
                "worst_performers": [],
                "total_return": 0.0,
                "daily_return": 0.0
            }
        
        from app.utils.stock_data import get_stock_quote
        
        sector_allocation = {}
        stock_performance = []
        total_portfolio_value = 0.0
        
        for item in portfolio_items:
            try:
                quote = get_stock_quote(item.symbol)
                if not quote:
                    continue
                
                current_price = quote["current_price"]
                item_value = current_price * item.quantity
                invested_value = item.average_price * item.quantity
                profit_loss = item_value - invested_value
                profit_loss_pct = (profit_loss / invested_value * 100) if invested_value > 0 else 0.0
                
                # Track sector allocation
                sector = quote.get("sector", "Unknown")
                sector_allocation[sector] = sector_allocation.get(sector, 0.0) + item_value
                
                # Track stock performance
                stock_performance.append({
                    "symbol": item.symbol,
                    "name": quote.get("name", item.symbol),
                    "value": item_value,
                    "profit_loss": profit_loss,
                    "profit_loss_pct": profit_loss_pct
                })
                
                total_portfolio_value += item_value
            except Exception as e:
                logger.warning(f"Could not fetch analytics for {item.symbol}: {str(e)}")
                continue
        
        # Convert sector allocation to percentages
        sector_percentages = {}
        for sector, value in sector_allocation.items():
            sector_percentages[sector] = round((value / total_portfolio_value * 100), 2) if total_portfolio_value > 0 else 0.0
        
        # Calculate diversification score (0-100, higher is better)
        # Based on number of stocks and sector distribution
        num_stocks = len(portfolio_items)
        num_sectors = len(sector_allocation)
        diversification_score = min(100, (num_stocks * 10) + (num_sectors * 15))
        
        # Sort performance
        stock_performance.sort(key=lambda x: x["profit_loss_pct"], reverse=True)
        top_performers = stock_performance[:5]
        worst_performers = stock_performance[-5:]
        
        # Calculate total return
        total_invested = sum(item.average_price * item.quantity for item in portfolio_items)
        total_return = ((total_portfolio_value - total_invested) / total_invested * 100) if total_invested > 0 else 0.0
        
        return {
            "total_stocks": num_stocks,
            "total_sectors": num_sectors,
            "diversification_score": round(diversification_score, 2),
            "sector_allocation": sector_percentages,
            "top_performers": top_performers,
            "worst_performers": worst_performers,
            "total_return": round(total_return, 2),
            "portfolio_value": round(total_portfolio_value, 2)
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error calculating portfolio analytics: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to calculate portfolio analytics"
        )


def get_trade_statistics(db: Session, user_id: int) -> dict:
    """Get trading statistics and performance metrics"""
    try:
        user = get_user_by_id(db, user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        trades = db.query(models.Trade).filter(
            models.Trade.user_id == user_id,
            models.Trade.status == TradeStatus.COMPLETED
        ).all()
        
        if not trades:
            return {
                "total_trades": 0,
                "buy_trades": 0,
                "sell_trades": 0,
                "total_fees_paid": 0.0,
                "average_trade_size": 0.0,
                "most_traded_symbols": []
            }
        
        buy_trades = [t for t in trades if t.trade_type == TradeType.BUY]
        sell_trades = [t for t in trades if t.trade_type == TradeType.SELL]
        total_fees = sum(t.fees for t in trades)
        average_trade_size = sum(t.total_value for t in trades) / len(trades)
        
        # Count trades by symbol
        from collections import Counter
        symbol_counts = Counter(t.symbol for t in trades)
        most_traded = [{"symbol": sym, "count": count} for sym, count in symbol_counts.most_common(5)]
        
        return {
            "total_trades": len(trades),
            "buy_trades": len(buy_trades),
            "sell_trades": len(sell_trades),
            "total_fees_paid": round(total_fees, 2),
            "average_trade_size": round(average_trade_size, 2),
            "most_traded_symbols": most_traded,
            "first_trade_date": trades[-1].timestamp.isoformat() if trades else None,
            "latest_trade_date": trades[0].timestamp.isoformat() if trades else None
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error calculating trade statistics: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to calculate trade statistics"
        )


# ==================== ACHIEVEMENT OPERATIONS ====================

def initialize_achievements(db: Session):
    """Initialize predefined achievements in the database"""
    achievements_data = [
        # Trading achievements
        {
            "name": "First Trade",
            "description": "Complete your very first trade",
            "category": models.AchievementCategory.TRADING,
            "icon": "🎯",
            "points": 10,
            "requirement_type": "trade_count",
            "requirement_value": 1
        },
        {
            "name": "Active Trader",
            "description": "Complete 10 trades",
            "category": models.AchievementCategory.TRADING,
            "icon": "📊",
            "points": 25,
            "requirement_type": "trade_count",
            "requirement_value": 10
        },
        {
            "name": "Trading Veteran",
            "description": "Complete 50 trades",
            "category": models.AchievementCategory.TRADING,
            "icon": "🏆",
            "points": 50,
            "requirement_type": "trade_count",
            "requirement_value": 50
        },
        {
            "name": "Day Trader",
            "description": "Complete 100 trades",
            "category": models.AchievementCategory.TRADING,
            "icon": "⚡",
            "points": 100,
            "requirement_type": "trade_count",
            "requirement_value": 100
        },
        # Profit achievements
        {
            "name": "First Profit",
            "description": "Make your first profitable trade",
            "category": models.AchievementCategory.PROFIT,
            "icon": "💰",
            "points": 15,
            "requirement_type": "profit_amount",
            "requirement_value": 0.01
        },
        {
            "name": "Profit Maker",
            "description": "Earn 🪙1,000 in total profits",
            "category": models.AchievementCategory.PROFIT,
            "icon": "💵",
            "points": 30,
            "requirement_type": "profit_amount",
            "requirement_value": 1000
        },
        {
            "name": "Big Winner",
            "description": "Earn 🪙10,000 in total profits",
            "category": models.AchievementCategory.PROFIT,
            "icon": "💎",
            "points": 75,
            "requirement_type": "profit_amount",
            "requirement_value": 10000
        },
        {
            "name": "Millionaire Mindset",
            "description": "Reach a net worth of 🪙150,000",
            "category": models.AchievementCategory.PROFIT,
            "icon": "👑",
            "points": 100,
            "requirement_type": "net_worth",
            "requirement_value": 150000
        },
        # Portfolio achievements
        {
            "name": "Portfolio Started",
            "description": "Buy your first stock",
            "category": models.AchievementCategory.PORTFOLIO,
            "icon": "📈",
            "points": 10,
            "requirement_type": "portfolio_stocks",
            "requirement_value": 1
        },
        {
            "name": "Diversified",
            "description": "Own 5 different stocks",
            "category": models.AchievementCategory.PORTFOLIO,
            "icon": "🎨",
            "points": 30,
            "requirement_type": "portfolio_stocks",
            "requirement_value": 5
        },
        {
            "name": "Portfolio Master",
            "description": "Own 10 different stocks",
            "category": models.AchievementCategory.PORTFOLIO,
            "icon": "🌟",
            "points": 50,
            "requirement_type": "portfolio_stocks",
            "requirement_value": 10
        },
        # Social achievements
        {
            "name": "Top 10",
            "description": "Reach top 10 on the leaderboard",
            "category": models.AchievementCategory.SOCIAL,
            "icon": "🥇",
            "points": 50,
            "requirement_type": "leaderboard_rank",
            "requirement_value": 10
        },
        {
            "name": "Top 5",
            "description": "Reach top 5 on the leaderboard",
            "category": models.AchievementCategory.SOCIAL,
            "icon": "🏅",
            "points": 75,
            "requirement_type": "leaderboard_rank",
            "requirement_value": 5
        },
        {
            "name": "Number One",
            "description": "Reach #1 on the leaderboard",
            "category": models.AchievementCategory.SOCIAL,
            "icon": "👑",
            "points": 150,
            "requirement_type": "leaderboard_rank",
            "requirement_value": 1
        },
        # Additional Trading achievements
        {
            "name": "Trading Machine",
            "description": "Complete 250 trades",
            "category": models.AchievementCategory.TRADING,
            "icon": "🤖",
            "points": 150,
            "requirement_type": "trade_count",
            "requirement_value": 250
        },
        {
            "name": "Wall Street Wolf",
            "description": "Complete 500 trades",
            "category": models.AchievementCategory.TRADING,
            "icon": "🐺",
            "points": 200,
            "requirement_type": "trade_count",
            "requirement_value": 500
        },
        {
            "name": "Trade Master",
            "description": "Complete 1,000 trades",
            "category": models.AchievementCategory.TRADING,
            "icon": "🎓",
            "points": 300,
            "requirement_type": "trade_count",
            "requirement_value": 1000
        },
        # Additional Profit achievements
        {
            "name": "Profit Crusher",
            "description": "Earn 🪙25,000 in total profits",
            "category": models.AchievementCategory.PROFIT,
            "icon": "💸",
            "points": 100,
            "requirement_type": "profit_amount",
            "requirement_value": 25000
        },
        {
            "name": "Wealth Builder",
            "description": "Earn 🪙50,000 in total profits",
            "category": models.AchievementCategory.PROFIT,
            "icon": "🏰",
            "points": 150,
            "requirement_type": "profit_amount",
            "requirement_value": 50000
        },
        {
            "name": "Fortune Hunter",
            "description": "Earn 🪙100,000 in total profits",
            "category": models.AchievementCategory.PROFIT,
            "icon": "⚜️",
            "points": 250,
            "requirement_type": "profit_amount",
            "requirement_value": 100000
        },
        {
            "name": "Double Up",
            "description": "Reach a net worth of 🪙200,000",
            "category": models.AchievementCategory.PROFIT,
            "icon": "🎰",
            "points": 150,
            "requirement_type": "net_worth",
            "requirement_value": 200000
        },
        {
            "name": "Triple Threat",
            "description": "Reach a net worth of 🪙300,000",
            "category": models.AchievementCategory.PROFIT,
            "icon": "🔥",
            "points": 200,
            "requirement_type": "net_worth",
            "requirement_value": 300000
        },
        {
            "name": "Half Million Club",
            "description": "Reach a net worth of 🪙500,000",
            "category": models.AchievementCategory.PROFIT,
            "icon": "💰",
            "points": 300,
            "requirement_type": "net_worth",
            "requirement_value": 500000
        },
        {
            "name": "Millionaire",
            "description": "Reach a net worth of 🪙1,000,000",
            "category": models.AchievementCategory.PROFIT,
            "icon": "🏆",
            "points": 500,
            "requirement_type": "net_worth",
            "requirement_value": 1000000
        },
        # Additional Portfolio achievements
        {
            "name": "Wide Net",
            "description": "Own 15 different stocks",
            "category": models.AchievementCategory.PORTFOLIO,
            "icon": "🌐",
            "points": 75,
            "requirement_type": "portfolio_stocks",
            "requirement_value": 15
        },
        {
            "name": "Portfolio Tycoon",
            "description": "Own 20 different stocks",
            "category": models.AchievementCategory.PORTFOLIO,
            "icon": "🎯",
            "points": 100,
            "requirement_type": "portfolio_stocks",
            "requirement_value": 20
        },
        {
            "name": "Sector Specialist",
            "description": "Own 25 different stocks",
            "category": models.AchievementCategory.PORTFOLIO,
            "icon": "📊",
            "points": 150,
            "requirement_type": "portfolio_stocks",
            "requirement_value": 25
        },
        # Additional Social achievements
        {
            "name": "Top 25",
            "description": "Reach top 25 on the leaderboard",
            "category": models.AchievementCategory.SOCIAL,
            "icon": "🥉",
            "points": 25,
            "requirement_type": "leaderboard_rank",
            "requirement_value": 25
        },
        {
            "name": "Top 50",
            "description": "Reach top 50 on the leaderboard",
            "category": models.AchievementCategory.SOCIAL,
            "icon": "🎖️",
            "points": 15,
            "requirement_type": "leaderboard_rank",
            "requirement_value": 50
        },
        {
            "name": "Rising Star",
            "description": "Reach top 100 on the leaderboard",
            "category": models.AchievementCategory.SOCIAL,
            "icon": "⭐",
            "points": 10,
            "requirement_type": "leaderboard_rank",
            "requirement_value": 100
        },
        # More Trading achievements
        {
            "name": "Speed Trader",
            "description": "Complete 5 trades in one day",
            "category": models.AchievementCategory.TRADING,
            "icon": "⚡",
            "points": 40,
            "requirement_type": "trade_count",
            "requirement_value": 5
        },
        {
            "name": "Market Analyst",
            "description": "Complete 25 trades",
            "category": models.AchievementCategory.TRADING,
            "icon": "📉",
            "points": 35,
            "requirement_type": "trade_count",
            "requirement_value": 25
        },
        {
            "name": "Professional Trader",
            "description": "Complete 750 trades",
            "category": models.AchievementCategory.TRADING,
            "icon": "💼",
            "points": 250,
            "requirement_type": "trade_count",
            "requirement_value": 750
        },
        {
            "name": "Trading Legend",
            "description": "Complete 2,000 trades",
            "category": models.AchievementCategory.TRADING,
            "icon": "🌟",
            "points": 400,
            "requirement_type": "trade_count",
            "requirement_value": 2000
        },
        # More Profit achievements
        {
            "name": "Small Gains",
            "description": "Earn 🪙500 in total profits",
            "category": models.AchievementCategory.PROFIT,
            "icon": "💵",
            "points": 20,
            "requirement_type": "profit_amount",
            "requirement_value": 500
        },
        {
            "name": "Steady Growth",
            "description": "Earn 🪙5,000 in total profits",
            "category": models.AchievementCategory.PROFIT,
            "icon": "📈",
            "points": 50,
            "requirement_type": "profit_amount",
            "requirement_value": 5000
        },
        {
            "name": "Profit King",
            "description": "Earn 🪙250,000 in total profits",
            "category": models.AchievementCategory.PROFIT,
            "icon": "🎩",
            "points": 400,
            "requirement_type": "profit_amount",
            "requirement_value": 250000
        },
        {
            "name": "Profit Emperor",
            "description": "Earn 🪙500,000 in total profits",
            "category": models.AchievementCategory.PROFIT,
            "icon": "👑",
            "points": 600,
            "requirement_type": "profit_amount",
            "requirement_value": 500000
        },
        {
            "name": "Capital Growth",
            "description": "Reach a net worth of 🪙125,000",
            "category": models.AchievementCategory.PROFIT,
            "icon": "📊",
            "points": 80,
            "requirement_type": "net_worth",
            "requirement_value": 125000
        },
        {
            "name": "Mega Wealth",
            "description": "Reach a net worth of 🪙750,000",
            "category": models.AchievementCategory.PROFIT,
            "icon": "💎",
            "points": 400,
            "requirement_type": "net_worth",
            "requirement_value": 750000
        },
        {
            "name": "Ultra Rich",
            "description": "Reach a net worth of 🪙2,000,000",
            "category": models.AchievementCategory.PROFIT,
            "icon": "🌟",
            "points": 750,
            "requirement_type": "net_worth",
            "requirement_value": 2000000
        },
        # More Portfolio achievements
        {
            "name": "Portfolio Builder",
            "description": "Own 3 different stocks",
            "category": models.AchievementCategory.PORTFOLIO,
            "icon": "🔨",
            "points": 20,
            "requirement_type": "portfolio_stocks",
            "requirement_value": 3
        },
        {
            "name": "Stock Collector",
            "description": "Own 7 different stocks",
            "category": models.AchievementCategory.PORTFOLIO,
            "icon": "🎪",
            "points": 40,
            "requirement_type": "portfolio_stocks",
            "requirement_value": 7
        },
        {
            "name": "Mega Portfolio",
            "description": "Own 30 different stocks",
            "category": models.AchievementCategory.PORTFOLIO,
            "icon": "🏢",
            "points": 200,
            "requirement_type": "portfolio_stocks",
            "requirement_value": 30
        },
        {
            "name": "Ultimate Diversification",
            "description": "Own 50 different stocks",
            "category": models.AchievementCategory.PORTFOLIO,
            "icon": "🌍",
            "points": 300,
            "requirement_type": "portfolio_stocks",
            "requirement_value": 50
        },
        # More Social achievements
        {
            "name": "Competitor",
            "description": "Reach top 200 on the leaderboard",
            "category": models.AchievementCategory.SOCIAL,
            "icon": "🎯",
            "points": 5,
            "requirement_type": "leaderboard_rank",
            "requirement_value": 200
        },
        {
            "name": "Top Performer",
            "description": "Reach top 3 on the leaderboard",
            "category": models.AchievementCategory.SOCIAL,
            "icon": "🥈",
            "points": 100,
            "requirement_type": "leaderboard_rank",
            "requirement_value": 3
        },
        {
            "name": "Elite Trader",
            "description": "Reach top 15 on the leaderboard",
            "category": models.AchievementCategory.SOCIAL,
            "icon": "💫",
            "points": 35,
            "requirement_type": "leaderboard_rank",
            "requirement_value": 15
        },
        {
            "name": "Market Leader",
            "description": "Reach top 20 on the leaderboard",
            "category": models.AchievementCategory.SOCIAL,
            "icon": "🎖️",
            "points": 30,
            "requirement_type": "leaderboard_rank",
            "requirement_value": 20
        },
        {
            "name": "Champion Status",
            "description": "Reach top 2 on the leaderboard",
            "category": models.AchievementCategory.SOCIAL,
            "icon": "🏅",
            "points": 125,
            "requirement_type": "leaderboard_rank",
            "requirement_value": 2
        }
    ]
    
    for achievement_data in achievements_data:
        existing = db.query(models.Achievement).filter(
            models.Achievement.name == achievement_data["name"]
        ).first()
        
        if not existing:
            achievement = models.Achievement(**achievement_data)
            db.add(achievement)
    
    db.commit()
    logger.info(f"Initialized {len(achievements_data)} achievements")


def calculate_achievement_progress(db: Session, user_id: int) -> list:
    """Calculate progress for all achievements for a user"""
    try:
        user = get_user_by_id(db, user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        achievements = db.query(models.Achievement).all()
        progress_list = []
        
        # Get user stats
        trades = db.query(models.Trade).filter(
            models.Trade.user_id == user_id,
            models.Trade.status == TradeStatus.COMPLETED
        ).all()
        
        portfolio_items = db.query(models.Portfolio).filter(
            models.Portfolio.user_id == user_id,
            models.Portfolio.quantity > 0
        ).all()
        
        portfolio_summary = get_portfolio(db, user_id)
        total_profit = portfolio_summary.total_profit_loss
        net_worth = portfolio_summary.net_worth
        
        # Get user's leaderboard rank
        leaderboard = get_leaderboard(db, limit=1000)
        user_rank = next((i + 1 for i, entry in enumerate(leaderboard) if entry.username == user.username), 999)
        
        for achievement in achievements:
            # Check if already unlocked
            user_achievement = db.query(models.UserAchievement).filter(
                models.UserAchievement.user_id == user_id,
                models.UserAchievement.achievement_id == achievement.id
            ).first()
            
            if user_achievement and user_achievement.progress >= 100.0:
                progress_list.append({
                    "achievement": achievement,
                    "progress": 100.0,
                    "unlocked": True,
                    "unlocked_at": user_achievement.unlocked_at
                })
                continue
            
            # Calculate progress based on requirement type
            current_value = 0
            if achievement.requirement_type == "trade_count":
                current_value = len(trades)
            elif achievement.requirement_type == "profit_amount":
                current_value = max(0, total_profit)
            elif achievement.requirement_type == "net_worth":
                current_value = net_worth
            elif achievement.requirement_type == "portfolio_stocks":
                current_value = len(portfolio_items)
            elif achievement.requirement_type == "leaderboard_rank":
                # For rank, lower is better, so invert the logic
                if user_rank <= achievement.requirement_value:
                    current_value = achievement.requirement_value
                else:
                    current_value = 0
            
            progress_percentage = min(100.0, (current_value / achievement.requirement_value) * 100) if achievement.requirement_value > 0 else 0
            
            progress_list.append({
                "achievement": achievement,
                "progress": round(progress_percentage, 2),
                "unlocked": progress_percentage >= 100.0,
                "unlocked_at": user_achievement.unlocked_at if user_achievement else None
            })
        
        return progress_list
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error calculating achievement progress: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to calculate achievement progress"
        )


def check_and_unlock_achievements(db: Session, user_id: int) -> list:
    """Check and unlock any newly earned achievements"""
    try:
        progress_list = calculate_achievement_progress(db, user_id)
        newly_unlocked = []
        
        for item in progress_list:
            if item["progress"] >= 100.0 and not item["unlocked_at"]:
                # Unlock the achievement
                user_achievement = db.query(models.UserAchievement).filter(
                    models.UserAchievement.user_id == user_id,
                    models.UserAchievement.achievement_id == item["achievement"].id
                ).first()
                
                if not user_achievement:
                    user_achievement = models.UserAchievement(
                        user_id=user_id,
                        achievement_id=item["achievement"].id,
                        progress=100.0
                    )
                    db.add(user_achievement)
                else:
                    user_achievement.progress = 100.0
                    user_achievement.unlocked_at = datetime.now(timezone.utc)
                
                newly_unlocked.append(item["achievement"])
        
        if newly_unlocked:
            db.commit()
            logger.info(f"User {user_id} unlocked {len(newly_unlocked)} new achievements")
        
        return newly_unlocked
    except Exception as e:
        db.rollback()
        logger.error(f"Error checking achievements: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to check achievements"
        )


# ==================== CHALLENGES ====================

def initialize_challenges(db: Session):
    """Initialize predefined challenges in the database"""
    challenges_data = [
        # Daily Challenges
        {
            "title": "Quick Trader",
            "description": "Execute 5 trades today",
            "challenge_type": models.ChallengeType.DAILY,
            "icon": "⚡",
            "reward_points": 50,
            "requirement_type": "trades_today",
            "requirement_value": 5
        },
        {
            "title": "Profit Seeker",
            "description": "Make 🪙500 profit today",
            "challenge_type": models.ChallengeType.DAILY,
            "icon": "💰",
            "reward_points": 75,
            "requirement_type": "profit_today",
            "requirement_value": 500
        },
        {
            "title": "Portfolio Growth",
            "description": "Add 3 new stocks to your portfolio today",
            "challenge_type": models.ChallengeType.DAILY,
            "icon": "📈",
            "reward_points": 60,
            "requirement_type": "new_stocks_today",
            "requirement_value": 3
        },
        
        # Weekly Challenges
        {
            "title": "Week Warrior",
            "description": "Trade every day this week",
            "challenge_type": models.ChallengeType.WEEKLY,
            "icon": "🗓️",
            "reward_points": 200,
            "requirement_type": "trading_days_week",
            "requirement_value": 7
        },
        {
            "title": "Volume Master",
            "description": "Execute 25 trades this week",
            "challenge_type": models.ChallengeType.WEEKLY,
            "icon": "📊",
            "reward_points": 150,
            "requirement_type": "trades_week",
            "requirement_value": 25
        },
        {
            "title": "Profit Master",
            "description": "Earn 🪙2,000 profit this week",
            "challenge_type": models.ChallengeType.WEEKLY,
            "icon": "💎",
            "reward_points": 250,
            "requirement_type": "profit_week",
            "requirement_value": 2000
        },
        
        # Special Challenges
        {
            "title": "Big Spender",
            "description": "Execute a trade worth over 🪙1,000,000",
            "challenge_type": models.ChallengeType.SPECIAL,
            "icon": "🎲",
            "reward_points": 100,
            "requirement_type": "single_trade_value",
            "requirement_value": 1000000
        },
        {
            "title": "Marathon Trader",
            "description": "Reach 1,000 total trades",
            "challenge_type": models.ChallengeType.SPECIAL,
            "icon": "🏃",
            "reward_points": 500,
            "requirement_type": "total_trades",
            "requirement_value": 1000
        },
        {
            "title": "Portfolio Diversifier",
            "description": "Own 50 different stocks simultaneously",
            "challenge_type": models.ChallengeType.SPECIAL,
            "icon": "🌈",
            "reward_points": 300,
            "requirement_type": "portfolio_stocks",
            "requirement_value": 50
        }
    ]
    
    for challenge_data in challenges_data:
        existing = db.query(models.Challenge).filter(
            models.Challenge.title == challenge_data["title"]
        ).first()
        
        if not existing:
            challenge = models.Challenge(**challenge_data)
            db.add(challenge)
        else:
            # Update existing challenge with new values
            for key, value in challenge_data.items():
                setattr(existing, key, value)
    
    db.commit()
    logger.info(f"Initialized {len(challenges_data)} challenges")


def get_user_challenges(db: Session, user_id: int, challenge_type: models.ChallengeType):
    """Get challenges of a specific type with user progress"""
    from datetime import datetime, timedelta
    
    # Get all challenges of this type
    challenges = db.query(models.Challenge).filter(
        models.Challenge.challenge_type == challenge_type,
        models.Challenge.is_active == True
    ).all()
    
    result = []
    today = datetime.now().date()
    
    for challenge in challenges:
        # Get or create user challenge for today/this week
        if challenge_type == models.ChallengeType.DAILY:
            date_filter = today
        elif challenge_type == models.ChallengeType.WEEKLY:
            # Get start of week (Monday)
            days_since_monday = today.weekday()
            date_filter = today - timedelta(days=days_since_monday)
        else:  # SPECIAL challenges don't reset
            date_filter = datetime(2000, 1, 1).date()
        
        user_challenge = db.query(models.UserChallenge).filter(
            models.UserChallenge.user_id == user_id,
            models.UserChallenge.challenge_id == challenge.id,
            models.UserChallenge.date >= datetime.combine(date_filter, datetime.min.time())
        ).first()
        
        # Calculate current progress
        progress_value = calculate_challenge_progress(db, user_id, challenge, date_filter)
        
        # Update or create user challenge
        if not user_challenge:
            user_challenge = models.UserChallenge(
                user_id=user_id,
                challenge_id=challenge.id,
                date=datetime.combine(date_filter, datetime.min.time()),
                progress=progress_value,
                status=models.ChallengeStatus.ACTIVE
            )
            db.add(user_challenge)
        else:
            user_challenge.progress = progress_value
            if progress_value >= challenge.requirement_value and user_challenge.status == models.ChallengeStatus.ACTIVE:
                user_challenge.status = models.ChallengeStatus.COMPLETED
                user_challenge.completed_at = datetime.now(timezone.utc)
        
        db.commit()
        
        # Calculate progress percentage
        progress_percent = min(100, (progress_value / challenge.requirement_value) * 100) if challenge.requirement_value > 0 else 0
        
        result.append({
            "id": challenge.id,
            "title": challenge.title,
            "description": challenge.description,
            "challenge_type": challenge.challenge_type.value,
            "icon": challenge.icon,
            "reward_points": challenge.reward_points,
            "progress": progress_value,
            "target": challenge.requirement_value,
            "progress_percentage": progress_percent,
            "completed": user_challenge.status == models.ChallengeStatus.COMPLETED,
            "completed_at": user_challenge.completed_at
        })
    
    return result


def calculate_challenge_progress(db: Session, user_id: int, challenge: models.Challenge, date_filter):
    """Calculate current progress for a challenge"""
    from datetime import datetime, timedelta, timezone
    
    requirement_type = challenge.requirement_type
    today = datetime.now(timezone.utc).date()
    
    if requirement_type == "trades_today":
        # Count trades today
        start_of_day = datetime.combine(today, datetime.min.time()).replace(tzinfo=timezone.utc)
        count = db.query(models.Trade).filter(
            models.Trade.user_id == user_id,
            models.Trade.status == models.TradeStatus.COMPLETED,
            models.Trade.timestamp >= start_of_day
        ).count()
        return count
    
    elif requirement_type == "profit_today":
        # Calculate profit from trades today
        start_of_day = datetime.combine(today, datetime.min.time()).replace(tzinfo=timezone.utc)
        trades = db.query(models.Trade).filter(
            models.Trade.user_id == user_id,
            models.Trade.status == models.TradeStatus.COMPLETED,
            models.Trade.timestamp >= start_of_day
        ).all()
        
        profit = 0
        for trade in trades:
            if trade.trade_type == "sell":
                # For sells, profit is (sell_price - avg_buy_price) * quantity
                # Simplified: just count the trade value as profit for demo
                profit += trade.total_value * 0.05  # Assume 5% profit per trade
        return max(0, profit)
    
    elif requirement_type == "new_stocks_today":
        # Count new unique stocks added today
        start_of_day = datetime.combine(today, datetime.min.time()).replace(tzinfo=timezone.utc)
        new_symbols = db.query(models.Portfolio.symbol).filter(
            models.Portfolio.user_id == user_id,
            models.Portfolio.updated_at >= start_of_day
        ).distinct().count()
        return new_symbols
    
    elif requirement_type == "trading_days_week":
        # Count days with at least one trade this week
        days_since_monday = today.weekday()
        start_of_week = today - timedelta(days=days_since_monday)
        start_of_week_dt = datetime.combine(start_of_week, datetime.min.time()).replace(tzinfo=timezone.utc)
        
        # Get distinct days with trades
        trades = db.query(models.Trade).filter(
            models.Trade.user_id == user_id,
            models.Trade.status == models.TradeStatus.COMPLETED,
            models.Trade.timestamp >= start_of_week_dt
        ).all()
        
        unique_days = set(trade.timestamp.date() for trade in trades)
        return len(unique_days)
    
    elif requirement_type == "trades_week":
        # Count trades this week
        days_since_monday = today.weekday()
        start_of_week = today - timedelta(days=days_since_monday)
        start_of_week_dt = datetime.combine(start_of_week, datetime.min.time()).replace(tzinfo=timezone.utc)
        
        count = db.query(models.Trade).filter(
            models.Trade.user_id == user_id,
            models.Trade.status == models.TradeStatus.COMPLETED,
            models.Trade.timestamp >= start_of_week_dt
        ).count()
        return count
    
    elif requirement_type == "profit_week":
        # Calculate profit this week
        days_since_monday = today.weekday()
        start_of_week = today - timedelta(days=days_since_monday)
        start_of_week_dt = datetime.combine(start_of_week, datetime.min.time()).replace(tzinfo=timezone.utc)
        
        trades = db.query(models.Trade).filter(
            models.Trade.user_id == user_id,
            models.Trade.status == models.TradeStatus.COMPLETED,
            models.Trade.timestamp >= start_of_week_dt
        ).all()
        
        profit = sum(trade.total_value * 0.05 for trade in trades if trade.trade_type == "sell")
        return max(0, profit)
    
    elif requirement_type == "single_trade_value":
        # Check if any single trade exceeds the value
        max_trade = db.query(models.Trade).filter(
            models.Trade.user_id == user_id,
            models.Trade.status == models.TradeStatus.COMPLETED
        ).order_by(models.Trade.total_value.desc()).first()
        
        return max_trade.total_value if max_trade else 0
    
    elif requirement_type == "total_trades":
        # Total completed trades ever
        count = db.query(models.Trade).filter(
            models.Trade.user_id == user_id,
            models.Trade.status == models.TradeStatus.COMPLETED
        ).count()
        return count
    
    elif requirement_type == "portfolio_stocks":
        # Number of unique stocks in portfolio
        count = db.query(models.Portfolio).filter(
            models.Portfolio.user_id == user_id,
            models.Portfolio.quantity > 0
        ).count()
        return count
    
    return 0


def update_challenge_progress(db: Session, user_id: int):
    """Update progress on all active challenges and return newly completed ones"""
    newly_completed = []
    
    for challenge_type in [models.ChallengeType.DAILY, models.ChallengeType.WEEKLY, models.ChallengeType.SPECIAL]:
        challenges = get_user_challenges(db, user_id, challenge_type)
        
        for challenge_data in challenges:
            if challenge_data["completed"] and challenge_data.get("completed_at"):
                # Check if it was just completed (within last minute)
                completed_at = challenge_data["completed_at"]
                if (datetime.now(timezone.utc) - completed_at).total_seconds() < 60:
                    newly_completed.append({
                        "title": challenge_data["title"],
                        "icon": challenge_data["icon"],
                        "reward_points": challenge_data["reward_points"]
                    })
    
    return newly_completed


def get_challenge_stats(db: Session, user_id: int):
    """Get user's challenge statistics"""
    from datetime import datetime, timedelta, timezone
    
    # Total challenges completed
    total_completed = db.query(models.UserChallenge).filter(
        models.UserChallenge.user_id == user_id,
        models.UserChallenge.status == models.ChallengeStatus.COMPLETED
    ).count()
    
    # Calculate streak (consecutive days with completed challenges)
    today = datetime.now(timezone.utc).date()
    streak = 0
    current_date = today
    
    while True:
        day_start = datetime.combine(current_date, datetime.min.time()).replace(tzinfo=timezone.utc)
        day_end = datetime.combine(current_date, datetime.max.time()).replace(tzinfo=timezone.utc)
        
        completed_today = db.query(models.UserChallenge).filter(
            models.UserChallenge.user_id == user_id,
            models.UserChallenge.status == models.ChallengeStatus.COMPLETED,
            models.UserChallenge.completed_at >= day_start,
            models.UserChallenge.completed_at <= day_end
        ).count()
        
        if completed_today > 0:
            streak += 1
            current_date -= timedelta(days=1)
        else:
            break
    
    # Total points earned from challenges
    completed_challenges = db.query(models.UserChallenge).filter(
        models.UserChallenge.user_id == user_id,
        models.UserChallenge.status == models.ChallengeStatus.COMPLETED
    ).all()
    
    total_points = 0
    for uc in completed_challenges:
        challenge = db.query(models.Challenge).get(uc.challenge_id)
        if challenge:
            total_points += challenge.reward_points
    
    return {
        "streak_days": streak,
        "total_completed": total_completed,
        "total_points": total_points
    }

