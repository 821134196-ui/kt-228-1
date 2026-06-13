import React, { useState, useEffect } from 'react';
import dayjs from 'dayjs';

const SchedulePage: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [schedules, setSchedules] = useState<Record<string, any[]>>({});

  useEffect(() => {
    const weekData: Record<string, any[]> = {};
    for (let i = 0; i < 7; i++) {
      const date = dayjs().add(i, 'day').format('YYYY-MM-DD');
      weekData[date] = [
        { startTime: '09:00', endTime: '12:00', isAvailable: true, note: '' },
        { startTime: '13:30', endTime: '17:30', isAvailable: true, note: '下午时段' },
      ];
      if (i === 2 || i === 4) {
        weekData[date].push({ startTime: '18:00', endTime: '21:00', isAvailable: false, note: '私人安排' });
      }
    }
    setSchedules(weekData);
  }, []);

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    date: selectedDate,
    startTime: '09:00',
    endTime: '12:00',
    isAvailable: true,
    note: '',
  });

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = dayjs().add(i, 'day');
    return {
      date: d.format('YYYY-MM-DD'),
      label: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.day()],
      day: d.format('DD'),
    };
  });

  const handleAdd = () => {
    const list = schedules[form.date] || [];
    setSchedules({
      ...schedules,
      [form.date]: [...list, { ...form }],
    });
    setShowModal(false);
    alert('档期已添加');
  };

  const toggleAvailable = (date: string, idx: number) => {
    const list = schedules[date] || [];
    list[idx] = { ...list[idx], isAvailable: !list[idx].isAvailable };
    setSchedules({ ...schedules, [date]: [...list] });
  };

  const removeSchedule = (date: string, idx: number) => {
    if (confirm('确定删除此档期？')) {
      const list = schedules[date] || [];
      list.splice(idx, 1);
      setSchedules({ ...schedules, [date]: [...list] });
    }
  };

  const currentSchedules = schedules[selectedDate] || [];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ margin: 0, color: '#0f172a' }}>⏰ 档期设置</h1>
        <button onClick={() => { setForm({ ...form, date: selectedDate }); setShowModal(true); }} style={{
          padding: '10px 24px', borderRadius: 8, border: 'none', cursor: 'pointer',
          background: '#3b82f6', color: '#fff', fontWeight: 500,
        }}>+ 添加档期</button>
      </div>

      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, marginBottom: 24,
      }}>
        {weekDays.map(d => (
          <div key={d.date} onClick={() => setSelectedDate(d.date)} style={{
            padding: 16, textAlign: 'center', borderRadius: 10, cursor: 'pointer',
            background: selectedDate === d.date ? '#3b82f6' : '#fff',
            color: selectedDate === d.date ? '#fff' : '#0f172a',
            boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
          }}>
            <div style={{ fontSize: 12, opacity: 0.8 }}>{d.label}</div>
            <div style={{ fontSize: 24, fontWeight: 'bold', marginTop: 4 }}>{d.day}</div>
            <div style={{ fontSize: 11, marginTop: 4, opacity: 0.9 }}>
              {(schedules[d.date] || []).filter(s => s.isAvailable).length}个时段
            </div>
          </div>
        ))}
      </div>

      <div style={{
        background: '#fff', borderRadius: 12, padding: 24,
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
      }}>
        <h2 style={{ margin: '0 0 20px', color: '#0f172a', fontSize: 18 }}>
          {dayjs(selectedDate).format('YYYY年MM月DD日')} 的档期
        </h2>
        {currentSchedules.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: '#94a3b8' }}>
            暂无档期，点击右上角添加
          </div>
        ) : (
          currentSchedules.map((s, idx) => (
            <div key={idx} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: 16, background: '#f8fafc', borderRadius: 8, marginBottom: 12,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{
                  fontSize: 22, fontWeight: 'bold', color: s.isAvailable ? '#22c55e' : '#94a3b8',
                  minWidth: 160,
                }}>
                  {s.startTime} - {s.endTime}
                </div>
                <span style={{
                  padding: '4px 12px', borderRadius: 20, fontSize: 12,
                  background: s.isAvailable ? '#dcfce7' : '#e2e8f0',
                  color: s.isAvailable ? '#166534' : '#475569',
                }}>{s.isAvailable ? '可预约' : '不可预约'}</span>
                {s.note && <span style={{ fontSize: 13, color: '#64748b' }}>{s.note}</span>}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => toggleAvailable(selectedDate, idx)} style={{
                  padding: '6px 16px', borderRadius: 6, border: '1px solid #cbd5e1',
                  background: '#fff', color: '#475569', cursor: 'pointer', fontSize: 13,
                }}>{s.isAvailable ? '设为不可用' : '设为可用'}</button>
                <button onClick={() => removeSchedule(selectedDate, idx)} style={{
                  padding: '6px 16px', borderRadius: 6, border: 'none',
                  background: '#fee2e2', color: '#dc2626', cursor: 'pointer', fontSize: 13,
                }}>删除</button>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        }} onClick={() => setShowModal(false)}>
          <div onClick={e => e.stopPropagation()} style={{
            background: '#fff', borderRadius: 16, padding: 32, width: 400,
          }}>
            <h2 style={{ margin: '0 0 24px', color: '#0f172a' }}>添加档期</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>日期</label>
                <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                  style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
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
                <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input type="checkbox" checked={form.isAvailable}
                    onChange={e => setForm({ ...form, isAvailable: e.target.checked })} />
                  <span style={{ color: '#475569', fontSize: 14 }}>设为可预约</span>
                </label>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 6, color: '#475569', fontSize: 14 }}>备注</label>
                <input value={form.note} onChange={e => setForm({ ...form, note: e.target.value })}
                  placeholder="可选，如：私人时间、午餐休息等"
                  style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }} />
              </div>
            </div>
            <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
              <button onClick={() => setShowModal(false)} style={{
                flex: 1, padding: 12, borderRadius: 8, border: '1px solid #cbd5e1',
                background: '#fff', color: '#475569', cursor: 'pointer',
              }}>取消</button>
              <button onClick={handleAdd} style={{
                flex: 1, padding: 12, borderRadius: 8, border: 'none',
                background: '#3b82f6', color: '#fff', cursor: 'pointer', fontWeight: 500,
              }}>确定添加</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchedulePage;
