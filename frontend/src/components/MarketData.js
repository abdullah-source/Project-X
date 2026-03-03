import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Candlestick, BarChart, Bar } from 'recharts';
import { RefreshCw, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import axios from 'axios';

const MarketData = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [symbol, setSymbol] = useState('BTC/USDT');
  const [timeframe, setTimeframe] = useState('1m');
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`/api/market/data?symbol=${symbol}&timeframe=${timeframe}&limit=100`);
      setData(response.data.data);
    } catch (err) {
      setError('Failed to fetch market data. Ensure the backend is running.');
      console.error('Error fetching market data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [symbol, timeframe]);

  const latestPrice = data.length > 0 ? data[data.length - 1].close : 0;
  const previousPrice = data.length > 1 ? data[data.length - 2].close : latestPrice;
  const priceChange = latestPrice - previousPrice;
  const priceChangePct = previousPrice > 0 ? (priceChange / previousPrice) * 100 : 0;

  return (
    <div className="market-data">
      <h2>Market Data</h2>

      <div className="market-controls">
        <div className="control-group">
          <label>Symbol</label>
          <select value={symbol} onChange={(e) => setSymbol(e.target.value)}>
            <option value="BTC/USDT">BTC/USDT</option>
            <option value="ETH/USDT">ETH/USDT</option>
            <option value="SOL/USDT">SOL/USDT</option>
            <option value="BNB/USDT">BNB/USDT</option>
          </select>
        </div>

        <div className="control-group">
          <label>Timeframe</label>
          <select value={timeframe} onChange={(e) => setTimeframe(e.target.value)}>
            <option value="1m">1 Minute</option>
            <option value="5m">5 Minutes</option>
            <option value="15m">15 Minutes</option>
            <option value="1h">1 Hour</option>
          </select>
        </div>

        <button
          className="btn btn-secondary refresh-btn"
          onClick={fetchData}
          disabled={loading}
        >
          <RefreshCw size={18} className={loading ? 'spin' : ''} />
          Refresh
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="price-header">
        <div className="current-price">
          <span className="price">${latestPrice.toFixed(2)}</span>
          <span className={`change ${priceChange >= 0 ? 'positive' : 'negative'}`}>
            {priceChange >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)} ({priceChangePct.toFixed(2)}%)
          </span>
        </div>
        <div className="price-stats">
          <div className="stat">
            <span className="label">High</span>
            <span className="value">${data.length > 0 ? Math.max(...data.map(d => d.high)).toFixed(2) : '0.00'}</span>
          </div>
          <div className="stat">
            <span className="label">Low</span>
            <span className="value">${data.length > 0 ? Math.min(...data.map(d => d.low)).toFixed(2) : '0.00'}</span>
          </div>
          <div className="stat">
            <span className="label">Volume</span>
            <span className="value">
              {data.length > 0 ? (data[data.length - 1].volume / 1000000).toFixed(2) : '0.00'}M
            </span>
          </div>
        </div>
      </div>

      <div className="chart-container">
        <h3>Price Chart</h3>
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="timestamp"
                tickFormatter={(ts) => new Date(ts).toLocaleTimeString()}
              />
              <YAxis domain={['auto', 'auto']} />
              <Tooltip
                labelFormatter={(label) => new Date(label).toLocaleString()}
                formatter={(value, name) => [Number(value).toFixed(2), name]}
              />
              <Line
                type="monotone"
                dataKey="close"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={false}
                name="Price"
              />
              <Line
                type="monotone"
                dataKey="high"
                stroke="#10b981"
                strokeWidth={1}
                dot={false}
                strokeDasharray="5 5"
                name="High"
              />
              <Line
                type="monotone"
                dataKey="low"
                stroke="#ef4444"
                strokeWidth={1}
                dot={false}
                strokeDasharray="5 5"
                name="Low"
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="chart-placeholder">
            <Activity size={64} />
            <p>No data available</p>
          </div>
        )}
      </div>

      <div className="chart-container volume-chart">
        <h3>Volume</h3>
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="timestamp"
                tickFormatter={(ts) => new Date(ts).toLocaleTimeString()}
              />
              <YAxis />
              <Tooltip
                labelFormatter={(label) => new Date(label).toLocaleString()}
                formatter={(value) => [Number(value).toFixed(2), 'Volume']}
              />
              <Bar dataKey="volume" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        ) : null}
      </div>
    </div>
  );
};

export default MarketData;
