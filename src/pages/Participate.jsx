import React, { useState, useRef, useCallback, useEffect } from 'react';
import { getRoom, addParticipant } from '../db';
import { getTimeSlots, computeHeatmap, getGoldenTimes, formatDate } from '../utils';
import { sendResultEmails } from '../emailService';

export default function Participate({ roomId, onDone, onBack }) {
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState('info');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [activeDateIdx, setActiveDateIdx] = useState(0);

  const isDragging = useRef(false);
  const dragMode = useRef('add');
  const lastCell = useRef(null);

  useEffect(() => {
    getRoom(roomId).then(r => { setRoom(r); setLoading(false); });
  }, [roomId]);

  const timeSlots = room ? getTimeSlots(room.startHour, room.endHour) : [];
  const activeDate = room ? room.dates[activeDateIdx] : null;

  const handleInfoNext = () => {
    if (!name.trim()) { setError('이름을 입력해주세요.'); return; }
    if (!email.trim() || !email.includes('@')) { setError('올바른 이메일을 입력해주세요.'); return; }
    setError('');
    setStep('select');
  };

  const toggleCell = useCallback((date, time) => {
    const key = `${date}|${time}`;
    setSelected(prev => {
      const next = new Set(prev);
      if (dragMode.current === 'add') next.add(key);
      else next.delete(key);
      return next;
    });
  }, []);

  const onCellMouseDown = (time) => {
    const key = `${activeDate}|${time}`;
    dragMode.current = selected.has(key) ? 'remove' : 'add';
    isDragging.current = true;
    lastCell.current = key;
    toggleCell(activeDate, time);
  };

  const onCellMouseEnter = (time) => {
    if (!isDragging.current) return;
    const key = `${activeDate}|${time}`;
    if (key === lastCell.current) return;
    lastCell.current = key;
    toggleCell(activeDate, time);
  };

  const onMouseUp = () => { isDragging.current = false; };

  const onTouchStart = (e, time) => {
    e.preventDefault();
    const key = `${activeDate}|${time}`;
    dragMode.current = selected.has(key) ? 'remove' : 'add';
    isDragging.current = true;
    lastCell.current = key;
    toggleCell(activeDate, time);
  };

  const onTouchMove = (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const el = document.elementFromPoint(touch.clientX, touch.clientY);
    const t = el?.dataset?.timeSlot;
    if (!t || `${activeDate}|${t}` === lastCell.current) return;
    lastCell.current = `${activeDate}|${t}`;
    toggleCell(activeDate, t);
  };

  const handleSubmit = async () => {
    if (selected.size === 0) { setError('가능한 시간을 하나 이상 선택해주세요.'); return; }
    setSubmitting(true);
    setError('');
    const participant = { name: name.trim(), email: email.trim(), availability: [...selected] };
    const updatedRoom = await addParticipant(roomId, participant);
    const isLast = updatedRoom.participants.length >= updatedRoom.maxPeople;
    if (isLast) {
      try {
        const heatmap = computeHeatmap(updatedRoom.participants, updatedRoom.dates, timeSlots);
        const golden = getGoldenTimes(heatmap, updatedRoom.participants.length);
        await sendResultEmails(updatedRoom.participants, golden, updatedRoom.name);
      } catch (e) {
        console.warn('이메일 발송 실패:', e);
      }
    }
    setSubmitting(false);
    onDone(roomId);
  };

  if (loading) return <div className="page center"><p>불러오는 중...</p></div>;
  if (!room) return (
    <div className="page center">
      <p className="error">존재하지 않는 방입니다.</p>
      <button className="btn-secondary" onClick={onBack}>돌아가기</button>
    </div>
  );

  if (step === 'info') {
    return (
      <div className="page">
        <button className="btn-back" onClick={onBack}>← 뒤로</button>
        <h2 className="page-title">{room.name}</h2>
        <p className="page-subtitle">참여 정보를 입력해주세요</p>
        <div className="form-group">
          <label>이름</label>
          <input className="input" placeholder="홍길동" value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div className="form-group">
          <label>이메일 (결과 알림용)</label>
          <input className="input" type="email" placeholder="example@email.com" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        {error && <p className="error">{error}</p>}
        <button className="btn-primary full" onClick={handleInfoNext}>다음 →</button>
      </div>
    );
  }

  const selectedCountForDate = timeSlots.filter(t => selected.has(`${activeDate}|${t}`)).length;

  return (
    <div className="page" onMouseUp={onMouseUp}>
      <button className="btn-back" onClick={() => setStep('info')}>← 뒤로</button>
      <h2 className="page-title">{room.name}</h2>
      <p className="page-subtitle">날짜를 선택하고 가능한 시간을 드래그하세요</p>

      {/* 날짜 탭 */}
      <div className="date-tabs">
        {room.dates.map((d, i) => {
          const count = timeSlots.filter(t => selected.has(`${d}|${t}`)).length;
          return (
            <button
              key={d}
              className={`date-tab ${i === activeDateIdx ? 'active' : ''}`}
              onClick={() => setActiveDateIdx(i)}
            >
              <span className="date-tab-label">{formatDate(d)}</span>
              {count > 0 && <span className="date-tab-badge">{count}</span>}
            </button>
          );
        })}
      </div>

      {/* 시간 그리드 — 세로 단일 컬럼 */}
      <div
        className="time-list"
        onTouchMove={onTouchMove}
        style={{ touchAction: 'none' }}
      >
        {timeSlots.map(t => {
          const key = `${activeDate}|${t}`;
          const isSelected = selected.has(key);
          return (
            <div
              key={t}
              data-time-slot={t}
              className={`time-row ${isSelected ? 'selected' : ''}`}
              onMouseDown={() => onCellMouseDown(t)}
              onMouseEnter={() => onCellMouseEnter(t)}
              onTouchStart={(e) => onTouchStart(e, t)}
            >
              <span className="time-row-label" data-time-slot={t}>{t}</span>
              <span className="time-row-bar" data-time-slot={t} />
            </div>
          );
        })}
      </div>

      <p className="select-count">{selectedCountForDate > 0 ? `이 날 ${selectedCountForDate}개 선택됨` : '이 날 선택 없음'} · 전체 {selected.size}개</p>

      {error && <p className="error">{error}</p>}
      <button className="btn-primary full" onClick={handleSubmit} disabled={submitting}>
        {submitting ? '제출 중...' : '제출하기'}
      </button>
    </div>
  );
}
