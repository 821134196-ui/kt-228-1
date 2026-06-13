import React, { useState, useEffect } from 'react';
import { analyticsApi } from '../api';
import dayjs from 'dayjs';

const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<any>({
    today: { ticketsSold: 128, ticketsRedeemed: 95, ticketRevenue: 38600, bookings: 24, rentalOrders: 56, visitors: 95 },
    revenue: { today: 38600, week: 245800, month: 986500 },
    slope: { total: 12, open: 10 },
    member: { total: 2568, active: 2145, newToday: 8 },
  });
  const [trend, setTrend] = useState<any[]>([]);
  const [revenueBreakdown, setRevenueBreakdown] = useState<any[]>([]);
  const [coachUtil, setCoachUtil] = useState<any[]>([]);

  useEffect(() => {
    const mockTrend = Array.from({ length: 7 }, (_, i) => ({
      date: dayjs().subtract(6 - i, 'day').format('MM-DD'),
      sold: Math.floor(Math.random() * 80) + 50,
      revenue: Math.floor(Math.random() * 30000) + 15000,
    }));
    setTrend(mockTrend);

    setRevenueBreakdown([
      { category: '雪票收入', revenue: 486500, percentage: 52 },
      { category: '租赁收入', revenue: 286000, percentage: 30 },
      { category: '教练课程', revenue: 168200, percentage: 18 },
    ]);

    setCoachUtil([
      { coachId: '1', coachName: '张教练', utilization: 92, totalHours: 56, bookedHours: 51.5 },
      { coachId: '2', coachName: '李教练', utilization: 85, totalHours: 56, bookedHours: 47.5 },
      { coachId: '3', coachName: '王教练', utilization: 78, totalHours: 56, bookedHours: 43.5 },
      { coachId: '4', coachName: '赵教练', utilization: 65, totalHours: 40, bookedHours: 26 },
    ]);
  }, []);

  const maxSold = Math.max(...trend.map(t => t.sold), 1);

  return (
    <div>
      <h1 style={{ margin: '0 0 24px', color: '#0f172a', fontSize: 24 }}>📊 数据看板</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: '今日售票', value: stats.today.ticketsSold, unit: '张', color: '#3b82f6', icon: '🎫' },
          { label: '今日入园', value: stats.today.visitors, unit: '人', color: '#22c55e', icon: '👥' },
          { label: '今日收入', value: `¥${stats.revenue.today.toLocaleString()}`, unit: '', color: '#ef4444', icon: '💰' },
          { label: '课程预约', value: stats.today.bookings, unit: '节', color: '#8b5cf6', icon: '📅' },
          { label: '租赁订单', value: stats.today.rentalOrders, unit: '单', color: '#f59e0b', icon: '🧳' },
          { label: '今日新增会员', value: stats.member.newToday, unit: '人', color: '#06b6d4', icon: '⭐' },
        ].map(s => (
          <div key={s.label} style={{
            background: '#fff', borderRadius: 12, padding: 20,
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 12 }}>
              <span style={{ fontSize: 13, color: '#64748b' }}>{s.label}</span>
              <span style={{ fontSize: 20 }}>{s.icon}</span>
            </div>
            <div style={{ fontSize: 26, fontWeight: 'bold', color: s.color }}>{s.value}<span style={{ fontSize: 14, fontWeight: 'normal', color: '#94a3b8', marginLeft: 4 }}>{s.unit}</span></div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24, marginBottom: 24 }}>
        <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h3 style={{ margin: '0 0 20px', color: '#0f172a', fontSize: 16 }}>📈 近7日售票趋势</h3>
          <div style={{ height: 200, display: 'flex', alignItems: 'flex-end', gap: 16 }}>
            {trend.map((t, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: '100%', background: 'linear-gradient(180deg, #3b82f6, #60a5fa)',
                  height: `${(t.sold / maxSold) * 100}%`, borderRadius: '6px 6px 0 0',
                  display: 'flex', justifyContent: 'center', alignItems: 'flex-start',
                  paddingTop: 4, color: '#fff', fontSize: 11, fontWeight: 500,
                  minHeight: 20,
                }}>{t.sold}</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>{t.date}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h3 style={{ margin: '0 0 20px', color: '#0f172a', fontSize: 16 }}>💰 收入构成</h3>
          {revenueBreakdown.map((r, i) => {
            const colors = ['#3b82f6', '#22c55e', '#f59e0b'];
            return (
              <div key={r.category} style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 13, color: '#475569' }}>{r.category}</span>
                  <span style={{ fontSize: 13, fontWeight: 500, color: '#0f172a' }}>¥{r.revenue.toLocaleString()} ({r.percentage}%)</span>
                </div>
                <div style={{ height: 8, background: '#e2e8f0', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${r.percentage}%`, background: colors[i], borderRadius: 4 }} />
                </div>
              </div>
            );
          })}
          <div style={{ marginTop: 20, padding: 16, background: '#f8fafc', borderRadius: 8 }}>
            <div style={{ fontSize: 13, color: '#64748b', marginBottom: 4 }}>累计收入（本月）</div>
            <div style={{ fontSize: 28, fontWeight: 'bold', color: '#dc2626' }}>¥{stats.revenue.month.toLocaleString()}</div>
          </div>
        </div>
      </div>

      <div style={{
        background: '#fff', borderRadius: 12, padding: 24,
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
      }}>
        <h3 style={{ margin: '0 0 20px', color: '#0f172a', fontSize: 16 }}>👨‍🏫 教练利用率（近7日）</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
              {['教练', '利用率', '预订时长/总时长'].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 13, color: '#64748b', fontWeight: 500 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {coachUtil.map(c => (
              <tr key={c.coachId} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '14px 16px', fontWeight: 500, color: '#0f172a' }}>{c.coachName}</td>
                <td style={{ padding: '14px 16px', width: 200 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ flex: 1, height: 8, background: '#e2e8f0', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', width: `${c.utilization}%`, borderRadius: 4,
                        background: c.utilization > 80 ? '#22c55e' : c.utilization > 60 ? '#f59e0b' : '#ef4444',
                      }} />
                    </div>
                    <span style={{
                      fontSize: 13, fontWeight: 500, minWidth: 42,
                      color: c.utilization > 80 ? '#16a34a' : c.utilization > 60 ? '#d97706' : '#dc2626',
                    }}>{c.utilization}%</span>
                  </div>
                </td>
                <td style={{ padding: '14px 16px', color: '#64748b', fontSize: 13 }}>{c.bookedHours}h / {c.totalHours}h</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DashboardPage;
