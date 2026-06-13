import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage';
import BookingsPage from './pages/BookingsPage';
import SchedulePage from './pages/SchedulePage';

const App: React.FC = () => {
  const [active, setActive] = useState('dashboard');
  const menuItems = [
    { key: 'dashboard', label: '📊 工作总览', path: '/' },
    { key: 'bookings', label: '📅 课程管理', path: '/bookings' },
    { key: 'schedule', label: '⏰ 档期设置', path: '/schedule' },
  ];

  return (
    <Router>
      <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc' }}>
        <aside style={{
          width: 240, background: 'linear-gradient(180deg, #1e3a5f, #0f2744)',
          padding: '24px 0', color: '#fff',
        }}>
          <div style={{ padding: '0 24px 24px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: 20, fontWeight: 'bold' }}>⛷️ 教练工作台</div>
            <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>雪山度假滑雪场</div>
          </div>
          <div style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: 'rgba(255,255,255,0.1)', borderRadius: 8 }}>
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#38bdf8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>👨‍🏫</div>
              <div>
                <div style={{ fontWeight: 500 }}>李教练</div>
                <div style={{ fontSize: 12, color: '#94a3b8' }}>等级 L3</div>
              </div>
            </div>
          </div>
          <nav style={{ padding: 8 }}>
            {menuItems.map(item => (
              <Link key={item.key} to={item.path} onClick={() => setActive(item.key)}
                style={{
                  display: 'block', padding: '12px 24px', margin: '4px 8px',
                  borderRadius: 8, textDecoration: 'none',
                  background: active === item.key ? '#38bdf8' : 'transparent',
                  color: active === item.key ? '#fff' : '#cbd5e1',
                  fontWeight: active === item.key ? 500 : 400,
                }}>
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main style={{ flex: 1, padding: 24 }}>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/bookings" element={<BookingsPage />} />
            <Route path="/schedule" element={<SchedulePage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;
