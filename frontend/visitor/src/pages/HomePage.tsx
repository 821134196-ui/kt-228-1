import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { slopeApi, ticketApi, coachApi } from '../api';

const HomePage: React.FC = () => {
  const [slopeStats, setSlopeStats] = useState<any>(null);
  const [tickets, setTickets] = useState<any[]>([]);
  const [coaches, setCoaches] = useState<any[]>([]);

  useEffect(() => {
    slopeApi.stats().then(r => setSlopeStats(r.data));
    ticketApi.listProducts({ isActive: true, pageSize: 3 }).then(r => setTickets(r.data?.list || []));
    coachApi.list({ status: 'active', pageSize: 4 }).then(r => setCoaches(r.data?.list || []));
  }, []);

  return (
    <div>
      <div style={{
        background: 'linear-gradient(135deg, #0ea5e9, #38bdf8, #7dd3fc)',
        borderRadius: 16,
        padding: 48,
        marginBottom: 32,
        color: '#fff',
        textAlign: 'center',
      }}>
        <h1 style={{ fontSize: 42, margin: '0 0 16px', textShadow: '0 2px 8px rgba(0,0,0,0.2)' }}>
          ❄️ 雪山度假滑雪场 ❄️
        </h1>
        <p style={{ fontSize: 18, opacity: 0.95, margin: '0 0 24px' }}>
          顶级雪道 · 专业教练 · 极致滑雪体验
        </p>
        {slopeStats && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 48 }}>
            <div><div style={{ fontSize: 36, fontWeight: 'bold' }}>{slopeStats.open}/{slopeStats.total}</div><div>开放雪道</div></div>
            <div><div style={{ fontSize: 36, fontWeight: 'bold' }}>{coaches.length}+</div><div>专业教练</div></div>
            <div><div style={{ fontSize: 36, fontWeight: 'bold' }}>{tickets.length}</div><div>热门票种</div></div>
          </div>
        )}
      </div>

      <h2 style={{ margin: '0 0 20px', color: '#0c4a6e' }}>🎫 热门雪票</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 32 }}>
        {tickets.map((t: any) => (
          <div key={t.id} style={{
            background: '#fff',
            borderRadius: 12,
            padding: 24,
            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 12 }}>
              <h3 style={{ margin: 0, color: '#0c4a6e' }}>{t.name}</h3>
              <span style={{
                background: t.type === 'day' ? '#dcfce7' : t.type === 'night' ? '#e0e7ff' : '#fef3c7',
                padding: '4px 12px',
                borderRadius: 20,
                fontSize: 12,
                color: t.type === 'day' ? '#166534' : t.type === 'night' ? '#3730a3' : '#92400e',
              }}>
                {t.type === 'day' ? '日票' : t.type === 'night' ? '夜票' : '季卡'}
              </span>
            </div>
            <p style={{ color: '#64748b', fontSize: 14, margin: '0 0 16px' }}>{t.description}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: 28, fontWeight: 'bold', color: '#dc2626' }}>¥{t.basePrice}</span>
                <span style={{ color: '#94a3b8', fontSize: 13 }}> 起</span>
              </div>
              <Link to="/tickets" style={{
                background: '#0284c7',
                color: '#fff',
                padding: '8px 20px',
                borderRadius: 8,
                textDecoration: 'none',
                fontSize: 14,
              }}>立即购买</Link>
            </div>
          </div>
        ))}
      </div>

      <h2 style={{ margin: '0 0 20px', color: '#0c4a6e' }}>🎿 金牌教练</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
        {coaches.map((c: any) => (
          <div key={c.id} style={{
            background: '#fff',
            borderRadius: 12,
            padding: 20,
            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            textAlign: 'center',
          }}>
            <div style={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #38bdf8, #0ea5e9)',
              margin: '0 auto 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 32,
            }}>👨‍🏫</div>
            <h3 style={{ margin: '0 0 4px', color: '#0c4a6e' }}>{c.name}</h3>
            <div style={{ fontSize: 13, color: '#0284c7', marginBottom: 8 }}>等级 {c.level}</div>
            <div style={{ fontSize: 13, color: '#f59e0b', marginBottom: 4 }}>⭐ {c.rating} · {c.totalSessions}节课</div>
            <div style={{ fontSize: 14, color: '#dc2626', fontWeight: 500 }}>¥{c.hourlyRate}/小时</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HomePage;
