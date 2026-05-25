import emailjs from '@emailjs/browser';

const SERVICE_ID = 'service_z7c3x9a';
const TEMPLATE_ID = 'template_j9ixnjf';
const PUBLIC_KEY = '15jaFRtqBSVhTRuWa';

export async function sendResultEmails(participants, goldenTimes, roomName) {
  const goldenText = goldenTimes.length > 0
    ? goldenTimes.map(t => `${t.date} ${t.time}`).join(', ')
    : '모두가 가능한 시간이 없습니다.';

  const promises = participants.map(p =>
    emailjs.send(SERVICE_ID, TEMPLATE_ID, {
      to_email: p.email,
      to_name: p.name,
      room_name: roomName,
      golden_times: goldenText,
      all_participants: participants.map(x => x.name).join(', '),
    }, PUBLIC_KEY)
  );

  return Promise.all(promises);
}
