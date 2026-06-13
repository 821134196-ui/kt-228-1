import React, { useEffect, useState } from 'react';
import { slopeApi, analyticsApi } from '../api';

const difficultyMap: Record<string, { label: string; color: string }> = {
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
  const [heatmap, setHeatmap] = useState<any[]>([]);
  const [filter, setFilter] = useState<any>({});

  useEffect(() => {
    loadData();
  }, [filter]);

  const loadData = async () => {
    const [sRes, hRes]: any[] = await Promise.all([
      slopeApi.list(filter),
      analyticsApi.getSlopeHeatmap().catch(() => ({ data: [] })),
    ]);
    setSlopes(sRes.data || []);
    setHeatmap(hRes.data || []);
  };

  const getHeatLevel = (id: string) => heatmap.find((h: any) => h.slopeId === id)?.heatLevel || 0;

  return (
    <div>
      <h1 style={{ margin: '0 0 24px', color: '#0c4a6e' }}>🏔️ 雪道信息</h1>

      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ color: '#475569', fontSize: 14 }}>难度：</span>
          {[
            { label: '全部', value: undefined },
            { label: '初级', value: 'beginner' },
            { label: '中级', value: 'intermediate' },
            { label: '高级', value: 'advanced' },
            { label: '专家', value: 'expert' },
          ].map(opt => (
            <button key={opt.label} onClick={() => setFilter({ ...filter, difficulty: opt.value })} style={{
              padding: '6px 16px', borderRadius: 20, border: 'none',
              background: filter.difficulty === opt.value ? '#0284c7' : '#fff',
              color: filter.difficulty === opt.value ? '#fff' : '#475569',
              cursor: 'pointer', fontSize: 13,
            }}>{opt.label}</button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ color: '#475569', fontSize: 14 }}>状态：</span>
          {[
            { label: '全部', value: undefined },
            { label: '开放', value: 'open' },
            { label: '关闭', value: 'closed' },
          ].map(opt => (
            <button key={opt.label} onClick={() => setFilter({ ...filter, status: opt.value })} style={{
              padding: '6px 16px', borderRadius: 20, border: 'none',
              background: filter.status === opt.value ? '#0284c7' : '#fff',
              color: filter.status === opt.value ? '#fff' : '#475569',
              cursor: 'pointer', fontSize: 13,
            }}>{opt.label}</button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {slopes.map((s: any) => {
          const diff = difficultyMap[s.difficulty] || { label: s.difficulty, color: '#64748b' };
          const status = statusMap[s.status] || statusMap.open;
          const heat = getHeatLevel(s.id);
          return (
            <div key={s.id} style={{
              background: '#fff',
              borderRadius: 12,
              padding: 20,
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              opacity: s.isOpen ? 1 : 0.6,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 13, color: '#64748b' }}>{s.code}</div>
                  <h3 style={{ margin: '2px 0', color: '#0c4a6e' }}>{s.name}</h3>
                </div>
                <span style={{
                  background: status.bg, color: status.color,
                  padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500,
                }}>{status.label}</span>
              </div>
              <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                <span style={{
                  background: `${diff.color}20`, color: diff.color,
                  padding: '4px 10px', borderRadius: 6, fontSize: 12,
                }}>{diff.label}</span>
                <span style={{ fontSize: 13, color: '#64748b' }}>📏 {s.length}m</span>
                <span style={{ fontSize: 13, color: '#64748b' }}>⛰️ {s.elevation}m</span>
              </div>
              <div style={{ fontSize: 13, color: '#475569', marginBottom: 4 }}>
                🌡️ 雪温 {s.temperature}°C · 雪深 {s.snowDepth}cm
              </div>
              <div style={{ fontSize: 13, color: s.groomed ? '#16a34a' : '#f59e0b', marginBottom: 12 }}>
                {s.groomed ? '✓ 已压雪' : '⚠ 未压雪'} · {s.snowCondition}
              </div>
              {s.warningMessage && (
                <div style={{ fontSize: 12, color: '#dc2626', background: '#fef2f2', padding: 8, borderRadius: 6, marginBottom: 12 }}>
                  ⚠️ {s.warningMessage}
                </div>
              )}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#64748b', marginBottom: 4 }}>
                  <span>雪道热度</span>
                  <span>{heat}%</span>
                </div>
                <div style={{ height: 6, background: '#e2e8f0', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${heat}%`,
                    background: heat > 80 ? '#ef4444' : heat > 50 ? '#f59e0b' : '#22c55e',
                    borderRadius: 3,
                    transition: 'width 0.3s',
                  }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SlopePage;
