import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, DollarSign, Activity, BarChart3 } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = React.useState({
    totalBacktests: 0,
    activeSessions: 0,
    totalTrades: 0,
    avgReturn: 0
  });

  const mockData = [
    { name: 'Mon', value: 1000 },
    { name: 'Tue', value: 1020 },
    { name: 'Wed', value: 1015 },
    { name: 'Thu', value: 1040 },
    { name: 'Fri', value: 1055 },
    { name: 'Sat', value: 1070 },
    { name: 'Sun', value: 1085 },
  ];

  return (
    <div className="dashboard">
      <h2>Dashboard Overview</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">
            <BarChart3 size={24} />
          </div>
          <div className="stat-info">
            <p className="stat-label">Total Backtests</p>
            <p className="stat-value">{stats.totalBacktests}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <Activity size={24} />
          </div>
          <div className="stat-info">
            <p className="stat-label">Active Sessions</p>
            <p className="stat-value">{stats.activeSessions}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">
            <TrendingUp size={24} />
          </div>
          <div className="stat-info">
            <p className="stat-label">Total Trades</p>
            <p className="stat-value">{stats.totalTrades}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <DollarSign size={24} />
          </div>
          <div className="stat-info">
            <p className="stat-label">Avg Return</p>
            <p className="stat-value">{stats.avgReturn}%</p>
          </div>
        </div>
      </div>

      <div className="chart-section">
        <h3>Portfolio Performance</h3>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={mockData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="action-buttons">
          <button className="btn btn-primary">Run New Backtest</button>
          <button className="btn btn-secondary">Start Paper Trading</button>
          <button className="btn btn-secondary">View Market Data</button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
