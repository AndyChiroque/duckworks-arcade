const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

canvas.width = 600;
canvas.height = 400;

const screens = {
  start: document.getElementById('start-screen'),
  gameOver: document.getElementById('game-over-screen')
};

const scoreDisplay = document.getElementById('score-display');
const bestScoreDisplay = document.getElementById('best-score');
const finalScoreValue = document.getElementById('final-score-value');
const newBestMsg = document.getElementById('new-best-msg');
const gameContainer = document.getElementById('game-container');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const soundBtn = document.getElementById('sound-btn');
const musicBtn = document.getElementById('music-btn');

let audioCtx = null;
let soundEnabled = true;
let musicEnabled = true;
let musicGain = null;
let gameState = 'start';
let musicInterval = null;
let score = 0;
let bestScore = parseInt(localStorage.getItem('neonDashBest') || '0');
let gameSpeed = 4;
let frameCount = 0;
let shakeAmount = 0;
let screenFlash = 0;
let scorePop = 0;

bestScoreDisplay.textContent = `BEST: ${bestScore}`;

const player = {
  x: 80,
  y: 300,
  size: 30,
  vy: 0,
  grounded: true,
  jumpsLeft: 2,
  trail: [],
  flash: 0,
  hasShield: false,
  slowMo: 0
};

const obstacles = [];
const powerups = [];
const particles = [];
let obstacleTimer = 0;
let powerupTimer = 0;
let speedLines = [];

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    musicGain = audioCtx.createGain();
    musicGain.gain.value = 0.15;
    musicGain.connect(audioCtx.destination);
  }
}

function playMusicNote(freq, duration, time) {
  if (!soundEnabled || !musicEnabled || !audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'square';
  osc.frequency.value = freq;
  osc.connect(gain);
  gain.connect(musicGain);
  gain.gain.setValueAtTime(0.3, time);
  gain.gain.exponentialRampToValueAtTime(0.01, time + duration);
  osc.start(time);
  osc.stop(time + duration);
}

function startMusic() {
  if (musicInterval) clearInterval(musicInterval);
  const melody = [220, 0, 220, 277, 0, 220, 0, 330, 220, 0, 277, 220, 0, 196, 220, 0];
  const bass = [110, 110, 130, 110, 110, 110, 146, 110, 110, 110, 130, 110, 98, 110, 110, 110];
  let noteIndex = 0;
  const bpm = 180;
  const noteLength = 60 / bpm;

  musicInterval = setInterval(() => {
    if (gameState === 'playing' && musicEnabled && soundEnabled) {
      const time = audioCtx.currentTime;
      if (melody[noteIndex] > 0) playMusicNote(melody[noteIndex], noteLength * 0.8, time);
      if (bass[noteIndex] > 0) playMusicNote(bass[noteIndex], noteLength * 0.9, time);
    }
    noteIndex = (noteIndex + 1) % melody.length;
  }, noteLength * 1000);
}

function playSound(type, pitch = 1) {
  if (!soundEnabled || !audioCtx) return;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  const now = audioCtx.currentTime;

  if (type === 'jump') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(800 * pitch, now + 0.1);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
    osc.start(now);
    osc.stop(now + 0.12);
  } else if (type === 'score') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.setValueAtTime(1100, now + 0.05);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    osc.start(now);
    osc.stop(now + 0.15);
  } else if (type === 'die') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.25);
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
    osc.start(now);
    osc.stop(now + 0.25);
  } else if (type === 'milestone') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523, now);
    osc.frequency.setValueAtTime(659, now + 0.08);
    osc.frequency.setValueAtTime(784, now + 0.16);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
    osc.start(now);
    osc.stop(now + 0.25);
  } else if (type === 'powerup') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.setValueAtTime(880, now + 0.08);
    osc.frequency.setValueAtTime(1320, now + 0.16);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
    osc.start(now);
    osc.stop(now + 0.2);
  }
}

function createParticles(x, y, color, count, speed, life = 1) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const velocity = Math.random() * speed + 1;
    particles.push({
      x, y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - 2,
      life: life,
      maxLife: life,
      color,
      size: Math.random() * 5 + 2
    });
  }
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.15;
    p.life -= 0.025;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

function drawParticles() {
  particles.forEach(p => {
    const alpha = p.life / p.maxLife;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 8;
    ctx.fillRect(p.x, p.y, p.size, p.size);
  });
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

function spawnObstacle() {
  const baseSpeed = 4 + Math.min(score / 200, 4);
  const difficultyTier = Math.floor(score / 150);
  const types = ['small', 'tall', 'floating'];
  const weights = difficultyTier < 1 ? [6, 2, 2] : difficultyTier < 3 ? [4, 3, 3] : [3, 4, 3];
  const rand = Math.random() * weights.reduce((a, b) => a + b, 0);
  let typeIndex = 0;
  let sum = 0;
  for (let i = 0; i < weights.length; i++) {
    sum += weights[i];
    if (rand < sum) { typeIndex = i; break; }
  }
  const type = types[typeIndex];

  let obstacle = {
    x: canvas.width + 50,
    width: 25,
    height: 50,
    type,
    speed: baseSpeed
  };

  if (type === 'small') {
    obstacle.height = 30 + Math.random() * 10;
    obstacle.y = 350 - obstacle.height;
  } else if (type === 'tall') {
    obstacle.height = 55 + Math.random() * 25;
    obstacle.y = 350 - obstacle.height;
  } else if (type === 'floating') {
    obstacle.height = 25;
    obstacle.width = 40 + Math.random() * 15;
    obstacle.y = 220 + Math.random() * 40;
  }

  obstacles.push(obstacle);
}

function spawnPowerup() {
  const types = ['shield', 'slowmo', 'bonus'];
  const type = types[Math.floor(Math.random() * types.length)];
  const y = type === 'slowmo' ? 200 + Math.random() * 80 : 280 + Math.random() * 60;
  powerups.push({
    x: canvas.width + 50,
    y: y,
    size: 20,
    type: type,
    bob: 0
  });
}

function activatePowerup(type) {
  playSound('powerup');
  if (type === 'shield') {
    player.hasShield = true;
    createParticles(player.x + player.size / 2, player.y + player.size / 2, '#00ff00', 15, 5);
  } else if (type === 'slowmo') {
    player.slowMo = 180;
    createParticles(player.x + player.size / 2, player.y + player.size / 2, '#ff00ff', 15, 5);
  } else if (type === 'bonus') {
    score += 100;
    scorePop = 1.5;
    createParticles(player.x + player.size / 2, player.y + player.size / 2, '#ffff00', 25, 6);
  }
}

function jump() {
  if (player.jumpsLeft > 0) {
    const isDoubleJump = !player.grounded;
    player.vy = isDoubleJump ? -11 : -13;
    player.grounded = false;
    player.jumpsLeft--;
    playSound('jump', isDoubleJump ? 1.3 : 1);
    const color = isDoubleJump ? '#ffff00' : '#00ffff';
    const count = isDoubleJump ? 15 : 10;
    createParticles(player.x + player.size / 2, player.y + player.size, color, count, isDoubleJump ? 6 : 4);
    player.flash = isDoubleJump ? 0.8 : 1;
    if (isDoubleJump) {
      scorePop = 0.5;
    }
  }
}

function update() {
  if (gameState !== 'playing') return;

  frameCount++;
  player.vy += 0.65;
  player.y += player.vy;

  player.trail.push({ x: player.x, y: player.y, alpha: 1 });
  if (player.trail.length > 6) player.trail.shift();
  player.trail.forEach(t => t.alpha -= 0.15);

  if (player.y + player.size >= 350) {
    player.y = 350 - player.size;
    player.vy = 0;
    player.grounded = true;
    player.jumpsLeft = 2;
    if (frameCount % 8 === 0) {
      createParticles(player.x + player.size / 2, 350, '#ff00ff', 2, 2);
    }
  }

  if (player.flash > 0) player.flash -= 0.1;

  if (player.slowMo > 0) player.slowMo--;

  const baseSpeed = 4;
  const speedIncrease = Math.min(score / 150, 5);
  const slowFactor = player.slowMo > 0 ? 0.5 : 1;
  gameSpeed = (baseSpeed + speedIncrease) * slowFactor;

  if (Math.random() < 0.1 + speedIncrease * 0.02) {
    speedLines.push({ x: canvas.width, y: Math.random() * 300, alpha: 0.5 + Math.random() * 0.3 });
  }
  speedLines = speedLines.filter(l => {
    l.x -= gameSpeed * 1.5;
    l.alpha -= 0.02;
    return l.alpha > 0;
  });

  const minSpawn = Math.max(35, 55 - Math.floor(score / 30));
  obstacleTimer++;
  if (obstacleTimer >= minSpawn) {
    spawnObstacle();
    obstacleTimer = 0;
  }

  powerupTimer++;
  if (powerupTimer >= 200 + Math.random() * 100) {
    spawnPowerup();
    powerupTimer = 0;
  }

  const difficultyScores = { small: 10, tall: 15, floating: 20 };

  for (let i = obstacles.length - 1; i >= 0; i--) {
    const obs = obstacles[i];
    obs.x -= gameSpeed;
    if (obs.x + obs.width < 0) {
      score += difficultyScores[obs.type] || 10;
      obstacles.splice(i, 1);
    }
  }

  for (let i = powerups.length - 1; i >= 0; i--) {
    powerups[i].x -= gameSpeed;
    powerups[i].bob += 0.1;
    if (powerups[i].x + powerups[i].size < 0) {
      powerups.splice(i, 1);
    }
  }

  for (let i = powerups.length - 1; i >= 0; i--) {
    const p = powerups[i];
    if (
      player.x < p.x + p.size &&
      player.x + player.size > p.x &&
      player.y < p.y + p.size &&
      player.y + player.size > p.y
    ) {
      activatePowerup(p.type);
      powerups.splice(i, 1);
    }
  }

  for (const obs of obstacles) {
    const obsY = obs.type === 'floating' ? obs.y : 350 - obs.height;
    if (
      player.x + 5 < obs.x + obs.width - 5 &&
      player.x + player.size - 5 > obs.x + 5 &&
      player.y + 5 < obsY + obs.height - 5 &&
      player.y + player.size - 5 > obsY + 5
    ) {
      gameOver();
      return;
    }
  }

  score++;
  scoreDisplay.textContent = score;
  scorePop = 1;

  if (score % 100 === 0) {
    playSound('milestone');
    createParticles(canvas.width / 2, canvas.height / 2, '#ffff00', 20, 6);
  }

  if (shakeAmount > 0) {
    shakeAmount *= 0.85;
    if (shakeAmount < 0.5) shakeAmount = 0;
  }

  if (screenFlash > 0) screenFlash -= 0.08;

  updateParticles();
}

function draw() {
  ctx.fillStyle = '#0d0d1a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#ff00ff';
  ctx.lineWidth = 2;
  ctx.shadowColor = '#ff00ff';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(0, 350);
  ctx.lineTo(canvas.width, 350);
  ctx.stroke();
  ctx.shadowBlur = 0;

  speedLines.forEach(l => {
    ctx.globalAlpha = l.alpha;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(l.x, l.y, 20 + gameSpeed * 3, 2);
  });
  ctx.globalAlpha = 1;

  obstacles.forEach(obs => {
    const obsY = obs.type === 'floating' ? obs.y : 350 - obs.height;
    ctx.fillStyle = '#ff3366';
    ctx.shadowColor = '#ff3366';
    ctx.shadowBlur = 15;
    ctx.fillRect(obs.x, obsY, obs.width, obs.height);
    ctx.fillStyle = '#ff6688';
    ctx.fillRect(obs.x + 3, obsY + 3, 4, obs.height - 6);
    ctx.shadowBlur = 0;
  });

  powerups.forEach(p => {
    const bobY = p.y + Math.sin(p.bob) * 5;
    const colors = { shield: '#00ff00', slowmo: '#ff00ff', bonus: '#ffff00' };
    ctx.fillStyle = colors[p.type];
    ctx.shadowColor = colors[p.type];
    ctx.shadowBlur = 15;
    ctx.fillRect(p.x, bobY, p.size, p.size);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(p.x + 5, bobY + 5, p.size - 10, p.size - 10);
    ctx.shadowBlur = 0;
  });

  player.trail.forEach((t, i) => {
    if (t.alpha > 0) {
      ctx.globalAlpha = t.alpha * 0.4;
      ctx.fillStyle = player.color;
      ctx.fillRect(t.x + 5, t.y + 5, player.size - 10, player.size - 10);
    }
  });
  ctx.globalAlpha = 1;

  if (player.flash > 0) {
    ctx.globalAlpha = player.flash * 0.5;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(player.x - 5, player.y - 5, player.size + 10, player.size + 10);
    ctx.globalAlpha = 1;
  }

  ctx.fillStyle = player.color;
  ctx.shadowColor = player.color;
  ctx.shadowBlur = 25;
  ctx.fillRect(player.x, player.y, player.size, player.size);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(player.x + 8, player.y + 8, 6, 6);
  ctx.fillRect(player.x + 18, player.y + 8, 6, 6);
  ctx.shadowBlur = 0;

  drawParticles();

  if (screenFlash > 0) {
    ctx.globalAlpha = screenFlash * 0.6;
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1;
  }

  if (scorePop > 0) {
    scoreDisplay.style.transform = `translateX(-50%) scale(${1 + scorePop * 0.1})`;
    scorePop -= 0.08;
    if (scorePop <= 0) {
      scoreDisplay.style.transform = 'translateX(-50%) scale(1)';
      scorePop = 0;
    }
  }

  if (shakeAmount > 0) {
    const shakeX = (Math.random() - 0.5) * shakeAmount;
    const shakeY = (Math.random() - 0.5) * shakeAmount;
    canvas.style.transform = `translate(${shakeX}px, ${shakeY}px)`;
  } else {
    canvas.style.transform = '';
  }
}

function gameOver() {
  gameState = 'gameover';
  playSound('die');
  createParticles(player.x + player.size / 2, player.y + player.size / 2, '#ff3366', 30, 8);
  shakeAmount = 20;
  screenFlash = 1;
  gameContainer.classList.add('shake');
  setTimeout(() => gameContainer.classList.remove('shake'), 300);

  setTimeout(() => {
    finalScoreValue.textContent = score;

    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem('neonDashBest', bestScore);
      bestScoreDisplay.textContent = `BEST: ${bestScore}`;
      newBestMsg.classList.remove('hidden');
    } else {
      newBestMsg.classList.add('hidden');
    }

    screens.gameOver.classList.remove('hidden');
  }, 400);
}

function startGame() {
  initAudio();
  gameState = 'playing';
  score = 0;
  gameSpeed = 4;
  frameCount = 0;
  player.y = 300;
  player.vy = 0;
  player.grounded = true;
  player.jumpsLeft = 2;
  player.trail = [];
  player.flash = 0;
  player.hasShield = false;
  player.slowMo = 0;
  obstacles.length = 0;
  powerups.length = 0;
  particles.length = 0;
  speedLines = [];
  obstacleTimer = 0;
  powerupTimer = 0;
  shakeAmount = 0;
  screenFlash = 0;
  scoreDisplay.textContent = '0';
  screens.start.classList.add('hidden');
  screens.gameOver.classList.add('hidden');
  startMusic();
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

soundBtn.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  soundBtn.textContent = soundEnabled ? '🔊' : '🔇';
  if (soundEnabled && !audioCtx) initAudio();
});

musicBtn.addEventListener('click', () => {
  musicEnabled = !musicEnabled;
  musicBtn.textContent = musicEnabled ? '🎵' : '🎶';
  if (musicEnabled && !audioCtx) initAudio();
});

document.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    if (gameState === 'playing') {
      jump();
    } else if (gameState === 'start') {
      startGame();
    } else if (gameState === 'gameover') {
      startGame();
    }
  }
});

canvas.addEventListener('mousedown', (e) => {
  if (gameState === 'playing') jump();
});

gameLoop();