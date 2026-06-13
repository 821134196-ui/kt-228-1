import React, { useState, useEffect } from 'react';
import { coachApi } from '../api';
import dayjs from 'dayjs';

const statusMap: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: '待确认', color: '#92400e', bg: '#fef3c7' },
  confirmed: { label: '已确认', color: '#1e40af', bg: '#dbeafe' },
  completed: { label: '已完成', color: '#166534', bg: '#dcfce7' },
  cancelled: { label: '已取消', color: '#991b1b', bg: '#fee2e2' },
};

const courseTypeMap: Record<string, string> = {
  beginner: '入门课程', intermediate: '进阶课程',
  advanced: '高级课程', private: '私人教练',
};

const BookingsPage: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled'>('all');
  const [bookings, setBookings] = useState<any[]>([]);

  useEffect(() => {
    const mock = [
      { id: '1', bookingNo: 'CBK202401001', customerName: '张三', customerPhone: '138****1111', courseType: 'intermediate', date: dayjs().add(1, 'day').format('YYYY-MM-DD'), startTime: '09:00', endTime: '11:00', participants: 2, status: 'confirmed', actualPrice: 600, note: '希望重点练习平行转弯', rating: undefined, feedback: undefined },
      { id: '2', bookingNo: 'CBK202401002', customerName: '李四', customerPhone: '139****2222', courseType: 'beginner', date: dayjs().add(2, 'day').format('YYYY-MM-DD'), startTime: '10:00', endTime: '12:00', participants: 3, status: 'pending', actualPrice: 450, note: '3个小孩，需要耐心', rating: undefined, feedback: undefined },
      { id: '3', bookingNo: 'CBK202401003', customerName: '王五', customerPhone: '137****3333', courseType: 'private', date: dayjs().subtract(1, 'day').format('YYYY-MM-DD'), startTime: '14:00', endTime: '16:00', participants: 1, status: 'completed', actualPrice: 800, note: '', rating: 5, feedback: '教练非常专业，讲解细致，进步很大！' },
      { id: '4', bookingNo: 'CBK202401004', customerName: '赵六', customerPhone: '136****4444', courseType: 'advanced', date: dayjs().subtract(3, 'day').format('YYYY-MM-DD'), startTime: '09:00', endTime: '11:00', participants: 1, status: 'completed', actualPrice: 700, note: '', rating: 5, feedback: '非常棒的高级课程！' },
    ];
    setBookings(mock);
  }, []);

  const filtered = filter === 'all' ? bookings : bookings.filter(b => b.status === filter);

  const handleConfirm = (id: string) => {
    if (confirm('确认此预约？')) {
      setBookings(bookings.map(b => b.id === id ? { ...b, status: 'confirmed' } : b));
    }
  };

  const handleComplete = (id: string) => {
    if (confirm('确认完成此课程？')) {
      setBookings(bookings.map(b => b.id === id ? { ...b, status: 'completed' } : b));
    }
  };

  const handleCancel = (id: string) => {
    const reason = prompt('请输入取消原因：');
    if (reason) {
      setBookings(bookings.map(b => b.id === id ? { ...b, status: 'cancelled' } : b));
    }
  };

  return (
    <div>
      <h1 style={{ margin: '0 0 24px', color: '#0f172a' }}>📅 课程管理</h1>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {[
          { key: 'all', label: '全部' },
          { key: 'pending', label: '待确认' },
          { key: 'confirmed', label: '已确认' },
          { key: 'completed', label: '已完成' },
          { key: 'cancelled', label: '已取消' },
        ].map(t => (
          <button key={t.key} onClick={() => setFilter(t.key as any)} style={{
            padding: '8px 20px', borderRadius: 8, border: 'none', cursor: 'pointer',
            background: filter === t.key ? '#3b82f6' : '#fff',
            color: filter === t.key ? '#fff' : '#475569',
            boxShadow: filter === t.key ? '0 2px 8px rgba(59,130,246,0.3)' : '0 2px 4px rgba(0,0,0,0.04)',
          }}>{t.label}</button>
        ))}
      </div>

      <div style={{
        background: '#fff', borderRadius: 12, overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ background: '#f1f5f9' }}>
            <tr>
              {['订单号', '客户信息', '课程类型', '时间', '人数', '金额', '状态', '操作'].map(h => (
                <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: 13, color: '#475569', fontWeight: 500 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(b => {
              const s = statusMap[b.status];
              return (
                <tr key={b.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '14px 16px', fontSize: 13, color: '#64748b' }}>{b.bookingNo}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontWeight: 500, color: '#0f172a' }}>{b.customerName}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{b.customerPhone}</div>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#0f172a' }}>{courseTypeMap[b.courseType]}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ color: '#0f172a' }}>{b.date}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{b.startTime} - {b.endTime}</div>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#0f172a' }}>{b.participants}人</td>
                  <td style={{ padding: '14px 16px', fontWeight: 500, color: '#dc2626' }}>¥{b.actualPrice}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ padding: '4px 12px', borderRadius: 20, fontSize: 12, background: s.bg, color: s.color }}>{s.label}</span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {b.status === 'pending' && (
                        <>
                          <button onClick={() => handleConfirm(b.id)} style={{
                            padding: '4px 12px', borderRadius: 4, border: 'none', cursor: 'pointer',
                            background: '#3b82f6', color: '#fff', fontSize: 12,
                          }}>确认</button>
                          <button onClick={() => handleCancel(b.id)} style={{
                            padding: '4px 12px', borderRadius: 4, border: 'none', cursor: 'pointer',
                            background: '#ef4444', color: '#fff', fontSize: 12,
                          }}>拒绝</button>
                        </>
                      )}
                      {b.status === 'confirmed' && (
                        <button onClick={() => handleComplete(b.id)} style={{
                          padding: '4px 12px', borderRadius: 4, border: 'none', cursor: 'pointer',
                          background: '#22c55e', color: '#fff', fontSize: 12,
                        }}>完成</button>
                      )}
                      {b.status === 'completed' && b.rating && (
                        <div style={{ fontSize: 12, color: '#f59e0b' }}>⭐{b.rating} 分</div>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={8} style={{ padding: 48, textAlign: 'center', color: '#94a3b8' }}>暂无数据</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BookingsPage;
