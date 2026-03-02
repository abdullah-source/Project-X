import sys
import os
sys.path.append(os.path.join(os.getcwd(), 'trade_bot'))

import pandas as pd
from trade_bot.data_fetcher import DataFetcher
from trade_bot.strategies.rsi_strategy import RSIStrategy
from trade_bot.config import Config

def run_backtest():
    print("Fetching historical data for backtest...")
    fetcher = DataFetcher()
    # Fetch more data for a better sample
    df = fetcher.fetch_ohlcv(limit=500) 
    
    if df.empty:
        print("No data fetched.")
        return

    strategy = RSIStrategy()
    
    balance = 1000.0
    position = 0.0
    trades = []
    
    print(f"Running backtest on {len(df)} candles...")
    
    for i in range(len(df)):
        # Simulate walking through time
        if i < 20: continue
        
        subset = df.iloc[:i+1].copy()
        current_price = subset['close'].iloc[-1]
        
        signal = strategy.analyze(subset)
        
        if signal == 'BUY' and balance > 0:
            # All in for simple stat check
            amount = balance / current_price
            position = amount
            balance = 0
            trades.append({'side': 'BUY', 'price': current_price, 'time': subset.timestamp.iloc[-1]})
            
        elif signal == 'SELL' and position > 0:
            balance = position * current_price
            position = 0
            trades.append({'side': 'SELL', 'price': current_price, 'time': subset.timestamp.iloc[-1]})

    # Final value
    final_price = df['close'].iloc[-1]
    if position > 0:
        balance = position * final_price
        
    print(f"Initial Balance: $1000.00")
    print(f"Final Balance: ${balance:.2f}")
    print(f"Total Trades: {len(trades)}")
    return_pct = ((balance - 1000) / 1000) * 100
    print(f"Return: {return_pct:.2f}%")

if __name__ == "__main__":
    run_backtest()
