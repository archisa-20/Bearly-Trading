# Bearly Trading Backend 🐻📈

A comprehensive virtual stock market simulation platform built with FastAPI. Practice trading without financial risk!

## 🚀 Features

- **User Authentication**: Secure JWT-based authentication with password hashing
- **Virtual Trading**: Buy and sell stocks with real-time market data
- **Portfolio Management**: Track your holdings, profit/loss, and net worth
- **Leaderboard**: Compete with other traders
- **Learning Modules**: Educational content for beginners
- **Real-time Stock Quotes**: Integration with Yahoo Finance
- **Transaction History**: Complete audit trail of all trades

## 🛠️ Tech Stack

- **Framework**: FastAPI 0.115+
- **Database**: SQLAlchemy (SQLite for development, PostgreSQL for production)
- **Authentication**: JWT with python-jose
- **Password Hashing**: bcrypt
- **Stock Data**: yfinance
- **Validation**: Pydantic v2

## 📋 Prerequisites

- Python 3.8+
- pip or poetry

## 🔧 Installation

1. **Clone the repository**
```bash
cd bearly_trading_backend
```

2. **Create virtual environment**
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

3. **Install dependencies**
```powershell
pip install -r requirements.txt
```

4. **Set up environment variables**
```powershell
Copy-Item .env.example .env
```

Edit `.env` and update:
- `SECRET_KEY`: Generate with `python -c "import secrets; print(secrets.token_urlsafe(32))"`
- Other settings as needed

5. **Initialize the database**
```powershell
python create_tables.py
```

## 🚀 Running the Application

### Development Mode
```powershell
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Production Mode
```powershell
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

## 📚 API Documentation

Once running, visit:
- **Swagger UI**: http://localhost:8000/api/docs
- **ReDoc**: http://localhost:8000/api/redoc
- **Health Check**: http://localhost:8000/health

## 🔐 API Endpoints

### Authentication
- `POST /api/v1/users/register` - Register new user
- `POST /api/v1/users/login` - Login and get JWT token
- `GET /api/v1/users/me` - Get current user info

### Trading
- `POST /api/v1/trading/trade` - Execute buy/sell trade
- `GET /api/v1/trading/history` - Get trade history
- `GET /api/v1/trading/quote/{symbol}` - Get stock quote

### Portfolio
- `GET /api/v1/portfolio/me` - Get your portfolio
- `GET /api/v1/portfolio/{user_id}` - Get user's portfolio (public)

### Leaderboard
- `GET /api/v1/leaderboard` - Get top traders

### Learning
- `GET /api/v1/learning/modules` - Get all learning modules
- `GET /api/v1/learning/modules/{id}` - Get specific module

## 🔑 Authentication

All protected endpoints require a JWT token in the Authorization header:

```bash
Authorization: Bearer <your_jwt_token>
```

### Example Login Flow

1. **Register**:
```bash
curl -X POST http://localhost:8000/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{"username":"trader1","email":"trader@example.com","password":"SecurePass123"}'
```

2. **Login**:
```bash
curl -X POST http://localhost:8000/api/v1/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"trader@example.com","password":"SecurePass123"}'
```

3. **Use Token**:
```bash
curl -X GET http://localhost:8000/api/v1/users/me \
  -H "Authorization: Bearer <token>"
```

## 💼 Trading Example

```bash
# Buy 10 shares of Apple
curl -X POST http://localhost:8000/api/v1/trading/trade \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "symbol": "AAPL",
    "quantity": 10,
    "trade_type": "buy"
  }'
```

## 📊 Database Models

### User
- Username, email, password
- Balance (starts at $100,000)
- Account status and timestamps

### Trade
- User ID, symbol, quantity, price
- Trade type (BUY/SELL)
- Trade status, fees, timestamp

### Portfolio
- Current holdings per user
- Quantity and average purchase price
- Real-time profit/loss calculation

## ⚙️ Configuration

Key settings in `.env`:

```env
# Starting balance for new users
STARTING_BALANCE=100000.0

# Trading fee percentage
TRADING_FEE_PERCENTAGE=0.1

# Maximum shares per trade
MAX_TRADE_QUANTITY=10000

# JWT token expiration (minutes)
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

## 🔒 Security Features

- ✅ Password hashing with bcrypt
- ✅ JWT authentication
- ✅ CORS configuration
- ✅ Input validation with Pydantic
- ✅ SQL injection protection (SQLAlchemy ORM)
- ✅ Request logging
- ✅ Error handling middleware

## 🧪 Testing

```powershell
# Install test dependencies
pip install pytest pytest-asyncio httpx

# Run tests
pytest
```

## 📈 Improvements Made

### Models
- ✅ Added enums for trade types and status
- ✅ Added constraints (positive quantities, prices)
- ✅ Added Portfolio model for efficient tracking
- ✅ Added indexes for performance
- ✅ Added timestamps and user metadata

### Authentication
- ✅ Proper JWT implementation with dependencies
- ✅ Secure password hashing
- ✅ Token-based authentication
- ✅ User authentication middleware

### Trading Logic
- ✅ Real balance tracking
- ✅ Proper buy/sell validation
- ✅ Transaction fees
- ✅ Portfolio synchronization
- ✅ Error handling

### API
- ✅ API versioning (/api/v1/)
- ✅ Proper response models
- ✅ Request validation
- ✅ Error responses
- ✅ Health check endpoint

### Configuration
- ✅ Centralized settings with Pydantic
- ✅ Environment variable management
- ✅ Production-ready defaults

## 🚧 Future Enhancements

- [ ] Rate limiting with Redis
- [ ] WebSocket for real-time updates
- [ ] Advanced charting data
- [ ] Options and futures trading
- [ ] Social features (follow traders)
- [ ] Portfolio analytics dashboard
- [ ] Email verification
- [ ] Password reset functionality
- [ ] Two-factor authentication

## 📝 License

MIT License

## 🤝 Contributing

Contributions welcome! Please open an issue or submit a PR.

## 📧 Support

For issues or questions, please open a GitHub issue.
