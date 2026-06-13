import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import HomePage from './pages/HomePage';
import TicketPage from './pages/TicketPage';
import SlopePage from './pages/SlopePage';
import CoachPage from './pages/CoachPage';
import RentalPage from './pages/RentalPage';
import MyPage from './pages/MyPage';
import SafetyPage from './pages/SafetyPage';

const App: React.FC = () => {
  return (
    <Router>
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%)' }}>
        <header style={{
          background: 'linear-gradient(90deg, #0369a1, #0284c7)',
          padding: '16px 24px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Link to="/" style={{ color: '#fff', fontSize: 24, fontWeight: 'bold', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>⛷️</span> 雪山度假滑雪场
            </Link>
            <nav style={{ display: 'flex', gap: 24 }}>
              {[
                { to: '/', label: '首页' },
                { to: '/tickets', label: '雪票' },
                { to: '/slopes', label: '雪道' },
                { to: '/coaches', label: '教练' },
                { to: '/rentals', label: '租赁' },
                { to: '/safety', label: '安全须知' },
                { to: '/my', label: '我的' },
              ].map(item => (
                <Link key={item.to} to={item.to} style={{ color: '#e0f2fe', textDecoration: 'none', fontSize: 15, fontWeight: 500 }}>
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main style={{ maxWidth: 1200, margin: '0 auto', padding: '24px' }}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/tickets" element={<TicketPage />} />
            <Route path="/slopes" element={<SlopePage />} />
            <Route path="/coaches" element={<CoachPage />} />
            <Route path="/rentals" element={<RentalPage />} />
            <Route path="/safety" element={<SafetyPage />} />
            <Route path="/my" element={<MyPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;
