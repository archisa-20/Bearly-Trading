import yfinance as yf
from typing import Optional, Dict, Any
import logging
from datetime import datetime, timezone
from functools import lru_cache
import time

logger = logging.getLogger(__name__)

# Cache for stock prices with timestamp
_price_cache = {}
CACHE_DURATION = 10  # Cache duration in seconds


def get_stock_price(symbol: str) -> float:
    """
    Get current stock price for a given symbol with caching
    
    Args:
        symbol: Stock ticker symbol (e.g., 'AAPL', 'GOOGL')
    
    Returns:
        Current stock price as float
    
    Raises:
        ValueError: If symbol is invalid or data unavailable
    """
    symbol = symbol.upper()
    current_time = time.time()
    
    # Check cache
    if symbol in _price_cache:
        cached_price, cached_time = _price_cache[symbol]
        if current_time - cached_time < CACHE_DURATION:
            logger.debug(f"Cache hit for {symbol}: ${cached_price:.2f}")
            return cached_price
    
    try:
        stock = yf.Ticker(symbol)
        hist = stock.history(period="1d")
        
        if hist.empty:
            logger.warning(f"No data available for symbol: {symbol}")
            raise ValueError(f"No data available for {symbol}")
        
        price = float(hist["Close"].iloc[-1])
        
        # Update cache
        _price_cache[symbol] = (price, current_time)
        logger.debug(f"Fetched and cached price for {symbol}: ${price:.2f}")
        return price
    
    except Exception as e:
        logger.error(f"Error fetching price for {symbol}: {str(e)}")
        raise ValueError(f"Unable to fetch price for {symbol}")


def get_stock_info(symbol: str) -> Optional[Dict[str, Any]]:
    """
    Get detailed stock information
    
    Args:
        symbol: Stock ticker symbol
    
    Returns:
        Dictionary with stock info or None if unavailable
    """
    try:
        stock = yf.Ticker(symbol)
        info = stock.info
        
        return {
            "symbol": symbol,
            "name": info.get("longName", symbol),
            "current_price": info.get("currentPrice", 0.0),
            "market_cap": info.get("marketCap", 0),
            "volume": info.get("volume", 0),
            "day_high": info.get("dayHigh", 0.0),
            "day_low": info.get("dayLow", 0.0),
            "fifty_two_week_high": info.get("fiftyTwoWeekHigh", 0.0),
            "fifty_two_week_low": info.get("fiftyTwoWeekLow", 0.0),
        }
    except Exception as e:
        logger.error(f"Error fetching info for {symbol}: {str(e)}")
        return None


def get_historical_data(symbol: str, period: str = "1mo") -> Optional[Dict[str, Any]]:
    """
    Get historical stock data
    
    Args:
        symbol: Stock ticker symbol
        period: Time period (1d, 5d, 1mo, 3mo, 6mo, 1y, 2y, 5y, 10y, ytd, max)
    
    Returns:
        Dictionary with historical data or None
    """
    try:
        stock = yf.Ticker(symbol)
        hist = stock.history(period=period)
        
        if hist.empty:
            return None
        
        return {
            "symbol": symbol,
            "period": period,
            "data": hist.to_dict(orient="records"),
            "start_date": hist.index[0].isoformat(),
            "end_date": hist.index[-1].isoformat()
        }
    except Exception as e:
        logger.error(f"Error fetching historical data for {symbol}: {str(e)}")
        return None


def validate_symbol(symbol: str) -> bool:
    """
    Validate if a stock symbol exists and has data
    
    Args:
        symbol: Stock ticker symbol to validate
    
    Returns:
        True if symbol is valid, False otherwise
    """
    try:
        stock = yf.Ticker(symbol)
        hist = stock.history(period="1d")
        return not hist.empty
    except Exception:
        return False


def get_stock_quote(symbol: str) -> Optional[Dict[str, Any]]:
    """
    Get comprehensive stock quote with current price and change (with caching)
    
    Args:
        symbol: Stock ticker symbol
    
    Returns:
        Dictionary with quote data or None
    """
    symbol = symbol.upper()
    cache_key = f"quote_{symbol}"
    current_time = time.time()
    
    # Check cache
    if cache_key in _price_cache:
        cached_quote, cached_time = _price_cache[cache_key]
        if current_time - cached_time < CACHE_DURATION:
            logger.debug(f"Cache hit for quote {symbol}")
            return cached_quote
    
    try:
        stock = yf.Ticker(symbol)
        hist = stock.history(period="5d")
        
        if hist.empty or len(hist) < 1:
            logger.warning(f"No data available for symbol: {symbol}")
            return None
        
        current_price = float(hist["Close"].iloc[-1])
        
        # Calculate change if we have previous day data
        if len(hist) >= 2:
            prev_close = float(hist["Close"].iloc[-2])
            change = current_price - prev_close
            change_percent = (change / prev_close) * 100
        else:
            change = 0.0
            change_percent = 0.0
        
        info = stock.info
        
        quote_data = {
            "symbol": symbol,
            "name": info.get("longName", symbol),
            "current_price": current_price,
            "change": round(change, 2),
            "change_percent": round(change_percent, 2),
            "volume": info.get("volume", 0),
            "day_high": float(hist["High"].iloc[-1]) if not hist.empty else current_price,
            "day_low": float(hist["Low"].iloc[-1]) if not hist.empty else current_price,
            "market_cap": info.get("marketCap", 0),
            "pe_ratio": info.get("trailingPE", None),
            "sector": info.get("sector", "Unknown")
        }
        
        # Update cache
        _price_cache[cache_key] = (quote_data, current_time)
        logger.debug(f"Fetched and cached quote for {symbol}")
        return quote_data
    except Exception as e:
        logger.error(f"Error fetching quote for {symbol}: {str(e)}")
        return None


def search_stocks(query: str, limit: int = 10) -> list:
    """
    Search for stock symbols (basic implementation)
    
    Args:
        query: Search query
        limit: Maximum results to return
    
    Returns:
        List of potential matches
    """
    # For demo purposes - returns query as symbol if valid
    # In production, you'd use a proper stock search API
    try:
        if validate_symbol(query.upper()):
            return [{"symbol": query.upper(), "name": query.upper()}]
        return []
    except Exception:
        return []
