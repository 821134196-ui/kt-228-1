import React, { useState, useEffect } from 'react';
import dayjs from 'dayjs';

const levelMap: Record<string, { label: string; color: string; bg: string }> = {
  bronze: { label: '青铜', color: '#92400e', bg: '#fef3c7' },
  silver: { label: '白银', color: '#475569', bg: '#e2e8f0' },
  gold: { label: '黄金', color: '#a16207', bg: '#fef9c3' },
  platinum: { label: '铂金', color: '#0891b2', bg: '#cffafe' },
  diamond: { label: '钻石', color: '#1d4ed8', bg: '#dbeafe' },
};

const MemberPage: React.FC = () => {
  const [members, setMembers] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);

  useEffect(() => {
    const mock = Array.from({ length: 12 }, (_, i) => ({
      id: i.toString(),
      name: ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十', '郑一', '冯二', '陈三', '褚四'][i],
      phone: `138${String(10000000 + i * 137).slice(-8)}`,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=member${i}`,
      level: ['bronze', 'bronze', 'silver', 'silver', 'gold', 'platinum', 'diamond', 'bronze', 'silver', 'gold', 'silver', 'bronze'][i],
      totalPoints: [120, 880, 1500, 3200, 8500, 25000, 68000, 450, 1800, 6000, 2200, 660][i],
      totalSkierDays: [3, 15, 28, 56, 120, 280, 650, 6, 32, 88, 40, 8][i],
      balance: [0, 500, 1200, 0, 3500, 10000, 50000, 200, 800, 2000, 0, 100][i],
      safetyAcknowledged: i % 3 !== 0,
      emergencyContact: i % 2 === 0 ? { name: ['张夫人', '李夫人', '王夫人'][i % 3], phone: '139****1234' } : null,
      isActive: i !== 9,
      registeredAt: dayjs().subtract(i * 15, 'day').toISOString(),
    }));
    setMembers(mock);
  }, []);

  const toggleStatus = (id: string) => {
    setMembers(members.map(m => m.id === id ? { ...m, isActive: !m.isActive } : m));
  };

  const adjustPoints = (id: string, m: any) => {
    const pts = prompt(`当前积分：${m.totalPoints}\n输入要调整的积分数（正数增加，负数减少）：`);
    if (pts) {
      setMembers(members.map(x => x.id === id ? { ...x, totalPoints: Math.max(0, x.totalPoints + Number(pts)) } : x));
      alert('积分调整成功');
    }
  };

  const adjustBalance = (id: string, m: any) => {
    const amount = prompt(`当前储值：¥${m.balance}\n输入要充值的金额（元）：`);
    if (amount && !isNaN(Number(amount))) {
      setMembers(members.map(x => x.id === id ? { ...x, balance: x.balance + Number(amount) } : x));
      alert('储值成功');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ margin: 0, color: '#0f172a', fontSize: 24 }}>👥 会员管理</h1>
        <div style={{ display: 'flex', gap: 12 }}>
          {Object.entries(levelMap).map(([k, v]) => (
            <span key={k} style={{
              padding: '6px 14px', borderRadius: 20, fontSize: 13,
              background: v.bg, color: v.color, fontWeight: 500,
            }}>
              {v.label} {members.filter(m => m.level === k).length}
            </span>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div style={{ background: '#fff', borderRadius: 12, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <div style={{ padding: 16, background: '#f8fafc', borderBottom: '1px solid #f1f5f9', fontWeight: 500, color: '#0f172a' }}>
            会员列表（共 {members.length} 人）
          </div>
          <div style={{ maxHeight: 600, overflow: 'auto' }}>
            {members.map(m => {
              const l = levelMap[m.level];
              const isSelected = selected?.id === m.id;
              return (
                <div key={m.id} onClick={() => setSelected(m)} style={{
                  display: 'flex', gap: 12, padding: 14, borderBottom: '1px solid #f1f5f9',
                  cursor: 'pointer', background: isSelected ? '#eff6ff' : 'transparent',
                  transition: 'background 0.15s',
                }}>
                  <img src={m.avatar} alt="" style={{ width: 44, height: 44, borderRadius: '50%', background: '#f1f5f9' }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontWeight: 500, color: '#0f172a' }}>{m.name}</span>
                      <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 10, background: l.bg, color: l.color }}>{l.label}</span>
                      {!m.isActive && <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 10, background: '#fee2e2', color: '#991b1b' }}>已冻结</span>}
                    </div>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{m.phone}</div>
                    <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
                      🎿 {m.totalSkierDays}天 · ⭐ {m.totalPoints}分 · 💰 ¥{m.balance}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ background: '#fff', borderRadius: 12, padding: 28, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          {!selected ? (
            <div style={{ textAlign: 'center', padding: '80px 0', color: '#94a3b8' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>👤</div>
              请从左侧选择会员查看详情
            </div>
          ) : (() => {
            const l = levelMap[selected.level];
            return (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingBottom: 20, borderBottom: '1px solid #f1f5f9', marginBottom: 20 }}>
                  <img src={selected.avatar} alt="" style={{ width: 72, height: 72, borderRadius: '50%', background: '#f1f5f9' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <h2 style={{ margin: 0, color: '#0f172a', fontSize: 20 }}>{selected.name}</h2>
                      <span style={{ fontSize: 12, padding: '4px 12px', borderRadius: 20, background: l.bg, color: l.color, fontWeight: 500 }}>{l.label}会员</span>
                    </div>
                    <div style={{ fontSize: 14, color: '#64748b', marginTop: 4 }}>{selected.phone}</div>
                    <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>注册于 {dayjs(selected.registeredAt).format('YYYY-MM-DD')}</div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 20 }}>
                  <div style={{ padding: 16, background: '#fef3c7', borderRadius: 10, textAlign: 'center' }}>
                    <div style={{ fontSize: 12, color: '#92400e', marginBottom: 4 }}>累计积分</div>
                    <div style={{ fontSize: 22, fontWeight: 'bold', color: '#a16207' }}>{selected.totalPoints}</div>
                  </div>
                  <div style={{ padding: 16, background: '#dbeafe', borderRadius: 10, textAlign: 'center' }}>
                    <div style={{ fontSize: 12, color: '#1e40af', marginBottom: 4 }}>储值余额</div>
                    <div style={{ fontSize: 22, fontWeight: 'bold', color: '#1d4ed8' }}>¥{selected.balance}</div>
                  </div>
                  <div style={{ padding: 16, background: '#dcfce7', borderRadius: 10, textAlign: 'center' }}>
                    <div style={{ fontSize: 12, color: '#166534', marginBottom: 4 }}>滑雪天数</div>
                    <div style={{ fontSize: 22, fontWeight: 'bold', color: '#15803d' }}>{selected.totalSkierDays}天</div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20, fontSize: 14 }}>
                  <div style={{ padding: 12, background: '#f8fafc', borderRadius: 8 }}>
                    <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>滑雪须知确认</div>
                    <div style={{ color: selected.safetyAcknowledged ? '#16a34a' : '#ef4444', fontWeight: 500 }}>
                      {selected.safetyAcknowledged ? '✓ 已确认' : '✗ 未确认'}
                    </div>
                  </div>
                  <div style={{ padding: 12, background: '#f8fafc', borderRadius: 8 }}>
                    <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>紧急联系人</div>
                    <div style={{ color: '#0f172a', fontWeight: 500 }}>
                      {selected.emergencyContact ? `${selected.emergencyContact.name} ${selected.emergencyContact.phone}` : '未设置'}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button onClick={() => adjustPoints(selected.id, selected)} style={{
                    padding: '10px 20px', borderRadius: 8, border: '1px solid #cbd5e1',
                    background: '#fff', color: '#475569', cursor: 'pointer', fontSize: 13,
                  }}>调整积分</button>
                  <button onClick={() => adjustBalance(selected.id, selected)} style={{
                    padding: '10px 20px', borderRadius: 8, border: '1px solid #cbd5e1',
                    background: '#fff', color: '#475569', cursor: 'pointer', fontSize: 13,
                  }}>会员储值</button>
                  <button onClick={() => toggleStatus(selected.id)} style={{
                    padding: '10px 20px', borderRadius: 8, border: 'none', cursor: 'pointer',
                    background: selected.isActive ? '#fee2e2' : '#dcfce7',
                    color: selected.isActive ? '#991b1b' : '#166534', fontSize: 13,
                  }}>{selected.isActive ? '冻结账户' : '解冻账户'}</button>
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};

export default MemberPage;
