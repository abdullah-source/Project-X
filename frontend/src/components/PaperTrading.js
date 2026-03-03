import React, { useState, useEffect } from 'react';
import { Play, Square, RefreshCw, Wallet, TrendingUp, Clock } from 'lucide-react';
import axios from 'axios';

const PaperTrading = () => {
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [symbol, setSymbol] = useState('BTC/USDT');
  const [loading, setLoading] = useState(false);

  const startSession = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`/api/paper-trade/start?symbol=${symbol}`);
      setActiveSession(response.data);
      fetchSessions();
    } catch (error) {
      console.error('Error starting session:', error);
      alert('Failed to start paper trading session');
    } finally {
      setLoading(false);
    }
  };

  const fetchSessions = async () => {
    try {
      const response = await axios.get('/api/paper-trade/sessions');
      setSessions(response.data.sessions);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const fetchSessionStatus = async (sessionId) => {
    try {
      const response = await axios.get(`/api/paper-trade/${sessionId}/status`);
      setActiveSession(response.data);
    } catch (error) {
      console.error('Error fetching session status:', error);
    }
  };

  useEffect(() => {
    fetchSessions();
    const interval = setInterval(() => {
      if (activeSession?.session_id) {
        fetchSessionStatus(activeSession.session_id);
      }
      fetchSessions();
    }, 5000);
    return () => clearInterval(interval);
  }, [activeSession?.session_id]);

  return (
    <div className="paper-trading">
      <h2>Paper Trading</h2>

      <div className="paper-trading-container">
        <div className="control-panel">
          <div className="panel-card">
            <h3><Wallet size={20} /> Start New Session</h3>

            <div className="form-group">
              <label>Trading Pair</label>
              <select value={symbol} onChange={(e) => setSymbol(e.target.value)}>
                <option value="BTC/USDT">BTC/USDT</option>
                <option value="ETH/USDT">ETH/USDT</option>
                <option value="SOL/USDT">SOL/USDT</option>
                <option value="BNB/USDT">BNB/USDT</option>
              </select>
            </div>

            <button
              className="btn btn-primary start-btn"
              onClick={startSession}
              disabled={loading}
            >
              {loading ? (
                <><RefreshCw className="spin" size={18} /> Starting...</>
              ) : (
                <><Play size={18} /> Start Paper Trading</>
              )}
            </button>
          </div>

          <div className="panel-card">
            <h3><Clock size={20} /> Active Sessions</h3>
            {sessions.length === 0 ? (
              <p className="no-sessions">No active sessions</p>
            ) : (
              <ul className="session-list">
                {sessions.map((session) => (
                  <li
                    key={session.session_id}
                    className={`session-item ${activeSession?.session_id === session.session_id ? 'active' : ''}`}
                    onClick={() => fetchSessionStatus(session.session_id)}
                  >
                    <div className="session-info">
                      <span className="session-symbol">{session.symbol}</span>
                      <span className={`session-status ${session.status}`}>{session.status}</span>
                    </div>
                    <span className="session-time">
                      {new Date(session.start_time).toLocaleTimeString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="session-dashboard">
          {!activeSession ? (
            <div className="placeholder">
              <TrendingUp size={64} />
              <p>Start a paper trading session to monitor live performance</p>
            </div>
          ) : (
            <>
              <div className="session-header">
                <div>
                  <h3>{activeSession.symbol}</h3>
                  <p className="session-id">Session: {activeSession.session_id}</p>
                </div>
                <span className={`status-badge ${activeSession.status}`}>
                  {activeSession.status}
                </span>
              </div>

              <div className="metrics-grid">
                <div className="metric-card">
                  <span className="metric-label">Balance</span>
                  <span className="metric-value">
                    ${activeSession.balance?.toFixed(2) || '0.00'}
                  </span>
                </div>
                <div className="metric-card">
                  <span className="metric-label">Position</span>
                  <span className="metric-value">
                    {activeSession.position?.toFixed(6) || '0.000000'}
                  </span>
                </div>
                <div className="metric-card">
                  <span className="metric-label">Trades</span>
                  <span className="metric-value">
                    {activeSession.trades?.length || 0}
                  </span>
                </div>
                <div className="metric-card">
                  <span className="metric-label">Started</span>
                  <span className="metric-value">
                    {new Date(activeSession.start_time).toLocaleTimeString()}
                  </span>
                </div>
              </div>

              {activeSession.trades && activeSession.trades.length > 0 && (
                <div className="trades-section">
                  <h4>Recent Trades</h4>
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
                      {activeSession.trades.slice(-10).reverse().map((trade, idx) => (
                        <tr key={idx} className={trade.side.toLowerCase()}>
                          <td>{new Date(trade.time).toLocaleTimeString()}</td>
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

export default PaperTrading;
