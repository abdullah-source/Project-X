import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Play, RotateCcw, Settings, TrendingUp, TrendingDown } from 'lucide-react';
import axios from 'axios';

const Backtest = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [formData, setFormData] = useState({
    symbol: 'BTC/USDT',
    timeframe: '1m',
    limit: 500,
    initial_balance: 1000,
    rsi_period: 14,
    rsi_overbought: 70,
    rsi_oversold: 30
  });

  const runBacktest = async () => {
    setLoading(true);
    try {
      const response = await axios.post('/api/backtest/run', formData);
      setResults(response.data);
    } catch (error) {
      console.error('Backtest error:', error);
      alert('Failed to run backtest. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="backtest">
      <h2>Strategy Backtest</h2>

      <div className="backtest-container">
        <div className="config-panel">
          <h3><Settings size={20} /> Configuration</h3>

          <div className="form-group">
            <label>Symbol</label>
            <select
              value={formData.symbol}
              onChange={(e) => setFormData({...formData, symbol: e.target.value})}
            >
              <option value="BTC/USDT">BTC/USDT</option>
              <option value="ETH/USDT">ETH/USDT</option>
              <option value="SOL/USDT">SOL/USDT</option>
              <option value="BNB/USDT">BNB/USDT</option>
            </select>
          </div>

          <div className="form-group">
            <label>Timeframe</label>
            <select
              value={formData.timeframe}
              onChange={(e) => setFormData({...formData, timeframe: e.target.value})}
            >
              <option value="1m">1 Minute</option>
              <option value="5m">5 Minutes</option>
              <option value="15m">15 Minutes</option>
              <option value="1h">1 Hour</option>
            </select>
          </div>

          <div className="form-group">
            <label>Data Points</label>
            <input
              type="number"
              value={formData.limit}
              onChange={(e) => setFormData({...formData, limit: parseInt(e.target.value)})}
              min="100"
              max="1000"
            />
          </div>

          <div className="form-group">
            <label>Initial Balance ($)</label>
            <input
              type="number"
              value={formData.initial_balance}
              onChange={(e) => setFormData({...formData, initial_balance: parseFloat(e.target.value)})}
              min="100"
            />
          </div>

          <div className="strategy-params">
            <h4>RSI Parameters</h4>

            <div className="form-group">
              <label>Period</label>
              <input
                type="number"
                value={formData.rsi_period}
                onChange={(e) => setFormData({...formData, rsi_period: parseInt(e.target.value)})}
                min="2"
                max="100"
              />
            </div>

            <div className="form-group">
              <label>Overbought Level</label>
              <input
                type="number"
                value={formData.rsi_overbought}
                onChange={(e) => setFormData({...formData, rsi_overbought: parseFloat(e.target.value)})}
                min="50"
                max="100"
              />
            </div>

            <div className="form-group">
              <label>Oversold Level</label>
              <input
                type="number"
                value={formData.rsi_oversold}
                onChange={(e) => setFormData({...formData, rsi_oversold: parseFloat(e.target.value)})}
                min="0"
                max="50"
              />
            </div>
          </div>

          <button
            className="btn btn-primary run-btn"
            onClick={runBacktest}
            disabled={loading}
          >
            {loading ? (
              <><RotateCcw className="spin" size={18} /> Running...</>
            ) : (
              <><Play size={18} /> Run Backtest</>
            )}
          </button>
        </div>

        <div className="results-panel">
          {!results ? (
            <div className="placeholder">
              <TrendingUp size={64} />
              <p>Configure parameters and run a backtest to see results</p>
            </div>
          ) : (
            <>
              <div className="results-summary">
                <h3>Backtest Results</h3>
                <div className="summary-grid">
                  <div className="summary-item">
                    <span className="label">Initial Balance</span>
                    <span className="value">${results.summary.initial_balance.toFixed(2)}</span>
                  </div>
                  <div className="summary-item">
                    <span className="label">Final Balance</span>
                    <span className={`value ${results.summary.total_return_pct >= 0 ? 'positive' : 'negative'}`}>
                      ${results.summary.final_balance.toFixed(2)}
                    </span>
                  </div>
                  <div className="summary-item">
                    <span className="label">Total Return</span>
                    <span className={`value ${results.summary.total_return_pct >= 0 ? 'positive' : 'negative'}`}>
                      {results.summary.total_return_pct >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                      {results.summary.total_return_pct.toFixed(2)}%
                    </span>
                  </div>
                  <div className="summary-item">
                    <span className="label">Total Trades</span>
                    <span className="value">{results.summary.total_trades}</span>
                  </div>
                </div>
              </div>

              {results.equity_curve.length > 0 && (
                <div className="chart-section">
                  <h4>Equity Curve</h4>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={results.equity_curve}>
                      <defs>
                        <linearGradient id="colorEquity" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" tickFormatter={(time) => new Date(time).toLocaleTimeString()} />
                      <YAxis domain={['auto', 'auto']} />
                      <Tooltip
                        formatter={(value) => [`$${Number(value).toFixed(2)}`, 'Equity']}
                        labelFormatter={(label) => new Date(label).toLocaleString()}
                      />
                      <Area
                        type="monotone"
                        dataKey="equity"
                        stroke="#3b82f6"
                        fillOpacity={1}
                        fill="url(#colorEquity)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}

              {results.trades.length > 0 && (
                <div className="trades-section">
                  <h4>Trade History</h4>
                  <table className="trades-table">
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>Side</th>
                        <th>Price</th>
                        <th>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.trades.map((trade, idx) => (
                        <tr key={idx} className={trade.side.toLowerCase()}>
                          <td>{new Date(trade.time).toLocaleString()}</td>
                          <td className={`side ${trade.side.toLowerCase()}`}>{trade.side}</td>
                          <td>${trade.price.toFixed(2)}</td>
                          <td>{trade.amount.toFixed(6)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Backtest;
