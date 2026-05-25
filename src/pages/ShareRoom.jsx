export default function ShareRoom({ roomId, roomName, onJoin, onViewResult }) {
  const copied = () => {
    navigator.clipboard.writeText(roomId);
    alert('코드가 복사됐어요!');
  };

  return (
    <div className="page center">
      <div className="share-box">
        <div className="share-icon">🎉</div>
        <h2>약속이 만들어졌어요!</h2>
        <p className="share-subtitle">{roomName}</p>
        <p className="share-desc">아래 코드를 친구들에게 공유하세요</p>
        <div className="room-code">{roomId}</div>
        <button className="btn-copy" onClick={copied}>코드 복사하기</button>
        <div className="share-divider">
          <button className="btn-primary full" onClick={onJoin}>내 가능한 시간 입력하기</button>
          <button className="btn-outline full" onClick={onViewResult}>결과 보기</button>
        </div>
      </div>
    </div>
  );
}
