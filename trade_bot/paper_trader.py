from config import Config
from utils.logger import log_trade, log_info

class PaperTrader:
    def __init__(self):
        self.balance = Config.INITIAL_BALANCE
        self.symbol = Config.SYMBOL
        self.position = 0.0 # Amount of asset held
        self.entry_price = 0.0
        self.trades = []

    def execute_order(self, side, price, amount):
        """
        Simulate an order execution.
        side: 'BUY' or 'SELL'
        """
        cost = price * amount
        
        if side == 'BUY':
            if cost > self.balance:
                # log_info("Insufficient balance for BUY")
                return False
            
            self.balance -= cost
            self.position += amount
            self.entry_price = price # Simplified average cost for single trade
            log_trade('BUY', self.symbol, price, amount)
            self.trades.append({'side': 'BUY', 'price': price, 'amount': amount})
            return True
            
        elif side == 'SELL':
            if amount > self.position:
                # log_info("Insufficient position for SELL")
                return False
                
            self.balance += cost
            self.position -= amount
            
            # Calculate PnL
            profit = (price - self.entry_price) * amount
            log_trade('SELL', self.symbol, price, amount, profit=profit)
            self.trades.append({'side': 'SELL', 'price': price, 'amount': amount, 'profit': profit})
            return True
            
        return False

    def get_portfolio_value(self, current_price):
        return self.balance + (self.position * current_price)
