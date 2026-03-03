"""
FastAPI Backend for Trade Bot Web Application
"""
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import asyncio
import json
from datetime import datetime
import sys
import os

# Add project root to path
project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, project_root)
sys.path.insert(0, os.path.join(project_root, 'trade_bot'))

# Now import trade_bot modules
import ccxt
import pandas as pd
import numpy as np

app = FastAPI(
    title="Trade Bot API",
    description="Automated Cryptocurrency Trading & Research API",
    version="1.0.0"
)

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Store active trading sessions
active_sessions: Dict[str, Any] = {}

class BacktestRequest(BaseModel):
    symbol: str = "BTC/USDT"
    timeframe: str = "1m"
    limit: int = 500
    initial_balance: float = 1000.0
    rsi_period: int = 14
    rsi_overbought: float = 70.0
    rsi_oversold: float = 30.0

class TradeSession(BaseModel):
    session_id: str
    symbol: str
    status: str
    start_time: datetime
    balance: float
    position: float

def calculate_rsi(data, window=14):
    """Calculate RSI technical indicator"""
    delta = data.diff()
    gain = (delta.where(delta > 0, 0)).fillna(0)
    loss = (-delta.where(delta < 0, 0)).fillna(0)

    avg_gain = gain.ewm(alpha=1/window, min_periods=window, adjust=False).mean()
    avg_loss = loss.ewm(alpha=1/window, min_periods=window, adjust=False).mean()

    rs = avg_gain / avg_loss
    return 100 - (100 / (1 + rs))

def fetch_ohlcv(symbol="BTC/USDT", timeframe="1m", limit=100):
    """Fetch OHLCV data from exchange"""
    try:
        exchange = ccxt.kraken()
        ohlcv = exchange.fetch_ohlcv(symbol, timeframe, limit=limit)

        if not ohlcv:
            return pd.DataFrame()

        df = pd.DataFrame(ohlcv, columns=['timestamp', 'open', 'high', 'low', 'close', 'volume'])
        df['timestamp'] = pd.to_datetime(df['timestamp'], unit='ms')
        df.set_index('timestamp', inplace=True)
        return df
    except Exception as e:
        print(f"Error fetching data: {e}")
        return pd.DataFrame()

@app.get("/")
async def root():
    return {"message": "Trade Bot API", "status": "running", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

@app.get("/api/market/data")
async def get_market_data(symbol: str = "BTC/USDT", timeframe: str = "1m", limit: int = 100):
    """Fetch OHLCV market data"""
    try:
        df = fetch_ohlcv(symbol=symbol, timeframe=timeframe, limit=limit)

        if df.empty:
            raise HTTPException(status_code=404, detail="No data found")

        # Convert DataFrame to JSON
        data = df.reset_index().to_dict(orient='records')
        return {
            "symbol": symbol,
            "timeframe": timeframe,
            "data": data,
            "count": len(data)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/backtest/run")
async def run_backtest(request: BacktestRequest):
    """Run a backtest simulation"""
    try:
        df = fetch_ohlcv(
            symbol=request.symbol,
            timeframe=request.timeframe,
            limit=request.limit
        )

        if df.empty:
            raise HTTPException(status_code=404, detail="No data fetched")

        # Calculate RSI
        df['rsi'] = calculate_rsi(df['close'], request.rsi_period)

        balance = request.initial_balance
        position = 0.0
        trades = []
        equity_curve = []

        for i in range(len(df)):
            if i < request.rsi_period:
                continue

            row = df.iloc[i]
            current_price = row['close']
            rsi = row['rsi']
            timestamp = df.index[i]

            # Generate signal
            signal = None
            if rsi < request.rsi_oversold and balance > 0:
                signal = 'BUY'
            elif rsi > request.rsi_overbought and position > 0:
                signal = 'SELL'

            if signal == 'BUY' and balance > 0:
                amount = balance / current_price
                position = amount
                balance = 0
                trades.append({
                    'side': 'BUY',
                    'price': float(current_price),
                    'time': str(timestamp),
                    'amount': float(amount)
                })
            elif signal == 'SELL' and position > 0:
                balance = position * current_price
                position = 0
                trades.append({
                    'side': 'SELL',
                    'price': float(current_price),
                    'time': str(timestamp),
                    'amount': float(position)
                })

            # Track equity
            current_equity = balance + (position * current_price)
            equity_curve.append({
                'time': str(timestamp),
                'equity': float(current_equity),
                'price': float(current_price)
            })

        # Final calculations
        final_price = df['close'].iloc[-1]
        if position > 0:
            balance = position * final_price

        total_return = ((balance - request.initial_balance) / request.initial_balance) * 100

        return {
            "success": True,
            "summary": {
                "initial_balance": request.initial_balance,
                "final_balance": float(balance),
                "total_return_pct": float(total_return),
                "total_trades": len(trades),
                "winning_trades": len([t for t in trades if t['side'] == 'SELL']),
                "symbol": request.symbol,
                "periods_analyzed": len(df)
            },
            "trades": trades,
            "equity_curve": equity_curve
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/paper-trade/start")
async def start_paper_trading(symbol: str = "BTC/USDT"):
    """Start a paper trading session"""
    session_id = f"session_{datetime.now().strftime('%Y%m%d_%H%M%S')}"

    active_sessions[session_id] = {
        "session_id": session_id,
        "symbol": symbol,
        "status": "running",
        "start_time": datetime.now(),
        "balance": 1000.0,
        "position": 0.0,
        "trades": [],
        "balance_history": []
    }

    return {
        "session_id": session_id,
        "symbol": symbol,
        "status": "running",
        "message": f"Paper trading session started for {symbol}"
    }

@app.get("/api/paper-trade/{session_id}/status")
async def get_session_status(session_id: str):
    """Get paper trading session status"""
    if session_id not in active_sessions:
        raise HTTPException(status_code=404, detail="Session not found")

    session = active_sessions[session_id]

    return {
        "session_id": session_id,
        "status": session["status"],
        "symbol": session["symbol"],
        "start_time": session["start_time"].isoformat(),
        "balance": session["balance"],
        "position": session["position"],
        "trades": session["trades"]
    }

@app.get("/api/paper-trade/sessions")
async def list_sessions():
    """List all active paper trading sessions"""
    return {
        "sessions": [
            {
                "session_id": sid,
                "symbol": s["symbol"],
                "status": s["status"],
                "start_time": s["start_time"].isoformat()
            }
            for sid, s in active_sessions.items()
        ]
    }

@app.get("/api/strategies")
async def get_strategies():
    """Get available trading strategies"""
    return {
        "strategies": [
            {
                "id": "rsi",
                "name": "RSI Strategy",
                "description": "Relative Strength Index based momentum strategy",
                "parameters": {
                    "period": {"type": "int", "default": 14, "min": 2, "max": 100},
                    "overbought": {"type": "float", "default": 70.0, "min": 50, "max": 100},
                    "oversold": {"type": "float", "default": 30.0, "min": 0, "max": 50}
                }
            }
        ]
    }

@app.get("/api/market/symbols")
async def get_available_symbols():
    """Get available trading pairs"""
    return {
        "symbols": [
            {"symbol": "BTC/USDT", "name": "Bitcoin / Tether", "category": "crypto"},
            {"symbol": "ETH/USDT", "name": "Ethereum / Tether", "category": "crypto"},
            {"symbol": "SOL/USDT", "name": "Solana / Tether", "category": "crypto"},
            {"symbol": "BNB/USDT", "name": "Binance Coin / Tether", "category": "crypto"}
        ]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
