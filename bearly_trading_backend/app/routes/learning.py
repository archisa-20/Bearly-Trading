from fastapi import APIRouter, HTTPException, status
from typing import List, Dict
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/learning", tags=["Learning"])


LEARNING_MODULES = [
    {
        "id": 1,
        "title": "Introduction to Stock Market",
        "description": "Learn the basics of stock markets and how they work",
        "content": "Stock markets are venues where buyers and sellers meet to exchange equity shares. Understand key concepts like market orders, limit orders, and bid-ask spreads.",
        "difficulty": "beginner",
        "duration_minutes": 15
    },
    {
        "id": 2,
        "title": "Technical Analysis Fundamentals",
        "description": "Master the art of reading charts and price movements",
        "content": "Technical analysis involves studying historical price patterns and trading volume to predict future price movements. Learn about candlestick patterns, support and resistance levels, and trend lines.",
        "difficulty": "intermediate",
        "duration_minutes": 30
    },
    {
        "id": 3,
        "title": "Risk Management Strategies",
        "description": "Learn how to protect your capital and manage risk",
        "content": "Effective risk management is crucial for long-term trading success. Learn about position sizing, stop-loss orders, portfolio diversification, and the risk-reward ratio.",
        "difficulty": "intermediate",
        "duration_minutes": 25
    },
    {
        "id": 4,
        "title": "Fundamental Analysis",
        "description": "Understanding company financials and valuation",
        "content": "Fundamental analysis examines a company's financial statements, management, competitive advantages, and market position. Learn to read balance sheets, income statements, and cash flow statements.",
        "difficulty": "advanced",
        "duration_minutes": 45
    },
    {
        "id": 5,
        "title": "Trading Psychology",
        "description": "Master your emotions and develop discipline",
        "content": "Trading psychology covers the emotional and mental aspects of trading. Learn to control fear and greed, develop a trading plan, and maintain discipline in your trading decisions.",
        "difficulty": "beginner",
        "duration_minutes": 20
    }
]


@router.get("/modules", response_model=List[Dict])
def get_learning_modules():
    """Get all available learning modules"""
    return LEARNING_MODULES


@router.get("/modules/{module_id}", response_model=Dict)
def get_learning_module(module_id: int):
    """Get a specific learning module by ID"""
    module = next((m for m in LEARNING_MODULES if m["id"] == module_id), None)
    
    if not module:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Learning module with ID {module_id} not found"
        )
    
    return module


@router.get("/modules/difficulty/{difficulty}", response_model=List[Dict])
def get_modules_by_difficulty(difficulty: str):
    """Get learning modules filtered by difficulty level"""
    valid_difficulties = ["beginner", "intermediate", "advanced"]
    
    if difficulty.lower() not in valid_difficulties:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid difficulty. Must be one of: {', '.join(valid_difficulties)}"
        )
    
    modules = [m for m in LEARNING_MODULES if m["difficulty"] == difficulty.lower()]
    return modules
