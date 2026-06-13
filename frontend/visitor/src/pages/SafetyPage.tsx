import React, { useEffect, useState } from 'react';
import { safetyApi } from '../api';

const SafetyPage: React.FC = () => {
  const [notice, setNotice] = useState<any>(null);
  const [acknowledged, setAcknowledged] = useState(false);

  useEffect(() => {
    loadNotice();
  }, []);

  const loadNotice = async () => {
    const res: any = await safetyApi.getNotice();
    setNotice(res.data);
  };

  const handleAcknowledge = async () => {
    try {
      await safetyApi.acknowledge({ visitorName: '游客', visitorPhone: '13800138000' });
      setAcknowledged(true);
      alert('已确认安全须知，祝您滑雪愉快！');
    } catch (e: any) {
      alert(e.message || '提交失败');
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <h1 style={{ margin: '0 0 24px', color: '#0c4a6e' }}>⚠️ 滑雪安全须知</h1>

      {notice && (
        <div style={{
          background: '#fff', borderRadius: 16, padding: 32,
          boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <span style={{
              background: '#fef3c7', color: '#92400e',
              padding: '4px 12px', borderRadius: 20, fontSize: 13,
            }}>版本 {notice.version}</span>
            {acknowledged && (
              <span style={{ color: '#16a34a', fontSize: 14, fontWeight: 500 }}>✓ 您已确认</span>
            )}
          </div>

          <div style={{ lineHeight: 2, color: '#334155', fontSize: 15, whiteSpace: 'pre-wrap' }}>
            {notice.content}
          </div>

          <div style={{
            marginTop: 32, padding: 20, background: '#fef2f2',
            borderRadius: 12, borderLeft: '4px solid #ef4444',
          }}>
            <div style={{ fontWeight: 'bold', color: '#991b1b', marginBottom: 8 }}>🚨 紧急救援电话</div>
            <div style={{ fontSize: 28, fontWeight: 'bold', color: '#dc2626' }}>400-888-9999</div>
          </div>

          <div style={{ marginTop: 32, display: 'flex', justifyContent: 'center' }}>
            <button onClick={handleAcknowledge} disabled={acknowledged} style={{
              padding: '14px 48px', fontSize: 16, fontWeight: 500,
              borderRadius: 10, border: 'none', cursor: acknowledged ? 'default' : 'pointer',
              background: acknowledged ? '#94a3b8' : 'linear-gradient(135deg, #dc2626, #b91c1c)',
              color: '#fff',
            }}>
              {acknowledged ? '✓ 已确认' : '我已阅读并同意安全须知'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SafetyPage;
