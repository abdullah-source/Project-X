import logging
import sys
from termcolor import colored

def setup_logger(name='TradeBot'):
    logger = logging.getLogger(name)
    logger.setLevel(logging.INFO)
    
    if not logger.handlers:
        handler = logging.StreamHandler(sys.stdout)
        handler.setFormatter(logging.Formatter('%(asctime)s - %(message)s', datefmt='%H:%M:%S'))
        logger.addHandler(handler)
        
    return logger

def log_trade(action, symbol, price, amount, profit=None):
    color = 'green' if action == 'BUY' else 'red'
    msg = f"[{action}] {symbol} @ {price:.2f} | Amount: {amount}"
    if profit is not None:
        p_color = 'green' if profit >= 0 else 'red'
        msg += f" | PnL: {colored(f'{profit:.2f}', p_color)}"
    
    print(colored(msg, color, attrs=['bold']))

def log_info(msg):
    print(colored(f"[INFO] {msg}", 'cyan'))

def log_warning(msg):
    print(colored(f"[WARN] {msg}", 'yellow'))

def log_error(msg):
    print(colored(f"[ERROR] {msg}", 'red'))
