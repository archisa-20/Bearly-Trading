# 🚀 Quick Setup Guide

## Step 1: Install Dependencies

```powershell
# Make sure you're in the backend directory
cd bearly_trading_backend

# Activate virtual environment
.\venv\Scripts\Activate.ps1

# Install all dependencies
pip install -r requirements.txt
```

## Step 2: Configure Environment

```powershell
# Copy the example environment file
Copy-Item .env.example .env

# Generate a secure secret key
python -c "import secrets; print(secrets.token_urlsafe(32))"

# Edit .env and paste the generated key as SECRET_KEY
notepad .env
```

## Step 3: Initialize Database

```powershell
# Create database tables
python create_tables.py
```

## Step 4: Run the Server

```powershell
# Development mode with auto-reload
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## Step 5: Test the API

```powershell
# In a new terminal, run the test script
python test_api.py
```

## Step 6: Access Documentation

Open your browser and visit:
- API Docs: http://localhost:8000/api/docs
- Health Check: http://localhost:8000/health

## Common Issues

### Issue: Import errors
**Solution**: Make sure all dependencies are installed
```powershell
pip install -r requirements.txt
```

### Issue: Database errors
**Solution**: Delete the old database and recreate
```powershell
Remove-Item bearly_trading.db -ErrorAction SilentlyContinue
python create_tables.py
```

### Issue: Port already in use
**Solution**: Use a different port
```powershell
uvicorn app.main:app --reload --port 8001
```

### Issue: CORS errors from frontend
**Solution**: Add your frontend URL to CORS_ORIGINS in .env
```env
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

## What's New? ✨

### Security Improvements
✅ JWT authentication with Bearer tokens
✅ Password validation (min 8 chars, uppercase, lowercase, digit)
✅ Secure password hashing with bcrypt
✅ Protected endpoints with authentication middleware

### Database Improvements
✅ Proper Portfolio model for efficient tracking
✅ Trade enums for type safety
✅ Database constraints for data integrity
✅ Indexes for better query performance
✅ Foreign key constraints with CASCADE delete

### API Improvements
✅ API versioning (/api/v1/)
✅ Proper response models with Pydantic v2
✅ Input validation on all endpoints
✅ Better error messages
✅ Request/response logging

### Trading Logic Improvements
✅ Real balance tracking and updates
✅ Proper buy/sell validation
✅ Transaction fees calculation
✅ Portfolio profit/loss calculation
✅ Average price tracking

### Developer Experience
✅ Centralized configuration with Pydantic Settings
✅ Environment variable management
✅ Comprehensive logging
✅ Health check endpoint
✅ API documentation with examples
✅ Test script for quick verification

## Next Steps

1. **Frontend Integration**: Connect your React frontend to the API
2. **Testing**: Add unit and integration tests
3. **Deployment**: Deploy to production (AWS, Heroku, etc.)
4. **Monitoring**: Add application monitoring and alerts

## Need Help?

Check the README.md for detailed documentation or open an issue on GitHub.
