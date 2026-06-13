import React, { useState, useEffect } from 'react';
import { ticketApi } from '../api';
import dayjs from 'dayjs';

const statusMap: Record<string, { label: string; color: string; bg: string }> = {
  day: { label: '日票', color: '#166534', bg: '#dcfce7' },
  night: { label: '夜票', color: '#3730a3', bg: '#e0e7ff' },
  season: { label: '季卡', color: '#92400e', bg: '#fef3c7' },
};

const TicketPage: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({
    name: '', type: 'day' as any, description: '',
    basePrice: 0, dailyQuota: 500,
    validFrom: dayjs().format('YYYY-MM-DD'),
    validTo: dayjs().add(30, 'day').format('YYYY-MM-DD'),
    insuranceIncluded: false, insurancePrice: 0,
    isActive: true,
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    const mock = [
      { id: '1', name: '全天滑雪票（工作日）', type: 'day', description: '包含缆车、魔毯使用，全天畅滑', basePrice: 298, dailyQuota: 500, soldCount: 128, validFrom: '2024-11-01', validTo: '2025-03-31', insuranceIncluded: true, insurancePrice: 20, isActive: true },
      { id: '2', name: '全天滑雪票（周末/节假日）', type: 'day', description: '包含缆车、魔毯使用，全天畅滑', basePrice: 398, dailyQuota: 800, soldCount: 456, validFrom: '2024-11-01', validTo: '2025-03-31', insuranceIncluded: true, insurancePrice: 20, isActive: true },
      { id: '3', name: '夜场滑雪票', type: 'night', description: '18:00-22:00，含缆车使用', basePrice: 168, dailyQuota: 300, soldCount: 89, validFrom: '2024-11-01', validTo: '2025-03-31', insuranceIncluded: true, insurancePrice: 15, isActive: true },
      { id: '4', name: '全雪季季卡', type: 'season', description: '整个雪季不限次畅滑，含所有缆车', basePrice: 4999, dailyQuota: 100, soldCount: 23, validFrom: '2024-11-01', validTo: '2025-03-31', insuranceIncluded: true, insurancePrice: 0, isActive: true },
      { id: '5', name: '半天滑雪票', type: 'day', description: '4小时有效，含缆车使用', basePrice: 198, dailyQuota: 200, soldCount: 0, validFrom: '2024-11-01', validTo: '2025-03-31', insuranceIncluded: false, insurancePrice: 0, isActive: false },
    ];
    setProducts(mock);
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', type: 'day', description: '', basePrice: 0, dailyQuota: 500, validFrom: dayjs().format('YYYY-MM-DD'), validTo: dayjs().add(30, 'day').format('YYYY-MM-DD'), insuranceIncluded: false, insurancePrice: 0, isActive: true });
    setShowModal(true);
  };

  const openEdit = (p: any) => {
    setEditing(p);
    setForm({ ...p });
    setShowModal(true);
  };

  const handleSave = () => {
    if (editing) {
      setProducts(products.map(p => p.id === editing.id ? { ...p, ...form } : p));
    } else {
      setProducts([...products, { ...form, id: Date.now().toString(), soldCount: 0 }]);
    }
    setShowModal(false);
    alert('保存成功');
  };

  const toggleActive = (id: string) => {
    setProducts(products.map(p => p.id === id ? { ...p, isActive: !p.isActive } : p));
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ margin: 0, color: '#0f172a', fontSize: 24 }}>🎫 雪票管理</h1>
        <button onClick={openCreate} style={{
          padding: '10px 24px', borderRadius: 8, border: 'none', cursor: 'pointer',
          background: '#3b82f6', color: '#fff', fontWeight: 500,
        }}>+ 新增票种</button>
      </div>

      <div style={{ background: '#fff', borderRadius: 12, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ background: '#f8fafc' }}>
            <tr>
              {['票种名称', '类型', '价格', '每日限额', '已售', '有效期', '保险', '状态', '操作'].map(h => (
                <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: 13, color: '#475569', fontWeight: 500 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map(p => {
              const s = statusMap[p.type];
              return (
                <tr key={p.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontWeight: 500, color: '#0f172a' }}>{p.name}</div>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{p.description}</div>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ padding: '4px 12px', borderRadius: 20, fontSize: 12, background: s.bg, color: s.color }}>{s.label}</span>
                  </td>
                  <td style={{ padding: '14px 16px', fontWeight: 500, color: '#dc2626' }}>¥{p.basePrice}</td>
                  <td style={{ padding: '14px 16px', color: '#0f172a' }}>{p.dailyQuota}</td>
                  <td style={{ padding: '14px 16px', color: '#0f172a' }}>{p.soldCount}</td>
                  <td style={{ padding: '14px 16px', fontSize: 13, color: '#64748b' }}>
                    {dayjs(p.validFrom).format('MM-DD')} ~ {dayjs(p.validTo).format('MM-DD')}
                  </td>
                  <td style={{ padding: '14px 16px', color: p.insuranceIncluded ? '#16a34a' : '#94a3b8', fontSize: 13 }}>
                    {p.insuranceIncluded ? `✓ ¥${p.insurancePrice}` : '✗'}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{
                      padding: '4px 12px', borderRadius: 20, fontSize: 12,
                      background: p.isActive ? '#dcfce7' : '#e2e8f0',
                      color: p.isActive ? '#166534' : '#475569',
                    }}>{p.isActive ? '上架中' : '已下架'}</span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => openEdit(p)} style={{
                        padding: '4px 12px', borderRadius: 4, border: '1px solid #cbd5e1',
                        background: '#fff', color: '#475569', cursor: 'pointer', fontSize: 12,
                      }}>编辑</button>
                      <button onClick={() => toggleActive(p.id)} style={{
                        padding: '4px 12px', borderRadius: 4, border: 'none', cursor: 'pointer',
                        background: p.isActive ? '#fee2e2' : '#dcfce7',
                        color: p.isActive ? '#dc2626' : '#16a34a', fontSize: 12,
                      }}>{p.isActive ? '下架' : '上架'}</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        }} onClick={() => setShowModal(false)}>
          <div onClick={e => e.stopPropagation()} style={{
            background: '#fff', borderRadius: 16, padding: 32, width: 520, maxHeight: '85vh', overflow: 'auto',
          }}>
            <h2 style={{ margin: '0 0 24px', color: '#0f172a' }}>{editing ? '编辑票种' : '新增票种'}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>票种名称 *</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>票种类型</label>
                  <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value as any })}
                    style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }}>
                    <option value="day">日票</option>
                    <option value="night">夜票</option>
                    <option value="season">季卡</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>基础价格 (元) *</label>
                  <input type="number" value={form.basePrice} onChange={e => setForm({ ...form, basePrice: Number(e.target.value) })}
                    style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>票种说明</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                  rows={2} style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1', resize: 'none' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>每日限额</label>
                  <input type="number" value={form.dailyQuota} onChange={e => setForm({ ...form, dailyQuota: Number(e.target.value) })}
                    style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
                </div>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 28 }}>
                    <input type="checkbox" checked={form.insuranceIncluded}
                      onChange={e => setForm({ ...form, insuranceIncluded: e.target.checked })} />
                    <span style={{ fontSize: 14, color: '#475569' }}>包含保险选项</span>
                  </label>
                </div>
              </div>
              {form.insuranceIncluded && (
                <div>
                  <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>保险价格 (元)</label>
                  <input type="number" value={form.insurancePrice} onChange={e => setForm({ ...form, insurancePrice: Number(e.target.value) })}
                    style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>生效日期</label>
                  <input type="date" value={form.validFrom} onChange={e => setForm({ ...form, validFrom: e.target.value })}
                    style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>失效日期</label>
                  <input type="date" value={form.validTo} onChange={e => setForm({ ...form, validTo: e.target.value })}
                    style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
                </div>
              </div>
            </div>
            <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
              <button onClick={() => setShowModal(false)} style={{
                flex: 1, padding: 12, borderRadius: 8, border: '1px solid #cbd5e1',
                background: '#fff', color: '#475569', cursor: 'pointer',
              }}>取消</button>
              <button onClick={handleSave} style={{
                flex: 1, padding: 12, borderRadius: 8, border: 'none',
                background: '#3b82f6', color: '#fff', cursor: 'pointer', fontWeight: 500,
              }}>保存</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TicketPage;
