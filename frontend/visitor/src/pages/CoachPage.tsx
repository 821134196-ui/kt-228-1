import React, { useEffect, useState } from 'react';
import { coachApi } from '../api';
import dayjs from 'dayjs';

const courseTypeMap: Record<string, string> = {
  beginner: '入门课程',
  intermediate: '进阶课程',
  advanced: '高级课程',
  private: '私人教练',
};

const CoachPage: React.FC = () => {
  const [coaches, setCoaches] = useState<any[]>([]);
  const [filter, setFilter] = useState<any>({});
  const [selected, setSelected] = useState<any>(null);
  const [slots, setSlots] = useState<any[]>([]);
  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    courseType: 'beginner' as any,
    date: dayjs().add(1, 'day').format('YYYY-MM-DD'),
    startTime: '09:00',
    endTime: '11:00',
    participants: 1,
    note: '',
  });

  useEffect(() => {
    loadCoaches();
  }, [filter]);

  const loadCoaches = async () => {
    const res: any = await coachApi.list({ status: 'active', ...filter, pageSize: 50 });
    setCoaches(res.data?.list || []);
  };

  const loadSlots = async (coach: any, date: string) => {
    const res: any = await coachApi.getAvailableSlots(coach.id, date);
    setSlots(res.data || []);
  };

  const handleSelect = (coach: any) => {
    setSelected(coach);
    loadSlots(coach, form.date);
  };

  const handleDateChange = (date: string) => {
    setForm({ ...form, date });
    if (selected) loadSlots(selected, date);
  };

  const handleBooking = async () => {
    if (!form.customerName || !form.customerPhone) {
      alert('请填写姓名和手机号');
      return;
    }
    try {
      await coachApi.createBooking({
        coachId: selected.id,
        ...form,
      });
      alert('预约成功！');
      setSelected(null);
      setForm({ customerName: '', customerPhone: '', courseType: 'beginner', date: dayjs().add(1, 'day').format('YYYY-MM-DD'), startTime: '09:00', endTime: '11:00', participants: 1, note: '' });
    } catch (e: any) {
      alert(e.message || '预约失败');
    }
  };

  return (
    <div>
      <h1 style={{ margin: '0 0 24px', color: '#0c4a6e' }}>🎿 教练预约</h1>

      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        <span style={{ color: '#475569', fontSize: 14, alignSelf: 'center' }}>等级：</span>
        {[
          { label: '全部', value: undefined },
          { label: 'L1 初级', value: 'L1' },
          { label: 'L2 中级', value: 'L2' },
          { label: 'L3 高级', value: 'L3' },
          { label: 'L4 专家', value: 'L4' },
        ].map(opt => (
          <button key={opt.label} onClick={() => setFilter({ level: opt.value })} style={{
            padding: '6px 16px', borderRadius: 20, border: 'none',
            background: filter.level === opt.value ? '#0284c7' : '#fff',
            color: filter.level === opt.value ? '#fff' : '#475569',
            cursor: 'pointer', fontSize: 13,
          }}>{opt.label}</button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {coaches.map((c: any) => (
          <div key={c.id} style={{
            background: '#fff', borderRadius: 12, padding: 20,
            boxShadow: '0 4px 12px rgba(0,0,0,0.08)', cursor: 'pointer',
            transition: 'transform 0.2s',
          }} onClick={() => handleSelect(c)}
            onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-4px)')}
            onMouseLeave={e => (e.currentTarget.style.transform = 'none')}
          >
            <div style={{
              width: 80, height: 80, borderRadius: '50%',
              background: 'linear-gradient(135deg, #38bdf8, #0ea5e9)',
              margin: '0 auto 12px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 36,
            }}>👨‍🏫</div>
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ margin: '0 0 4px', color: '#0c4a6e' }}>{c.name}</h3>
              <div style={{ fontSize: 13, color: '#0284c7', marginBottom: 8 }}>等级 {c.level}</div>
              <div style={{ fontSize: 14, color: '#f59e0b', marginBottom: 4 }}>⭐ {c.rating} 分</div>
              <div style={{ fontSize: 13, color: '#64748b', marginBottom: 4 }}>累计 {c.totalSessions} 节课</div>
              <div style={{ fontSize: 13, color: '#64748b', marginBottom: 12 }}>
                专长：{c.specialties?.slice(0, 2).join('、') || '通用'}
              </div>
              <div style={{ fontSize: 18, fontWeight: 'bold', color: '#dc2626' }}>¥{c.hourlyRate}<span style={{ fontSize: 13, color: '#64748b', fontWeight: 'normal' }}>/小时</span></div>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000,
        }} onClick={() => setSelected(null)}>
          <div onClick={e => e.stopPropagation()} style={{
            background: '#fff', borderRadius: 16, padding: 32,
            width: 500, maxHeight: '90vh', overflow: 'auto',
          }}>
            <h2 style={{ margin: '0 0 8px', color: '#0c4a6e' }}>预约教练 - {selected.name}</h2>
            <div style={{ fontSize: 14, color: '#64748b', marginBottom: 24 }}>
              {selected.level}级 · ⭐{selected.rating} · ¥{selected.hourlyRate}/小时
            </div>
            {selected.bio && <p style={{ color: '#475569', marginBottom: 20, fontSize: 14 }}>{selected.bio}</p>}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>姓名 *</label>
                  <input value={form.customerName} onChange={e => setForm({ ...form, customerName: e.target.value })}
                    style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>手机号 *</label>
                  <input value={form.customerPhone} onChange={e => setForm({ ...form, customerPhone: e.target.value })}
                    style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>课程类型</label>
                <select value={form.courseType} onChange={e => setForm({ ...form, courseType: e.target.value as any })}
                  style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }}>
                  {Object.entries(courseTypeMap).map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
                <div>
                  <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>预约日期</label>
                  <input type="date" value={form.date} onChange={e => handleDateChange(e.target.value)}
                    style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>开始时间</label>
                  <input type="time" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })}
                    style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>结束时间</label>
                  <input type="time" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })}
                    style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>人数</label>
                <input type="number" min={1} max={10} value={form.participants}
                  onChange={e => setForm({ ...form, participants: parseInt(e.target.value) || 1 })}
                  style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>备注</label>
                <textarea value={form.note} onChange={e => setForm({ ...form, note: e.target.value })}
                  rows={2} style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1', resize: 'none' }} />
              </div>
            </div>
            <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
              <button onClick={() => setSelected(null)} style={{
                flex: 1, padding: 12, borderRadius: 8, border: '1px solid #cbd5e1',
                background: '#fff', color: '#475569', cursor: 'pointer',
              }}>取消</button>
              <button onClick={handleBooking} style={{
                flex: 1, padding: 12, borderRadius: 8, border: 'none',
                background: 'linear-gradient(135deg, #0284c7, #0369a1)',
                color: '#fff', cursor: 'pointer', fontWeight: 500,
              }}>确认预约</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoachPage;
