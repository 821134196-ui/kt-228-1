import React, { useState, useEffect } from 'react';
import dayjs from 'dayjs';

const diffMap: Record<string, { label: string; color: string }> = {
  beginner: { label: '初级', color: '#22c55e' },
  intermediate: { label: '中级', color: '#3b82f6' },
  advanced: { label: '高级', color: '#f59e0b' },
  expert: { label: '专家', color: '#ef4444' },
};

const statusMap: Record<string, { label: string; color: string; bg: string }> = {
  open: { label: '开放', color: '#166534', bg: '#dcfce7' },
  closed: { label: '关闭', color: '#991b1b', bg: '#fee2e2' },
  maintenance: { label: '维护', color: '#92400e', bg: '#fef3c7' },
  warning: { label: '预警', color: '#7c2d12', bg: '#ffedd5' },
};

const SlopePage: React.FC = () => {
  const [slopes, setSlopes] = useState<any[]>([]);

  useEffect(() => {
    const mock = [
      { id: '1', code: 'S1', name: '初学者道A', difficulty: 'beginner', length: 300, elevation: 50, status: 'open', snowCondition: '粉雪', snowDepth: 45, temperature: -5, groomed: true, hasLift: true, isOpen: true },
      { id: '2', code: 'S2', name: '初学者道B', difficulty: 'beginner', length: 400, elevation: 60, status: 'open', snowCondition: '压雪', snowDepth: 40, temperature: -4, groomed: true, hasLift: true, isOpen: true },
      { id: '3', code: 'M1', name: '中级练习道', difficulty: 'intermediate', length: 800, elevation: 150, status: 'open', snowCondition: '压雪', snowDepth: 50, temperature: -6, groomed: true, hasLift: true, isOpen: true },
      { id: '4', code: 'M2', name: '中级挑战道', difficulty: 'intermediate', length: 1000, elevation: 200, status: 'open', snowCondition: '自然雪', snowDepth: 55, temperature: -7, groomed: false, hasLift: true, isOpen: true, warningMessage: '上部有冰' },
      { id: '5', code: 'A1', name: '高级道', difficulty: 'advanced', length: 1200, elevation: 350, status: 'open', snowCondition: '粉雪', snowDepth: 60, temperature: -8, groomed: true, hasLift: true, isOpen: true },
      { id: '6', code: 'A2', name: '野雪道', difficulty: 'advanced', length: 1500, elevation: 400, status: 'warning', snowCondition: '自然雪', snowDepth: 65, temperature: -9, groomed: false, hasLift: false, isOpen: false, warningMessage: '需结伴滑行，风险自担' },
      { id: '7', code: 'E1', name: '专家道', difficulty: 'expert', length: 1800, elevation: 500, status: 'maintenance', snowCondition: '压雪', snowDepth: 55, temperature: -10, groomed: true, hasLift: true, isOpen: false },
      { id: '8', code: 'E2', name: 'U型池', difficulty: 'expert', length: 200, elevation: 80, status: 'closed', snowCondition: '维护中', snowDepth: 0, temperature: -5, groomed: false, hasLift: false, isOpen: false },
    ];
    setSlopes(mock);
  }, []);

  const handleClose = (id: string) => {
    const reason = prompt('请输入关闭原因：');
    if (reason) {
      setSlopes(slopes.map(s => s.id === id ? { ...s, status: 'closed', isOpen: false, warningMessage: reason, statusUpdatedAt: new Date().toISOString() } : s));
    }
  };

  const handleOpen = (id: string) => {
    setSlopes(slopes.map(s => s.id === id ? { ...s, status: 'open', isOpen: true, warningMessage: null, statusUpdatedAt: new Date().toISOString() } : s));
  };

  const handleWarning = (id: string) => {
    const msg = prompt('请输入预警信息：');
    if (msg) {
      setSlopes(slopes.map(s => s.id === id ? { ...s, status: 'warning', isOpen: false, warningMessage: msg, statusUpdatedAt: new Date().toISOString() } : s));
    }
  };

  const updateCondition = (id: string) => {
    const snowDepth = prompt('更新雪深 (cm)：');
    const temperature = prompt('更新温度 (°C)：');
    if (snowDepth && temperature) {
      setSlopes(slopes.map(s => s.id === id ? { ...s, snowDepth: Number(snowDepth), temperature: Number(temperature), lastCheckedAt: new Date().toISOString() } : s));
      alert('雪况已更新');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ margin: 0, color: '#0f172a', fontSize: 24 }}>🏔️ 雪道管理</h1>
        <div style={{ display: 'flex', gap: 12 }}>
          {Object.entries(statusMap).map(([k, v]) => (
            <span key={k} style={{
              padding: '6px 14px', borderRadius: 20, fontSize: 13,
              background: v.bg, color: v.color, fontWeight: 500,
            }}>
              {v.label} {slopes.filter(s => s.status === k).length}
            </span>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {slopes.map(s => {
          const d = diffMap[s.difficulty];
          const st = statusMap[s.status];
          return (
            <div key={s.id} style={{
              background: '#fff', borderRadius: 12, padding: 20,
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              borderLeft: `4px solid ${d.color}`,
              opacity: s.isOpen ? 1 : 0.7,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>{s.code}</div>
                  <h3 style={{ margin: '2px 0', color: '#0f172a', fontSize: 16 }}>{s.name}</h3>
                </div>
                <span style={{ padding: '4px 10px', borderRadius: 20, fontSize: 12, background: st.bg, color: st.color }}>{st.label}</span>
              </div>

              <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                <span style={{ padding: '3px 8px', borderRadius: 4, fontSize: 11, background: `${d.color}20`, color: d.color }}>{d.label}</span>
                <span style={{ fontSize: 12, color: '#64748b' }}>📏 {s.length}m</span>
                <span style={{ fontSize: 12, color: '#64748b' }}>⛰️ {s.elevation}m</span>
              </div>

              <div style={{ padding: 12, background: '#f8fafc', borderRadius: 8, marginBottom: 12 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, fontSize: 12 }}>
                  <div style={{ color: '#64748b' }}>🌡️ 温度</div>
                  <div style={{ color: '#0f172a', fontWeight: 500 }}>{s.temperature}°C</div>
                  <div style={{ color: '#64748b' }}>❄️ 雪深</div>
                  <div style={{ color: '#0f172a', fontWeight: 500 }}>{s.snowDepth}cm</div>
                  <div style={{ color: '#64748b' }}>🏂 雪质</div>
                  <div style={{ color: '#0f172a', fontWeight: 500 }}>{s.snowCondition}</div>
                  <div style={{ color: '#64748b' }}>🛠️ 压雪</div>
                  <div style={{ color: s.groomed ? '#16a34a' : '#f59e0b', fontWeight: 500 }}>{s.groomed ? '已压' : '未压'}</div>
                </div>
              </div>

              {s.warningMessage && (
                <div style={{
                  padding: 10, background: '#fef2f2', borderRadius: 6, marginBottom: 12,
                  fontSize: 12, color: '#dc2626',
                }}>⚠️ {s.warningMessage}</div>
              )}

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {s.status === 'open' ? (
                  <>
                    <button onClick={() => handleWarning(s.id)} style={{
                      padding: '6px 12px', borderRadius: 4, border: 'none', cursor: 'pointer',
                      background: '#fef3c7', color: '#92400e', fontSize: 12,
                    }}>预警</button>
                    <button onClick={() => handleClose(s.id)} style={{
                      padding: '6px 12px', borderRadius: 4, border: 'none', cursor: 'pointer',
                      background: '#fee2e2', color: '#991b1b', fontSize: 12,
                    }}>关闭</button>
                  </>
                ) : (
                  <button onClick={() => handleOpen(s.id)} style={{
                    padding: '6px 12px', borderRadius: 4, border: 'none', cursor: 'pointer',
                    background: '#dcfce7', color: '#166534', fontSize: 12,
                  }}>开放</button>
                )}
                <button onClick={() => updateCondition(s.id)} style={{
                  padding: '6px 12px', borderRadius: 4, border: '1px solid #cbd5e1',
                  background: '#fff', color: '#475569', cursor: 'pointer', fontSize: 12,
                }}>更新雪况</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SlopePage;
