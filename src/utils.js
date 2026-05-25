export function generateRoomId() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

export function getDatesInRange(startDate, endDate) {
  const dates = [];
  const cur = new Date(startDate);
  const end = new Date(endDate);
  while (cur <= end) {
    dates.push(cur.toISOString().slice(0, 10));
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}

export function getTimeSlots(startHour, endHour) {
  const slots = [];
  for (let h = startHour; h < endHour; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`);
    slots.push(`${String(h).padStart(2, '0')}:30`);
  }
  return slots;
}

export function computeHeatmap(participants, dates, timeSlots) {
  const map = {};
  dates.forEach(d => {
    map[d] = {};
    timeSlots.forEach(t => {
      map[d][t] = [];
    });
  });
  participants.forEach(p => {
    (p.availability || []).forEach(slot => {
      const [date, time] = slot.split('|');
      if (map[date] && map[date][time] !== undefined) {
        map[date][time].push(p.name);
      }
    });
  });
  return map;
}

export function getGoldenTimes(heatmap, totalCount) {
  const golden = [];
  Object.entries(heatmap).forEach(([date, times]) => {
    Object.entries(times).forEach(([time, names]) => {
      if (names.length === totalCount && totalCount > 0) {
        golden.push({ date, time, names });
      }
    });
  });
  return golden;
}

export function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' });
}
