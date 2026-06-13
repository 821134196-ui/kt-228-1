import React, { useState, useEffect } from 'react';
import dayjs from 'dayjs';

const categoryMap: Record<string, string> = {
  ski: '双板', snowboard: '单板', boots: '雪鞋', helmet: '头盔',
  goggles: '雪镜', gloves: '手套', clothing: '雪服',
};

const statusMap: Record<string, { label: string; color: string; bg: string }> = {
  available: { label: '在库', color: '#166534', bg: '#dcfce7' },
  rented: { label: '已租', color: '#1e40af', bg: '#dbeafe' },
  maintenance: { label: '维护', color: '#92400e', bg: '#fef3c7' },
  damaged: { label: '损坏', color: '#991b1b', bg: '#fee2e2' },
};

const orderStatusMap: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: '待取件', color: '#92400e', bg: '#fef3c7' },
  picked_up: { label: '使用中', color: '#1e40af', bg: '#dbeafe' },
  returned: { label: '已归还', color: '#166534', bg: '#dcfce7' },
  overdue: { label: '已逾期', color: '#991b1b', bg: '#fee2e2' },
};

const RentalPage: React.FC = () => {
  const [tab, setTab] = useState<'inventory' | 'orders'>('inventory');
  const [items, setItems] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({});

  useEffect(() => {
    const mockItems = Array.from({ length: 20 }, (_, i) => ({
      id: i.toString(),
      sku: `SKU${10000 + i}`,
      name: ['成人双板套装', '青少年单板', '专业滑雪鞋', '防护头盔', '防雾雪镜', '防水手套', '专业雪服'][i % 7],
      category: ['ski', 'snowboard', 'boots', 'helmet', 'goggles', 'gloves', 'clothing'][i % 7],
      size: ['S', 'M', 'L', 'XL', '41', '42', '43', '26', '27'][i % 9],
      sizeLabel: ['S码', 'M码', 'L码', 'XL码', '41码', '42码', '43码', '26cm', '27cm'][i % 9],
      dailyRate: [80, 100, 60, 30, 20, 15, 50][i % 7],
      depositAmount: [500, 600, 400, 200, 100, 50, 300][i % 7],
      status: ['available', 'available', 'rented', 'available', 'maintenance', 'rented', 'damaged'][i % 7],
      condition: 'good',
      lastRentedAt: i % 3 === 0 ? new Date().toISOString() : undefined,
    }));
    setItems(mockItems);

    const mockOrders = Array.from({ length: 8 }, (_, i) => ({
      id: i.toString(),
      orderNo: `REN202401${100 + i}`,
      customerName: ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十'][i],
      customerPhone: `138****${1000 + i}`,
      status: ['pending', 'picked_up', 'returned', 'picked_up', 'pending', 'returned', 'overdue', 'picked_up'][i],
      rentalStart: new Date().toISOString(),
      rentalEnd: dayjs().add(i % 3 + 1, 'day').toISOString(),
      totalItems: i % 3 + 2,
      actualPaid: 200 + i * 50,
      totalDeposit: 500 + i * 100,
      damageFee: i === 6 ? 150 : 0,
    }));
    setOrders(mockOrders);

    setStats({
      ski: { total: 60, available: 42, rented: 15, maintenance: 2, damaged: 1 },
      snowboard: { total: 40, available: 28, rented: 10, maintenance: 1, damaged: 1 },
      boots: { total: 80, available: 56, rented: 20, maintenance: 3, damaged: 1 },
      helmet: { total: 100, available: 78, rented: 20, maintenance: 1, damaged: 1 },
      goggles: { total: 50, available: 40, rented: 8, maintenance: 1, damaged: 1 },
      gloves: { total: 60, available: 52, rented: 6, maintenance: 1, damaged: 1 },
      clothing: { total: 45, available: 30, rented: 13, maintenance: 1, damaged: 1 },
    });
  }, []);

  const handleReturn = (id: string) => {
    const damageFee = prompt('如有损坏请输入赔偿金额（元），无损坏请留空：', '');
    if (damageFee !== null) {
      setOrders(orders.map(o => o.id === id ? { ...o, status: 'returned', damageFee: Number(damageFee) || 0 } : o));
      alert('归还成功');
    }
  };

  const handlePickup = (id: string) => {
    setOrders(orders.map(o => o.id === id ? { ...o, status: 'picked_up' } : o));
  };

  const toggleItemStatus = (id: string) => {
    setItems(items.map(i => i.id === id ? { ...i, status: i.status === 'available' ? 'maintenance' : 'available' } : i));
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ margin: 0, color: '#0f172a', fontSize: 24 }}>🧳 租赁管理</h1>
        <div style={{ display: 'flex', gap: 8, background: '#fff', padding: 4, borderRadius: 10, boxShadow: '0 2px 4px rgba(0,0,0,0.04)' }}>
          <button onClick={() => setTab('inventory')} style={{
            padding: '10px 24px', borderRadius: 8, border: 'none', cursor: 'pointer',
            background: tab === 'inventory' ? '#3b82f6' : 'transparent',
            color: tab === 'inventory' ? '#fff' : '#475569', fontWeight: tab === 'inventory' ? 500 : 400,
          }}>雪具库存</button>
          <button onClick={() => setTab('orders')} style={{
            padding: '10px 24px', borderRadius: 8, border: 'none', cursor: 'pointer',
            background: tab === 'orders' ? '#3b82f6' : 'transparent',
            color: tab === 'orders' ? '#fff' : '#475569', fontWeight: tab === 'orders' ? 500 : 400,
          }}>租赁订单</button>
        </div>
      </div>

      {tab === 'inventory' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 12, marginBottom: 24 }}>
            {Object.entries(stats).map(([k, v]: [string, any]) => (
              <div key={k} style={{
                background: '#fff', borderRadius: 10, padding: 16,
                boxShadow: '0 2px 6px rgba(0,0,0,0.04)', textAlign: 'center',
              }}>
                <div style={{ fontSize: 13, color: '#64748b', marginBottom: 6 }}>{categoryMap[k]}</div>
                <div style={{ fontSize: 22, fontWeight: 'bold', color: '#22c55e', marginBottom: 2 }}>{v.available}</div>
                <div style={{ fontSize: 12, color: '#94a3b8' }}>可用/总数 {v.total}</div>
                {v.rented > 0 && <div style={{ fontSize: 11, color: '#f59e0b', marginTop: 4 }}>已租出 {v.rented}</div>}
              </div>
            ))}
          </div>

          <div style={{ background: '#fff', borderRadius: 12, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead style={{ background: '#f8fafc' }}>
                <tr>
                  {['SKU', '名称', '类别', '尺码', '日租金', '押金', '状态', '操作'].map(h => (
                    <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: 13, color: '#475569', fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map(item => {
                  const s = statusMap[item.status];
                  return (
                    <tr key={item.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px 16px', fontFamily: 'monospace', color: '#64748b', fontSize: 13 }}>{item.sku}</td>
                      <td style={{ padding: '12px 16px', fontWeight: 500, color: '#0f172a' }}>{item.name}</td>
                      <td style={{ padding: '12px 16px', color: '#475569' }}>{categoryMap[item.category]}</td>
                      <td style={{ padding: '12px 16px', color: '#475569' }}>{item.sizeLabel}</td>
                      <td style={{ padding: '12px 16px', color: '#dc2626', fontWeight: 500 }}>¥{item.dailyRate}</td>
                      <td style={{ padding: '12px 16px', color: '#f59e0b' }}>¥{item.depositAmount}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ padding: '4px 12px', borderRadius: 20, fontSize: 12, background: s.bg, color: s.color }}>{s.label}</span>
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        {item.status !== 'rented' && item.status !== 'damaged' && (
                          <button onClick={() => toggleItemStatus(item.id)} style={{
                            padding: '4px 12px', borderRadius: 4, fontSize: 12,
                            border: '1px solid #cbd5e1', background: '#fff', color: '#475569', cursor: 'pointer',
                          }}>{item.status === 'available' ? '设为维护' : '恢复可用'}</button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'orders' && (
        <div style={{ background: '#fff', borderRadius: 12, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: '#f8fafc' }}>
              <tr>
                {['订单号', '客户信息', '件数', '租金', '押金', '赔偿', '租期', '状态', '操作'].map(h => (
                  <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: 13, color: '#475569', fontWeight: 500 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map(o => {
                const s = orderStatusMap[o.status];
                return (
                  <tr key={o.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '12px 16px', fontFamily: 'monospace', color: '#64748b', fontSize: 13 }}>{o.orderNo}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ fontWeight: 500, color: '#0f172a' }}>{o.customerName}</div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>{o.customerPhone}</div>
                    </td>
                    <td style={{ padding: '12px 16px', color: '#475569' }}>{o.totalItems}件</td>
                    <td style={{ padding: '12px 16px', color: '#dc2626', fontWeight: 500 }}>¥{o.actualPaid}</td>
                    <td style={{ padding: '12px 16px', color: '#f59e0b' }}>¥{o.totalDeposit}</td>
                    <td style={{ padding: '12px 16px', color: o.damageFee > 0 ? '#ef4444' : '#94a3b8' }}>
                      {o.damageFee > 0 ? `¥${o.damageFee}` : '-'}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#64748b' }}>
                      {dayjs(o.rentalStart).format('MM-DD')} ~ {dayjs(o.rentalEnd).format('MM-DD')}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ padding: '4px 12px', borderRadius: 20, fontSize: 12, background: s.bg, color: s.color }}>{s.label}</span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {o.status === 'pending' && (
                          <button onClick={() => handlePickup(o.id)} style={{
                            padding: '4px 12px', borderRadius: 4, border: 'none', cursor: 'pointer',
                            background: '#3b82f6', color: '#fff', fontSize: 12,
                          }}>取件</button>
                        )}
                        {o.status === 'picked_up' && (
                          <button onClick={() => handleReturn(o.id)} style={{
                            padding: '4px 12px', borderRadius: 4, border: 'none', cursor: 'pointer',
                            background: '#22c55e', color: '#fff', fontSize: 12,
                          }}>归还</button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default RentalPage;
