import { useState } from 'react';

export default function Landing({ onCreateRoom, onJoinRoom, onViewResult }) {
  const [code, setCode] = useState('');

  return (
    <div className="landing">
      <div className="landing-hero">
        <h1 className="landing-title">MeetSync</h1>
        <p className="landing-subtitle">모두가 가능한 시간을 찾아드려요</p>
      </div>
      <div className="landing-cards">
        <div className="card">
          <div className="card-icon">📅</div>
          <h2>새 약속 만들기</h2>
          <p>날짜와 시간 범위를 설정하고<br />친구들에게 코드를 공유하세요</p>
          <button className="btn-primary" onClick={onCreateRoom}>약속 만들기</button>
        </div>
        <div className="card">
          <div className="card-icon">🔗</div>
          <h2>코드로 입장하기</h2>
          <p>친구에게 받은 코드를 입력해서<br />참여하거나 결과를 확인하세요</p>
          <input
            className="code-input"
            placeholder="초대 코드 입력 (예: AB1C2D)"
            value={code}
            onChange={e => setCode(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === 'Enter' && code.length === 6 && onJoinRoom(code)}
          />
          <button
            className="btn-primary"
            onClick={() => onJoinRoom(code)}
            disabled={code.length !== 6}
          >
            참여하기
          </button>
          <button
            className="btn-outline"
            onClick={() => onViewResult(code)}
            disabled={code.length !== 6}
          >
            결과만 보기
          </button>
        </div>
      </div>
    </div>
  );
}
