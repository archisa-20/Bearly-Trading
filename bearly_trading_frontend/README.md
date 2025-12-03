# Bearly Trading Frontend

A modern React-based frontend for the Bearly Trading virtual stock market platform.

## Features

- 🔐 **Authentication** - Secure login and registration
- 📊 **Dashboard** - Overview of portfolio performance and recent trades
- 💰 **Trading** - Real-time stock quotes and instant trade execution
- 💼 **Portfolio** - Track holdings and view trade history
- 🏆 **Leaderboard** - Compete with other traders
- 📚 **Learning** - Educational content about trading

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **Recharts** - Data visualization (optional)

## Prerequisites

- Node.js 16+ and npm
- Backend API running on http://localhost:8000

## Installation

1. Install dependencies:
```powershell
npm install
```

2. Start the development server:
```powershell
npm run dev
```

3. Open http://localhost:3000 in your browser

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Project Structure

```
src/
├── components/       # Reusable components
│   ├── Layout.jsx
│   └── ProtectedRoute.jsx
├── contexts/         # React contexts
│   └── AuthContext.jsx
├── pages/           # Page components
│   ├── Dashboard.jsx
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── Trade.jsx
│   ├── Portfolio.jsx
│   ├── Leaderboard.jsx
│   └── Learn.jsx
├── services/        # API services
│   └── api.js
├── App.jsx          # Main app component
├── main.jsx         # Entry point
└── index.css        # Global styles
```

## API Configuration

The frontend is configured to proxy API requests to the backend:

- Development: http://localhost:8000
- API base path: /api/v1

To change the backend URL, edit `vite.config.js`:

```javascript
server: {
  proxy: {
    '/api': {
      target: 'http://your-backend-url:8000',
      changeOrigin: true,
    }
  }
}
```

## Features Overview

### Authentication
- JWT-based authentication
- Token stored in localStorage
- Auto-redirect on token expiration

### Trading
- Real-time stock quotes using yfinance
- Buy/sell functionality
- Trading fee calculation (0.1%)
- Balance validation

### Portfolio
- Real-time portfolio valuation
- Profit/loss tracking
- Trade history
- Performance metrics

### Leaderboard
- Rankings by net worth
- Profit/loss comparison
- Real-time updates

## Building for Production

```powershell
npm run build
```

The built files will be in the `dist/` directory.

## Environment Variables

No environment variables required for development. The API URL is configured in `vite.config.js`.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Make sure the backend is running
2. Test all features before committing
3. Follow the existing code style
4. Update documentation as needed

## License

MIT
