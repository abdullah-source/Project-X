import pandas as pd
from utils.logger import log_info

class RSIStrategy:
    def __init__(self, rsi_period=14, oversold=30, overbought=70):
        self.rsi_period = rsi_period
        self.oversold = oversold
        self.overbought = overbought

    def calculate_rsi(self, data, window=14):
        delta = data.diff()
        gain = (delta.where(delta > 0, 0)).fillna(0)
        loss = (-delta.where(delta < 0, 0)).fillna(0)

        # Wilder's Smoothing
        avg_gain = gain.ewm(alpha=1/window, min_periods=window, adjust=False).mean()
        avg_loss = loss.ewm(alpha=1/window, min_periods=window, adjust=False).mean()

        rs = avg_gain / avg_loss
        rsi = 100 - (100 / (1 + rs))
        return rsi

    def analyze(self, df):
        """
        Analyze the DataFrame and return a signal: 'BUY', 'SELL', or None.
        """
        if df.empty or len(df) < self.rsi_period:
            return None

        # Calculate RSI manually
        df['RSI'] = self.calculate_rsi(df['close'], self.rsi_period)
        
        current_rsi = df['RSI'].iloc[-1]
        
        # log_info(f"Current RSI: {current_rsi:.2f}")

        if pd.isna(current_rsi):
            return None

        if current_rsi < self.oversold:
            return 'BUY'
        elif current_rsi > self.overbought:
            return 'SELL'
            
        return None
