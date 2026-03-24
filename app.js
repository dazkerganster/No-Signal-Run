const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const currentScoreEl = document.getElementById("currentScore");
const bestScoreEl = document.getElementById("bestScore");
const stageOverlayEl = document.getElementById("stageOverlay");
const overlayTitleEl = document.getElementById("overlayTitle");
const overlayTextEl = document.getElementById("overlayText");
const gameStateLabelEl = document.getElementById("gameStateLabel");
const gameStatusDetailEl = document.getElementById("gameStatusDetail");
const paceValueEl = document.getElementById("paceValue");
const distanceValueEl = document.getElementById("distanceValue");
const powerValueEl = document.getElementById("powerValue");
const nextPowerValueEl = document.getElementById("nextPowerValue");
const weaponValueEl = document.getElementById("weaponValue");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");
const touchButtons = Array.from(document.querySelectorAll(".touch-button"));

const STORAGE_KEY = "no-signal-run-best-score";
const INVINCIBILITY_DURATION = 30 * 60;
const IMMORTALITY_INTERVAL = 7500;

const world = {
  width: canvas.width,
  height: canvas.height,
  groundY: 286,
};

const palette = {
  skyTop: "#472d20",
  skyBottom: "#150f0d",
  sand: "#f7d39a",
  ridgeBack: "#4f3226",
  ridgeFront: "#75503a",
  trackTop: "#2f1f17",
  trackBottom: "#180f0d",
  dino: "#fff0d0",
  ink: "#1d140f",
  obstacle: "#f4c574",
  obstacleShade: "#c98a49",
  cloud: "rgba(255, 240, 215, 0.7)",
  line: "rgba(255, 227, 187, 0.18)",
  shieldCore: "rgba(255, 248, 219, 0.72)",
  shieldGlow: "rgba(184, 240, 200, 0.24)",
  shieldEdge: "rgba(184, 240, 200, 0)",
  shieldStroke: "rgba(224, 255, 233, 0.95)",
  sword: "#fff7e0",
  swordGuard: "#f0b56c",
  swordGem: "#c2f5d0",
};

const keyMap = {
  jump: new Set([" ", "ArrowUp", "w", "W"]),
  duck: new Set(["ArrowDown", "s", "S"]),
  pause: new Set(["p", "P"]),
  restart: new Set(["r", "R"]),
  sword: new Set(["f", "F"]),
  immortal: new Set(["i", "I"]),
};

const state = {
  status: "ready",
  lastFrame: 0,
  score: 0,
  best: loadBestScore(),
  speed: 6.6,
  distance: 0,
  spawnTimer: 0,
  nextSpawn: 84,
  animationFrame: 0,
  invincibilityTimer: 0,
  nextImmortalityScore: nextImmortalityTarget(0),
  dino: createDino(),
  obstacles: [],
  clouds: seedClouds(),
  dust: [],
};

ctx.imageSmoothingEnabled = false;

function createDino() {
  return {
    x: 110,
    y: world.groundY - 64,
    width: 54,
    height: 64,
    standingHeight: 64,
    duckHeight: 38,
    velocityY: 0,
    jumping: false,
    ducking: false,
    swordEquipped: false,
  };
}

function seedClouds() {
  return Array.from({ length: 4 }, (_, index) => ({
    x: 180 + index * 220,
    y: 56 + ((index * 37) % 50),
    width: 42 + ((index * 17) % 24),
    speedFactor: 0.18 + index * 0.03,
  }));
}

function loadBestScore() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const value = Number(raw);
    return Number.isFinite(value) ? value : 0;
  } catch (error) {
    return 0;
  }
}

function saveBestScore() {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(state.best));
  } catch (error) {
    return;
  }
}

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function nextImmortalityTarget(fromScore) {
  return fromScore + IMMORTALITY_INTERVAL;
}

function resetRound() {
  state.score = 0;
  state.speed = 6.6;
  state.distance = 0;
  state.spawnTimer = 0;
  state.nextSpawn = randomBetween(78, 122);
  state.animationFrame = 0;
  state.invincibilityTimer = 0;
  state.nextImmortalityScore = nextImmortalityTarget(0);
  state.dino = createDino();
  syncSwordStateWithEconomy();
  state.obstacles = [];
  state.clouds = seedClouds();
  state.dust = [];
}

function setStatus(nextStatus) {
  state.status = nextStatus;
  updateOverlay();
  updateHud();
}

function ensureRunStart() {
  if (state.status === "paused") {
    setStatus("running");
    return true;
  }

  if (state.status === "ready" || state.status === "over") {
    resetRound();
    setStatus("running");
    return true;
  }

  return state.status === "running";
}

function isInvincible() {
  return state.invincibilityTimer > 0;
}

function getSwordRentalState() {
  if (!window.NSREconomy || typeof window.NSREconomy.getSwordRentalState !== "function") {
    return {
      active: false,
      remainingMs: 0,
    };
  }

  return window.NSREconomy.getSwordRentalState();
}

function hasSwordAccess() {
  return getSwordRentalState().active;
}

function syncSwordStateWithEconomy() {
  state.dino.swordEquipped = hasSwordAccess();
}

function jump() {
  if (!ensureRunStart()) {
    return;
  }

  if (state.dino.jumping) {
    return;
  }

  state.dino.jumping = true;
  state.dino.velocityY = -12.2;
  emitDust(state.dino.x + 12, world.groundY - 4, 6);
}

function setDuck(active) {
  if (state.status === "ready" && active) {
    ensureRunStart();
  }

  state.dino.ducking = active;
}

function togglePause() {
  if (state.status === "running") {
    setStatus("paused");
    return;
  }

  if (state.status === "paused") {
    setStatus("running");
  }
}

function restartToReady() {
  resetRound();
  setStatus("ready");
}

function toggleSword() {
  if (state.status === "over") {
    return;
  }

  if (!hasSwordAccess()) {
    state.dino.swordEquipped = false;
    updateHud();
    return;
  }

  state.dino.swordEquipped = true;
  updateHud();
}

function toggleImmortalPassState() {
  if (!window.NSREconomy || typeof window.NSREconomy.toggleImmortalPass !== "function") {
    return;
  }

  const result = window.NSREconomy.toggleImmortalPass();

  if (!result.ok && gameStatusDetailEl) {
    gameStatusDetailEl.textContent = translateUiText("Pase inmortal no comprado");
    return;
  }

  updateHud();
  updateOverlay();
  draw();
}

function isImmortalToggleKey(event) {
  return keyMap.immortal.has(event.key) || event.code === "KeyI";
}

function activateInvincibility() {
  state.invincibilityTimer = INVINCIBILITY_DURATION;
  emitDust(state.dino.x + 28, state.dino.y + 26, 14);
}

function emitDust(x, y, count) {
  for (let index = 0; index < count; index += 1) {
    state.dust.push({
      x,
      y,
      radius: randomBetween(2, 5),
      life: randomBetween(14, 24),
      velocityX: randomBetween(-1.8, 1.6),
      velocityY: randomBetween(-1.2, -0.2),
    });
  }
}

function spawnObstacle() {
  const spawnBird = state.score > 90 && Math.random() > 0.65;

  if (spawnBird) {
    const altitude = Math.random() > 0.5 ? 88 : 120;
    state.obstacles.push({
      type: "bird",
      x: world.width + 40,
      y: world.groundY - altitude,
      width: 46,
      height: 28,
      speedOffset: 0.7,
      phase: Math.random() * Math.PI * 2,
    });
    return;
  }

  const tall = Math.random() > 0.5;

  state.obstacles.push({
    type: tall ? "cactus-tall" : "cactus-wide",
    x: world.width + 40,
    y: world.groundY - (tall ? 70 : 54),
    width: tall ? 34 : 56,
    height: tall ? 70 : 54,
    speedOffset: tall ? 0 : -0.2,
  });
}

function update(step) {
  state.animationFrame += step;
  state.speed = Math.min(14.2, 6.6 + state.score / 180);
  state.score += state.speed * 0.11 * step;
  state.distance += state.speed * 0.82 * step;
  state.spawnTimer += step;

  const liveScore = Math.floor(state.score);
  if (liveScore > state.best) {
    state.best = liveScore;
    saveBestScore();
  }

  if (state.spawnTimer >= state.nextSpawn) {
    spawnObstacle();
    state.spawnTimer = 0;
    state.nextSpawn = randomBetween(66, 118) - Math.min(state.speed * 1.8, 18);
  }

  updateClouds(step);
  updatePowerups(step);
  updateDust(step);
  updateDino(step);
  updateObstacles(step);
  syncSwordStateWithEconomy();
  resolveObstacleInteractions();
  updateHud();
}

function updatePowerups(step) {
  const liveScore = Math.floor(state.score);

  while (liveScore >= state.nextImmortalityScore) {
    activateInvincibility();
    state.nextImmortalityScore += IMMORTALITY_INTERVAL;
  }

  if (state.invincibilityTimer > 0) {
    state.invincibilityTimer = Math.max(0, state.invincibilityTimer - step);
  }
}

function updateClouds(step) {
  for (const cloud of state.clouds) {
    cloud.x -= state.speed * cloud.speedFactor * step;

    if (cloud.x + cloud.width * 2 < -20) {
      cloud.x = world.width + randomBetween(30, 120);
      cloud.y = randomBetween(34, 112);
      cloud.width = randomBetween(40, 68);
    }
  }
}

function updateDust(step) {
  state.dust = state.dust.filter((particle) => particle.life > 0);

  for (const particle of state.dust) {
    particle.life -= step;
    particle.x += particle.velocityX * step;
    particle.y += particle.velocityY * step;
    particle.velocityY += 0.06 * step;
  }
}

function updateDino(step) {
  const dino = state.dino;
  const targetHeight = dino.ducking && !dino.jumping ? dino.duckHeight : dino.standingHeight;
  const heightDelta = targetHeight - dino.height;

  if (Math.abs(heightDelta) > 0.1) {
    dino.height += Math.sign(heightDelta) * Math.min(Math.abs(heightDelta), 7 * step);
  } else {
    dino.height = targetHeight;
  }

  dino.velocityY += 0.68 * step;
  dino.y += dino.velocityY * step;

  const groundLevel = world.groundY - dino.height;

  if (dino.y >= groundLevel) {
    if (dino.jumping && dino.velocityY > 0) {
      emitDust(dino.x + 24, world.groundY - 2, 5);
    }

    dino.y = groundLevel;
    dino.velocityY = 0;
    dino.jumping = false;
  }
}

function updateObstacles(step) {
  state.obstacles = state.obstacles.filter((obstacle) => obstacle.x + obstacle.width > -40);

  for (const obstacle of state.obstacles) {
    obstacle.x -= (state.speed + obstacle.speedOffset) * step;

    if (obstacle.type === "bird") {
      obstacle.phase += 0.12 * step;
      obstacle.y += Math.sin(obstacle.phase) * 0.28;
    }
  }
}

function getDinoHitbox() {
  return {
    x: state.dino.x + 10,
    y: state.dino.y + 8,
    width: state.dino.width - 18,
    height: state.dino.height - 10,
  };
}

function getObstacleHitbox(obstacle) {
  if (obstacle.type === "bird") {
    return {
      x: obstacle.x + 4,
      y: obstacle.y + 4,
      width: obstacle.width - 8,
      height: obstacle.height - 8,
    };
  }

  return {
    x: obstacle.x + 3,
    y: obstacle.y + 4,
    width: obstacle.width - 6,
    height: obstacle.height - 4,
  };
}

function getSwordHitbox() {
  if (!state.dino.swordEquipped) {
    return null;
  }

  const ducking = state.dino.ducking && !state.dino.jumping;

  return {
    x: state.dino.x + 38,
    y: state.dino.y + (ducking ? 24 : 26),
    width: ducking ? 28 : 34,
    height: 8,
  };
}

function isCactus(obstacle) {
  return obstacle.type === "cactus-tall" || obstacle.type === "cactus-wide";
}

function resolveObstacleInteractions() {
  const dinoRect = getDinoHitbox();
  const swordRect = getSwordHitbox();
  const survivors = [];

  for (const obstacle of state.obstacles) {
    const obstacleRect = getObstacleHitbox(obstacle);

    if (swordRect && isCactus(obstacle) && intersects(swordRect, obstacleRect)) {
      emitDust(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2, 10);
      continue;
    }

    if (intersects(dinoRect, obstacleRect)) {
      if (isInvincible()) {
        emitDust(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2, 12);
        continue;
      }

      state.best = Math.max(state.best, Math.floor(state.score));
      saveBestScore();
      setStatus("over");
      emitDust(dinoRect.x + dinoRect.width / 2, dinoRect.y + dinoRect.height / 2, 14);
      return;
    }

    survivors.push(obstacle);
  }

  state.obstacles = survivors;
}

function intersects(first, second) {
  return (
    first.x < second.x + second.width &&
    first.x + first.width > second.x &&
    first.y < second.y + second.height &&
    first.y + first.height > second.y
  );
}

function translateUiText(text) {
  if (window.NSRTranslator && typeof window.NSRTranslator.translateText === "function") {
    return window.NSRTranslator.translateText(text);
  }

  return text;
}

function updateHud() {
  const liveScore = Math.floor(state.score);
  const liveBest = Math.max(state.best, liveScore);
  const invincibleSeconds = (state.invincibilityTimer / 60).toFixed(1);
  const swordState = getSwordRentalState();
  const badgeMap = {
    ready: "Ready",
    running: "Running",
    paused: "Paused",
    over: "Crashed",
  };
  const detailMap = {
    ready: "Esperando salida",
    running: "Partida en curso",
    paused: "Pausa tactica",
    over: "Impacto detectado",
  };

  currentScoreEl.textContent = String(liveScore).padStart(4, "0");
  bestScoreEl.textContent = String(liveBest).padStart(4, "0");
  gameStateLabelEl.textContent =
    state.status === "running" && isInvincible()
      ? translateUiText("Escudo")
      : translateUiText(badgeMap[state.status]);
  gameStatusDetailEl.textContent =
    state.status === "running" && isInvincible()
      ? translateUiText("Escudo inmortal activo")
      : translateUiText(detailMap[state.status]);
  paceValueEl.textContent = `${state.speed.toFixed(1)}x`;
  distanceValueEl.textContent = `${Math.floor(state.distance)} m`;
  powerValueEl.textContent = isInvincible()
    ? translateUiText(`${invincibleSeconds}s activos`)
    : translateUiText("Inactivo");
  nextPowerValueEl.textContent = `${state.nextImmortalityScore} pts`;
  weaponValueEl.textContent = swordState.active
    ? translateUiText(
        `Activa ${window.NSREconomy ? window.NSREconomy.formatTimeRemaining(swordState.remainingMs) : ""}`.trim()
      )
    : translateUiText("Bloqueada");

  if (state.status === "running") {
    startBtn.textContent = translateUiText("Saltar");
  } else if (state.status === "paused") {
    startBtn.textContent = translateUiText("Continuar");
  } else if (state.status === "over") {
    startBtn.textContent = translateUiText("Otra ronda");
  } else {
    startBtn.textContent = translateUiText("Iniciar");
  }

  pauseBtn.textContent =
    state.status === "paused" ? translateUiText("Continuar") : translateUiText("Pausar");
  pauseBtn.disabled = state.status === "ready" || state.status === "over";
}

function updateOverlay() {
  if (state.status === "running") {
    stageOverlayEl.classList.add("is-hidden");
    return;
  }

  stageOverlayEl.classList.remove("is-hidden");

  if (state.status === "ready") {
    overlayTitleEl.textContent = translateUiText("Presiona espacio para empezar");
    overlayTextEl.textContent =
      translateUiText(
        "Mira un anuncio para activar la espada durante 30 minutos, rompe cactus al frente y genera un escudo de inmortalidad durante 30 segundos cada vez que alcances 7500 puntos."
      );
    return;
  }

  if (state.status === "paused") {
    overlayTitleEl.textContent = translateUiText("Juego en pausa");
    overlayTextEl.textContent =
      translateUiText(
        "Pulsa P o el boton continuar para volver a la pista. Si tu anuncio de espada sigue activo, el dino conservara la hoja hasta que se acaben los 30 minutos."
      );
    return;
  }

  overlayTitleEl.textContent = translateUiText(
    `Fin de ronda en ${Math.floor(state.score)} puntos`
  );
  overlayTextEl.textContent =
    translateUiText(
      "Reinicia para una nueva salida o pulsa espacio para empezar otra vez de inmediato. El siguiente escudo vuelve a caer cada 7500 puntos."
    );
}

function draw() {
  drawBackdrop();
  drawClouds();
  drawMesas();
  drawTrack();
  drawDust();
  drawObstacles();
  drawInvincibilityShield();
  drawDino();
  drawSword();
  drawCanvasHud();
}

function drawBackdrop() {
  const sky = ctx.createLinearGradient(0, 0, 0, world.height);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(0.58, "#241713");
  sky.addColorStop(1, palette.skyBottom);

  ctx.clearRect(0, 0, world.width, world.height);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, world.width, world.height);

  const glow = ctx.createRadialGradient(760, 82, 10, 760, 82, 140);
  glow.addColorStop(0, "rgba(255, 226, 168, 0.9)");
  glow.addColorStop(0.45, "rgba(255, 196, 111, 0.4)");
  glow.addColorStop(1, "rgba(255, 196, 111, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(760, 82, 140, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255, 228, 190, 0.9)";
  ctx.beginPath();
  ctx.arc(760, 82, 54, 0, Math.PI * 2);
  ctx.fill();
}

function drawClouds() {
  ctx.fillStyle = palette.cloud;

  for (const cloud of state.clouds) {
    drawCloud(cloud.x, cloud.y, cloud.width);
  }
}

function drawCloud(x, y, width) {
  const height = width * 0.46;

  ctx.beginPath();
  ctx.arc(x, y, width * 0.22, Math.PI, Math.PI * 2);
  ctx.arc(x + width * 0.26, y - height * 0.18, width * 0.2, Math.PI, Math.PI * 2);
  ctx.arc(x + width * 0.54, y, width * 0.24, Math.PI, Math.PI * 2);
  ctx.arc(x + width * 0.8, y + 2, width * 0.16, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
}

function drawMesas() {
  const offsetBack = (state.distance * 0.18) % 320;
  const offsetFront = (state.distance * 0.34) % 360;

  ctx.fillStyle = palette.ridgeBack;
  for (let x = -320 - offsetBack; x < world.width + 320; x += 320) {
    ctx.beginPath();
    ctx.moveTo(x, world.groundY - 20);
    ctx.lineTo(x + 34, world.groundY - 92);
    ctx.lineTo(x + 84, world.groundY - 74);
    ctx.lineTo(x + 140, world.groundY - 112);
    ctx.lineTo(x + 220, world.groundY - 68);
    ctx.lineTo(x + 280, world.groundY - 98);
    ctx.lineTo(x + 320, world.groundY - 20);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = palette.ridgeFront;
  for (let x = -360 - offsetFront; x < world.width + 360; x += 360) {
    ctx.beginPath();
    ctx.moveTo(x, world.groundY - 6);
    ctx.lineTo(x + 48, world.groundY - 86);
    ctx.lineTo(x + 102, world.groundY - 58);
    ctx.lineTo(x + 176, world.groundY - 132);
    ctx.lineTo(x + 248, world.groundY - 76);
    ctx.lineTo(x + 320, world.groundY - 118);
    ctx.lineTo(x + 360, world.groundY - 6);
    ctx.closePath();
    ctx.fill();
  }
}

function drawTrack() {
  const trackGradient = ctx.createLinearGradient(0, world.groundY, 0, world.height);
  trackGradient.addColorStop(0, palette.trackTop);
  trackGradient.addColorStop(1, palette.trackBottom);
  ctx.fillStyle = trackGradient;
  ctx.fillRect(0, world.groundY, world.width, world.height - world.groundY);

  ctx.strokeStyle = "rgba(255, 224, 177, 0.34)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, world.groundY + 0.5);
  ctx.lineTo(world.width, world.groundY + 0.5);
  ctx.stroke();

  const markerOffset = (state.distance * 1.6) % 56;
  ctx.fillStyle = palette.line;
  for (let x = -56 - markerOffset; x < world.width + 56; x += 56) {
    ctx.fillRect(x, world.groundY + 22, 24, 3);
  }
}

function drawDust() {
  for (const particle of state.dust) {
    const alpha = Math.max(particle.life / 24, 0);
    ctx.fillStyle = `rgba(255, 223, 176, ${alpha})`;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawObstacles() {
  for (const obstacle of state.obstacles) {
    if (obstacle.type === "bird") {
      drawBird(obstacle);
    } else {
      drawCactus(obstacle);
    }
  }
}

function drawCactus(obstacle) {
  ctx.fillStyle = palette.obstacleShade;
  ctx.fillRect(obstacle.x + 4, obstacle.y + 6, obstacle.width - 4, obstacle.height - 6);

  ctx.fillStyle = palette.obstacle;
  ctx.fillRect(obstacle.x, obstacle.y, obstacle.width - 4, obstacle.height);

  if (obstacle.type === "cactus-tall") {
    ctx.fillRect(obstacle.x - 8, obstacle.y + 26, 12, 26);
    ctx.fillRect(obstacle.x + obstacle.width - 8, obstacle.y + 18, 12, 28);
  } else {
    ctx.fillRect(obstacle.x + 8, obstacle.y + 12, 10, 22);
    ctx.fillRect(obstacle.x + obstacle.width - 18, obstacle.y + 8, 10, 26);
  }

  ctx.fillStyle = "rgba(255, 247, 232, 0.16)";
  ctx.fillRect(obstacle.x + 6, obstacle.y + 8, 4, obstacle.height - 14);
}

function drawBird(obstacle) {
  const wingLift = Math.sin(obstacle.phase) * 6;

  ctx.fillStyle = palette.obstacleShade;
  ctx.beginPath();
  ctx.moveTo(obstacle.x + 10, obstacle.y + 18);
  ctx.lineTo(obstacle.x + 22, obstacle.y + 10 + wingLift);
  ctx.lineTo(obstacle.x + 34, obstacle.y + 18);
  ctx.lineTo(obstacle.x + 24, obstacle.y + 24);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = palette.obstacle;
  ctx.beginPath();
  ctx.moveTo(obstacle.x + 4, obstacle.y + 16);
  ctx.lineTo(obstacle.x + 18, obstacle.y + 2 + wingLift);
  ctx.lineTo(obstacle.x + 28, obstacle.y + 14);
  ctx.lineTo(obstacle.x + 40, obstacle.y + 4 - wingLift);
  ctx.lineTo(obstacle.x + 44, obstacle.y + 16);
  ctx.lineTo(obstacle.x + 28, obstacle.y + 24);
  ctx.lineTo(obstacle.x + 14, obstacle.y + 24);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = palette.ink;
  ctx.fillRect(obstacle.x + 30, obstacle.y + 11, 3, 3);
}

function drawInvincibilityShield() {
  if (!isInvincible()) {
    return;
  }

  const pulse = 0.72 + Math.sin(state.animationFrame * 0.14) * 0.16;
  const centerX = state.dino.x + 28;
  const centerY = state.dino.y + 26;
  const radius = 42 + pulse * 6;
  const gradient = ctx.createRadialGradient(centerX, centerY, 12, centerX, centerY, radius);

  gradient.addColorStop(0, `rgba(255, 248, 219, ${0.14 * pulse})`);
  gradient.addColorStop(0.55, `rgba(184, 240, 200, ${0.2 * pulse})`);
  gradient.addColorStop(1, palette.shieldEdge);

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = palette.shieldStroke;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius - 5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = `rgba(184, 240, 200, ${0.55 * pulse})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius - 11, Math.PI * 0.12, Math.PI * 1.72);
  ctx.stroke();

  ctx.fillStyle = `rgba(255, 248, 219, ${0.85 * pulse})`;
  for (let index = 0; index < 3; index += 1) {
    const angle = state.animationFrame * 0.05 + index * ((Math.PI * 2) / 3);
    const orbX = centerX + Math.cos(angle) * (radius - 9);
    const orbY = centerY + Math.sin(angle) * (radius - 9);

    ctx.beginPath();
    ctx.arc(orbX, orbY, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDino() {
  const dino = state.dino;
  const stride =
    state.status === "running" && !dino.jumping ? Math.sin(state.animationFrame * 0.32) : 0;
  const legOffset = stride > 0 ? 4 : -4;
  const bodyY = dino.y + (dino.jumping ? -2 : 0);

  ctx.fillStyle = isInvincible() ? "#fff9e7" : palette.dino;

  if (dino.ducking && !dino.jumping) {
    ctx.fillRect(dino.x + 6, bodyY + 18, 34, 22);
    ctx.fillRect(dino.x + 26, bodyY + 2, 20, 16);
    ctx.fillRect(dino.x + 22, bodyY + 14, 8, 8);
    ctx.beginPath();
    ctx.moveTo(dino.x + 6, bodyY + 26);
    ctx.lineTo(dino.x - 4, bodyY + 22);
    ctx.lineTo(dino.x + 6, bodyY + 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(dino.x + 10, bodyY + 40, 8, 18);
    ctx.fillRect(dino.x + 28, bodyY + 40, 8, 18);
  } else {
    ctx.fillRect(dino.x + 10, bodyY + 18, 28, 24);
    ctx.fillRect(dino.x + 28, bodyY, 18, 20);
    ctx.fillRect(dino.x + 24, bodyY + 12, 8, 10);
    ctx.beginPath();
    ctx.moveTo(dino.x + 10, bodyY + 28);
    ctx.lineTo(dino.x - 2, bodyY + 22);
    ctx.lineTo(dino.x + 10, bodyY + 36);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(dino.x + 14, bodyY + 42, 8, 20 + legOffset);
    ctx.fillRect(dino.x + 28, bodyY + 42, 8, 20 - legOffset);
  }

  ctx.fillStyle = palette.ink;
  ctx.fillRect(dino.x + 36, bodyY + 7, 4, 4);
}

function drawSword() {
  if (!state.dino.swordEquipped) {
    return;
  }

  const ducking = state.dino.ducking && !state.dino.jumping;
  const handleX = state.dino.x + 34;
  const handleY = state.dino.y + (ducking ? 27 : 29);
  const bladeLength = ducking ? 26 : 34;

  ctx.strokeStyle = palette.sword;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(handleX, handleY);
  ctx.lineTo(handleX + bladeLength, handleY);
  ctx.stroke();

  ctx.strokeStyle = palette.swordGuard;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(handleX - 4, handleY);
  ctx.lineTo(handleX + 2, handleY);
  ctx.stroke();

  ctx.strokeStyle = palette.swordGuard;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(handleX + 1, handleY - 5);
  ctx.lineTo(handleX + 1, handleY + 5);
  ctx.stroke();

  ctx.fillStyle = palette.swordGem;
  ctx.beginPath();
  ctx.arc(handleX - 2, handleY, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawCanvasHud() {
  ctx.fillStyle = "rgba(255, 247, 232, 0.76)";
  ctx.font = '16px "Trebuchet MS"';
  ctx.textAlign = "left";
  ctx.fillText("NO SIGNAL RUN", 24, 30);

  ctx.textAlign = "right";
  if (isInvincible()) {
    ctx.fillText(
      `${translateUiText("ESCUDO")} ${(state.invincibilityTimer / 60).toFixed(1)}S`,
      world.width - 24,
      30
    );
  } else {
    ctx.fillText(
      `${translateUiText("PROX ESCUDO")} ${state.nextImmortalityScore}`,
      world.width - 24,
      30
    );
  }

  ctx.font = '12px "Trebuchet MS"';
  ctx.textAlign = "left";
  ctx.fillText(
    `F = ${translateUiText(state.dino.swordEquipped ? "SWORD ON" : "SWORD OFF")}`,
    24,
    48
  );

  if (state.status === "paused") {
    ctx.fillStyle = "rgba(255, 214, 141, 0.3)";
    ctx.fillRect(0, 0, world.width, world.height);
  }

  if (state.status === "over") {
    ctx.fillStyle = "rgba(255, 138, 99, 0.18)";
    ctx.fillRect(0, 0, world.width, world.height);
  }
}

function loop(timestamp) {
  if (!state.lastFrame) {
    state.lastFrame = timestamp;
  }

  const step = Math.min((timestamp - state.lastFrame) / 16.6667, 2.1);
  state.lastFrame = timestamp;

  if (state.status === "running") {
    update(step);
  }

  draw();
  window.requestAnimationFrame(loop);
}

function handleKeyDown(event) {
  if (
    keyMap.jump.has(event.key) ||
    keyMap.duck.has(event.key) ||
    keyMap.pause.has(event.key) ||
    keyMap.restart.has(event.key) ||
    keyMap.sword.has(event.key) ||
    isImmortalToggleKey(event)
  ) {
    event.preventDefault();
  }

  if (keyMap.jump.has(event.key) && !event.repeat) {
    jump();
    return;
  }

  if (keyMap.duck.has(event.key)) {
    setDuck(true);
    return;
  }

  if (keyMap.pause.has(event.key) && !event.repeat) {
    togglePause();
    return;
  }

  if (keyMap.restart.has(event.key) && !event.repeat) {
    restartToReady();
    return;
  }

  if (keyMap.sword.has(event.key) && !event.repeat) {
    toggleSword();
    return;
  }

  if (isImmortalToggleKey(event) && !event.repeat) {
    toggleImmortalPassState();
  }
}

function handleKeyUp(event) {
  if (keyMap.duck.has(event.key)) {
    setDuck(false);
  }
}

function bindTouchControls() {
  for (const button of touchButtons) {
    const action = button.dataset.action;

    if (action === "jump") {
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        jump();
      });
      continue;
    }

    if (action === "duck") {
      const release = () => setDuck(false);
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        setDuck(true);
      });
      button.addEventListener("pointerup", release);
      button.addEventListener("pointerleave", release);
      button.addEventListener("pointercancel", release);
      continue;
    }

    if (action === "sword") {
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        toggleSword();
      });
      continue;
    }

    if (action === "pause") {
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        togglePause();
      });
    }
  }
}

startBtn.addEventListener("click", () => {
  if (state.status === "running") {
    jump();
    return;
  }

  ensureRunStart();
});

pauseBtn.addEventListener("click", () => {
  togglePause();
});

restartBtn.addEventListener("click", () => {
  restartToReady();
});

document.addEventListener("keydown", handleKeyDown);
document.addEventListener("keyup", handleKeyUp);
window.addEventListener("blur", () => {
  if (state.status === "running") {
    setStatus("paused");
  }

  setDuck(false);
});

window.addEventListener("nsr:economy-changed", () => {
  syncSwordStateWithEconomy();
  updateOverlay();
  updateHud();
  draw();
});

bindTouchControls();
syncSwordStateWithEconomy();
updateOverlay();
updateHud();
draw();
window.requestAnimationFrame(loop);
