import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage';
import TicketPage from './pages/TicketPage';
import RedeemPage from './pages/RedeemPage';
import RentalPage from './pages/RentalPage';
import SlopePage from './pages/SlopePage';
import MemberPage from './pages/MemberPage';

const App: React.FC = () => {
  const [active, setActive] = useState('dashboard');
  const menuItems = [
    { key: 'dashboard', label: '📊 数据看板', path: '/' },
    { key: 'tickets', label: '🎫 雪票管理', path: '/tickets' },
    { key: 'redeem', label: '✅ 雪票核销', path: '/redeem' },
    { key: 'rentals', label: '🧳 租赁管理', path: '/rentals' },
    { key: 'slopes', label: '🏔️ 雪道管理', path: '/slopes' },
    { key: 'members', label: '👥 会员管理', path: '/members' },
  ];

  return (
    <Router>
      <div style={{ display: 'flex', minHeight: '100vh', background: '#f1f5f9' }}>
        <aside style={{
          width: 260, background: 'linear-gradient(180deg, #0f172a, #1e293b)',
          padding: '24px 0', color: '#fff',
        }}>
          <div style={{ padding: '0 24px 24px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: 20, fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>⛷️</span> 雪场管理后台
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>雪山度假滑雪场 · v1.0</div>
          </div>
          <div style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: 'rgba(255,255,255,0.05)', borderRadius: 8 }}>
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>👨‍💼</div>
              <div>
                <div style={{ fontWeight: 500 }}>系统管理员</div>
                <div style={{ fontSize: 12, color: '#94a3b8' }}>admin@ski.com</div>
              </div>
            </div>
          </div>
          <nav style={{ padding: 8 }}>
            {menuItems.map(item => (
              <Link key={item.key} to={item.path} onClick={() => setActive(item.key)}
                style={{
                  display: 'block', padding: '12px 20px', margin: '4px 8px',
                  borderRadius: 8, textDecoration: 'none',
                  background: active === item.key ? '#3b82f6' : 'transparent',
                  color: active === item.key ? '#fff' : '#cbd5e1',
                  fontWeight: active === item.key ? 500 : 400,
                  fontSize: 14,
                }}>
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main style={{ flex: 1, padding: 24 }}>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/tickets" element={<TicketPage />} />
            <Route path="/redeem" element={<RedeemPage />} />
            <Route path="/rentals" element={<RentalPage />} />
            <Route path="/slopes" element={<SlopePage />} />
            <Route path="/members" element={<MemberPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;
