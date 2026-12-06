/* ============================================================
   G0719 - CRYO MANOMETER | Cryogenic Pressure Sports
   ============================================================ */

(function () {
  'use strict';

  const GAME_ID = 'G0719';
  const W = 960;
  const H = 580;

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const audio = new window.GameHub.GameAudio();

  const hudLevel = document.getElementById('hudLevel');
  const hudPressures = document.getElementById('hudPressures');
  const frostFill = document.getElementById('frostFill');
  const hudWarning = document.getElementById('hudWarning');
  const hudHold = document.getElementById('hudHold');
  const hudTimer = document.getElementById('hudTimer');
  const hudScore = document.getElementById('hudScore');

  const menuOverlay = document.getElementById('menuOverlay');
  const instrOverlay = document.getElementById('instrOverlay');
  const pauseOverlay = document.getElementById('pauseOverlay');
  const endOverlay = document.getElementById('endOverlay');
  const endTitle = document.getElementById('endTitle');
  const endMessage = document.getElementById('endMessage');
  const endScore = document.getElementById('endScore');
  const endBest = document.getElementById('endBest');
  const nextLevelBtn = document.getElementById('nextLevelBtn');

  window.GameHub.bindSoundButton(document.getElementById('soundBtn'), audio);

  const STAGES = [
    { time: 65, targetHold: 12, surgeSpeed: 7, fractureRate: 7.5 },
    { time: 75, targetHold: 15, surgeSpeed: 10, fractureRate: 6.0 },
    { time: 85, targetHold: 18, surgeSpeed: 13, fractureRate: 4.8 },
    { time: 95, targetHold: 22, surgeSpeed: 16, fractureRate: 3.8 }
  ];

  const state = {
    mode: 'menu',
    stageIdx: 0,
    score: 0,
    timeLeft: 65,
    leftP: 50,
    rightP: 50,
    leftValve: 1,  // 0: closed, 1: normal, 2: boost
    rightValve: 1,
    crossValve: false,
    frostDamage: 0,
    holdProgress: 0,
    emergencyCooldown: 0,
    fractureTimer: 5,
    fractures: [],
    bubbles: [],
    surgePhase: 0,
    keys: {}
  };

  const VALVES = [
    { id: 'left', x: 250, y: 165, r: 28, label: 'L-VALVE' },
    { id: 'cross', x: 480, y: 310, r: 26, label: 'EQUALIZER' },
    { id: 'right', x: 710, y: 165, r: 28, label: 'R-VALVE' }
  ];

  function loadStage(idx, keepScore = false) {
    state.stageIdx = idx;
    if (!keepScore) state.score = 0;
    window.GameHub.GameStorage.recordPlayed(GAME_ID);
    window.GameHub.GameStorage.setProgress(GAME_ID, idx + 1, STAGES.length);
    const cfg = STAGES[idx];
    state.timeLeft = cfg.time;
    state.leftP = 64;
    state.rightP = 36;
    state.leftValve = 1;
    state.rightValve = 1;
    state.crossValve = false;
    state.frostDamage = 0;
    state.holdProgress = 0;
    state.emergencyCooldown = 0;
    state.fractureTimer = cfg.fractureRate;
    state.fractures = [];
    state.bubbles = [];
    updateHUD();
  }

  function triggerEmergencyBalance() {
    if (state.mode !== 'playing' || state.emergencyCooldown > 0) return;
    const avg = (state.leftP + state.rightP) / 2;
    state.leftP = avg;
    state.rightP = avg;
    state.emergencyCooldown = 6.0;
    audio.dash();
    state.score += 40;
  }

  function spawnFracture() {
    const spots = [
      { x: 205, y: 290 },
      { x: 205, y: 400 },
      { x: 755, y: 290 },
      { x: 755, y: 400 },
      { x: 380, y: 465 },
      { x: 580, y: 465 }
    ];
    const spot = spots[Math.floor(Math.random() * spots.length)];
    state.fractures.push({ x: spot.x, y: spot.y, r: 20, age: 0 });
    audio.alert();
  }

  function completeStage() {
    state.score += Math.round(state.timeLeft * 8) + Math.round((100 - state.frostDamage) * 3);
    window.GameHub.GameStorage.setHighScore(GAME_ID, state.score);
    audio.victory();
    state.mode = 'victory';

    if (state.stageIdx >= STAGES.length - 1) {
      endTitle.textContent = 'CRYO CHAMPION';
      endMessage.textContent = 'All cryogenic manometer stages equalized without blowouts!';
      nextLevelBtn.style.display = 'none';
    } else {
      endTitle.textContent = `STAGE ${state.stageIdx + 1} EQUALIZED`;
      endMessage.textContent = 'Both output chutes maintained balanced cryogenic throughput.';
      nextLevelBtn.style.display = 'inline-flex';
    }
    endScore.textContent = state.score;
    endBest.textContent = window.GameHub.GameStorage.getHighScore(GAME_ID);
    endOverlay.classList.remove('hidden');
  }

  function triggerGameOver(reason) {
    state.mode = 'gameover';
    window.GameHub.GameStorage.setHighScore(GAME_ID, state.score);
    audio.fail();
    endTitle.textContent = 'PRESSURE BLOWOUT';
    endMessage.textContent = reason;
    nextLevelBtn.style.display = 'none';
    endScore.textContent = state.score;
    endBest.textContent = window.GameHub.GameStorage.getHighScore(GAME_ID);
    endOverlay.classList.remove('hidden');
  }

  function updateHUD() {
    const cfg = STAGES[state.stageIdx];
    hudLevel.textContent = `${state.stageIdx + 1} / ${STAGES.length}`;
    hudPressures.textContent = `${Math.round(state.leftP)} / ${Math.round(state.rightP)}`;
    frostFill.style.width = `${Math.min(100, Math.round(state.frostDamage))}%`;

    const maxP = Math.max(state.leftP, state.rightP);
    if (maxP > 88 || state.frostDamage > 80) {
      hudWarning.textContent = 'CRITICAL!';
      hudWarning.style.color = '#f43f5e';
    } else if (maxP > 75 || state.frostDamage > 50) {
      hudWarning.textContent = 'HIGH';
      hudWarning.style.color = '#fbbf24';
    } else {
      hudWarning.textContent = 'SAFE';
      hudWarning.style.color = '#34d399';
    }

    hudHold.textContent = `${Math.min(100, Math.round((state.holdProgress / cfg.targetHold) * 100))}%`;
    hudTimer.textContent = window.GameHub.formatTime(state.timeLeft);
    hudScore.textContent = state.score;
  }

  function update(dt) {
    if (state.mode !== 'playing') return;

    const cfg = STAGES[state.stageIdx];
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      triggerGameOver('Time expired before achieving sustained pressure balance.');
      return;
    }

    if (state.emergencyCooldown > 0) {
      state.emergencyCooldown = Math.max(0, state.emergencyCooldown - dt);
    }

    // External pressure surges
    state.surgePhase += dt * 1.4;
    const surgeL = Math.sin(state.surgePhase) * cfg.surgeSpeed;
    const surgeR = Math.cos(state.surgePhase * 1.2) * cfg.surgeSpeed;

    // Valve effects
    const flowL = (state.leftValve - 1) * 14;
    const flowR = (state.rightValve - 1) * 14;

    state.leftP += (surgeL + flowL) * dt;
    state.rightP += (surgeR + flowR) * dt;

    // Keyboard fine control
    if (state.keys['ArrowLeft'] || state.keys['KeyA']) state.leftP += 20 * dt;
    if (state.keys['ArrowRight'] || state.keys['KeyD']) state.rightP += 20 * dt;
    if (state.keys['ArrowUp'] || state.keys['KeyW']) { state.leftP -= 16 * dt; state.rightP -= 16 * dt; }
    if (state.keys['ArrowDown'] || state.keys['KeyS']) { state.leftP += 12 * dt; state.rightP += 12 * dt; }

    // Cross-bleed equalizer
    if (state.crossValve) {
      const diff = state.leftP - state.rightP;
      state.leftP -= diff * 0.9 * dt;
      state.rightP += diff * 0.9 * dt;
    }

    state.leftP = Math.max(5, Math.min(100, state.leftP));
    state.rightP = Math.max(5, Math.min(100, state.rightP));

    // Check blowout
    if (state.leftP >= 99 || state.rightP >= 99) {
      triggerGameOver('Extreme pressure caused a cryogenic tank blowout!');
      return;
    }

    // Frost fractures
    state.fractureTimer -= dt;
    if (state.fractureTimer <= 0 && state.fractures.length < 4) {
      state.fractureTimer = cfg.fractureRate;
      spawnFracture();
    }

    state.fractures.forEach(f => {
      f.age += dt;
      state.frostDamage += 3.2 * dt;
    });

    if (state.frostDamage >= 100) {
      triggerGameOver('Brittle frost fractures shattered the manometer pipes!');
      return;
    }

    // Check balance between left and right columns & chutes
    const diff = Math.abs(state.leftP - state.rightP);
    if (diff <= 8 && state.leftP >= 30 && state.leftP <= 78) {
      state.holdProgress += dt;
      state.score += Math.round(25 * dt);
      if (state.holdProgress >= cfg.targetHold) {
        completeStage();
        return;
      }
    } else {
      state.holdProgress = Math.max(0, state.holdProgress - dt * 0.4);
    }

    // Bubbles animation
    if (Math.random() < 0.35) {
      state.bubbles.push({
        x: Math.random() > 0.5 ? 205 + (Math.random() - 0.5) * 26 : 755 + (Math.random() - 0.5) * 26,
        y: 455,
        vy: 45 + Math.random() * 45,
        r: 2 + Math.random() * 3
      });
    }
    for (let i = state.bubbles.length - 1; i >= 0; i--) {
      state.bubbles[i].y -= state.bubbles[i].vy * dt;
      if (state.bubbles[i].y < 190) state.bubbles.splice(i, 1);
    }

    updateHUD();
  }

  function drawGauge(x, y, val, label) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, 52, Math.PI * 0.75, Math.PI * 2.25);
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.25)';
    ctx.lineWidth = 10;
    ctx.stroke();

    const angle = Math.PI * 0.75 + (val / 100) * Math.PI * 1.5;
    ctx.beginPath();
    ctx.arc(x, y, 52, Math.PI * 0.75, angle);
    ctx.strokeStyle = val > 85 ? '#f43f5e' : val > 70 ? '#fbbf24' : '#38bdf8';
    ctx.lineWidth = 10;
    ctx.stroke();

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(val)}`, x, y + 6);
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 11px Consolas, monospace';
    ctx.fillText(label, x, y + 26);
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Cryo Vault Background
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#07192f');
    bg.addColorStop(1, '#040a16');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // U-Tube Pipe Frame
    ctx.save();
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
    ctx.lineWidth = 54;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(205, 190);
    ctx.lineTo(205, 465);
    ctx.lineTo(755, 465);
    ctx.lineTo(755, 190);
    ctx.stroke();

    ctx.strokeStyle = '#071324';
    ctx.lineWidth = 42;
    ctx.stroke();
    ctx.restore();

    // Liquid inside Left & Right columns
    const leftH = (state.leftP / 100) * 255;
    const rightH = (state.rightP / 100) * 255;

    ctx.fillStyle = 'rgba(56, 189, 248, 0.75)';
    ctx.fillRect(184, 465 - leftH, 42, leftH);
    ctx.fillRect(734, 465 - rightH, 42, rightH);
    ctx.fillRect(184, 444, 592, 42);

    // Safe target pressure band markers (30 - 78 PSI)
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.55)';
    ctx.lineWidth = 2;
    const minBandY = 465 - 0.78 * 255;
    const maxBandY = 465 - 0.30 * 255;
    ctx.strokeRect(180, minBandY, 50, maxBandY - minBandY);
    ctx.strokeRect(730, minBandY, 50, maxBandY - minBandY);

    // Bubbles
    ctx.fillStyle = 'rgba(224, 242, 254, 0.75)';
    state.bubbles.forEach(b => {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Pressure Gauges
    drawGauge(115, 110, state.leftP, 'LEFT TANK');
    drawGauge(845, 110, state.rightP, 'RIGHT TANK');

    // Output Chutes Comparison Bar
    const diff = Math.abs(state.leftP - state.rightP);
    const balanced = diff <= 8;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(320, 48, 320, 56);
    ctx.strokeStyle = balanced ? '#10b981' : '#f59e0b';
    ctx.lineWidth = 2;
    ctx.strokeRect(320, 48, 320, 56);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('OUTPUT CHUTE BALANCE', W / 2, 68);
    ctx.fillStyle = balanced ? '#34d399' : '#fbbf24';
    ctx.font = 'bold 15px Consolas, monospace';
    ctx.fillText(balanced ? `EQUALIZED (Δ ${diff.toFixed(1)} PSI)` : `IMBALANCED (Δ ${diff.toFixed(1)} PSI)`, W / 2, 90);

    const holdPct = Math.min(1, state.holdProgress / STAGES[state.stageIdx].targetHold);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(340, 112, 280, 10);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(340, 112, 280 * holdPct, 10);

    // Two Competing Output Chutes (Left & Right)
    const drawChute = (cx, flowVal, label) => {
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = balanced ? '#10b981' : '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx - 56, 488, 112, 42, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = balanced ? 'rgba(16, 185, 129, 0.65)' : 'rgba(56, 189, 248, 0.55)';
      ctx.fillRect(cx - 50, 520, (flowVal / 100) * 100, 5);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 10px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${label}: ${Math.round(flowVal)}%`, cx, 509);
      ctx.restore();
    };
    drawChute(205, state.leftP, 'CHUTE A');
    drawChute(755, state.rightP, 'CHUTE B');

    // Valves
    VALVES.forEach(v => {
      let activeLabel = '';
      let color = '#38bdf8';
      if (v.id === 'left') {
        activeLabel = state.leftValve === 0 ? 'CLOSED' : state.leftValve === 1 ? 'OPEN' : 'BOOST';
        color = state.leftValve === 2 ? '#fbbf24' : state.leftValve === 0 ? '#94a3b8' : '#38bdf8';
      } else if (v.id === 'right') {
        activeLabel = state.rightValve === 0 ? 'CLOSED' : state.rightValve === 1 ? 'OPEN' : 'BOOST';
        color = state.rightValve === 2 ? '#fbbf24' : state.rightValve === 0 ? '#94a3b8' : '#38bdf8';
      } else {
        activeLabel = state.crossValve ? 'ON' : 'OFF';
        color = state.crossValve ? '#10b981' : '#64748b';
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(v.x, v.y, v.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = color;
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(v.label, v.x, v.y - 3);
      ctx.fillStyle = color;
      ctx.fillText(activeLabel, v.x, v.y + 12);
      ctx.restore();
    });

    // Frost Fractures
    state.fractures.forEach(f => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';
      ctx.fill();
      ctx.strokeStyle = '#fda4af';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ICE CRACK', f.x, f.y + 4);
      ctx.restore();
    });

    // Emergency Balance status
    ctx.fillStyle = state.emergencyCooldown > 0 ? '#94a3b8' : '#00f0ff';
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      state.emergencyCooldown > 0
        ? `EMERGENCY EQUALIZE COOLDOWN: ${state.emergencyCooldown.toFixed(1)}s`
        : 'SPACE: EMERGENCY EQUALIZE READY',
      W / 2,
      545
    );
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  canvas.addEventListener('click', e => {
    if (state.mode !== 'playing') return;
    const rect = canvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * W;
    const my = ((e.clientY - rect.top) / rect.height) * H;

    // Check frost fractures first
    for (let i = state.fractures.length - 1; i >= 0; i--) {
      const f = state.fractures[i];
      if (Math.hypot(mx - f.x, my - f.y) <= f.r + 8) {
        state.fractures.splice(i, 1);
        state.frostDamage = Math.max(0, state.frostDamage - 8);
        state.score += 35;
        audio.success();
        return;
      }
    }

    // Check valves
    for (const v of VALVES) {
      if (Math.hypot(mx - v.x, my - v.y) <= v.r + 8) {
        if (v.id === 'left') state.leftValve = (state.leftValve + 1) % 3;
        else if (v.id === 'right') state.rightValve = (state.rightValve + 1) % 3;
        else state.crossValve = !state.crossValve;
        audio.click();
        return;
      }
    }
  });

  window.addEventListener('keydown', e => {
    state.keys[e.code] = true;
    if (e.code === 'Space' && !e.repeat) {
      e.preventDefault();
      triggerEmergencyBalance();
    }
  });

  window.addEventListener('keyup', e => {
    state.keys[e.code] = false;
  });

  document.getElementById('startBtn').addEventListener('click', () => {
    audio.click();
    menuOverlay.classList.add('hidden');
    window.addEventListener('keydown', e => {
    if (e.repeat) return;
    if ((e.code === 'Escape' || e.code === 'KeyP') && (state.mode === 'playing' || state.mode === 'paused')) {
      document.getElementById('pauseBtn').click();
    }
  });

  loadStage(0, false);
    state.mode = 'playing';
  });

  document.getElementById('menuInstrBtn').addEventListener('click', () => {
    audio.click();
    instrOverlay.classList.remove('hidden');
  });

  document.getElementById('instructionsBtn').addEventListener('click', () => {
    audio.click();
    if (state.mode === 'playing') state.mode = 'paused';
    instrOverlay.classList.remove('hidden');
  });

  document.getElementById('closeInstrBtn').addEventListener('click', () => {
    audio.click();
    instrOverlay.classList.add('hidden');
    if (menuOverlay.classList.contains('hidden') && pauseOverlay.classList.contains('hidden') && endOverlay.classList.contains('hidden')) {
      state.mode = 'playing';
    }
  });

  document.getElementById('pauseBtn').addEventListener('click', () => {
    if (state.mode === 'playing') {
      audio.click();
      state.mode = 'paused';
      pauseOverlay.classList.remove('hidden');
    } else if (state.mode === 'paused') {
      audio.click();
      pauseOverlay.classList.add('hidden');
      state.mode = 'playing';
    }
  });

  document.getElementById('resumeBtn').addEventListener('click', () => {
    audio.click();
    pauseOverlay.classList.add('hidden');
    state.mode = 'playing';
  });

  document.getElementById('restartBtn').addEventListener('click', () => {
    audio.click();
    menuOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    endOverlay.classList.add('hidden');
    loadStage(state.stageIdx, false);
    state.mode = 'playing';
  });

  document.getElementById('pauseRestartBtn').addEventListener('click', () => {
    audio.click();
    pauseOverlay.classList.add('hidden');
    loadStage(state.stageIdx, false);
    state.mode = 'playing';
  });

  document.getElementById('pauseMenuBtn').addEventListener('click', () => {
    audio.click();
    pauseOverlay.classList.add('hidden');
    menuOverlay.classList.remove('hidden');
    state.mode = 'menu';
  });

  nextLevelBtn.addEventListener('click', () => {
    audio.click();
    endOverlay.classList.add('hidden');
    loadStage(state.stageIdx + 1, true);
    state.mode = 'playing';
  });

  document.getElementById('retryBtn').addEventListener('click', () => {
    audio.click();
    endOverlay.classList.add('hidden');
    window.addEventListener('keydown', e => {
    if (e.repeat) return;
    if ((e.code === 'Escape' || e.code === 'KeyP') && (state.mode === 'playing' || state.mode === 'paused')) {
      document.getElementById('pauseBtn').click();
    }
  });

  loadStage(0, false);
    state.mode = 'playing';
  });

  const welcomeBestEl = document.getElementById('welcomeBestScore');
  if (welcomeBestEl) {
    welcomeBestEl.textContent = `Best: ${window.GameHub.GameStorage.getHighScore(GAME_ID)}`;
  }

  window.addEventListener('blur', () => {
    if (state.mode === 'playing') {
      state.mode = 'paused';
      pauseOverlay.classList.remove('hidden');
    }
  });

  window.GameHub.initStandaloneShell({
    audio,
    onPlay: () => {
      audio.click();
      menuOverlay.classList.add('hidden');
      pauseOverlay.classList.add('hidden');
      endOverlay.classList.add('hidden');
      window.addEventListener('keydown', e => {
    if (e.repeat) return;
    if ((e.code === 'Escape' || e.code === 'KeyP') && (state.mode === 'playing' || state.mode === 'paused')) {
      document.getElementById('pauseBtn').click();
    }
  });

  loadStage(0, false);
      state.mode = 'playing';
    },
    onReturnWelcome: () => {
      pauseOverlay.classList.add('hidden');
      endOverlay.classList.add('hidden');
      state.mode = 'menu';
    }
  });

  window.addEventListener('keydown', e => {
    if (e.repeat) return;
    if ((e.code === 'Escape' || e.code === 'KeyP') && (state.mode === 'playing' || state.mode === 'paused')) {
      document.getElementById('pauseBtn').click();
    }
  });

  loadStage(0, false);
  requestAnimationFrame(loop);
})();
