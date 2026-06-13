import React, { useEffect, useState } from 'react';
import { ticketApi, coachApi, rentalApi, memberApi } from '../api';
import dayjs from 'dayjs';
import { useUserStore } from '../store/user';

const levelColorMap: Record<string, string> = {
  bronze: '#cd7f32',
  silver: '#c0c0c0',
  gold: '#ffd700',
  platinum: '#e5e4e2',
  diamond: '#b9f2ff',
};

const levelNameMap: Record<string, string> = {
  bronze: '青铜',
  silver: '白银',
  gold: '黄金',
  platinum: '铂金',
  diamond: '钻石',
};

const ticketStatusMap: Record<string, { label: string; color: string }> = {
  pending_payment: { label: '待支付', color: '#f59e0b' },
  paid: { label: '已支付', color: '#3b82f6' },
  used: { label: '已使用', color: '#22c55e' },
  expired: { label: '已过期', color: '#94a3b8' },
  refunded: { label: '已退款', color: '#ef4444' },
};

const MyPage: React.FC = () => {
  const [tab, setTab] = useState<'tickets' | 'bookings' | 'rentals' | 'points'>('tickets');
  const [profile, setProfile] = useState<any>(null);
  const [tickets, setTickets] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [rentals, setRentals] = useState<any[]>([]);
  const [pointsLogs, setPointsLogs] = useState<any[]>([]);
  const { token } = useUserStore();

  useEffect(() => {
    if (!token) {
      const mockUser = {
        id: 'demo-member',
        memberNo: 'MEM202401001',
        name: '演示用户',
        phone: '138****0000',
        level: 'gold',
        points: 3680,
        totalPoints: 5680,
        balance: 1280.5,
        totalSpent: 12680,
        totalVisits: 28,
        totalSkiHours: 156,
        safetyAcknowledged: true,
        joinedAt: '2023-11-15',
      };
      setProfile(mockUser);
      loadMockData();
    } else {
      loadData();
    }
  }, [tab, token]);

  const loadData = async () => {
    try {
      const [pRes, tRes, bRes, rRes]: any[] = await Promise.all([
        memberApi.getProfile(),
        ticketApi.listMyTickets({ pageSize: 10 }),
        coachApi.listMyBookings({ pageSize: 10 }),
        rentalApi.listMyOrders({ pageSize: 10 }),
      ]);
      setProfile(pRes.data);
      setTickets(tRes.data?.list || []);
      setBookings(bRes.data?.list || []);
      setRentals(rRes.data?.list || []);
      if (pRes.data) {
        const plRes: any = await memberApi.getPointsLogs(pRes.data.id, { pageSize: 20 });
        setPointsLogs(plRes.data?.list || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const loadMockData = () => {
    setTickets([
      { id: '1', ticketCode: 'A1B2C3D4', ticketProduct: { name: '全天滑雪票' }, status: 'paid', useDate: new Date().toISOString(), actualPrice: 398, createdAt: new Date().toISOString() },
      { id: '2', ticketCode: 'E5F6G7H8', ticketProduct: { name: '夜场滑雪票' }, status: 'used', useDate: dayjs().subtract(2, 'day').toISOString(), actualPrice: 198, createdAt: dayjs().subtract(3, 'day').toISOString() },
    ]);
    setBookings([
      { id: '1', bookingNo: 'CBK202401001', Coach: { name: '张教练', level: 'L3' }, courseType: 'intermediate', date: dayjs().add(1, 'day').toISOString(), startTime: '09:00', endTime: '11:00', status: 'confirmed', actualPrice: 600 },
    ]);
    setRentals([
      { id: '1', orderNo: 'REN202401001', status: 'picked_up', rentalStart: new Date().toISOString(), rentalEnd: dayjs().add(1, 'day').toISOString(), totalAmount: 360, actualPaid: 360 },
    ]);
    setPointsLogs([
      { id: '1', type: 'earn', points: 398, description: '购买雪票', createdAt: new Date().toISOString() },
      { id: '2', type: 'earn', points: 600, description: '预约教练课程', createdAt: dayjs().subtract(1, 'day').toISOString() },
      { id: '3', type: 'spend', points: -500, description: '积分抵扣消费', createdAt: dayjs().subtract(3, 'day').toISOString() },
    ]);
  };

  return (
    <div>
      {profile && (
        <div style={{
          background: `linear-gradient(135deg, ${levelColorMap[profile.level] || '#0284c7'}, #0284c7)`,
          borderRadius: 16, padding: 32, marginBottom: 24, color: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%',
              background: 'rgba(255,255,255,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 36,
            }}>👤</div>
            <div>
              <h2 style={{ margin: '0 0 8px', fontSize: 24 }}>{profile.name}</h2>
              <div style={{ fontSize: 14, opacity: 0.9, marginBottom: 4 }}>会员编号：{profile.memberNo}</div>
              <div style={{
                display: 'inline-block', background: 'rgba(255,255,255,0.2)',
                padding: '4px 16px', borderRadius: 20, fontSize: 13,
              }}>
                {levelNameMap[profile.level] || profile.level}会员
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 48, textAlign: 'center' }}>
            <div>
              <div style={{ fontSize: 28, fontWeight: 'bold' }}>{profile.points}</div>
              <div style={{ fontSize: 13, opacity: 0.85 }}>当前积分</div>
            </div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 'bold' }}>¥{profile.balance}</div>
              <div style={{ fontSize: 13, opacity: 0.85 }}>储值余额</div>
            </div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 'bold' }}>{profile.totalVisits}</div>
              <div style={{ fontSize: 13, opacity: 0.85 }}>累计滑雪次数</div>
            </div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 'bold' }}>{profile.totalSkiHours}h</div>
              <div style={{ fontSize: 13, opacity: 0.85 }}>累计滑雪时长</div>
            </div>
          </div>
        </div>
      )}

      <div style={{
        background: '#fff', borderRadius: 12, padding: 4, marginBottom: 24,
        display: 'flex', gap: 4, boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
      }}>
        {[
          { key: 'tickets', label: '我的雪票' },
          { key: 'bookings', label: '教练预约' },
          { key: 'rentals', label: '租赁订单' },
          { key: 'points', label: '积分明细' },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key as any)} style={{
            flex: 1, padding: '14px 0', borderRadius: 8, border: 'none', cursor: 'pointer',
            background: tab === t.key ? '#0284c7' : 'transparent',
            color: tab === t.key ? '#fff' : '#475569',
            fontSize: 15, fontWeight: 500,
          }}>{t.label}</button>
        ))}
      </div>

      <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        {tab === 'tickets' && (
          <div>
            {tickets.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0', color: '#94a3b8' }}>暂无雪票记录</div>
            ) : (
              tickets.map((t: any) => {
                const status = ticketStatusMap[t.status] || { label: t.status, color: '#64748b' };
                return (
                  <div key={t.id} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: 16, borderBottom: '1px solid #f1f5f9',
                  }}>
                    <div>
                      <div style={{ fontWeight: 500, color: '#1e293b', marginBottom: 4 }}>
                        {t.ticketProduct?.name || '雪票'}
                      </div>
                      <div style={{ fontSize: 13, color: '#64748b' }}>
                        票号：{t.ticketCode} · 使用日期：{dayjs(t.useDate).format('YYYY-MM-DD')}
                      </div>
                      <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                        购买时间：{dayjs(t.createdAt).format('YYYY-MM-DD HH:mm')}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 18, fontWeight: 'bold', color: '#dc2626', marginBottom: 4 }}>¥{t.actualPrice}</div>
                      <span style={{
                        background: `${status.color}15`, color: status.color,
                        padding: '4px 12px', borderRadius: 20, fontSize: 12,
                      }}>{status.label}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === 'bookings' && (
          <div>
            {bookings.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0', color: '#94a3b8' }}>暂无预约记录</div>
            ) : (
              bookings.map((b: any) => (
                <div key={b.id} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: 16, borderBottom: '1px solid #f1f5f9',
                }}>
                  <div>
                    <div style={{ fontWeight: 500, color: '#1e293b', marginBottom: 4 }}>
                      {b.Coach?.name || '教练'} · {b.Coach?.level}级
                    </div>
                    <div style={{ fontSize: 13, color: '#64748b' }}>
                      {b.courseType === 'beginner' ? '入门课' : b.courseType === 'intermediate' ? '进阶课' : b.courseType === 'advanced' ? '高级课' : '私教课'}
                      {' · '}{dayjs(b.date).format('YYYY-MM-DD')} {b.startTime}-{b.endTime}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 18, fontWeight: 'bold', color: '#dc2626', marginBottom: 4 }}>¥{b.actualPrice}</div>
                    <span style={{
                      background: b.status === 'confirmed' ? '#dcfce7' : '#fef3c7',
                      color: b.status === 'confirmed' ? '#166534' : '#92400e',
                      padding: '4px 12px', borderRadius: 20, fontSize: 12,
                    }}>{b.status === 'confirmed' ? '已确认' : b.status}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'rentals' && (
          <div>
            {rentals.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0', color: '#94a3b8' }}>暂无租赁记录</div>
            ) : (
              rentals.map((r: any) => (
                <div key={r.id} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: 16, borderBottom: '1px solid #f1f5f9',
                }}>
                  <div>
                    <div style={{ fontWeight: 500, color: '#1e293b', marginBottom: 4 }}>
                      订单号：{r.orderNo}
                    </div>
                    <div style={{ fontSize: 13, color: '#64748b' }}>
                      {dayjs(r.rentalStart).format('YYYY-MM-DD')} 至 {dayjs(r.rentalEnd).format('YYYY-MM-DD')}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 18, fontWeight: 'bold', color: '#dc2626', marginBottom: 4 }}>¥{r.actualPaid || r.totalAmount}</div>
                    <span style={{
                      background: r.status === 'returned' ? '#dcfce7' : r.status === 'picked_up' ? '#dbeafe' : '#fef3c7',
                      color: r.status === 'returned' ? '#166534' : r.status === 'picked_up' ? '#1e40af' : '#92400e',
                      padding: '4px 12px', borderRadius: 20, fontSize: 12,
                    }}>{r.status === 'returned' ? '已归还' : r.status === 'picked_up' ? '使用中' : r.status}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'points' && (
          <div>
            {pointsLogs.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0', color: '#94a3b8' }}>暂无积分记录</div>
            ) : (
              pointsLogs.map((p: any) => (
                <div key={p.id} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: 16, borderBottom: '1px solid #f1f5f9',
                }}>
                  <div>
                    <div style={{ fontWeight: 500, color: '#1e293b', marginBottom: 4 }}>{p.description}</div>
                    <div style={{ fontSize: 13, color: '#64748b' }}>{dayjs(p.createdAt).format('YYYY-MM-DD HH:mm')}</div>
                  </div>
                  <div style={{
                    fontSize: 20, fontWeight: 'bold',
                    color: p.points >= 0 ? '#16a34a' : '#dc2626',
                  }}>
                    {p.points >= 0 ? '+' : ''}{p.points}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyPage;
