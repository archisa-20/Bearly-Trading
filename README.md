# CodeRabbit Review Trigger

# 🐻 Bearly Trading

A full-stack virtual stock market simulation platform for learning and practicing trading with real market data.

![Status](https://img.shields.io/badge/status-active-success.svg)
![Python](https://img.shields.io/badge/python-3.13-blue.svg)
![React](https://img.shields.io/badge/react-18.2.0-blue.svg)

## 🌟 Features

- **Virtual Trading** - Start with $100,000 virtual cash and trade real stocks
- **Real-time Data** - Live stock quotes powered by Yahoo Finance
- **Portfolio Management** - Track your holdings, P/L, and performance
- **Leaderboard** - Compete with other traders globally
- **Educational Content** - Learn trading fundamentals with structured modules
- **Secure Authentication** - JWT-based user authentication
- **Trade History** - Complete audit trail of all transactions
- **Responsive Design** - Works seamlessly on desktop and mobile

## 🚀 Quick Start

### Prerequisites

- Python 3.13+
- Node.js 16+
- npm or yarn

### Backend Setup

```powershell
cd bearly_trading_backend
pip install -r requirements.txt
$env:PYTHONPATH=(Get-Location).Path
python -m uvicorn app.main:app --reload
```

Backend will run on: http://localhost:8000

### Frontend Setup

```powershell
cd bearly_trading_frontend
npm install
npm run dev
```

Frontend will run on: http://localhost:3000

See [QUICKSTART.md](QUICKSTART.md) for detailed instructions.

## 📁 Project Structure

```
bearly_trading/
├── bearly_trading_backend/     # FastAPI backend
│   ├── app/
│   │   ├── routes/            # API endpoints
│   │   ├── models.py          # Database models
│   │   ├── schemas.py         # Pydantic schemas
│   │   ├── crud.py            # Business logic
│   │   ├── auth.py            # Authentication
│   │   ├── database.py        # Database config
│   │   └── main.py            # FastAPI app
│   ├── requirements.txt
│   └── .env
│
├── bearly_trading_frontend/    # React frontend
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── contexts/          # React contexts
│   │   ├── pages/             # Page components
│   │   ├── services/          # API services
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
│
├── QUICKSTART.md              # Quick start guide
└── README.md                  # This file
```

## 🎯 API Endpoints

### Authentication
- `POST /api/v1/users/register` - Register new user
- `POST /api/v1/users/login` - Login user
- `GET /api/v1/users/me` - Get current user

### Trading
- `POST /api/v1/trading/trade` - Execute trade
- `GET /api/v1/trading/history` - Get trade history
- `GET /api/v1/trading/quote/{symbol}` - Get stock quote

### Portfolio
- `GET /api/v1/portfolio/me` - Get user portfolio
- `GET /api/v1/portfolio/{user_id}` - Get user portfolio by ID

### Leaderboard
- `GET /api/v1/leaderboard/` - Get leaderboard rankings

### Learning
- `GET /api/v1/learning/modules` - Get all learning modules
- `GET /api/v1/learning/modules/{id}` - Get specific module

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **SQLAlchemy** - SQL ORM
- **Pydantic** - Data validation
- **python-jose** - JWT tokens
- **bcrypt** - Password hashing
- **yfinance** - Stock market data
- **SQLite** - Development database

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **React Router** - Routing
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **Recharts** - Charts (optional)

## 📊 Database Schema

### Users
- id, username, email, hashed_password
- balance (starting: $100,000)
- is_active, is_verified
- created_at, updated_at

### Trades
- id, user_id, symbol, quantity, price
- trade_type (BUY/SELL)
- status (PENDING/COMPLETED/FAILED)
- total_value, fees
- timestamp

### Portfolio
- id, user_id, symbol
- quantity, average_price
- updated_at

## 🔒 Security

- JWT-based authentication
- Bcrypt password hashing
- CORS protection
- Request rate limiting
- Input validation with Pydantic
- SQL injection protection via SQLAlchemy ORM

## 📈 Trading Features

- **Real-time Quotes** - Current stock prices from Yahoo Finance
- **Buy/Sell Orders** - Instant execution at market price
- **Trading Fees** - 0.1% fee per transaction
- **Balance Validation** - Prevents overdraft
- **Portfolio Sync** - Automatic position updates
- **P/L Tracking** - Real-time profit/loss calculations

## 🎓 Learning Modules

1. **Introduction to Stock Markets** - Basics of trading
2. **Understanding Stock Prices** - How prices work
3. **Trading Strategies** - Common approaches
4. **Risk Management** - Protecting your capital
5. **Building a Portfolio** - Diversification strategies

## 🏆 Leaderboard

- Rankings by net worth (cash + portfolio value)
- Real-time updates
- View top traders
- Compare performance metrics
- Track profit/loss percentages

## 📱 Screenshots

### Dashboard
![Dashboard](docs/dashboard.png)

### Trading Interface
![Trading](docs/trading.png)

### Portfolio View
![Portfolio](docs/portfolio.png)

## 🧪 Testing

### Backend Tests
```powershell
cd bearly_trading_backend
python test_api.py
```

### API Documentation
Visit http://localhost:8000/api/docs for interactive API docs (Swagger UI)

## 📝 Environment Variables

### Backend (.env)
```
SECRET_KEY=your-secret-key-here
DATABASE_URL=sqlite:///./bearly_trading.db
STARTING_BALANCE=100000.0
TRADING_FEE_PERCENTAGE=0.1
DEBUG=True
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - feel free to use this project for learning and development.

## 🐛 Known Issues

- Stock data requires internet connection
- Some stocks may have delayed quotes
- Market hours affect data availability

## 🔮 Future Enhancements

- [ ] Real-time WebSocket updates
- [ ] Advanced charting with TradingView
- [ ] Options trading simulation
- [ ] Social features (follow traders, share strategies)
- [ ] Backtesting functionality
- [ ] Mobile app (React Native)
- [ ] Email notifications
- [ ] Multi-currency support
- [ ] Advanced order types (limit, stop-loss)
- [ ] Portfolio analytics and insights

## 📞 Support

For issues or questions:
- Check [QUICKSTART.md](QUICKSTART.md)
- Review API docs at /api/docs
- Check the Issues tab

## 🙏 Acknowledgments

- Yahoo Finance for stock data (via yfinance)
- FastAPI community
- React community
- Tailwind CSS team

---

**Built with ❤️ for traders learning to trade**

🐻 Bearly Trading - Trade smart, not hard!