import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    # Exchange Settings
    EXCHANGE_ID = 'kraken'  # e.g., 'binance', 'coinbasepro', 'kraken'
    SANDBOX_MODE = True      # Set to True for paper trading (if supported by exchange or our wrapper)
    
    # Trading Settings
    SYMBOL = 'BTC/USDT'
    TIMEFRAME = '1m'         # e.g., '1m', '5m', '1h'
    TRADE_AMOUNT = 0.001     # Amount of base currency to trade
    
    # Paper Trading Settings (Internal simulation)
    PAPER_TRADING = True
    INITIAL_BALANCE = 1000.0 # USDT
    
    # API Keys (Load from env or use empty for public data)
    API_KEY = os.getenv('EXCHANGE_API_KEY', '')
    API_SECRET = os.getenv('EXCHANGE_SECRET', '')
