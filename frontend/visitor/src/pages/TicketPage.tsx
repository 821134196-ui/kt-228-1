import React, { useEffect, useState } from 'react';
import { ticketApi } from '../api';
import dayjs from 'dayjs';

const TicketPage: React.FC = () => {
  const [tickets, setTickets] = useState<any[]>([]);
  const [filter, setFilter] = useState<any>({ type: undefined });
  const [purchasing, setPurchasing] = useState<any>(null);
  const [form, setForm] = useState({
    holderName: '',
    holderPhone: '',
    holderIdNumber: '',
    useDate: dayjs().format('YYYY-MM-DD'),
    quantity: 1,
    includeInsurance: false,
  });

  useEffect(() => {
    loadTickets();
  }, [filter]);

  const loadTickets = async () => {
    const res: any = await ticketApi.listProducts({ isActive: true, ...filter, pageSize: 50 });
    setTickets(res.data?.list || []);
  };

  const handlePurchase = async () => {
    if (!form.holderName || !form.holderPhone) {
      alert('请填写姓名和手机号');
      return;
    }
    try {
      const res: any = await ticketApi.purchase({
        ticketProductId: purchasing.id,
        ...form,
      });
      if (res.data?.orderNo) {
        await ticketApi.confirmPayment(res.data.orderNo);
        alert('购买成功！订单号：' + res.data.orderNo);
        setPurchasing(null);
        setForm({ holderName: '', holderPhone: '', holderIdNumber: '', useDate: dayjs().format('YYYY-MM-DD'), quantity: 1, includeInsurance: false });
      }
    } catch (e: any) {
      alert(e.message || '购买失败');
    }
  };

  return (
    <div>
      <h1 style={{ margin: '0 0 24px', color: '#0c4a6e' }}>🎫 雪票购买</h1>

      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        {[
          { label: '全部', value: undefined },
          { label: '日票', value: 'day' },
          { label: '夜票', value: 'night' },
          { label: '季卡', value: 'season' },
        ].map(opt => (
          <button key={opt.label} onClick={() => setFilter({ type: opt.value })} style={{
            padding: '8px 20px',
            borderRadius: 20,
            border: 'none',
            background: filter.type === opt.value ? '#0284c7' : '#fff',
            color: filter.type === opt.value ? '#fff' : '#475569',
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
          }}>{opt.label}</button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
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
            <p style={{ color: '#64748b', fontSize: 14, margin: '0 0 8px' }}>{t.description}</p>
            <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 4 }}>
              有效期：{dayjs(t.validFrom).format('YYYY-MM-DD')} 至 {dayjs(t.validTo).format('YYYY-MM-DD')}
            </div>
            {t.insuranceIncluded && (
              <div style={{ fontSize: 13, color: '#16a34a', marginBottom: 8 }}>✓ 可购买保险 (+¥{t.insurancePrice})</div>
            )}
            <div style={{ fontSize: 13, color: '#f59e0b', marginBottom: 16 }}>
              每日限量 {t.dailyQuota} 张 · 已售 {t.soldCount}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: 32, fontWeight: 'bold', color: '#dc2626' }}>¥{t.basePrice}</span>
              </div>
              <button onClick={() => setPurchasing(t)} style={{
                background: 'linear-gradient(135deg, #ea580c, #dc2626)',
                color: '#fff',
                padding: '10px 24px',
                borderRadius: 8,
                border: 'none',
                cursor: 'pointer',
                fontSize: 15,
                fontWeight: 500,
              }}>立即购买</button>
            </div>
          </div>
        ))}
      </div>

      {purchasing && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000,
        }} onClick={() => setPurchasing(null)}>
          <div onClick={e => e.stopPropagation()} style={{
            background: '#fff',
            borderRadius: 16,
            padding: 32,
            width: 420,
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          }}>
            <h2 style={{ margin: '0 0 24px', color: '#0c4a6e' }}>购买确认 - {purchasing.name}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>使用人姓名 *</label>
                <input value={form.holderName} onChange={e => setForm({ ...form, holderName: e.target.value })}
                  style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>手机号 *</label>
                <input value={form.holderPhone} onChange={e => setForm({ ...form, holderPhone: e.target.value })}
                  style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>身份证号</label>
                <input value={form.holderIdNumber} onChange={e => setForm({ ...form, holderIdNumber: e.target.value })}
                  style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>使用日期</label>
                <input type="date" value={form.useDate} onChange={e => setForm({ ...form, useDate: e.target.value })}
                  style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>数量</label>
                <input type="number" min={1} max={10} value={form.quantity}
                  onChange={e => setForm({ ...form, quantity: parseInt(e.target.value) || 1 })}
                  style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
              </div>
              {purchasing.insuranceIncluded && (
                <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input type="checkbox" checked={form.includeInsurance}
                    onChange={e => setForm({ ...form, includeInsurance: e.target.checked })} />
                  <span style={{ color: '#475569', fontSize: 14 }}>购买滑雪保险 (¥{purchasing.insurancePrice}/人)</span>
                </label>
              )}
            </div>
            <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
              <button onClick={() => setPurchasing(null)} style={{
                flex: 1, padding: 12, borderRadius: 8, border: '1px solid #cbd5e1',
                background: '#fff', color: '#475569', cursor: 'pointer', fontSize: 15,
              }}>取消</button>
              <button onClick={handlePurchase} style={{
                flex: 1, padding: 12, borderRadius: 8, border: 'none',
                background: 'linear-gradient(135deg, #ea580c, #dc2626)',
                color: '#fff', cursor: 'pointer', fontSize: 15, fontWeight: 500,
              }}>确认支付 ¥{(Number(purchasing.basePrice) + (form.includeInsurance ? Number(purchasing.insurancePrice) : 0)) * form.quantity}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TicketPage;
