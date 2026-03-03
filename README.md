# TradeBot - Full-Stack Automated Trading Platform

A modern web application for automated cryptocurrency trading with backtesting and paper trading capabilities.

## 🚀 Features

- **Real-time Market Data**: View live OHLCV charts for multiple trading pairs
- **Strategy Backtesting**: Test RSI-based trading strategies against historical data
- **Paper Trading**: Run simulated trading sessions without real money
- **Interactive Dashboard**: Beautiful charts and metrics visualization
- **Modern UI**: Dark theme with responsive design

## 🏗️ Architecture

```
trade-bot/
├── backend/          # FastAPI backend
│   ├── main.py       # API endpoints
│   └── requirements.txt
├── frontend/         # React frontend
│   ├── src/          # React components
│   └── public/       # Static files
├── trade_bot/        # Core trading logic (original)
└── README.md
```

## 🛠️ Tech Stack

**Backend:**
- FastAPI (Python)
- CCXT (Exchange integration)
- Pandas (Data processing)
- Uvicorn (ASGI server)

**Frontend:**
- React 18
- Recharts (Data visualization)
- Axios (HTTP client)
- React Router
- Lucide React (Icons)

## 📦 Installation

### Prerequisites
- Python 3.10+
- Node.js 18+
- npm or yarn

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### Frontend Setup

```bash
cd frontend
npm install
```

## 🚀 Running the Application

### Development Mode

1. Start the backend:
```bash
cd backend
uvicorn main:app --reload --port 8000
```

2. Start the frontend:
```bash
cd frontend
npm start
```

The frontend will be available at `http://localhost:3000` and the backend at `http://localhost:8000`.

### Production Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions for:
- Backend: Render, Railway, or Heroku
- Frontend: Vercel, Netlify, or GitHub Pages

## 📊 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Health check |
| `/api/market/data` | GET | Fetch OHLCV data |
| `/api/backtest/run` | POST | Run backtest |
| `/api/paper-trade/start` | POST | Start paper trading |
| `/api/paper-trade/{id}` | GET | Get session status |
| `/api/strategies` | GET | List strategies |

## 🔧 Configuration

Backend configuration is in `trade_bot/config.py`. Update exchange API keys and trading parameters there.

## 📝 License

MIT License

## 👤 Author

Created as a full-stack deployment project for an automated trading system.
