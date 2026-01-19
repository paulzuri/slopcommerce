import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import ConsumerProducts from './pages/ConsumerProducts';
import AdminDashboard from './pages/AdminDashboard';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('shop');

  return (
    <Router>
      <div className="app">
        <nav className="navbar">
          <div className="nav-container">
            <Link to="/" className="nav-logo">🛍️ E-Commerce</Link>
            <div className="nav-links">
              <Link 
                to="/" 
                className={`nav-link ${currentPage === 'shop' ? 'active' : ''}`}
                onClick={() => setCurrentPage('shop')}
              >
                Shop
              </Link>
              <Link 
                to="/admin" 
                className={`nav-link ${currentPage === 'admin' ? 'active' : ''}`}
                onClick={() => setCurrentPage('admin')}
              >
                Admin
              </Link>
            </div>
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<ConsumerProducts />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
