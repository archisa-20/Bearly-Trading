from fastapi import Request, HTTPException, status
from datetime import datetime, timedelta
from collections import defaultdict
from typing import Dict, Tuple
import logging

logger = logging.getLogger(__name__)

# Store for rate limiting: {user_id: {endpoint: [(timestamp, count)]}}
_rate_limit_store: Dict[str, Dict[str, list]] = defaultdict(lambda: defaultdict(list))

# Rate limit configurations (requests per minute)
RATE_LIMITS = {
    "default": 60,
    "/api/v1/portfolio/me": 30,
    "/api/v1/trading/quote": 30,
    "/api/v1/trading/history": 30,
}


def clean_old_requests(requests_list: list, window_seconds: int = 60) -> list:
    """Remove requests older than the time window"""
    cutoff_time = datetime.now() - timedelta(seconds=window_seconds)
    return [req_time for req_time in requests_list if req_time > cutoff_time]


def check_rate_limit(user_id: int, endpoint: str) -> Tuple[bool, int]:
    """
    Check if user has exceeded rate limit for endpoint
    
    Returns:
        Tuple of (is_allowed, remaining_requests)
    """
    # Get rate limit for this endpoint
    limit = RATE_LIMITS.get(endpoint, RATE_LIMITS["default"])
    
    # Get user's request history for this endpoint
    key = f"{user_id}"
    requests = _rate_limit_store[key][endpoint]
    
    # Clean old requests
    requests = clean_old_requests(requests)
    _rate_limit_store[key][endpoint] = requests
    
    # Check if limit exceeded
    if len(requests) >= limit:
        return False, 0
    
    # Add current request
    requests.append(datetime.now())
    _rate_limit_store[key][endpoint] = requests
    
    remaining = limit - len(requests)
    return True, remaining


async def rate_limit_middleware(request: Request, call_next):
    """Middleware to enforce rate limiting per user"""
    # Skip rate limiting for public endpoints
    if request.url.path in ["/", "/health", "/api/v1/users/login", "/api/v1/users/register"]:
        return await call_next(request)
    
    # Get user from request state (set by auth middleware)
    user = getattr(request.state, "user", None)
    
    if user:
        # Check rate limit
        allowed, remaining = check_rate_limit(user.id, request.url.path)
        
        if not allowed:
            logger.warning(f"Rate limit exceeded for user {user.id} on {request.url.path}")
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Rate limit exceeded. Please try again later."
            )
        
        # Add rate limit headers to response
        response = await call_next(request)
        response.headers["X-RateLimit-Limit"] = str(RATE_LIMITS.get(request.url.path, RATE_LIMITS["default"]))
        response.headers["X-RateLimit-Remaining"] = str(remaining)
        return response
    
    return await call_next(request)


def cleanup_rate_limit_store():
    """Periodic cleanup of old rate limit data"""
    cutoff_time = datetime.now() - timedelta(hours=1)
    
    for user_key in list(_rate_limit_store.keys()):
        for endpoint in list(_rate_limit_store[user_key].keys()):
            requests = _rate_limit_store[user_key][endpoint]
            cleaned = [req_time for req_time in requests if req_time > cutoff_time]
            
            if not cleaned:
                del _rate_limit_store[user_key][endpoint]
            else:
                _rate_limit_store[user_key][endpoint] = cleaned
        
        if not _rate_limit_store[user_key]:
            del _rate_limit_store[user_key]
    
    logger.debug(f"Rate limit store cleaned. Active users: {len(_rate_limit_store)}")
