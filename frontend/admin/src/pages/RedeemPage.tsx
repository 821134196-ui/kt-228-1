import React, { useState } from 'react';
import dayjs from 'dayjs';

const RedeemPage: React.FC = () => {
  const [ticketCode, setTicketCode] = useState('');
  const [gateId, setGateId] = useState('GATE-01');
  const [redemptionType, setRedemptionType] = useState<'entry' | 'exit' | 'reentry'>('entry');
  const [result, setResult] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [scanning, setScanning] = useState(false);

  const handleRedeem = async () => {
    if (!ticketCode.trim()) {
      alert('请输入票号');
      return;
    }
    setScanning(true);

    setTimeout(() => {
      setScanning(false);
      const mockResult = {
        success: Math.random() > 0.2,
        ticket: {
          ticketCode: ticketCode,
          holderName: ticketCode.startsWith('A') ? '张三' : ticketCode.startsWith('B') ? '李四' : '王五',
          ticketProductName: '全天滑雪票（工作日）',
          useDate: new Date().toISOString(),
          status: 'paid',
          actualPrice: 298,
          insuranceFee: 20,
          insuranceInfo: { holderName: '张三', purchasedAt: new Date().toISOString() },
        },
        redemption: {
          id: Date.now().toString(),
          redemptionType,
          gateId,
          gateName: gateId === 'GATE-01' ? '主入口' : gateId === 'GATE-02' ? '副入口' : '缆车入口',
          redeemedAt: new Date().toISOString(),
        },
        message: '',
      };

      if (ticketCode.toUpperCase().startsWith('ERR')) {
        mockResult.success = false;
        mockResult.message = '票号无效或已过期';
      } else if (ticketCode.toUpperCase().startsWith('USED')) {
        mockResult.success = false;
        mockResult.message = '该票今日已使用';
      } else if (ticketCode.toUpperCase().startsWith('EXP')) {
        mockResult.success = false;
        mockResult.message = '该票使用日期不符';
      }

      setResult(mockResult);

      if (mockResult.success) {
        setHistory([mockResult, ...history].slice(0, 10));
        setTicketCode('');
      }
    }, 500);
  };

  return (
    <div>
      <h1 style={{ margin: '0 0 24px', color: '#0f172a', fontSize: 24 }}>✅ 雪票核销</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div style={{ background: '#fff', borderRadius: 12, padding: 32, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h2 style={{ margin: '0 0 24px', color: '#0f172a', fontSize: 18 }}>扫码核销</h2>

          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', marginBottom: 8, color: '#475569', fontSize: 14 }}>闸口编号</label>
            <select value={gateId} onChange={e => setGateId(e.target.value)}
              style={{ width: '100%', padding: 12, borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 15 }}>
              <option value="GATE-01">GATE-01 主入口</option>
              <option value="GATE-02">GATE-02 副入口</option>
              <option value="GATE-03">GATE-03 缆车入口</option>
            </select>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', marginBottom: 8, color: '#475569', fontSize: 14 }}>核销类型</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {[
                { v: 'entry', l: '🎿 入场' },
                { v: 'exit', l: '🚪 出场' },
                { v: 'reentry', l: '🔄 再次入场' },
              ].map(opt => (
                <button key={opt.v} onClick={() => setRedemptionType(opt.v as any)} style={{
                  flex: 1, padding: 12, borderRadius: 8, border: 'none', cursor: 'pointer',
                  background: redemptionType === opt.v ? '#3b82f6' : '#f1f5f9',
                  color: redemptionType === opt.v ? '#fff' : '#475569',
                  fontWeight: redemptionType === opt.v ? 500 : 400,
                }}>{opt.l}</button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', marginBottom: 8, color: '#475569', fontSize: 14 }}>票券编码</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input value={ticketCode} onChange={e => setTicketCode(e.target.value.toUpperCase())}
                onKeyDown={e => e.key === 'Enter' && handleRedeem()}
                placeholder="请扫描或输入票券编码"
                style={{ flex: 1, padding: 14, borderRadius: 8, border: '2px solid #cbd5e1', fontSize: 16, letterSpacing: 1 }} />
              <button onClick={handleRedeem} disabled={scanning} style={{
                padding: '0 32px', borderRadius: 8, border: 'none', cursor: scanning ? 'default' : 'pointer',
                background: scanning ? '#94a3b8' : '#22c55e', color: '#fff', fontWeight: 600, fontSize: 16,
                minWidth: 120,
              }}>{scanning ? '处理中...' : '核销'}</button>
            </div>
            <div style={{ marginTop: 8, fontSize: 12, color: '#94a3b8' }}>
              测试码：正常票(A1B2C3D4) 已用票(USED1234) 过期票(EXP5678) 错误票(ERR9012)
            </div>
          </div>

          {result && (
            <div style={{
              padding: 20, borderRadius: 12, marginTop: 16,
              background: result.success ? '#f0fdf4' : '#fef2f2',
              border: `2px solid ${result.success ? '#86efac' : '#fca5a5'}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <span style={{ fontSize: 32 }}>{result.success ? '✅' : '❌'}</span>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 600, color: result.success ? '#166534' : '#991b1b' }}>
                    {result.success ? '核销成功' : '核销失败'}
                  </div>
                  {!result.success && result.message && (
                    <div style={{ fontSize: 13, color: '#dc2626', marginTop: 2 }}>{result.message}</div>
                  )}
                </div>
              </div>
              {result.success && result.ticket && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 13 }}>
                  <div style={{ color: '#64748b' }}>票号：</div><div style={{ color: '#0f172a', fontWeight: 500 }}>{result.ticket.ticketCode}</div>
                  <div style={{ color: '#64748b' }}>持票人：</div><div style={{ color: '#0f172a', fontWeight: 500 }}>{result.ticket.holderName}</div>
                  <div style={{ color: '#64748b' }}>票种：</div><div style={{ color: '#0f172a', fontWeight: 500 }}>{result.ticket.ticketProductName}</div>
                  <div style={{ color: '#64748b' }}>使用日期：</div><div style={{ color: '#0f172a', fontWeight: 500 }}>{dayjs(result.ticket.useDate).format('YYYY-MM-DD')}</div>
                  <div style={{ color: '#64748b' }}>核销时间：</div><div style={{ color: '#0f172a', fontWeight: 500 }}>{dayjs(result.redemption.redeemedAt).format('HH:mm:ss')}</div>
                  <div style={{ color: '#64748b' }}>闸口：</div><div style={{ color: '#0f172a', fontWeight: 500 }}>{result.redemption.gateName}</div>
                </div>
              )}
            </div>
          )}
        </div>

        <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h2 style={{ margin: '0 0 20px', color: '#0f172a', fontSize: 18 }}>📋 最近核销记录</h2>
          {history.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 0', color: '#94a3b8' }}>暂无核销记录</div>
          ) : (
            history.map((r, i) => (
              <div key={i} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: 14, background: i % 2 === 0 ? '#f8fafc' : '#fff', borderRadius: 8, marginBottom: 8,
              }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 16 }}>{r.success ? '✅' : '❌'}</span>
                    <span style={{ fontWeight: 500, color: '#0f172a' }}>{r.ticket.holderName}</span>
                    <span style={{ fontSize: 12, color: '#94a3b8' }}>{r.ticket.ticketCode}</span>
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                    {r.redemption.gateName} · {r.redemptionType === 'entry' ? '入场' : r.redemptionType === 'exit' ? '出场' : '再次入场'}
                  </div>
                </div>
                <div style={{ fontSize: 13, color: '#64748b' }}>{dayjs(r.redemption.redeemedAt).format('HH:mm:ss')}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default RedeemPage;
