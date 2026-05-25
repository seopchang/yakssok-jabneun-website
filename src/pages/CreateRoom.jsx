import { useState } from 'react';
import { generateRoomId } from '../utils';
import { saveRoom } from '../db';

const DAYS = ['일', '월', '화', '수', '목', '금', '토'];

function getCalendarDays(year, month) {
  const first = new Date(year, month, 1).getDay();
  const last = new Date(year, month + 1, 0).getDate();
  return { first, last };
}

function toDateStr(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export default function CreateRoom({ onCreated, onBack }) {
  const today = new Date();
  const [roomName, setRoomName] = useState('');
  const [startHour, setStartHour] = useState(9);
  const [endHour, setEndHour] = useState(22);
  const [maxPeople, setMaxPeople] = useState(4);
  const [error, setError] = useState('');
  const [selectedDates, setSelectedDates] = useState([]);
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const { first, last } = getCalendarDays(calYear, calMonth);

  const toggleDate = (dateStr) => {
    setSelectedDates(prev =>
      prev.includes(dateStr) ? prev.filter(d => d !== dateStr) : [...prev, dateStr].sort()
    );
  };

  const prevMonth = () => {
    if (calMonth === 0) { setCalYear(y => y - 1); setCalMonth(11); }
    else setCalMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (calMonth === 11) { setCalYear(y => y + 1); setCalMonth(0); }
    else setCalMonth(m => m + 1);
  };

  const handleCreate = async () => {
    if (!roomName.trim()) { setError('약속 이름을 입력해주세요.'); return; }
    if (selectedDates.length === 0) { setError('날짜를 하나 이상 선택해주세요.'); return; }
    if (startHour >= endHour) { setError('시작 시간이 종료 시간보다 늦습니다.'); return; }

    setError('');
    const roomId = generateRoomId();
    const room = {
      id: roomId,
      name: roomName.trim(),
      dates: selectedDates,
      startHour,
      endHour,
      maxPeople,
      participants: [],
      createdAt: Date.now(),
    };
    await saveRoom(roomId, room);
    onCreated(roomId);
  };

  const todayStr = toDateStr(today.getFullYear(), today.getMonth(), today.getDate());

  return (
    <div className="page">
      <button className="btn-back" onClick={onBack}>← 뒤로</button>
      <h2 className="page-title">새 약속 만들기</h2>

      <div className="form-group">
        <label>약속 이름</label>
        <input className="input" placeholder="예: 5월 회식 날짜 정하기" value={roomName} onChange={e => setRoomName(e.target.value)} />
      </div>

      <div className="form-group">
        <label>후보 날짜 선택 <span className="label-hint">({selectedDates.length}개 선택됨)</span></label>
        <div className="cal-card">
          <div className="cal-header">
            <button className="cal-nav" onClick={prevMonth}>‹</button>
            <span className="cal-title">{calYear}년 {calMonth + 1}월</span>
            <button className="cal-nav" onClick={nextMonth}>›</button>
          </div>
          <div className="cal-grid">
            {DAYS.map(d => <div key={d} className="cal-day-name">{d}</div>)}
            {Array.from({ length: first }).map((_, i) => <div key={`e${i}`} />)}
            {Array.from({ length: last }).map((_, i) => {
              const day = i + 1;
              const dateStr = toDateStr(calYear, calMonth, day);
              const isSelected = selectedDates.includes(dateStr);
              const isPast = dateStr < todayStr;
              return (
                <button
                  key={day}
                  className={`cal-day ${isSelected ? 'selected' : ''} ${isPast ? 'past' : ''} ${dateStr === todayStr ? 'today' : ''}`}
                  onClick={() => !isPast && toggleDate(dateStr)}
                  disabled={isPast}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
        {selectedDates.length > 0 && (
          <div className="selected-dates">
            {selectedDates.map(d => (
              <span key={d} className="selected-date-chip">
                {d.slice(5)}
                <button onClick={() => toggleDate(d)}>×</button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>시작 시간</label>
          <select className="input" value={startHour} onChange={e => setStartHour(Number(e.target.value))}>
            {hours.map(h => <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>종료 시간</label>
          <select className="input" value={endHour} onChange={e => setEndHour(Number(e.target.value))}>
            {hours.map(h => <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>)}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label>참가 인원 수</label>
        <input className="input" type="number" min={2} max={20} value={maxPeople} onChange={e => setMaxPeople(Number(e.target.value))} />
      </div>

      {error && <p className="error">{error}</p>}
      <button className="btn-primary full" onClick={handleCreate}>약속 만들기</button>
    </div>
  );
}
