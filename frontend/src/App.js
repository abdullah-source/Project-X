import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { TrendingUp, BarChart2, PlayCircle, Activity } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Backtest from './components/Backtest';
import PaperTrading from './components/PaperTrading';
import MarketData from './components/MarketData';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app">
        <nav className="sidebar">
          <div className="logo">
            <TrendingUp size={32} />
            <span>TradeBot</span>
          </div>
          <ul className="nav-links">
            <li>
              <NavLink to="/" end>
                <Activity size={20} />
                <span>Dashboard</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/backtest">
                <BarChart2 size={20} />
                <span>Backtest</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/paper-trading">
                <PlayCircle size={20} />
                <span>Paper Trading</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/market">
                <TrendingUp size={20} />
                <span>Market Data</span>
              </NavLink>
            </li>
          </ul>
        </nav>

        <main className="main-content">
          <header className="header">
            <h1>Automated Trading Platform</h1>
            <div className="status-indicator">
              <span className="status-dot active"></span>
              API Connected
            </div>
          </header>

          <div className="content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/backtest" element={<Backtest />} />
              <Route path="/paper-trading" element={<PaperTrading />} />
              <Route path="/market" element={<MarketData />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}

export default App;
