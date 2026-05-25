import { db } from './firebase';
import { ref, set, get, update, push } from 'firebase/database';

export async function saveRoom(roomId, roomData) {
  await set(ref(db, `rooms/${roomId}`), roomData);
}

export async function getRoom(roomId) {
  const snap = await get(ref(db, `rooms/${roomId}`));
  return snap.exists() ? snap.val() : null;
}

export async function updateRoom(roomId, updates) {
  await update(ref(db, `rooms/${roomId}`), updates);
}

export async function addParticipant(roomId, participant) {
  const snap = await get(ref(db, `rooms/${roomId}`));
  if (!snap.exists()) return null;
  const room = snap.val();
  const participants = room.participants ? Object.values(room.participants) : [];
  participants.push(participant);
  await update(ref(db, `rooms/${roomId}`), { participants });
  return { ...room, participants };
}
