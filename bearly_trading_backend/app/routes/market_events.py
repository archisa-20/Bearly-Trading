"""
Market Events System - Random bull/bear events that affect all stock prices
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional, List
import random
from app.database import get_db
from app import models, auth
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/market-events", tags=["Market Events"])

# Event types with their effects
EVENT_TYPES = {
    "bull_rally": {
        "name": "Bull Rally",
        "description": "Strong buying momentum drives all stocks higher!",
        "icon": "📈",
        "effect_min": 0.05,
        "effect_max": 0.15,
        "duration_minutes": 30,
        "probability": 0.15
    },
    "bear_crash": {
        "name": "Bear Market Crash",
        "description": "Panic selling causes widespread market decline!",
        "icon": "📉",
        "effect_min": -0.20,
        "effect_max": -0.08,
        "duration_minutes": 45,
        "probability": 0.10
    },
    "tech_boom": {
        "name": "Tech Sector Boom",
        "description": "Technology stocks surge on innovation news!",
        "icon": "💻",
        "effect_min": 0.08,
        "effect_max": 0.20,
        "duration_minutes": 60,
        "probability": 0.12,
        "sector": "Technology"
    },
    "energy_crisis": {
        "name": "Energy Crisis",
        "description": "Oil prices spike, affecting energy stocks!",
        "icon": "⚡",
        "effect_min": 0.10,
        "effect_max": 0.25,
        "duration_minutes": 90,
        "probability": 0.08,
        "sector": "Energy"
    },
    "fed_announcement": {
        "name": "Fed Interest Rate Change",
        "description": "Federal Reserve announces rate decision, volatility increases!",
        "icon": "🏦",
        "effect_min": -0.05,
        "effect_max": 0.05,
        "duration_minutes": 120,
        "probability": 0.15
    },
    "market_correction": {
        "name": "Market Correction",
        "description": "Healthy pullback as investors take profits",
        "icon": "⚖️",
        "effect_min": -0.08,
        "effect_max": -0.03,
        "duration_minutes": 60,
        "probability": 0.20
    },
    "earnings_season": {
        "name": "Earnings Beat Expectations",
        "description": "Major companies report strong earnings!",
        "icon": "💰",
        "effect_min": 0.03,
        "effect_max": 0.10,
        "duration_minutes": 45,
        "probability": 0.20
    }
}

# Store active events in memory (in production, use Redis or database)
_active_events = []


def generate_random_event():
    """Generate a random market event based on probabilities"""
    # Roll dice to see if event should trigger
    if random.random() > 0.3:  # 30% chance of event on any check
        return None
    
    # Choose event type based on probabilities
    event_types = list(EVENT_TYPES.keys())
    probabilities = [EVENT_TYPES[et]["probability"] for et in event_types]
    
    # Normalize probabilities
    total_prob = sum(probabilities)
    normalized_probs = [p / total_prob for p in probabilities]
    
    event_type = random.choices(event_types, weights=normalized_probs)[0]
    event_config = EVENT_TYPES[event_type]
    
    # Generate random effect within range
    effect_percent = random.uniform(event_config["effect_min"], event_config["effect_max"])
    
    return {
        "id": f"event_{datetime.now().timestamp()}",
        "type": event_type,
        "name": event_config["name"],
        "description": event_config["description"],
        "icon": event_config["icon"],
        "effect_percent": round(effect_percent * 100, 2),
        "sector": event_config.get("sector"),
        "start_time": datetime.now().isoformat(),
        "end_time": (datetime.now() + timedelta(minutes=event_config["duration_minutes"])).isoformat(),
        "duration_minutes": event_config["duration_minutes"],
        "is_active": True
    }


def cleanup_expired_events():
    """Remove expired events from active list"""
    global _active_events
    now = datetime.now()
    _active_events = [
        event for event in _active_events 
        if datetime.fromisoformat(event["end_time"]) > now
    ]


@router.get("/active")
def get_active_events(
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get all currently active market events"""
    cleanup_expired_events()
    return {
        "active_events": _active_events,
        "count": len(_active_events)
    }


@router.post("/trigger")
def trigger_random_event(
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Trigger a random market event (game mechanic)"""
    cleanup_expired_events()
    
    # Don't trigger if there are already 2+ active events
    if len(_active_events) >= 2:
        return {
            "message": "Too many active events",
            "active_events": _active_events
        }
    
    new_event = generate_random_event()
    
    if new_event:
        _active_events.append(new_event)
        logger.info(f"Market event triggered: {new_event['name']} ({new_event['effect_percent']}%)")
        return {
            "message": "Market event triggered!",
            "event": new_event,
            "active_events": _active_events
        }
    
    return {
        "message": "No event triggered this time",
        "active_events": _active_events
    }


@router.get("/history")
def get_event_history(
    limit: int = 10,
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get history of recent market events"""
    # In production, store events in database
    # For now, return active + recently expired events
    cleanup_expired_events()
    
    return {
        "recent_events": _active_events[:limit],
        "total": len(_active_events)
    }


@router.get("/news")
def get_market_news(
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    """Generate fake Bloomberg-style market news"""
    news_templates = [
        "Markets rally on positive economic data, {symbol} leads gains",
        "Analysts upgrade {symbol} to 'Strong Buy' amid growth prospects",
        "Breaking: {symbol} announces strategic partnership",
        "Institutional investors increase holdings in {symbol}",
        "Market volatility creates opportunities in {symbol}",
        "Sector rotation drives interest in {symbol}",
        "{symbol} shows resilience despite market headwinds",
        "Technical analysis suggests bullish trend for {symbol}",
        "Trading volume surges in {symbol} on merger speculation",
        "Dividend announcement from {symbol} attracts income investors"
    ]
    
    popular_symbols = ["AAPL", "MSFT", "GOOGL", "AMZN", "TSLA", "NVDA", "META", "JPM", "V", "WMT"]
    
    # Generate 5 random news items
    news_items = []
    for _ in range(5):
        template = random.choice(news_templates)
        symbol = random.choice(popular_symbols)
        news_items.append({
            "headline": template.format(symbol=symbol),
            "symbol": symbol,
            "timestamp": (datetime.now() - timedelta(minutes=random.randint(1, 120))).isoformat(),
            "sentiment": random.choice(["bullish", "neutral", "bearish"])
        })
    
    return {
        "news": sorted(news_items, key=lambda x: x["timestamp"], reverse=True)
    }
