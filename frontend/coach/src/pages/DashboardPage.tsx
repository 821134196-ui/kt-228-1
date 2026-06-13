import React, { useState, useEffect } from 'react';
import { coachApi } from '../api';
import dayjs from 'dayjs';

const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState({
    todayBookings: 3,
    weekBookings: 15,
    monthBookings: 48,
    totalEarnings: 18600,
    avgRating: 4.8,
    totalSessions: 156,
  });
  const [todayClasses, setTodayClasses] = useState<any[]>([]);

  useEffect(() => {
    const mockClasses = [
      { id: '1', customerName: '张三', courseType: 'intermediate', startTime: '09:00', endTime: '11:00', participants: 2, status: 'confirmed' },
      { id: '2', customerName: '李四', courseType: 'beginner', startTime: '13:00', endTime: '15:00', participants: 1, status: 'confirmed' },
      { id: '3', customerName: '王五', courseType: 'private', startTime: '15:30', endTime: '17:30', participants: 1, status: 'confirmed' },
    ];
    setTodayClasses(mockClasses);
  }, []);

  const statCards = [
    { label: '今日课程', value: stats.todayBookings, color: '#3b82f6', icon: '📅' },
    { label: '本周课程', value: stats.weekBookings, color: '#22c55e', icon: '📆' },
    { label: '本月课程', value: stats.monthBookings, color: '#f59e0b', icon: '🗓️' },
    { label: '累计收入', value: `¥${stats.totalEarnings.toLocaleString()}`, color: '#ef4444', icon: '💰' },
    { label: '平均评分', value: `⭐ ${stats.avgRating}`, color: '#8b5cf6', icon: '🌟' },
    { label: '累计课时', value: `${stats.totalSessions}节`, color: '#06b6d4', icon: '🎿' },
  ];

  const handleComplete = async (id: string) => {
    if (confirm('确认完成此课程？')) {
      setTodayClasses(todayClasses.map(c => c.id === id ? { ...c, status: 'completed' } : c));
    }
  };

  const courseTypeNames: Record<string, string> = {
    beginner: '入门课程', intermediate: '进阶课程',
    advanced: '高级课程', private: '私人教练',
  };

  return (
    <div>
      <h1 style={{ margin: '0 0 24px', color: '#0f172a' }}>👋 欢迎回来，李教练</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 16, marginBottom: 32 }}>
        {statCards.map(s => (
          <div key={s.label} style={{
            background: '#fff', borderRadius: 12, padding: 20,
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 12 }}>
              <span style={{ fontSize: 13, color: '#64748b' }}>{s.label}</span>
              <span style={{ fontSize: 24 }}>{s.icon}</span>
            </div>
            <div style={{ fontSize: 26, fontWeight: 'bold', color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{
        background: '#fff', borderRadius: 12, padding: 24,
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
      }}>
        <h2 style={{ margin: '0 0 20px', color: '#0f172a', fontSize: 18 }}>📋 今日课程</h2>
        {todayClasses.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: '#94a3b8' }}>今日暂无课程安排</div>
        ) : (
          <div>
            {todayClasses.map(c => (
              <div key={c.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: 16, background: '#f8fafc', borderRadius: 8, marginBottom: 12,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{
                    width: 60, textAlign: 'center', padding: '8px 0',
                    background: '#e0f2fe', borderRadius: 6,
                  }}>
                    <div style={{ fontSize: 16, fontWeight: 'bold', color: '#0369a1' }}>{c.startTime}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{c.endTime}</div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 500, color: '#0f172a', marginBottom: 4 }}>{c.customerName} · {c.participants}人</div>
                    <div style={{ fontSize: 13, color: '#64748b' }}>{courseTypeNames[c.courseType]}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <span style={{
                    padding: '6px 14px', borderRadius: 20, fontSize: 12,
                    background: c.status === 'completed' ? '#dcfce7' : '#dbeafe',
                    color: c.status === 'completed' ? '#166534' : '#1e40af',
                  }}>{c.status === 'completed' ? '已完成' : '待开始'}</span>
                  {c.status !== 'completed' && (
                    <button onClick={() => handleComplete(c.id)} style={{
                      padding: '6px 16px', borderRadius: 6, border: 'none', cursor: 'pointer',
                      background: '#22c55e', color: '#fff', fontSize: 13,
                    }}>完成课程</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
