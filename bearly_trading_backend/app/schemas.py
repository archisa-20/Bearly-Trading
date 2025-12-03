from pydantic import BaseModel, EmailStr, Field, field_validator, ConfigDict
from typing import Optional, List
from datetime import datetime
from enum import Enum


class TradeTypeEnum(str, Enum):
    """Trade type enumeration"""
    BUY = "buy"
    SELL = "sell"


class TradeStatusEnum(str, Enum):
    """Trade status enumeration"""
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


# User Schemas
class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50, pattern="^[a-zA-Z0-9_-]+$")
    email: EmailStr
    password: str = Field(..., min_length=8)

    @field_validator('password')
    @classmethod
    def validate_password(cls, v):
        if not any(char.isdigit() for char in v):
            raise ValueError('Password must contain at least one digit')
        if not any(char.isupper() for char in v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not any(char.islower() for char in v):
            raise ValueError('Password must contain at least one lowercase letter')
        return v


class UserLogin(BaseModel):
    username: str
    password: str


class UserResponse(BaseModel):
    id: int
    username: str
    email: EmailStr
    balance: float
    is_active: bool
    is_verified: bool
    created_at: datetime
    last_login: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class UserUpdate(BaseModel):
    username: Optional[str] = Field(None, min_length=3, max_length=50)
    email: Optional[EmailStr] = None


# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    email: Optional[str] = None


# Trade Schemas
class TradeCreate(BaseModel):
    symbol: str = Field(..., min_length=1, max_length=10, pattern="^[A-Z]+$")
    quantity: int = Field(..., gt=0)
    trade_type: TradeTypeEnum

    @field_validator('symbol')
    @classmethod
    def uppercase_symbol(cls, v):
        return v.upper()


class TradeResponse(BaseModel):
    id: int
    user_id: int
    symbol: str
    quantity: int
    price: float
    trade_type: TradeTypeEnum
    status: TradeStatusEnum
    total_value: float
    fees: float
    timestamp: datetime
    notes: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


# Portfolio Schemas
class PortfolioItem(BaseModel):
    symbol: str
    quantity: int
    average_price: float
    current_price: float
    total_value: float
    profit_loss: float
    profit_loss_percentage: float
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class PortfolioSummary(BaseModel):
    portfolio_items: List[PortfolioItem]
    total_invested: float
    current_value: float
    total_profit_loss: float
    total_profit_loss_percentage: float
    cash_balance: float
    net_worth: float


# Leaderboard Schemas
class LeaderboardEntry(BaseModel):
    rank: int
    username: str
    net_worth: float
    profit_loss: float
    profit_loss_percentage: float

    model_config = ConfigDict(from_attributes=True)


# Stock Data Schemas
class StockQuote(BaseModel):
    symbol: str
    price: float
    change: float
    change_percent: float
    volume: Optional[int] = None
    timestamp: datetime


class StockSearch(BaseModel):
    query: str = Field(..., min_length=1, max_length=50)


# Achievement Schemas
class AchievementCategoryEnum(str, Enum):
    """Achievement category enumeration"""
    TRADING = "trading"
    PROFIT = "profit"
    PORTFOLIO = "portfolio"
    SOCIAL = "social"
    LEARNING = "learning"


class AchievementBase(BaseModel):
    name: str
    description: str
    category: AchievementCategoryEnum
    icon: str
    points: int
    requirement_type: str
    requirement_value: float


class AchievementResponse(AchievementBase):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class UserAchievementResponse(BaseModel):
    id: int
    achievement: AchievementResponse
    unlocked_at: datetime
    progress: float

    model_config = ConfigDict(from_attributes=True)


class AchievementProgress(BaseModel):
    achievement: AchievementResponse
    progress: float
    unlocked: bool
    unlocked_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# Error Response Schema
class ErrorResponse(BaseModel):
    detail: str
    error_code: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)

