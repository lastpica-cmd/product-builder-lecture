// ===== Lotto 6/45 Generator =====

// State
let history = [];
let totalGenerated = 0;
let numberFrequency = {};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  createParticles();
  loadHistory();
  initPartnerForm();
});

// ===== Theme Management =====
function initTheme() {
  const themeToggleBtn = document.getElementById('themeToggle');
  const iconSpan = themeToggleBtn.querySelector('.icon');
  
  const savedTheme = localStorage.getItem('lottoTheme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme, iconSpan);

  themeToggleBtn.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('lottoTheme', newTheme);
    updateThemeIcon(newTheme, iconSpan);
  });
}

function updateThemeIcon(theme, iconSpan) {
  iconSpan.textContent = theme === 'dark' ? '☀️' : '🌙';
}

// ===== Background Particles =====
function createParticles() {
  const container = document.getElementById('bgParticles');
  const colors = ['#fbbf24', '#60a5fa', '#f472b6', '#a78bfa', '#34d399'];

  for (let i = 0; i < 30; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    const size = Math.random() * 4 + 2;
    const color = colors[Math.floor(Math.random() * colors.length)];

    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.background = color;
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.animationDuration = `${Math.random() * 15 + 10}s`;
    particle.style.animationDelay = `${Math.random() * 10}s`;

    container.appendChild(particle);
  }
}

// ===== Get Ball Color Class =====
function getBallColor(num) {
  if (num <= 10) return 'ball-yellow';
  if (num <= 20) return 'ball-blue';
  if (num <= 30) return 'ball-red';
  if (num <= 40) return 'ball-gray';
  return 'ball-green';
}

// ===== Generate Random Lotto Numbers =====
function generateNumbers() {
  const numbers = [];
  while (numbers.length < 6) {
    const num = Math.floor(Math.random() * 45) + 1;
    if (!numbers.includes(num)) {
      numbers.push(num);
    }
  }
  numbers.sort((a, b) => a - b);

  let bonus;
  do {
    bonus = Math.floor(Math.random() * 45) + 1;
  } while (numbers.includes(bonus));

  return { numbers, bonus };
}

// ===== Create Ball Element =====
function createBallElement(num, delay = 0, size = 'normal') {
  const ball = document.createElement('div');
  ball.className = `lotto-ball ${getBallColor(num)}`;
  ball.textContent = num;
  ball.style.animationDelay = `${delay}s`;
  return ball;
}

// ===== Generate Single Game =====
function generateLotto() {
  const btn = document.getElementById('btnGenerate');
  btn.classList.add('spinning');
  setTimeout(() => btn.classList.remove('spinning'), 500);

  const { numbers, bonus } = generateNumbers();

  // Display main balls
  const container = document.getElementById('ballsContainer');
  container.innerHTML = '';

  numbers.forEach((num, i) => {
    const ball = createBallElement(num, i * 0.1);
    container.appendChild(ball);
  });

  // Display bonus ball
  const bonusSection = document.getElementById('bonusSection');
  bonusSection.style.display = 'block';
  const bonusBall = document.getElementById('bonusBall');
  bonusBall.innerHTML = '';
  const bBall = createBallElement(bonus, 0.7);
  bonusBall.appendChild(bBall);

  // Add to history
  addToHistory(numbers, bonus);

  // Update stats
  updateStats(numbers);

  // Confetti
  createConfetti();

  // Hide multi games
  document.getElementById('multiGames').style.display = 'none';
}

// ===== Generate Multiple Games =====
function generateMultiple() {
  const btn = document.getElementById('btnMulti');
  btn.classList.add('spinning');
  setTimeout(() => btn.classList.remove('spinning'), 500);

  const games = [];
  for (let i = 0; i < 5; i++) {
    games.push(generateNumbers());
  }

  // Display first game in main area
  const container = document.getElementById('ballsContainer');
  container.innerHTML = '';
  games[0].numbers.forEach((num, i) => {
    container.appendChild(createBallElement(num, i * 0.1));
  });

  const bonusSection = document.getElementById('bonusSection');
  bonusSection.style.display = 'block';
  const bonusBall = document.getElementById('bonusBall');
  bonusBall.innerHTML = '';
  bonusBall.appendChild(createBallElement(games[0].bonus, 0.7));

  // Display all games
  const multiSection = document.getElementById('multiGames');
  multiSection.style.display = 'block';
  const gamesList = document.getElementById('gamesList');
  gamesList.innerHTML = '';

  games.forEach((game, idx) => {
    const row = document.createElement('div');
    row.className = 'game-row';
    row.style.animationDelay = `${idx * 0.1}s`;

    const label = document.createElement('span');
    label.className = 'game-label';
    label.textContent = String.fromCharCode(65 + idx); // A, B, C, D, E
    row.appendChild(label);

    const ballsDiv = document.createElement('div');
    ballsDiv.className = 'game-balls';

    game.numbers.forEach((num, i) => {
      const ball = createBallElement(num, (idx * 0.1) + (i * 0.05));
      ballsDiv.appendChild(ball);
    });

    // Separator
    const sep = document.createElement('span');
    sep.className = 'game-bonus-sep';
    sep.textContent = '+';
    ballsDiv.appendChild(sep);

    // Bonus
    const bonusBallEl = createBallElement(game.bonus, (idx * 0.1) + 0.35);
    ballsDiv.appendChild(bonusBallEl);

    row.appendChild(ballsDiv);
    gamesList.appendChild(row);

    // Add each to history
    addToHistory(game.numbers, game.bonus);
    updateStats(game.numbers);
  });

  createConfetti();
}

// ===== History Management =====
function addToHistory(numbers, bonus) {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });

  history.unshift({ numbers, bonus, time: timeStr });

  if (history.length > 20) {
    history = history.slice(0, 20);
  }

  totalGenerated++;
  renderHistory();
  saveHistory();
}

function renderHistory() {
  const section = document.getElementById('historySection');
  const list = document.getElementById('historyList');

  if (history.length === 0) {
    section.style.display = 'none';
    return;
  }

  section.style.display = 'block';
  list.innerHTML = '';

  history.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'history-item';

    const time = document.createElement('span');
    time.className = 'history-time';
    time.textContent = item.time;
    row.appendChild(time);

    const ballsDiv = document.createElement('div');
    ballsDiv.className = 'history-balls';

    item.numbers.forEach(num => {
      const ball = document.createElement('div');
      ball.className = `lotto-ball ${getBallColor(num)}`;
      ball.textContent = num;
      ballsDiv.appendChild(ball);
    });

    const sep = document.createElement('span');
    sep.className = 'game-bonus-sep';
    sep.textContent = '+';
    sep.style.fontSize = '14px';
    ballsDiv.appendChild(sep);

    const bonusBall = document.createElement('div');
    bonusBall.className = `lotto-ball ${getBallColor(item.bonus)}`;
    bonusBall.textContent = item.bonus;
    bonusBall.style.opacity = '0.7';
    ballsDiv.appendChild(bonusBall);

    row.appendChild(ballsDiv);
    list.appendChild(row);
  });
}

function clearHistory() {
  history = [];
  totalGenerated = 0;
  numberFrequency = {};
  renderHistory();
  renderStats();
  saveHistory();
}

function saveHistory() {
  try {
    localStorage.setItem('lottoHistory', JSON.stringify({
      history,
      totalGenerated,
      numberFrequency
    }));
  } catch(e) {}
}

function loadHistory() {
  try {
    const data = JSON.parse(localStorage.getItem('lottoHistory'));
    if (data) {
      history = data.history || [];
      totalGenerated = data.totalGenerated || 0;
      numberFrequency = data.numberFrequency || {};
      renderHistory();
      renderStats();
    }
  } catch(e) {}
}

// ===== Statistics =====
function updateStats(numbers) {
  numbers.forEach(num => {
    numberFrequency[num] = (numberFrequency[num] || 0) + 1;
  });
  renderStats();
}

function renderStats() {
  const section = document.getElementById('statsSection');

  if (totalGenerated === 0) {
    section.style.display = 'none';
    return;
  }

  section.style.display = 'block';
  const grid = document.getElementById('statsGrid');

  // Find most and least frequent
  const freqEntries = Object.entries(numberFrequency).sort((a, b) => b[1] - a[1]);
  const mostFreq = freqEntries.length > 0 ? freqEntries[0] : null;
  const leastFreq = freqEntries.length > 0 ? freqEntries[freqEntries.length - 1] : null;

  // Calculate average
  const allNums = Object.keys(numberFrequency).map(Number);
  const avgNum = allNums.length > 0
    ? Math.round(allNums.reduce((sum, n) => sum + n * numberFrequency[n], 0) / allNums.reduce((sum, n) => sum + numberFrequency[n], 0))
    : 0;

  grid.innerHTML = `
    <div class="stat-card">
      <div class="stat-value">${totalGenerated}</div>
      <div class="stat-label">총 생성 횟수</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">${Object.keys(numberFrequency).length}</div>
      <div class="stat-label">출현 번호 수</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">${mostFreq ? mostFreq[0] : '-'}</div>
      <div class="stat-label">최다 출현 (${mostFreq ? mostFreq[1] + '회' : '-'})</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">${avgNum || '-'}</div>
      <div class="stat-label">가중 평균 번호</div>
    </div>
  `;
}

// ===== Confetti Effect =====
function createConfetti() {
  const colors = ['#fbbf24', '#60a5fa', '#f87171', '#34d399', '#a78bfa', '#f472b6', '#fb923c'];
  const shapes = ['square', 'circle'];

  for (let i = 0; i < 40; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti-piece';
    const color = colors[Math.floor(Math.random() * colors.length)];
    const shape = shapes[Math.floor(Math.random() * shapes.length)];

    confetti.style.backgroundColor = color;
    confetti.style.left = `${Math.random() * 100}vw`;
    confetti.style.top = `${-10 + Math.random() * 10}px`;
    confetti.style.width = `${Math.random() * 8 + 4}px`;
    confetti.style.height = `${Math.random() * 8 + 4}px`;
    confetti.style.borderRadius = shape === 'circle' ? '50%' : '2px';
    confetti.style.animationDuration = `${Math.random() * 1.5 + 1}s`;
    confetti.style.animationDelay = `${Math.random() * 0.5}s`;

    document.body.appendChild(confetti);

    setTimeout(() => confetti.remove(), 3000);
  }
}

// ===== Partnership Form =====
function initPartnerForm() {
  const form = document.getElementById('partnerForm');
  const status = document.getElementById('formStatus');
  const submitButton = document.getElementById('partnerSubmit');

  if (!form || !status || !submitButton) {
    return;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    submitButton.disabled = true;
    submitButton.textContent = 'Sending...';
    status.textContent = 'Submitting your inquiry...';
    status.className = 'form-status is-pending';

    try {
      const response = await fetch(form.action, {
        method: form.method,
        body: new FormData(form),
        headers: {
          Accept: 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Request failed');
      }

      form.reset();
      status.textContent = 'Inquiry sent. Check your Formspree inbox for the submission.';
      status.className = 'form-status is-success';
    } catch (error) {
      status.textContent = 'Submission failed. Please try again in a moment.';
      status.className = 'form-status is-error';
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'Send Inquiry';
    }
  });
}
