const face = document.getElementById('face');
const hourHand = document.getElementById('hourHand');
const minuteHand = document.getElementById('minuteHand');
const secondHand = document.getElementById('secondHand');
const digital = document.getElementById('digital');
const periodEl = document.getElementById('period');
const quizPrompt = document.getElementById('quizPrompt');
const feedback = document.getElementById('feedback');
const scoreEl = document.getElementById('score');
const quizBtn = document.getElementById('quizBtn');
const checkBtn = document.getElementById('checkBtn');
const resetBtn = document.getElementById('resetBtn');

let hours = 12, minutes = 0, seconds = 0;
let targetHours = null, targetMinutes = null;
let correct = 0, total = 0;
let dragging = null;

// Load score
const saved = localStorage.getItem('lantern-clock-score');
if (saved) {
  const s = JSON.parse(saved);
  correct = s.correct || 0;
  total = s.total || 0;
  updateScore();
}

// Generate hour marks
for (let i = 0; i < 12; i++) {
  const mark = document.createElement('div');
  mark.className = 'mark hour';
  mark.style.transform = `rotate(${i * 30}deg)`;
  face.appendChild(mark);
}

function updateClock() {
  const hAngle = (hours % 12) * 30 + minutes * 0.5;
  const mAngle = minutes * 6;
  const sAngle = seconds * 6;
  hourHand.style.transform = `rotate(${hAngle}deg)`;
  minuteHand.style.transform = `rotate(${mAngle}deg)`;
  secondHand.style.transform = `rotate(${sAngle}deg)`;

  const displayH = hours % 12 || 12;
  digital.textContent = `${String(displayH).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  periodEl.textContent = hours >= 12 ? 'PM' : 'AM';
}

function setTime(h, m) {
  hours = ((h % 24) + 24) % 24;
  minutes = ((m % 60) + 60) % 60;
  seconds = 0;
  updateClock();
}

function saveScore() {
  localStorage.setItem('lantern-clock-score', JSON.stringify({ correct, total }));
}

function updateScore() {
  scoreEl.textContent = `Correct: ${correct} / ${total}`;
}

// Drag hands
function getAngle(clientX, clientY) {
  const rect = face.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = clientX - cx;
  const dy = clientY - cy;
  let angle = Math.atan2(dy, dx) * 180 / Math.PI + 90;
  if (angle < 0) angle += 360;
  return angle;
}

face.addEventListener('pointerdown', (e) => {
  const target = e.target.closest('.hand');
  if (!target || target.classList.contains('second')) return;
  dragging = target.classList.contains('hour') ? 'hour' : 'minute';
  face.setPointerCapture(e.pointerId);
  e.preventDefault();
});

face.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const angle = getAngle(e.clientX, e.clientY);
  if (dragging === 'minute') {
    minutes = Math.round(angle / 6) % 60;
  } else {
    const h12 = Math.round(angle / 30) % 12;
    hours = (hours >= 12 ? 12 : 0) + (h12 === 0 ? 12 : h12);
    if (h12 === 0) hours = hours >= 12 ? 12 : 0;
    else hours = (hours >= 12 ? 12 : 0) + h12;
  }
  updateClock();
});

face.addEventListener('pointerup', () => { dragging = null; });
face.addEventListener('pointercancel', () => { dragging = null; });

// Quiz
quizBtn.addEventListener('click', () => {
  targetHours = Math.floor(Math.random() * 24);
  targetMinutes = Math.floor(Math.random() * 12) * 5; // multiples of 5 for clarity
  const th = targetHours % 12 || 12;
  const ap = targetHours >= 12 ? 'PM' : 'AM';
  quizPrompt.textContent = `Set the clock to ${String(th).padStart(2,'0')}:${String(targetMinutes).padStart(2,'0')} ${ap}`;
  feedback.textContent = '';
  feedback.className = 'feedback';
});

checkBtn.addEventListener('click', () => {
  if (targetHours === null) {
    feedback.textContent = 'Start a quiz first.';
    feedback.className = 'feedback';
    return;
  }
  total++;
  const match = hours === targetHours && minutes === targetMinutes;
  if (match) {
    correct++;
    feedback.textContent = 'Correct!';
    feedback.className = 'feedback correct';
  } else {
    feedback.textContent = 'Not quite. Try again or new quiz.';
    feedback.className = 'feedback wrong';
  }
  updateScore();
  saveScore();
});

resetBtn.addEventListener('click', () => {
  setTime(12, 0);
  targetHours = null;
  quizPrompt.textContent = 'Click “New Quiz” to start.';
  feedback.textContent = '';
});

// Live second hand for polish
setInterval(() => {
  seconds = (seconds + 1) % 60;
  if (seconds === 0) {
    // optional: advance minute if desired, but keep controlled by user mostly
  }
  updateClock();
}, 1000);

updateClock();
