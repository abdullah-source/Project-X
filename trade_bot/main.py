import time
import sys
import os

# Ensure we can import modules from current directory
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from data_fetcher import DataFetcher
from paper_trader import PaperTrader
from strategies.rsi_strategy import RSIStrategy
from config import Config
from utils.logger import setup_logger, log_info, log_error

def main():
    logger = setup_logger()
    log_info("Starting Trading Bot...")
    log_info(f"Exchange: {Config.EXCHANGE_ID.upper()}")
    log_info(f"Symbol: {Config.SYMBOL}")
    log_info(f"Timeframe: {Config.TIMEFRAME}")
    log_info(f"Initial Balance: {Config.INITIAL_BALANCE}")

    try:
        fetcher = DataFetcher()
        trader = PaperTrader()
        strategy = RSIStrategy()
    except Exception as e:
        log_error(f"Initialization failed: {e}")
        return

    while True:
        try:
            # 1. Fetch Data
            df = fetcher.fetch_ohlcv()
            if df.empty:
                log_error("No data received. Retrying...")
                time.sleep(10)
                continue

            # 2. Analyze
            signal = strategy.analyze(df)
            current_price = df['close'].iloc[-1]
            
            # log_info(f"Price: {current_price} | Signal: {signal}")

            # 3. Execute
            if signal:
                if signal == 'BUY':
                    trader.execute_order('BUY', current_price, Config.TRADE_AMOUNT)
                elif signal == 'SELL':
                    trader.execute_order('SELL', current_price, Config.TRADE_AMOUNT)

            # Display Portfolio Status periodically? 
            # or just on trade.
            
            # Sleep to avoid rate limits
            time.sleep(5) # for demo purposes, 5s loop. Real '1m' candles update every minute.
            
        except KeyboardInterrupt:
            log_info("Stopping bot...")
            val = trader.get_portfolio_value(fetcher.get_current_price())
            log_info(f"Final Portfolio Value: {val:.2f}")
            break
        except Exception as e:
            log_error(f"Runtime error: {e}")
            time.sleep(10)

if __name__ == "__main__":
    main()
