from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Enum, CheckConstraint, Boolean, Index
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database import Base
import enum


class TradeType(enum.Enum):
    """Enum for trade types"""
    BUY = "buy"
    SELL = "sell"


class TradeStatus(enum.Enum):
    """Enum for trade status"""
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


class AchievementCategory(enum.Enum):
    """Categories for achievements"""
    TRADING = "trading"
    PROFIT = "profit"
    PORTFOLIO = "portfolio"
    SOCIAL = "social"
    LEARNING = "learning"


class ChallengeType(enum.Enum):
    """Types of challenges"""
    DAILY = "daily"
    WEEKLY = "weekly"
    SPECIAL = "special"


class ChallengeStatus(enum.Enum):
    """Status of user challenges"""
    ACTIVE = "active"
    COMPLETED = "completed"
    EXPIRED = "expired"


class User(Base):
    __tablename__ = "users"
    __table_args__ = (
        Index('idx_user_email', 'email'),
        Index('idx_user_username', 'username'),
    )

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, nullable=False)
    email = Column(String(100), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    balance = Column(Float, default=100000.0, nullable=False)  # Starting virtual balance
    is_active = Column(Boolean, default=True, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)
    last_login = Column(DateTime, nullable=True)
    
    # Gamification fields
    login_streak = Column(Integer, default=0, nullable=False)
    last_login_date = Column(DateTime, nullable=True)
    total_login_days = Column(Integer, default=0, nullable=False)
    bear_coins = Column(Integer, default=0, nullable=False)  # Virtual currency
    current_title = Column(String(100), nullable=True)
    trading_streak = Column(Integer, default=0, nullable=False)  # Consecutive profitable trades
    last_trade_profitable = Column(Boolean, nullable=True)

    # Relationships
    trades = relationship("Trade", back_populates="user", cascade="all, delete-orphan")
    portfolio_items = relationship("Portfolio", back_populates="user", cascade="all, delete-orphan")
    user_achievements = relationship("UserAchievement", back_populates="user", cascade="all, delete-orphan")


class Trade(Base):
    __tablename__ = "trades"
    __table_args__ = (
        CheckConstraint('quantity > 0', name='check_positive_quantity'),
        CheckConstraint('price > 0', name='check_positive_price'),
        CheckConstraint('total_value > 0', name='check_positive_total'),
        Index('idx_trade_user_symbol', 'user_id', 'symbol'),
        Index('idx_trade_timestamp', 'timestamp'),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    symbol = Column(String(10), nullable=False, index=True)
    quantity = Column(Integer, nullable=False)
    price = Column(Float, nullable=False)
    trade_type = Column(Enum(TradeType), nullable=False)
    status = Column(Enum(TradeStatus), default=TradeStatus.COMPLETED, nullable=False)
    total_value = Column(Float, nullable=False)  # quantity * price
    fees = Column(Float, default=0.0, nullable=False)
    notes = Column(String(500), nullable=True)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)

    # Relationships
    user = relationship("User", back_populates="trades")


class Portfolio(Base):
    """Stores current portfolio holdings for each user"""
    __tablename__ = "portfolio"
    __table_args__ = (
        CheckConstraint('quantity >= 0', name='check_non_negative_quantity'),
        CheckConstraint('average_price > 0', name='check_positive_avg_price'),
        Index('idx_portfolio_user', 'user_id'),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    symbol = Column(String(10), nullable=False, index=True)
    quantity = Column(Integer, default=0, nullable=False)
    average_price = Column(Float, nullable=False)  # Average buy price
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    user = relationship("User", back_populates="portfolio_items")


class Achievement(Base):
    """Predefined achievements that users can unlock"""
    __tablename__ = "achievements"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    description = Column(String(500), nullable=False)
    category = Column(Enum(AchievementCategory), nullable=False)
    icon = Column(String(10), nullable=False)  # Emoji icon
    points = Column(Integer, default=10, nullable=False)
    requirement_type = Column(String(50), nullable=False)  # e.g., "trade_count", "profit_amount", "portfolio_diversity"
    requirement_value = Column(Float, nullable=False)  # The threshold to unlock
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    user_achievements = relationship("UserAchievement", back_populates="achievement", cascade="all, delete-orphan")


class UserAchievement(Base):
    """Tracks which achievements users have unlocked"""
    __tablename__ = "user_achievements"
    __table_args__ = (
        Index('idx_user_achievement', 'user_id', 'achievement_id', unique=True),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    achievement_id = Column(Integer, ForeignKey("achievements.id", ondelete="CASCADE"), nullable=False, index=True)
    unlocked_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)
    progress = Column(Float, default=0.0, nullable=False)  # Progress towards unlocking (0-100)

    # Relationships
    user = relationship("User", back_populates="user_achievements")
    achievement = relationship("Achievement", back_populates="user_achievements")


class Challenge(Base):
    """Predefined challenges that reset daily/weekly"""
    __tablename__ = "challenges"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(100), nullable=False)
    description = Column(String(500), nullable=False)
    challenge_type = Column(Enum(ChallengeType), nullable=False, index=True)
    icon = Column(String(10), nullable=False)  # Emoji icon
    reward_points = Column(Integer, default=50, nullable=False)
    requirement_type = Column(String(50), nullable=False)  # e.g., "trades_today", "profit_today", "new_stocks"
    requirement_value = Column(Float, nullable=False)  # Target value
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    user_challenges = relationship("UserChallenge", back_populates="challenge", cascade="all, delete-orphan")


class UserChallenge(Base):
    """Tracks user progress on challenges"""
    __tablename__ = "user_challenges"
    __table_args__ = (
        Index('idx_user_challenge_date', 'user_id', 'challenge_id', 'date'),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    challenge_id = Column(Integer, ForeignKey("challenges.id", ondelete="CASCADE"), nullable=False, index=True)
    date = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)  # Challenge instance date
    progress = Column(Float, default=0.0, nullable=False)  # Current progress value
    status = Column(Enum(ChallengeStatus), default=ChallengeStatus.ACTIVE, nullable=False)
    completed_at = Column(DateTime, nullable=True)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)

    # Relationships
    user = relationship("User")
    challenge = relationship("Challenge", back_populates="user_challenges")

