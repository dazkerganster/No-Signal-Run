(function () {
  "use strict";

  if (typeof state === "undefined" || typeof draw !== "function" || !window.NSREconomy) {
    return;
  }

  const nsrEconomy = window.NSREconomy;
  const nsrCoinBalanceHudEl = document.getElementById("coinBalance");
  const nsrModeValueEl = document.getElementById("modeValue");
  const nsrSkinValueEl = document.getElementById("skinValue");
  const nsrLivesValueEl = document.getElementById("livesValue");

  const MODE_CLASSIC = "classic";
  const MODE_BOSS = "boss";
  const MODE_DISASTERS = "disasters";

  palette.bossBody = "#f0c782";
  palette.bossShade = "#b17642";
  palette.disasterSand = "rgba(247, 207, 143, 0.18)";
  palette.disasterStorm = "rgba(255, 165, 103, 0.15)";
  palette.meteorCore = "#ffcf8d";
  palette.meteorEdge = "#ff6c3a";

  state.mode = nsrEconomy.getMode();
  state.bossSpawnTimer = 0;
  state.bossWarningTimer = 0;
  state.disaster = createDisasterState();
  state.lastRunReward = 0;
  state.bonusCoinsThisRun = 0;
  state.rewardSettled = false;
  state.maxLives = 3;
  state.lives = 3;
  state.hitRecoverTimer = 0;
  hydrateDinoState();
  state.bossGun = createBossGunState();
  state.rewardBurst = createRewardBurstState();
  state.epicDeath = createEpicDeathState();

  const baseRestartToReady = restartToReady;

  function createDisasterState() {
    return {
      type: "none",
      timer: 0,
      cooldown: randomBetween(380, 560),
      meteorTimer: 0,
      nextMeteor: randomBetween(16, 26),
      effect: "none",
      effectTimer: 0,
      effectCooldown: randomBetween(120, 220),
      effectFlash: 0,
    };
  }

  function createBossGunState() {
    return {
      equipped: false,
      cooldown: 0,
      flash: 0,
      intro: 0,
      shots: [],
    };
  }

  function createRewardBurstState() {
    return {
      active: false,
      timer: 0,
      title: "",
      coins: 0,
      subtext: "",
      particles: [],
    };
  }

  function createEpicDeathState() {
    return {
      active: false,
      timer: 0,
      flash: 0,
      ring: 0,
      particles: [],
    };
  }

  function hydrateDinoState() {
    if (typeof state.dino.gunEquipped !== "boolean") {
      state.dino.gunEquipped = false;
    }

    if (typeof state.dino.gunLocked !== "boolean") {
      state.dino.gunLocked = false;
    }
  }

  function getModeId() {
    return nsrEconomy.getMode();
  }

  function getModeData() {
    return nsrEconomy.getModeData();
  }

  function getSkinData() {
    return nsrEconomy.getEquippedSkin();
  }

  function formatCoins(value) {
    return new Intl.NumberFormat("es-DO").format(Math.floor(value));
  }

  function hasImmortalPass() {
    return typeof nsrEconomy.hasImmortalPass === "function" && nsrEconomy.hasImmortalPass();
  }

  function syncEconomyDisplays() {
    state.mode = getModeId();

    if (nsrCoinBalanceHudEl) {
      nsrCoinBalanceHudEl.textContent = formatCoins(nsrEconomy.getCoins());
    }

    if (nsrModeValueEl) {
      nsrModeValueEl.textContent = getModeData().name;
    }

    if (nsrSkinValueEl) {
      nsrSkinValueEl.textContent = getSkinData().name;
    }

    if (nsrLivesValueEl) {
      nsrLivesValueEl.textContent = hasImmortalPass() ? "∞" : String(Math.max(0, state.lives));
    }
  }

  function addCoins(amount, reason, trackAsBonus) {
    if (!amount || amount <= 0) {
      return;
    }

    nsrEconomy.addCoins(amount, reason);

    if (trackAsBonus !== false) {
      state.bonusCoinsThisRun += amount;
    }

    syncEconomyDisplays();
  }

  function getRoundCoinTotal() {
    return state.lastRunReward + state.bonusCoinsThisRun;
  }

  function settleRunReward() {
    if (state.rewardSettled) {
      return;
    }

    state.rewardSettled = true;
    state.lastRunReward = Math.max(18, Math.floor(state.score / 34));
    addCoins(state.lastRunReward, "round-finished", false);
  }

  function hasBossOnTrack() {
    return state.obstacles.some((obstacle) => obstacle.type === "boss");
  }

  function getBossObstacle() {
    return (
      state.obstacles.find((obstacle) => obstacle.type === "boss" && !obstacle.defeated) || null
    );
  }

  function isDisasterEffectActive(type) {
    return (
      state.mode === MODE_DISASTERS &&
      state.disaster.effect === type &&
      state.disaster.effectTimer > 0
    );
  }

  function startRewardBurst(title, coins, subtext) {
    state.rewardBurst = {
      active: true,
      timer: 96,
      title,
      coins,
      subtext,
      particles: Array.from({ length: 16 }, function (_, index) {
        return {
          x: world.width / 2,
          y: world.height / 2 + 18,
          velocityX: Math.cos((index / 16) * Math.PI * 2) * randomBetween(1.2, 4.2),
          velocityY: randomBetween(-5.8, -2.4),
          size: randomBetween(6, 14),
          life: randomBetween(36, 76),
        };
      }),
    };
  }

  function startEpicDeath() {
    const centerX = state.dino.x + 30;
    const centerY = state.dino.y + 26;

    state.epicDeath = {
      active: true,
      timer: 68,
      flash: 22,
      ring: 0,
      particles: Array.from({ length: 24 }, function (_, index) {
        const angle = (index / 24) * Math.PI * 2;
        const velocity = randomBetween(2.4, 6.6);
        return {
          x: centerX,
          y: centerY,
          velocityX: Math.cos(angle) * velocity,
          velocityY: Math.sin(angle) * velocity - randomBetween(0.6, 2.8),
          size: randomBetween(5, 13),
          life: randomBetween(18, 48),
        };
      }),
    };

    emitDust(centerX, centerY, 28);
  }

  function updateRewardBurst(step) {
    if (!state.rewardBurst.active) {
      return;
    }

    state.rewardBurst.timer = Math.max(0, state.rewardBurst.timer - step);

    for (const particle of state.rewardBurst.particles) {
      particle.life -= step;
      particle.x += particle.velocityX * step;
      particle.y += particle.velocityY * step;
      particle.velocityY += 0.08 * step;
    }

    state.rewardBurst.particles = state.rewardBurst.particles.filter((particle) => particle.life > 0);

    if (state.rewardBurst.timer <= 0 && state.rewardBurst.particles.length === 0) {
      state.rewardBurst = createRewardBurstState();
    }
  }

  function updateEpicDeath(step) {
    if (!state.epicDeath.active) {
      return;
    }

    state.epicDeath.timer = Math.max(0, state.epicDeath.timer - step);
    state.epicDeath.flash = Math.max(0, state.epicDeath.flash - step);
    state.epicDeath.ring += step * 5.6;

    for (const particle of state.epicDeath.particles) {
      particle.life -= step;
      particle.x += particle.velocityX * step;
      particle.y += particle.velocityY * step;
      particle.velocityY += 0.18 * step;
    }

    state.epicDeath.particles = state.epicDeath.particles.filter(function (particle) {
      return particle.life > 0;
    });

    if (state.epicDeath.timer <= 0 && state.epicDeath.particles.length === 0) {
      state.epicDeath = createEpicDeathState();
    }
  }

  function equipBossGun() {
    hydrateDinoState();
    state.dino.swordEquipped = false;
    state.dino.gunEquipped = true;
    state.dino.gunLocked = true;
    state.bossGun.equipped = true;
    state.bossGun.cooldown = 18;
    state.bossGun.flash = 10;
    state.bossGun.intro = 32;
    state.bossGun.shots = [];
  }

  function releaseBossGun() {
    hydrateDinoState();
    state.dino.gunEquipped = false;
    state.dino.gunLocked = false;
    state.bossGun = createBossGunState();
  }

  function startMobilityEffect(effect) {
    state.disaster.effect = effect;
    state.disaster.effectTimer = effect === "freeze" ? randomBetween(42, 72) : randomBetween(90, 140);
    state.disaster.effectCooldown = randomBetween(120, 220);
    state.disaster.effectFlash = 18;
    state.dino.ducking = false;
    emitDust(state.dino.x + 22, world.groundY - 8, effect === "freeze" ? 8 : 5);
  }

  function clearMobilityEffect() {
    state.disaster.effect = "none";
    state.disaster.effectTimer = 0;
    state.disaster.effectFlash = 0;
    state.disaster.effectCooldown = randomBetween(135, 230);
  }

  function startDisaster(type) {
    state.disaster.type = type;
    state.disaster.timer = type === "sandstorm" ? 340 : 260;
    state.disaster.meteorTimer = 0;
    state.disaster.nextMeteor = randomBetween(16, 26);
  }

  function finishDisaster() {
    addCoins(60, "disaster-cleared");
    state.disaster.type = "none";
    state.disaster.timer = 0;
    state.disaster.cooldown = randomBetween(360, 540);
    state.disaster.meteorTimer = 0;
    state.disaster.nextMeteor = randomBetween(16, 26);
  }

  function spawnBoss() {
    state.obstacles.push({
      type: "boss",
      x: world.width + 64,
      y: world.groundY - 94,
      width: 112,
      height: 94,
      speedOffset: -2,
      hp: 5,
      hitCooldown: 0,
      phase: Math.random() * Math.PI * 2,
    });
    equipBossGun();
    state.bossSpawnTimer = 0;
    state.bossWarningTimer = 180;
    emitDust(world.width - 80, world.groundY - 40, 18);
  }

  function spawnMeteor() {
    state.obstacles.push({
      type: "meteor",
      x: world.width + randomBetween(20, 160),
      y: randomBetween(24, 120),
      width: 38,
      height: 24,
      speedX: randomBetween(9.2, 11.2),
      speedY: randomBetween(4.6, 6),
      rotation: Math.random() * Math.PI,
    });
  }

  function fireBossGun() {
    const ducking = state.dino.ducking && !state.dino.jumping;
    const muzzleX = state.dino.x + (ducking ? 58 : 62);
    const muzzleY = state.dino.y + (ducking ? 31 : 28);

    state.bossGun.shots.push({
      x: muzzleX,
      y: muzzleY,
      width: 20,
      height: 5,
      speed: 14.6,
      life: 44,
    });
    state.bossGun.flash = 8;
    state.bossGun.cooldown = randomBetween(20, 34);
    emitDust(muzzleX + 8, muzzleY, 3);
  }

  function handleBossDefeat(obstacle) {
    if (!obstacle || obstacle.defeated) {
      return;
    }

    obstacle.defeated = true;
    state.score += 180;
    addCoins(200, "boss-defeated");
    state.bossSpawnTimer = 0;
    state.bossWarningTimer = 0;
    releaseBossGun();
    startRewardBurst("JEFE DERROTADO", 200, "La recompensa del jefe ya entro en tu balance.");
    emitDust(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2, 22);
  }

  function updateBossGun(step) {
    state.bossGun.flash = Math.max(0, state.bossGun.flash - step);
    state.bossGun.intro = Math.max(0, state.bossGun.intro - step);

    const boss = getBossObstacle();

    state.bossGun.shots = state.bossGun.shots.filter(function (shot) {
      shot.x += shot.speed * step;
      shot.life -= step;

      if (boss && !boss.defeated) {
        const bossRect = getObstacleHitbox(boss);
        const shotRect = {
          x: shot.x,
          y: shot.y,
          width: shot.width,
          height: shot.height,
        };

        if (boss.hitCooldown <= 0 && intersects(shotRect, bossRect)) {
          boss.hp -= 1;
          boss.hitCooldown = 12;
          boss.x += 10;
          emitDust(boss.x + boss.width / 2, boss.y + boss.height / 2, 10);

          if (boss.hp <= 0) {
            handleBossDefeat(boss);
          }

          return false;
        }
      }

      return shot.life > 0 && shot.x < world.width + 40;
    });

    if (!state.bossGun.equipped || state.status !== "running") {
      return;
    }

    if (!boss) {
      releaseBossGun();
      return;
    }

    state.bossGun.cooldown = Math.max(0, state.bossGun.cooldown - step);

    if (state.bossGun.cooldown <= 0 && boss.x > state.dino.x + 48) {
      fireBossGun();
    }
  }

  function updateModeEvents(step) {
    if (state.bossWarningTimer > 0) {
      state.bossWarningTimer = Math.max(0, state.bossWarningTimer - step);
    }

    if (state.mode === MODE_BOSS) {
      state.bossSpawnTimer += step;

      if (!hasBossOnTrack() && state.score > 180 && state.bossSpawnTimer >= 520) {
        spawnBoss();
      }
    } else if (state.dino.gunLocked) {
      releaseBossGun();
    }

    if (state.mode !== MODE_DISASTERS) {
      if (state.disaster.effect !== "none") {
        clearMobilityEffect();
      }
      return;
    }

    if (state.disaster.effect === "none") {
      state.disaster.effectCooldown -= step;

      if (state.disaster.effectCooldown <= 0) {
        startMobilityEffect(Math.random() > 0.45 ? "slow" : "freeze");
      }
    } else {
      state.disaster.effectTimer -= step;
      state.disaster.effectFlash = Math.max(0, state.disaster.effectFlash - step);

      if (state.disaster.effectTimer <= 0) {
        clearMobilityEffect();
      }
    }

    if (state.disaster.type === "none") {
      state.disaster.cooldown -= step;

      if (state.disaster.cooldown <= 0) {
        startDisaster(Math.random() > 0.5 ? "sandstorm" : "meteors");
      }
      return;
    }

    state.disaster.timer -= step;

    if (state.disaster.type === "meteors") {
      state.disaster.meteorTimer += step;

      if (state.disaster.meteorTimer >= state.disaster.nextMeteor) {
        spawnMeteor();
        state.disaster.meteorTimer = 0;
        state.disaster.nextMeteor = randomBetween(14, 24);
      }
    } else if (Math.random() > 0.62) {
      emitDust(randomBetween(140, world.width - 80), randomBetween(120, world.groundY - 20), 1);
    }

    if (state.disaster.timer <= 0) {
      finishDisaster();
    }
  }

  function getBaseSpeed() {
    if (state.mode === MODE_BOSS) {
      return 6.9;
    }

    if (state.mode === MODE_DISASTERS) {
      return 6.75;
    }

    return 6.6;
  }

  function getSpeedScale() {
    if (state.mode === MODE_BOSS) {
      return 165;
    }

    if (state.mode === MODE_DISASTERS) {
      return 175;
    }

    return 180;
  }

  const baseSetStatus = setStatus;
  setStatus = function (nextStatus) {
    if (nextStatus === "over" && state.status !== "over") {
      settleRunReward();
    }

    baseSetStatus(nextStatus);
    syncEconomyDisplays();
  };

  const baseJump = jump;
  jump = function () {
    if (isDisasterEffectActive("freeze") && state.status === "running") {
      return;
    }

    baseJump();
  };

  const baseSetDuck = setDuck;
  setDuck = function (active) {
    if (isDisasterEffectActive("freeze") && active) {
      return;
    }

    baseSetDuck(active);
  };

  const baseToggleSword = toggleSword;
  toggleSword = function () {
    hydrateDinoState();

    if (state.dino.gunLocked) {
      return;
    }

    baseToggleSword();
  };

  const baseResetRound = resetRound;
  resetRound = function () {
    baseResetRound();
    state.mode = getModeId();
    state.bossSpawnTimer = 0;
    state.bossWarningTimer = 0;
    state.disaster = createDisasterState();
    state.lastRunReward = 0;
    state.bonusCoinsThisRun = 0;
    state.rewardSettled = false;
    state.lives = state.maxLives;
    state.hitRecoverTimer = 0;
    hydrateDinoState();
    state.bossGun = createBossGunState();
    state.rewardBurst = createRewardBurstState();
    state.epicDeath = createEpicDeathState();
    syncEconomyDisplays();
  };

  update = function (step) {
    hydrateDinoState();
    state.animationFrame += step;
    state.speed = Math.min(15.6, getBaseSpeed() + state.score / getSpeedScale());
    state.hitRecoverTimer = Math.max(0, state.hitRecoverTimer - step);

    updateModeEvents(step);

    if (state.mode === MODE_DISASTERS && state.disaster.type === "sandstorm") {
      state.speed += 0.45;
    }

    if (isDisasterEffectActive("slow")) {
      state.speed = Math.max(3, state.speed * 0.64);
    } else if (isDisasterEffectActive("freeze")) {
      state.speed = Math.max(1.15, state.speed * 0.24);
    }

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

      if (state.mode === MODE_DISASTERS && state.disaster.type === "sandstorm") {
        state.nextSpawn = Math.max(40, state.nextSpawn - 10);
      }
    }

    updateClouds(step);
    updatePowerups(step);
    updateDust(step);
    updateDino(step);
    updateObstacles(step);
    updateBossGun(step);
    resolveObstacleInteractions();
    updateRewardBurst(step);
    updateEpicDeath(step);
    updateHud();
  };

  updateObstacles = function (step) {
    state.obstacles = state.obstacles.filter((obstacle) => {
      if (obstacle.defeated) {
        return false;
      }

      if (obstacle.type === "meteor") {
        return obstacle.x + obstacle.width > -60 && obstacle.y < world.height + 60;
      }

      return obstacle.x + obstacle.width > -80;
    });

    for (const obstacle of state.obstacles) {
      if (obstacle.type === "meteor") {
        obstacle.x -= obstacle.speedX * step;
        obstacle.y += obstacle.speedY * step;
        obstacle.rotation += 0.18 * step;
        continue;
      }

      if (obstacle.type === "boss") {
        obstacle.x -= Math.max(4.6, state.speed * 0.82) * step;
        obstacle.phase += 0.05 * step;
        obstacle.hitCooldown = Math.max(0, obstacle.hitCooldown - step);
        continue;
      }

      obstacle.x -= (state.speed + obstacle.speedOffset) * step;

      if (obstacle.type === "bird") {
        obstacle.phase += 0.12 * step;
        obstacle.y += Math.sin(obstacle.phase) * 0.28;
      }
    }
  };

  const baseGetObstacleHitbox = getObstacleHitbox;
  getObstacleHitbox = function (obstacle) {
    if (obstacle.type === "boss") {
      return {
        x: obstacle.x + 8,
        y: obstacle.y + 10,
        width: obstacle.width - 16,
        height: obstacle.height - 10,
      };
    }

    if (obstacle.type === "meteor") {
      return {
        x: obstacle.x + 4,
        y: obstacle.y + 2,
        width: obstacle.width - 8,
        height: obstacle.height - 4,
      };
    }

    return baseGetObstacleHitbox(obstacle);
  };

  resolveObstacleInteractions = function () {
    const dinoRect = getDinoHitbox();
    const swordRect = getSwordHitbox();
    const survivors = [];

    for (const obstacle of state.obstacles) {
      if (obstacle.defeated) {
        continue;
      }

      const obstacleRect = getObstacleHitbox(obstacle);

      if (
        swordRect &&
        obstacle.type === "boss" &&
        obstacle.hitCooldown <= 0 &&
        intersects(swordRect, obstacleRect)
      ) {
        obstacle.hp -= 1;
        obstacle.hitCooldown = 16;
        obstacle.x += 14;
        emitDust(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2, 12);

        if (obstacle.hp <= 0) {
          handleBossDefeat(obstacle);
          continue;
        }
      }

      if (swordRect && isCactus(obstacle) && intersects(swordRect, obstacleRect)) {
        emitDust(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2, 10);
        state.score += 12;
        continue;
      }

      if (intersects(dinoRect, obstacleRect)) {
        if (isInvincible() || hasImmortalPass()) {
          emitDust(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2, 12);

          if (obstacle.type === "boss") {
            addCoins(45, "boss-bumped");
          }
          continue;
        }

        if (state.hitRecoverTimer > 0) {
          continue;
        }

        state.lives = Math.max(0, state.lives - 1);
        state.hitRecoverTimer = 72;
        emitDust(dinoRect.x + dinoRect.width / 2, dinoRect.y + dinoRect.height / 2, 18);

        if (state.lives > 0) {
          continue;
        }

        state.best = Math.max(state.best, Math.floor(state.score));
        saveBestScore();
        startEpicDeath();
        setStatus("over");
        return;
      }

      survivors.push(obstacle);
    }

    state.obstacles = survivors;
  };

  function drawBoss(obstacle) {
    const bob = Math.sin(obstacle.phase) * 2.4;
    const x = obstacle.x;
    const y = obstacle.y + bob;

    ctx.fillStyle = palette.bossShade;
    ctx.fillRect(x + 8, y + 10, obstacle.width - 8, obstacle.height - 10);

    ctx.fillStyle = palette.bossBody;
    ctx.fillRect(x, y, obstacle.width - 8, obstacle.height);
    ctx.fillRect(x + 18, y - 12, 28, 24);
    ctx.fillRect(x + 64, y - 18, 24, 22);
    ctx.fillRect(x - 12, y + 28, 16, 36);
    ctx.fillRect(x + obstacle.width - 18, y + 18, 14, 40);
    ctx.fillRect(x + 18, y + obstacle.height - 18, 16, 24);
    ctx.fillRect(x + 66, y + obstacle.height - 18, 16, 24);

    ctx.fillStyle = "#fff4df";
    ctx.fillRect(x + 72, y + 18, 18, 10);
    ctx.fillStyle = "#3d2111";
    ctx.fillRect(x + 80, y + 20, 4, 4);

    ctx.fillStyle = "rgba(255, 247, 232, 0.18)";
    ctx.fillRect(x + 12, y + 10, 6, obstacle.height - 16);

    ctx.fillStyle = "rgba(255, 207, 143, 0.22)";
    ctx.fillRect(x, y - 32, obstacle.width - 8, 6);

    for (let hp = 0; hp < obstacle.hp; hp += 1) {
      ctx.fillStyle = "#ffefc4";
      ctx.fillRect(x + 12 + hp * 22, y - 32, 16, 6);
    }
  }

  function drawMeteor(obstacle) {
    ctx.save();
    ctx.translate(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2);
    ctx.rotate(obstacle.rotation);

    ctx.fillStyle = palette.meteorEdge;
    ctx.beginPath();
    ctx.moveTo(-10, -6);
    ctx.lineTo(10, -8);
    ctx.lineTo(18, 0);
    ctx.lineTo(8, 10);
    ctx.lineTo(-10, 8);
    ctx.lineTo(-16, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = palette.meteorCore;
    ctx.beginPath();
    ctx.moveTo(-8, -4);
    ctx.lineTo(8, -6);
    ctx.lineTo(12, 0);
    ctx.lineTo(6, 7);
    ctx.lineTo(-8, 6);
    ctx.lineTo(-12, 0);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawObstacles = function () {
    for (const obstacle of state.obstacles) {
      if (obstacle.type === "bird") {
        drawBird(obstacle);
        continue;
      }

      if (obstacle.type === "boss") {
        drawBoss(obstacle);
        continue;
      }

      if (obstacle.type === "meteor") {
        drawMeteor(obstacle);
        continue;
      }

      drawCactus(obstacle);
    }
  };

  function drawDisasterEffects() {
    if (state.mode !== MODE_DISASTERS || state.disaster.type === "none") {
      if (!isDisasterEffectActive("freeze") && !isDisasterEffectActive("slow")) {
        return;
      }
    } else if (state.disaster.type === "sandstorm") {
      ctx.fillStyle = palette.disasterSand;
      ctx.fillRect(0, 0, world.width, world.height);

      ctx.strokeStyle = "rgba(255, 215, 168, 0.28)";
      ctx.lineWidth = 3;
      for (let index = 0; index < 14; index += 1) {
        const startX = ((index * 92) + state.animationFrame * 18) % (world.width + 160) - 80;
        const startY = 64 + ((index * 18) % 180);
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(startX - 38, startY + 12);
        ctx.stroke();
      }
    } else if (state.disaster.type === "meteors") {
      ctx.fillStyle = palette.disasterStorm;
      ctx.fillRect(0, 0, world.width, 150);
    }

    if (isDisasterEffectActive("slow")) {
      ctx.fillStyle = "rgba(255, 193, 112, 0.08)";
      ctx.fillRect(0, world.groundY - 72, world.width, 72);
    }

    if (isDisasterEffectActive("freeze")) {
      const alpha = 0.12 + Math.sin(state.animationFrame * 0.45) * 0.03;
      ctx.fillStyle = `rgba(164, 215, 255, ${alpha})`;
      ctx.fillRect(0, 0, world.width, world.height);

      ctx.strokeStyle = "rgba(214, 239, 255, 0.36)";
      ctx.lineWidth = 2;
      for (let index = 0; index < 7; index += 1) {
        const startX = 120 + index * 112 + ((state.animationFrame * 8) % 24);
        const topY = 52 + (index % 3) * 20;
        ctx.beginPath();
        ctx.moveTo(startX, topY);
        ctx.lineTo(startX - 8, topY + 18);
        ctx.lineTo(startX + 6, topY + 30);
        ctx.stroke();
      }
    }
  }

  function drawBossGun() {
    if (!state.dino.gunEquipped) {
      return;
    }

    const ducking = state.dino.ducking && !state.dino.jumping;
    const introOffset = Math.max(0, state.bossGun.intro) * 0.22;
    const gunX = state.dino.x + (ducking ? 28 : 32);
    const gunY = state.dino.y + (ducking ? 30 : 27) - introOffset;

    ctx.fillStyle = "#2a1a15";
    ctx.fillRect(gunX, gunY, 28, 10);
    ctx.fillRect(gunX + 20, gunY - 3, 16, 5);
    ctx.fillRect(gunX + 8, gunY + 8, 8, 8);

    ctx.fillStyle = "#f0c782";
    ctx.fillRect(gunX + 2, gunY + 2, 8, 3);

    if (state.bossGun.flash > 0) {
      const flashX = gunX + 38;
      const flashY = gunY - 1;
      ctx.fillStyle = "rgba(255, 230, 168, 0.9)";
      ctx.beginPath();
      ctx.moveTo(flashX, flashY + 5);
      ctx.lineTo(flashX + 16, flashY);
      ctx.lineTo(flashX + 10, flashY + 6);
      ctx.lineTo(flashX + 16, flashY + 12);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawBossShots() {
    if (!state.bossGun.shots.length) {
      return;
    }

    for (const shot of state.bossGun.shots) {
      ctx.fillStyle = "rgba(255, 226, 167, 0.96)";
      ctx.fillRect(shot.x, shot.y, shot.width, shot.height);
      ctx.fillStyle = "rgba(255, 168, 92, 0.45)";
      ctx.fillRect(shot.x - 8, shot.y + 1, 8, 3);
    }
  }

  function drawRewardBurst() {
    if (!state.rewardBurst.active) {
      return;
    }

    const alpha = Math.min(1, state.rewardBurst.timer / 24);

    ctx.save();
    ctx.globalAlpha = alpha;

    for (const particle of state.rewardBurst.particles) {
      ctx.fillStyle = "rgba(255, 212, 118, 0.88)";
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "rgba(26, 16, 12, 0.78)";
    ctx.fillRect(world.width / 2 - 188, 88, 376, 92);
    ctx.strokeStyle = "rgba(247, 207, 143, 0.34)";
    ctx.lineWidth = 2;
    ctx.strokeRect(world.width / 2 - 188, 88, 376, 92);

    ctx.fillStyle = "rgba(255, 239, 201, 0.96)";
    ctx.textAlign = "center";
    ctx.font = '14px "Trebuchet MS"';
    ctx.fillText(state.rewardBurst.title, world.width / 2, 114);
    ctx.font = '24px "Trebuchet MS"';
    ctx.fillText(`+${formatCoins(state.rewardBurst.coins)} MONEDAS`, world.width / 2, 142);
    ctx.font = '12px "Trebuchet MS"';
    ctx.fillStyle = "rgba(255, 232, 192, 0.88)";
    ctx.fillText(state.rewardBurst.subtext, world.width / 2, 164);

    ctx.restore();
  }

  function drawEpicDeath() {
    if (!state.epicDeath.active) {
      return;
    }

    const centerX = state.dino.x + 30;
    const centerY = state.dino.y + 26;
    const flashAlpha = Math.min(0.26, state.epicDeath.flash / 100);

    ctx.save();

    if (flashAlpha > 0) {
      ctx.fillStyle = `rgba(255, 124, 88, ${flashAlpha})`;
      ctx.fillRect(0, 0, world.width, world.height);
    }

    ctx.strokeStyle = "rgba(255, 214, 168, 0.76)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 18 + state.epicDeath.ring, 0, Math.PI * 2);
    ctx.stroke();

    for (const particle of state.epicDeath.particles) {
      const alpha = Math.max(0, particle.life / 48);
      ctx.fillStyle = `rgba(255, 213, 150, ${alpha})`;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, Math.max(2, particle.size * 0.34), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  draw = function () {
    drawBackdrop();
    drawClouds();
    drawMesas();
    drawTrack();
    drawDisasterEffects();
    drawDust();
    drawObstacles();
    drawInvincibilityShield();
    drawDino();
    drawBossGun();
    drawSword();
    drawBossShots();
    drawEpicDeath();
    drawCanvasHud();
    drawRewardBurst();
  };

  drawDino = function () {
    const dino = state.dino;
    const stride =
      state.status === "running" && !dino.jumping
        ? isDisasterEffectActive("freeze")
          ? 0
          : Math.sin(state.animationFrame * (isDisasterEffectActive("slow") ? 0.18 : 0.32))
        : 0;
    const legOffset = stride > 0 ? 4 : -4;
    const bodyY = dino.y + (dino.jumping ? -2 : 0);
    const skin = getSkinData();
    let bodyColor = isInvincible() ? "#fff9e7" : skin.palette.body;
    const hitBlink =
      state.hitRecoverTimer > 0 && Math.floor(state.animationFrame * 0.8) % 2 === 0;

    if (isDisasterEffectActive("freeze")) {
      bodyColor = "#d6eeff";
    } else if (isDisasterEffectActive("slow")) {
      bodyColor = "#ffd798";
    } else if (hasImmortalPass()) {
      bodyColor = "#e6ffd6";
    } else if (hitBlink) {
      bodyColor = "#ffc3a6";
    }

    ctx.fillStyle = bodyColor;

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

    ctx.fillStyle = skin.palette.accent;
    if (dino.ducking && !dino.jumping) {
      ctx.fillRect(dino.x + 12, bodyY + 22, 22, 6);
    } else {
      ctx.fillRect(dino.x + 15, bodyY + 24, 16, 6);
      ctx.fillRect(dino.x + 30, bodyY + 4, 10, 4);
    }

    ctx.fillStyle = skin.palette.eye;
    ctx.fillRect(dino.x + 36, bodyY + 7, 4, 4);

    if (isDisasterEffectActive("freeze")) {
      ctx.strokeStyle = "rgba(214, 239, 255, 0.82)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(dino.x + 12, bodyY + 10);
      ctx.lineTo(dino.x + 4, bodyY + 24);
      ctx.lineTo(dino.x + 16, bodyY + 36);
      ctx.stroke();
    }
  };

  const baseUpdateHud = updateHud;
  updateHud = function () {
    baseUpdateHud();
    if (nsrLivesValueEl) {
      nsrLivesValueEl.textContent = hasImmortalPass() ? "∞" : String(Math.max(0, state.lives));
    }

    if (hasImmortalPass()) {
      gameStatusDetailEl.textContent =
        state.status === "running"
          ? "Pase inmortal activo"
          : gameStatusDetailEl.textContent;
    } else if (nsrEconomy.ownsImmortalPass && nsrEconomy.ownsImmortalPass()) {
      if (state.status === "running") {
        gameStatusDetailEl.textContent = "Pase inmortal guardado";
      }
    } else if (state.status === "running" && state.hitRecoverTimer > 0) {
      gameStatusDetailEl.textContent = "Golpe recibido";
    }

    syncEconomyDisplays();
  };

  const baseUpdateOverlay = updateOverlay;
  updateOverlay = function () {
    if (state.status === "ready") {
      overlayTitleEl.textContent = translateUiText("Presiona espacio para empezar");

      if (state.mode === MODE_BOSS) {
        overlayTextEl.textContent =
          "Modo jefe activo: cuando el guardian aparece, el dino equipa una pistola automatica hasta derrotarlo. Si lo derribas, cobras 200 monedas.";
        return;
      }

      if (state.mode === MODE_DISASTERS) {
        overlayTextEl.textContent =
          "Modo desastres naturales: el desierto puede lanzar tormentas, meteoros, frenones o congelamientos aleatorios durante toda la carrera. Ahora tambien juegas con 3 vidas base.";
        return;
      }

      overlayTextEl.textContent =
        "Ahora corres con 3 vidas. Cada choque con cactus o aves te quita una, y con la tecla I puedes equipar o guardar el Pase Inmortal si ya lo compraste.";
      return;
    }

    if (state.status === "over") {
      overlayTitleEl.textContent = translateUiText(
        `Caida epica en ${Math.floor(state.score)} puntos`
      );
      overlayTextEl.textContent =
        "Ganaste " +
        formatCoins(getRoundCoinTotal()) +
        " monedas en esta ronda. Tus 3 vidas se agotaron y el impacto final cerro la carrera con una caida cinematica.";
      return;
    }

    baseUpdateOverlay();
  };

  drawCanvasHud = function () {
    ctx.fillStyle = "rgba(255, 247, 232, 0.76)";
    ctx.font = '16px "Trebuchet MS"';
    ctx.textAlign = "left";
    ctx.fillText(getModeData().name.toUpperCase(), 24, 30);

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
    if (state.dino.gunLocked) {
      ctx.fillText("PISTOLA DE JEFE ACTIVA", 24, 48);
    } else {
      ctx.fillText(
        `F = ${translateUiText(state.dino.swordEquipped ? "SWORD ON" : "SWORD OFF")}`,
        24,
        48
      );
    }
    ctx.fillText(`COINS ${formatCoins(nsrEconomy.getCoins())}`, 24, 64);
    ctx.fillText(`VIDAS ${hasImmortalPass() ? "∞" : state.lives}`, 24, 80);
    if (nsrEconomy.ownsImmortalPass && nsrEconomy.ownsImmortalPass()) {
      ctx.fillText(`I = ${hasImmortalPass() ? "PASE ON" : "PASE OFF"}`, 24, 96);
    }
    if (isDisasterEffectActive("slow")) {
      ctx.fillText("DESASTRE: TERRENO PESADO", 24, nsrEconomy.ownsImmortalPass && nsrEconomy.ownsImmortalPass() ? 112 : 96);
    } else if (isDisasterEffectActive("freeze")) {
      ctx.fillText("DESASTRE: CONGELADO", 24, nsrEconomy.ownsImmortalPass && nsrEconomy.ownsImmortalPass() ? 112 : 96);
    }

    ctx.textAlign = "center";
    if (state.mode === MODE_BOSS && hasBossOnTrack()) {
      ctx.fillStyle = "rgba(255, 220, 153, 0.92)";
      ctx.fillText("JEFE EN PISTA | PISTOLA FIJA", world.width / 2, 32);
    } else if (state.mode === MODE_DISASTERS && state.disaster.type === "sandstorm") {
      ctx.fillStyle = "rgba(255, 220, 153, 0.92)";
      ctx.fillText("TORMENTA DE ARENA", world.width / 2, 32);
    } else if (state.mode === MODE_DISASTERS && state.disaster.type === "meteors") {
      ctx.fillStyle = "rgba(255, 190, 150, 0.92)";
      ctx.fillText("LLUVIA DE METEOROS", world.width / 2, 32);
    } else if (isDisasterEffectActive("freeze")) {
      ctx.fillStyle = "rgba(205, 235, 255, 0.96)";
      ctx.fillText("OLA HELADA", world.width / 2, 32);
    } else if (isDisasterEffectActive("slow")) {
      ctx.fillStyle = "rgba(255, 214, 151, 0.96)";
      ctx.fillText("VIENTO EN CONTRA", world.width / 2, 32);
    } else if (state.bossWarningTimer > 0) {
      ctx.fillStyle = "rgba(255, 220, 153, 0.92)";
      ctx.fillText("ALERTA DE JEFE", world.width / 2, 32);
    }

    if (state.status === "paused") {
      ctx.fillStyle = "rgba(255, 214, 141, 0.3)";
      ctx.fillRect(0, 0, world.width, world.height);
    }

    if (state.status === "over") {
      ctx.fillStyle = "rgba(255, 138, 99, 0.18)";
      ctx.fillRect(0, 0, world.width, world.height);
    }
  };

  restartToReady = function () {
    baseRestartToReady();
    syncEconomyDisplays();
  };

  window.addEventListener("nsr:economy-changed", function () {
    syncEconomyDisplays();
    updateHud();
    draw();
  });

  syncEconomyDisplays();
  updateOverlay();
  updateHud();
  draw();
})();
