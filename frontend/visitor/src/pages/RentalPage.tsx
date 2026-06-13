import React, { useEffect, useState } from 'react';
import { rentalApi } from '../api';

const categoryMap: Record<string, { label: string; icon: string }> = {
  ski: { label: '双板滑雪板', icon: '🎿' },
  snowboard: { label: '单板滑雪板', icon: '🏂' },
  boots: { label: '雪鞋', icon: '🥾' },
  helmet: { label: '头盔', icon: '⛑️' },
  goggles: { label: '雪镜', icon: '🥽' },
  gloves: { label: '手套', icon: '🧤' },
  clothing: { label: '雪服', icon: '🧥' },
};

const RentalPage: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({});
  const [category, setCategory] = useState<string | undefined>();
  const [cart, setCart] = useState<any[]>([]);
  const [showCart, setShowCart] = useState(false);

  useEffect(() => {
    loadData();
  }, [category]);

  const loadData = async () => {
    const [iRes, sRes]: any[] = await Promise.all([
      rentalApi.listItems({ category, status: 'available', pageSize: 100 }),
      rentalApi.getInventoryStats(),
    ]);
    setItems(iRes.data?.list || []);
    setStats(sRes.data || {});
  };

  const addToCart = (item: any) => {
    if (cart.find(c => c.id === item.id)) {
      alert('该物品已在购物车中');
      return;
    }
    setCart([...cart, { ...item, days: 1 }]);
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(c => c.id !== id));
  };

  const updateDays = (id: string, days: number) => {
    setCart(cart.map(c => c.id === id ? { ...c, days: Math.max(1, days) } : c));
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return alert('请先添加租赁物品');
    try {
      await rentalApi.createOrder({
        customerName: '游客',
        customerPhone: '13800138000',
        rentalStart: new Date().toISOString().split('T')[0],
        rentalEnd: new Date(Date.now() + 24 * 3600 * 1000).toISOString().split('T')[0],
        items: cart.map(c => ({ rentalItemId: c.id, days: c.days })),
      });
      alert('租赁订单创建成功！请到服务台办理取件');
      setCart([]);
      setShowCart(false);
    } catch (e: any) {
      alert(e.message || '创建失败');
    }
  };

  const totalRental = cart.reduce((s, c) => s + Number(c.dailyRate) * c.days, 0);
  const totalDeposit = cart.reduce((s, c) => s + Number(c.depositAmount), 0);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ margin: 0, color: '#0c4a6e' }}>🧳 雪具租赁</h1>
        <button onClick={() => setShowCart(true)} style={{
          background: '#f97316', color: '#fff', padding: '10px 24px',
          borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 15, fontWeight: 500,
        }}>🛒 购物车 ({cart.length})</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 12, marginBottom: 24 }}>
        {Object.entries(categoryMap).map(([k, v]) => (
          <button key={k} onClick={() => setCategory(category === k ? undefined : k)} style={{
            background: category === k ? '#0284c7' : '#fff',
            color: category === k ? '#fff' : '#475569',
            padding: 16, borderRadius: 12, border: 'none', cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
          }}>
            <span style={{ fontSize: 28 }}>{v.icon}</span>
            <span style={{ fontSize: 13 }}>{v.label}</span>
            {stats[k] && (
              <span style={{ fontSize: 11, color: category === k ? '#e0f2fe' : '#16a34a' }}>
                库存 {stats[k].available}/{stats[k].total}
              </span>
            )}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {items.map((item: any) => {
          const cat = categoryMap[item.category] || { label: item.category, icon: '📦' };
          return (
            <div key={item.id} style={{
              background: '#fff', borderRadius: 12, padding: 20,
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            }}>
              <div style={{ fontSize: 48, textAlign: 'center', marginBottom: 12 }}>{cat.icon}</div>
              <h3 style={{ margin: '0 0 4px', color: '#0c4a6e', textAlign: 'center' }}>{item.name}</h3>
              <div style={{ fontSize: 13, color: '#64748b', textAlign: 'center', marginBottom: 12 }}>
                {item.brand ? `${item.brand} · ` : ''}{item.sizeLabel}
                {item.gender ? ` · ${item.gender === 'male' ? '男款' : item.gender === 'female' ? '女款' : '中性'}` : ''}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>日租金</div>
                  <div style={{ fontSize: 20, fontWeight: 'bold', color: '#dc2626' }}>¥{item.dailyRate}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 12, color: '#64748b' }}>押金</div>
                  <div style={{ fontSize: 20, fontWeight: 'bold', color: '#f59e0b' }}>¥{item.depositAmount}</div>
                </div>
              </div>
              <button onClick={() => addToCart(item)} style={{
                width: '100%', padding: 10, borderRadius: 8, border: 'none',
                background: cart.find(c => c.id === item.id) ? '#94a3b8' : 'linear-gradient(135deg, #f97316, #ea580c)',
                color: '#fff', cursor: 'pointer', fontWeight: 500,
              }} disabled={!!cart.find(c => c.id === item.id)}>
                {cart.find(c => c.id === item.id) ? '已加入' : '加入购物车'}
              </button>
            </div>
          );
        })}
      </div>

      {showCart && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        }} onClick={() => setShowCart(false)}>
          <div onClick={e => e.stopPropagation()} style={{
            background: '#fff', borderRadius: 16, padding: 32, width: 520, maxHeight: '80vh', overflow: 'auto',
          }}>
            <h2 style={{ margin: '0 0 24px', color: '#0c4a6e' }}>🛒 租赁订单</h2>
            {cart.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0', color: '#94a3b8' }}>购物车是空的</div>
            ) : (
              <>
                {cart.map((c: any) => (
                  <div key={c.id} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: 12, borderBottom: '1px solid #e2e8f0',
                  }}>
                    <div>
                      <div style={{ fontWeight: 500, color: '#1e293b' }}>{c.name}</div>
                      <div style={{ fontSize: 13, color: '#64748b' }}>{c.sizeLabel} · ¥{c.dailyRate}/天</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button onClick={() => updateDays(c.id, c.days - 1)}
                        style={{ width: 28, height: 28, borderRadius: 4, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>-</button>
                      <span style={{ minWidth: 32, textAlign: 'center' }}>{c.days}天</span>
                      <button onClick={() => updateDays(c.id, c.days + 1)}
                        style={{ width: 28, height: 28, borderRadius: 4, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>+</button>
                      <div style={{ marginLeft: 12, minWidth: 80, textAlign: 'right' }}>
                        <div style={{ fontWeight: 500, color: '#dc2626' }}>¥{Number(c.dailyRate) * c.days}</div>
                      </div>
                      <button onClick={() => removeFromCart(c.id)}
                        style={{ color: '#ef4444', border: 'none', background: 'none', cursor: 'pointer', fontSize: 18 }}>×</button>
                    </div>
                  </div>
                ))}
                <div style={{ marginTop: 20, padding: 16, background: '#f8fafc', borderRadius: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ color: '#64748b' }}>租金合计</span>
                    <span style={{ fontWeight: 500 }}>¥{totalRental}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ color: '#64748b' }}>押金合计</span>
                    <span style={{ fontWeight: 500, color: '#f59e0b' }}>¥{totalDeposit}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8, borderTop: '1px solid #e2e8f0' }}>
                    <span style={{ fontWeight: 500 }}>应付总额</span>
                    <span style={{ fontSize: 24, fontWeight: 'bold', color: '#dc2626' }}>¥{totalRental + totalDeposit}</span>
                  </div>
                </div>
                <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
                  <button onClick={() => setShowCart(false)} style={{
                    flex: 1, padding: 12, borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', color: '#475569', cursor: 'pointer',
                  }}>关闭</button>
                  <button onClick={handleCheckout} style={{
                    flex: 2, padding: 12, borderRadius: 8, border: 'none',
                    background: 'linear-gradient(135deg, #f97316, #ea580c)', color: '#fff', cursor: 'pointer', fontWeight: 500,
                  }}>提交订单</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RentalPage;
