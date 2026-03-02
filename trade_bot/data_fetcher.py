import ccxt
import pandas as pd
import time
from config import Config
from utils.logger import log_error, log_info

class DataFetcher:
    def __init__(self):
        self.exchange_id = Config.EXCHANGE_ID
        try:
            self.exchange = getattr(ccxt, self.exchange_id)()
            # Optional: Load API keys if we needed private data, but for market data public is fine
            # self.exchange.apiKey = Config.API_KEY
            # self.exchange.secret = Config.API_SECRET
        except AttributeError:
            log_error(f"Exchange {self.exchange_id} not found in ccxt.")
            raise

    def fetch_ohlcv(self, symbol=Config.SYMBOL, timeframe=Config.TIMEFRAME, limit=100):
        """
        Fetch OHLCV data and return as a Pandas DataFrame.
        """
        try:
            # log_info(f"Fetching {limit} candles for {symbol} ({timeframe})...")
            ohlcv = self.exchange.fetch_ohlcv(symbol, timeframe, limit=limit)
            
            if not ohlcv:
                return pd.DataFrame()

            df = pd.DataFrame(ohlcv, columns=['timestamp', 'open', 'high', 'low', 'close', 'volume'])
            df['timestamp'] = pd.to_datetime(df['timestamp'], unit='ms')
            return df
        except Exception as e:
            log_error(f"Error fetching data: {e}")
            return pd.DataFrame()

    def get_current_price(self, symbol=Config.SYMBOL):
        try:
            ticker = self.exchange.fetch_ticker(symbol)
            return ticker['last']
        except Exception as e:
            log_error(f"Error fetching ticker: {e}")
            return None
