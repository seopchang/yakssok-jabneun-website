import { useState } from 'react';
import Landing from './pages/Landing';
import CreateRoom from './pages/CreateRoom';
import ShareRoom from './pages/ShareRoom';
import Participate from './pages/Participate';
import Result from './pages/Result';
import { getRoom } from './db';
import './App.css';

export default function App() {
  const [page, setPage] = useState('landing');
  const [roomId, setRoomId] = useState(null);
  const [roomName, setRoomName] = useState('');

  const goLanding = () => setPage('landing');

  const handleCreated = (id) => {
    setRoomId(id);
    setPage('share');
  };

  const handleJoin = async (id) => {
    const room = await getRoom(id);
    if (!room) { alert('존재하지 않는 코드입니다.'); return; }
    setRoomId(id);
    setRoomName(room.name);
    setPage('participate');
  };

  const handleViewResult = async (id) => {
    const room = await getRoom(id);
    if (!room) { alert('존재하지 않는 코드입니다.'); return; }
    setRoomId(id);
    setPage('result');
  };

  const handleDone = (id) => {
    setRoomId(id);
    setPage('result');
  };

  return (
    <div className="app">
      <header className="app-header">
        <span className="logo" onClick={goLanding}>MeetSync</span>
      </header>
      <main className="app-main">
        {page === 'landing' && (
          <Landing onCreateRoom={() => setPage('create')} onJoinRoom={handleJoin} onViewResult={handleViewResult} />
        )}
        {page === 'create' && (
          <CreateRoom onCreated={handleCreated} onBack={goLanding} />
        )}
        {page === 'share' && (
          <ShareRoom
            roomId={roomId}
            roomName={roomName}
            onJoin={() => setPage('participate')}
            onViewResult={() => setPage('result')}
          />
        )}
        {page === 'participate' && (
          <Participate roomId={roomId} onDone={handleDone} onBack={goLanding} />
        )}
        {page === 'result' && (
          <Result roomId={roomId} onBack={goLanding} />
        )}
      </main>
    </div>
  );
}
