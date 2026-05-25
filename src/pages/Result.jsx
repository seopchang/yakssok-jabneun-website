import React, { useEffect, useState } from 'react';
import { getRoom } from '../db';
import { getTimeSlots, computeHeatmap, getGoldenTimes, formatDate } from '../utils';

export default function Result({ roomId, onBack }) {
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeDateIdx, setActiveDateIdx] = useState(0);

  useEffect(() => {
    getRoom(roomId).then(r => { setRoom(r); setLoading(false); });
  }, [roomId]);

  if (loading) return <div className="page center"><p>불러오는 중...</p></div>;
  if (!room) return (
    <div className="page center">
      <p className="error">존재하지 않는 방입니다.</p>
      <button className="btn-secondary" onClick={onBack}>돌아가기</button>
    </div>
  );

  const timeSlots = getTimeSlots(room.startHour, room.endHour);
  const participants = room.participants ? Object.values(room.participants) : [];
  const heatmap = computeHeatmap(participants, room.dates, timeSlots);
  const golden = getGoldenTimes(heatmap, participants.length);
  const total = participants.length;
  const activeDate = room.dates[activeDateIdx];

  const getColor = (count) => {
    if (count === 0 || total === 0) return '#F3F4F6';
    const ratio = count / total;
    if (ratio === 1) return '#10B981';
    if (ratio >= 0.75) return '#6EE7B7';
    if (ratio >= 0.5) return '#A7F3D0';
    if (ratio >= 0.25) return '#D1FAE5';
    return '#ECFDF5';
  };

  return (
    <div className="page">
      <button className="btn-back" onClick={onBack}>← 뒤로</button>
      <h2 className="page-title">{room.name} — 결과</h2>

      <div className="result-stats">
        <div className="stat-chip">참가자 {total}/{room.maxPeople}명</div>
        {total < room.maxPeople && (
          <div className="stat-chip waiting">아직 {room.maxPeople - total}명 대기 중</div>
        )}
      </div>

      {golden.length > 0 && (
        <div className="golden-box">
          <h3>🎯 골든타임 — 모두가 가능한 시간</h3>
          <ul>
            {golden.map((g, i) => (
              <li key={i}>{formatDate(g.date)} {g.time}</li>
            ))}
          </ul>
        </div>
      )}

      {total === 0 ? (
        <p className="empty-msg">아직 참여자가 없습니다.</p>
      ) : (
        <>
          <div className="legend">
            <span style={{ background: '#ECFDF5' }} />1명
            <span style={{ background: '#A7F3D0' }} />절반
            <span style={{ background: '#6EE7B7' }} />대부분
            <span style={{ background: '#10B981' }} />전원 ✨
          </div>

          {/* 날짜 탭 */}
          <div className="date-tabs">
            {room.dates.map((d, i) => {
              const hasGolden = golden.some(g => g.date === d);
              return (
                <button
                  key={d}
                  className={`date-tab ${i === activeDateIdx ? 'active' : ''}`}
                  onClick={() => setActiveDateIdx(i)}
                >
                  <span className="date-tab-label">{formatDate(d)}</span>
                  {hasGolden && <span className="date-tab-badge golden-badge">✨</span>}
                </button>
              );
            })}
          </div>

          {/* 시간 리스트 */}
          <div className="time-list result">
            {timeSlots.map(t => {
              const names = heatmap[activeDate]?.[t] || [];
              const isGolden = names.length === total && total > 0;
              return (
                <div
                  key={t}
                  className={`time-row result-row ${isGolden ? 'golden' : ''}`}
                  style={{ background: getColor(names.length) }}
                  title={names.length > 0 ? names.join(', ') : '없음'}
                >
                  <span className="time-row-label">{t}</span>
                  <span className="time-row-names">
                    {names.length > 0 ? names.join(', ') : '—'}
                  </span>
                  <span className="time-row-count">{names.length > 0 ? `${names.length}명` : ''}</span>
                </div>
              );
            })}
          </div>

          <div className="participants-list">
            <h3>참가자</h3>
            {participants.map((p, i) => (
              <div key={i} className="participant-chip">{p.name}</div>
            ))}
          </div>
        </>
      )}

      <div className="room-code-small">초대 코드: <strong>{roomId}</strong></div>
    </div>
  );
}
