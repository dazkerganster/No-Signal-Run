(function () {
  var canvas = document.getElementById("arcadeCanvas");
  var catalog = window.EXTRA_GAMES;

  if (!canvas || !Array.isArray(catalog)) {
    return;
  }

  var ctx = canvas.getContext("2d");

  if (!ctx) {
    return;
  }

  var ui = {
    pageTitle: document.getElementById("arcadePageTitle"),
    pageIntro: document.getElementById("arcadePageIntro"),
    infoTitle: document.getElementById("arcadeInfoTitle"),
    goal: document.getElementById("arcadeGoal"),
    controls: document.getElementById("arcadeControls"),
    tone: document.getElementById("arcadeTone"),
    previewImage: document.getElementById("arcadePreviewImage"),
    stateLabel: document.getElementById("arcadeStateLabel"),
    currentScore: document.getElementById("arcadeCurrentScore"),
    bestScore: document.getElementById("arcadeBestScore"),
    overlay: document.getElementById("arcadeOverlay"),
    overlayTitle: document.getElementById("arcadeOverlayTitle"),
    overlayText: document.getElementById("arcadeOverlayText"),
    startBtn: document.getElementById("arcadeStartBtn"),
    pauseBtn: document.getElementById("arcadePauseBtn"),
    restartBtn: document.getElementById("arcadeRestartBtn"),
    metaDescription: document.querySelector('meta[name="description"]')
  };

  var colors = {
    text: "#f8efdf",
    muted: "#cebca5",
    sand: "#f7cf8f"
  };

  var params = new URLSearchParams(window.location.search);
  var requestedSlug = params.get("game");
  var currentGame = null;
  var state = {
    score: 0,
    best: 0,
    running: false,
    started: false,
    paused: false,
    ended: false,
    lastTime: 0,
    mode: null,
    input: {
      left: false,
      right: false,
      up: false,
      down: false,
      pointerX: canvas.width / 2,
      pointerY: canvas.height / 2,
      pointerDown: false
    }
  };

  function findGame(slug) {
    var index;

    for (index = 0; index < catalog.length; index += 1) {
      if (catalog[index].slug === slug) {
        return catalog[index];
      }
    }

    return null;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function randomRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function distance(ax, ay, bx, by) {
    var dx = ax - bx;
    var dy = ay - by;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function normalizeAngle(angle) {
    var fullTurn = Math.PI * 2;
    var result = angle % fullTurn;
    return result < 0 ? result + fullTurn : result;
  }

  function isAngleInArc(angle, start, span) {
    var normalizedAngle = normalizeAngle(angle);
    var normalizedStart = normalizeAngle(start);
    var normalizedEnd = normalizeAngle(normalizedStart + span);

    if (normalizedStart <= normalizedEnd) {
      return normalizedAngle >= normalizedStart && normalizedAngle <= normalizedEnd;
    }

    return normalizedAngle >= normalizedStart || normalizedAngle <= normalizedEnd;
  }

  function rectsOverlap(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  function circleRectHit(circle, rect) {
    var nearestX = clamp(circle.x, rect.x, rect.x + rect.width);
    var nearestY = clamp(circle.y, rect.y, rect.y + rect.height);
    return distance(circle.x, circle.y, nearestX, nearestY) <= circle.radius;
  }

  function drawRoundedRect(targetContext, x, y, width, height, radius) {
    var effectiveRadius = Math.min(radius, width / 2, height / 2);

    targetContext.beginPath();
    targetContext.moveTo(x + effectiveRadius, y);
    targetContext.lineTo(x + width - effectiveRadius, y);
    targetContext.quadraticCurveTo(x + width, y, x + width, y + effectiveRadius);
    targetContext.lineTo(x + width, y + height - effectiveRadius);
    targetContext.quadraticCurveTo(
      x + width,
      y + height,
      x + width - effectiveRadius,
      y + height
    );
    targetContext.lineTo(x + effectiveRadius, y + height);
    targetContext.quadraticCurveTo(x, y + height, x, y + height - effectiveRadius);
    targetContext.lineTo(x, y + effectiveRadius);
    targetContext.quadraticCurveTo(x, y, x + effectiveRadius, y);
    targetContext.closePath();
  }

  function drawBackdrop(topColor, bottomColor, accentColor) {
    var gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, topColor);
    gradient.addColorStop(1, bottomColor);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    var glow = ctx.createRadialGradient(
      canvas.width * 0.78,
      canvas.height * 0.16,
      20,
      canvas.width * 0.78,
      canvas.height * 0.16,
      220
    );

    glow.addColorStop(0, accentColor);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.globalAlpha = 0.16;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1;

    ctx.strokeStyle = "rgba(255, 243, 224, 0.05)";
    ctx.lineWidth = 1;

    var lineIndex;
    for (lineIndex = 1; lineIndex < 5; lineIndex += 1) {
      var y = (canvas.height / 5) * lineIndex;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
  }

  function drawGround(y, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(28, y);
    ctx.lineTo(canvas.width - 28, y);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 243, 224, 0.12)";
    ctx.lineWidth = 2;

    var dashX;
    for (dashX = 40; dashX < canvas.width - 40; dashX += 36) {
      ctx.beginPath();
      ctx.moveTo(dashX, y + 10);
      ctx.lineTo(dashX + 14, y + 10);
      ctx.stroke();
    }
  }

  function formatScore(value) {
    var text = String(Math.max(0, Math.floor(value)));

    while (text.length < 4) {
      text = "0" + text;
    }

    return text;
  }

  function getStorageKey(slug) {
    return "nsr-extra-best-" + slug;
  }

  function readBest(slug) {
    var raw;
    var parsed;

    try {
      raw = window.localStorage.getItem(getStorageKey(slug));
    } catch (error) {
      raw = null;
    }

    parsed = Number(raw);
    return Number.isFinite(parsed) ? Math.max(0, Math.floor(parsed)) : 0;
  }

  function writeBest(slug, value) {
    try {
      window.localStorage.setItem(getStorageKey(slug), String(value));
    } catch (error) {
      return;
    }
  }

  function updateScoreUI() {
    ui.currentScore.textContent = formatScore(state.score);
    ui.bestScore.textContent = formatScore(state.best);
  }

  function setScore(value) {
    state.score = Math.max(0, Math.floor(value));

    if (state.score > state.best) {
      state.best = state.score;
      writeBest(currentGame.slug, state.best);
    }

    updateScoreUI();
  }

  function addScore(amount) {
    setScore(state.score + amount);
  }

  function setStatus(label) {
    ui.stateLabel.textContent = label;
  }

  function showOverlay(title, text) {
    ui.overlayTitle.textContent = title;
    ui.overlayText.textContent = text;
    ui.overlay.classList.remove("is-hidden");
  }

  function hideOverlay() {
    ui.overlay.classList.add("is-hidden");
  }

  function introTextFor(game) {
    return game.description + " Objetivo: " + game.goal + " Controles: " + game.controls + ".";
  }

  function updatePageInfo() {
    ui.pageTitle.textContent = currentGame.title;
    ui.pageIntro.textContent = currentGame.description;
    ui.infoTitle.textContent = currentGame.title;
    ui.goal.textContent = currentGame.goal;
    ui.controls.textContent = currentGame.controls;
    ui.tone.textContent = currentGame.tone;
    ui.previewImage.src = currentGame.thumbnail;
    ui.previewImage.alt = "Vista previa de " + currentGame.title;
    document.title = currentGame.title + " | Arcade extra | No Signal Run";

    if (ui.metaDescription) {
      ui.metaDescription.setAttribute("content", currentGame.description + " " + currentGame.goal);
    }
  }

  function finishGame(message) {
    state.running = false;
    state.started = false;
    state.paused = false;
    state.ended = true;
    setStatus("Game Over");
    showOverlay("Partida terminada", message + " Pulsa reiniciar o iniciar para volver a jugar.");
  }

  function resetState(autoStart) {
    state.running = autoStart;
    state.started = autoStart;
    state.paused = false;
    state.ended = false;
    state.score = 0;
    updateScoreUI();

    if (state.mode && state.mode.reset) {
      state.mode.reset();
    }

    if (autoStart && state.mode && state.mode.start) {
      state.mode.start();
      setStatus("Running");
      hideOverlay();
    } else {
      setStatus("Ready");
      showOverlay("Pulsa iniciar para jugar", introTextFor(currentGame));
    }
  }

  function startGame() {
    if (state.paused) {
      state.paused = false;
      state.running = true;
      setStatus("Running");
      hideOverlay();
      return;
    }

    resetState(true);
  }

  function togglePause() {
    if (!state.started || state.ended) {
      return;
    }

    state.paused = !state.paused;
    state.running = !state.paused;

    if (state.paused) {
      setStatus("Paused");
      showOverlay("Pausa", "La partida esta detenida. Pulsa pausar o iniciar para continuar.");
    } else {
      setStatus("Running");
      hideOverlay();
    }
  }

  function restartGame() {
    resetState(true);
  }

  function createSkyDriftMode() {
    var player;
    var obstacles;
    var elapsed;
    var spawnTimer;

    function spawnObstacle() {
      obstacles.push({
        x: randomRange(80, canvas.width - 80),
        y: -30,
        radius: randomRange(14, 26),
        speed: randomRange(220, 340) + elapsed * 8,
        drift: randomRange(-30, 30)
      });
    }

    return {
      reset: function () {
        player = { x: canvas.width / 2, y: canvas.height - 76, width: 64, height: 28, speed: 420 };
        obstacles = [];
        elapsed = 0;
        spawnTimer = 0.5;
      },
      start: function () {},
      update: function (dt) {
        var index;
        elapsed += dt;

        if (state.input.left) {
          player.x -= player.speed * dt;
        }
        if (state.input.right) {
          player.x += player.speed * dt;
        }

        player.x = clamp(player.x, 48, canvas.width - 48);
        spawnTimer -= dt;

        if (spawnTimer <= 0) {
          spawnObstacle();
          spawnTimer = Math.max(0.18, 0.52 - elapsed * 0.01);
        }

        for (index = obstacles.length - 1; index >= 0; index -= 1) {
          obstacles[index].y += obstacles[index].speed * dt;
          obstacles[index].x += obstacles[index].drift * dt;

          if (
            circleRectHit(obstacles[index], {
              x: player.x - player.width / 2,
              y: player.y - player.height / 2,
              width: player.width,
              height: player.height
            })
          ) {
            finishGame("La tormenta alcanzo tu nave en Sky Drift.");
            return;
          }

          if (obstacles[index].y - obstacles[index].radius > canvas.height + 20) {
            obstacles.splice(index, 1);
          }
        }

        setScore(elapsed * 18);
      },
      draw: function () {
        var index;
        drawBackdrop("#2b1816", "#130c0a", "rgba(122,232,198,0.9)");

        for (index = 0; index < obstacles.length; index += 1) {
          ctx.fillStyle = "rgba(122, 232, 198, 0.25)";
          ctx.beginPath();
          ctx.arc(obstacles[index].x, obstacles[index].y, obstacles[index].radius + 8, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = colors.sand;
          ctx.beginPath();
          ctx.arc(obstacles[index].x, obstacles[index].y, obstacles[index].radius, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = "#7ae8c6";
        ctx.beginPath();
        ctx.moveTo(player.x - 30, player.y + 14);
        ctx.lineTo(player.x, player.y - 20);
        ctx.lineTo(player.x + 30, player.y + 14);
        ctx.closePath();
        ctx.fill();
      }
    };
  }

  function createOrbitTapMode() {
    var angle;
    var speed;
    var zoneStart;
    var zoneSpan;
    var lives;
    var combo;
    var flash;

    function trigger() {
      if (!state.running) {
        return;
      }

      if (isAngleInArc(angle, zoneStart, zoneSpan)) {
        combo += 1;
        addScore(4 + Math.min(combo, 6));
        speed += 0.35;
        flash = 0.22;
      } else {
        combo = 0;
        lives -= 1;
        flash = -0.22;
      }

      zoneStart = normalizeAngle(zoneStart + randomRange(0.8, 2.2));

      if (lives <= 0) {
        finishGame("Te quedaste sin vidas en Orbit Tap.");
      }
    }

    return {
      reset: function () {
        angle = -Math.PI / 2;
        speed = 2.4;
        zoneStart = randomRange(-Math.PI, Math.PI);
        zoneSpan = 0.72;
        lives = 3;
        combo = 0;
        flash = 0;
      },
      start: function () {},
      update: function (dt) {
        angle += speed * dt;
        flash *= 0.92;
      },
      draw: function () {
        var centerX = canvas.width / 2;
        var centerY = canvas.height / 2 + 12;
        var radius = 140;
        var orbX = centerX + Math.cos(angle) * radius;
        var orbY = centerY + Math.sin(angle) * radius;

        drawBackdrop("#231711", "#120c0a", "rgba(247,207,143,0.9)");

        ctx.lineWidth = 18;
        ctx.strokeStyle = "rgba(255, 243, 224, 0.14)";
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "#f7cf8f";
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, zoneStart, zoneStart + zoneSpan);
        ctx.stroke();

        ctx.fillStyle = flash > 0 ? "#b8f0c8" : flash < 0 ? "#ff8c7a" : "#f8efdf";
        ctx.beginPath();
        ctx.arc(centerX, centerY, 30, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#9cc7ff";
        ctx.beginPath();
        ctx.arc(orbX, orbY, 16, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = colors.text;
        ctx.font = '28px "Bahnschrift Condensed", "Arial Narrow", sans-serif';
        ctx.fillText("VIDAS " + lives, 42, 54);
        ctx.fillText("COMBO " + combo, canvas.width - 182, 54);
      },
      onKeyDown: function (key) {
        if (key === "space" || key === "enter") {
          trigger();
        }
      },
      onPointerDown: function () {
        trigger();
      }
    };
  }

  function createMeteorDodgeMode() {
    var player;
    var meteors;
    var spawnTimer;
    var elapsed;

    function spawnMeteor() {
      meteors.push({
        x: randomRange(60, canvas.width - 60),
        y: -20,
        radius: randomRange(16, 24),
        vx: randomRange(-90, 90),
        vy: randomRange(180, 300) + elapsed * 12
      });
    }

    return {
      reset: function () {
        player = { x: canvas.width / 2, y: canvas.height / 2, size: 28, speed: 280 };
        meteors = [];
        spawnTimer = 0.4;
        elapsed = 0;
      },
      start: function () {},
      update: function (dt) {
        var index;
        elapsed += dt;

        if (state.input.left) {
          player.x -= player.speed * dt;
        }
        if (state.input.right) {
          player.x += player.speed * dt;
        }
        if (state.input.up) {
          player.y -= player.speed * dt;
        }
        if (state.input.down) {
          player.y += player.speed * dt;
        }

        player.x = clamp(player.x, 32, canvas.width - 32);
        player.y = clamp(player.y, 32, canvas.height - 32);

        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnMeteor();
          spawnTimer = Math.max(0.16, 0.42 - elapsed * 0.008);
        }

        for (index = meteors.length - 1; index >= 0; index -= 1) {
          meteors[index].x += meteors[index].vx * dt;
          meteors[index].y += meteors[index].vy * dt;

          if (
            circleRectHit(meteors[index], {
              x: player.x - player.size,
              y: player.y - player.size,
              width: player.size * 2,
              height: player.size * 2
            })
          ) {
            finishGame("Un meteoro impacto tu zona segura en Meteor Dodge.");
            return;
          }

          if (
            meteors[index].y - meteors[index].radius > canvas.height + 28 ||
            meteors[index].x < -40 ||
            meteors[index].x > canvas.width + 40
          ) {
            meteors.splice(index, 1);
          }
        }

        setScore(elapsed * 20);
      },
      draw: function () {
        var index;
        drawBackdrop("#201611", "#100b09", "rgba(255,154,122,0.88)");

        for (index = 0; index < meteors.length; index += 1) {
          ctx.fillStyle = "rgba(255, 154, 122, 0.2)";
          ctx.beginPath();
          ctx.arc(meteors[index].x, meteors[index].y, meteors[index].radius + 10, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#ff9a7a";
          ctx.beginPath();
          ctx.arc(meteors[index].x, meteors[index].y, meteors[index].radius, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = "#f8efdf";
        ctx.beginPath();
        ctx.moveTo(player.x, player.y - 28);
        ctx.lineTo(player.x + 24, player.y);
        ctx.lineTo(player.x, player.y + 28);
        ctx.lineTo(player.x - 24, player.y);
        ctx.closePath();
        ctx.fill();
      }
    };
  }

  function createCactusBlitzMode() {
    var bullets;
    var cacti;
    var spawnTimer;
    var cooldown;
    var destroyed;
    var elapsed;
    var player;

    function fire() {
      if (!state.running || cooldown > 0) {
        return;
      }

      bullets.push({
        x: player.x + 58,
        y: player.y - 12,
        width: 34,
        height: 10,
        speed: 560
      });

      cooldown = 0.26;
    }

    function spawnCactus() {
      cacti.push({
        x: canvas.width + 40,
        y: player.groundY - 68,
        width: randomRange(34, 48),
        height: randomRange(58, 82),
        speed: randomRange(200, 280) + elapsed * 10
      });
    }

    return {
      reset: function () {
        bullets = [];
        cacti = [];
        spawnTimer = 0.9;
        cooldown = 0;
        destroyed = 0;
        elapsed = 0;
        player = { x: 88, y: 404, width: 52, height: 64, groundY: 436 };
      },
      start: function () {},
      update: function (dt) {
        var bulletIndex;
        var cactusIndex;
        elapsed += dt;
        cooldown = Math.max(0, cooldown - dt);
        spawnTimer -= dt;

        if (spawnTimer <= 0) {
          spawnCactus();
          spawnTimer = Math.max(0.42, 0.88 - elapsed * 0.014);
        }

        for (bulletIndex = bullets.length - 1; bulletIndex >= 0; bulletIndex -= 1) {
          bullets[bulletIndex].x += bullets[bulletIndex].speed * dt;
          if (bullets[bulletIndex].x > canvas.width + 30) {
            bullets.splice(bulletIndex, 1);
          }
        }

        for (cactusIndex = cacti.length - 1; cactusIndex >= 0; cactusIndex -= 1) {
          cacti[cactusIndex].x -= cacti[cactusIndex].speed * dt;

          if (
            rectsOverlap(
              {
                x: player.x,
                y: player.y - player.height,
                width: player.width,
                height: player.height
              },
              {
                x: cacti[cactusIndex].x,
                y: cacti[cactusIndex].y,
                width: cacti[cactusIndex].width,
                height: cacti[cactusIndex].height
              }
            )
          ) {
            finishGame("Un cactus cruzo la defensa en Cactus Blitz.");
            return;
          }

          if (cacti[cactusIndex].x + cacti[cactusIndex].width < 0) {
            cacti.splice(cactusIndex, 1);
          }
        }

        for (bulletIndex = bullets.length - 1; bulletIndex >= 0; bulletIndex -= 1) {
          for (cactusIndex = cacti.length - 1; cactusIndex >= 0; cactusIndex -= 1) {
            if (
              rectsOverlap(
                bullets[bulletIndex],
                {
                  x: cacti[cactusIndex].x,
                  y: cacti[cactusIndex].y,
                  width: cacti[cactusIndex].width,
                  height: cacti[cactusIndex].height
                }
              )
            ) {
              bullets.splice(bulletIndex, 1);
              cacti.splice(cactusIndex, 1);
              destroyed += 1;
              break;
            }
          }
        }

        setScore(destroyed * 12 + elapsed * 6);
      },
      draw: function () {
        var index;
        drawBackdrop("#261813", "#110c0a", "rgba(157,240,164,0.84)");
        drawGround(player.groundY, "rgba(247, 207, 143, 0.86)");

        ctx.fillStyle = "#f8efdf";
        ctx.fillRect(player.x, player.y - player.height, player.width, player.height);
        ctx.fillStyle = "#9df0a4";
        ctx.fillRect(player.x + 36, player.y - player.height + 20, 32, 8);

        for (index = 0; index < bullets.length; index += 1) {
          ctx.fillStyle = "#f7cf8f";
          ctx.fillRect(bullets[index].x, bullets[index].y, bullets[index].width, bullets[index].height);
        }

        for (index = 0; index < cacti.length; index += 1) {
          ctx.fillStyle = "#9df0a4";
          drawRoundedRect(ctx, cacti[index].x, cacti[index].y, cacti[index].width, cacti[index].height, 10);
          ctx.fill();
          ctx.fillRect(cacti[index].x - 10, cacti[index].y + 18, 12, 30);
          ctx.fillRect(cacti[index].x + cacti[index].width - 2, cacti[index].y + 12, 12, 28);
        }
      },
      onKeyDown: function (key) {
        if (key === "space" || key === "f") {
          fire();
        }
      },
      onPointerDown: function () {
        fire();
      }
    };
  }

  function createPulseRunnerMode() {
    var player;
    var obstacles;
    var spawnTimer;
    var elapsed;
    var gravity;
    var groundY;

    function jump() {
      if (!state.running) {
        return;
      }

      if (player.y >= groundY - 1) {
        player.vy = -520;
      }
    }

    return {
      reset: function () {
        groundY = 410;
        gravity = 1280;
        player = { x: 140, y: groundY, width: 44, height: 58, vy: 0 };
        obstacles = [];
        spawnTimer = 1;
        elapsed = 0;
      },
      start: function () {},
      update: function (dt) {
        var index;
        elapsed += dt;
        spawnTimer -= dt;

        if (spawnTimer <= 0) {
          obstacles.push({
            x: canvas.width + 30,
            y: groundY - randomRange(34, 58),
            width: randomRange(26, 40),
            height: randomRange(34, 58),
            speed: randomRange(260, 340) + elapsed * 12
          });
          spawnTimer = Math.max(0.46, 1 - elapsed * 0.02);
        }

        player.vy += gravity * dt;
        player.y += player.vy * dt;

        if (player.y > groundY) {
          player.y = groundY;
          player.vy = 0;
        }

        for (index = obstacles.length - 1; index >= 0; index -= 1) {
          obstacles[index].x -= obstacles[index].speed * dt;

          if (
            rectsOverlap(
              {
                x: player.x,
                y: player.y - player.height,
                width: player.width,
                height: player.height
              },
              obstacles[index]
            )
          ) {
            finishGame("Fallaste un salto en Pulse Runner.");
            return;
          }

          if (obstacles[index].x + obstacles[index].width < -20) {
            obstacles.splice(index, 1);
          }
        }

        setScore(elapsed * 20);
      },
      draw: function () {
        var index;
        drawBackdrop("#201710", "#0f0a09", "rgba(127,230,255,0.84)");
        drawGround(groundY, "rgba(127, 230, 255, 0.84)");

        ctx.strokeStyle = "rgba(127, 230, 255, 0.7)";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(42, 178);
        ctx.bezierCurveTo(160, 150, 240, 222, 334, 192);
        ctx.bezierCurveTo(430, 160, 516, 232, 620, 198);
        ctx.bezierCurveTo(720, 164, 816, 226, 920, 188);
        ctx.stroke();

        ctx.fillStyle = "#f8efdf";
        ctx.fillRect(player.x, player.y - player.height, player.width, player.height);
        ctx.fillRect(player.x + 24, player.y - player.height - 14, 20, 20);

        for (index = 0; index < obstacles.length; index += 1) {
          ctx.fillStyle = "#7fe6ff";
          drawRoundedRect(ctx, obstacles[index].x, obstacles[index].y, obstacles[index].width, obstacles[index].height, 10);
          ctx.fill();
        }
      },
      onKeyDown: function (key) {
        if (key === "space" || key === "w" || key === "arrowup") {
          jump();
        }
      },
      onPointerDown: function () {
        jump();
      }
    };
  }

  function createSolarCatchMode() {
    var basket;
    var items;
    var lives;
    var spawnTimer;
    var points;
    var elapsed;

    function spawnItem() {
      items.push({
        x: randomRange(50, canvas.width - 50),
        y: -20,
        radius: randomRange(16, 24),
        speed: randomRange(170, 260) + elapsed * 8,
        type: Math.random() > 0.25 ? "star" : "rock"
      });
    }

    return {
      reset: function () {
        basket = { x: canvas.width / 2 - 48, y: canvas.height - 72, width: 96, height: 30, speed: 360 };
        items = [];
        lives = 3;
        spawnTimer = 0.72;
        points = 0;
        elapsed = 0;
      },
      start: function () {},
      update: function (dt) {
        var index;
        elapsed += dt;

        if (state.input.left) {
          basket.x -= basket.speed * dt;
        }
        if (state.input.right) {
          basket.x += basket.speed * dt;
        }

        basket.x = clamp(basket.x, 20, canvas.width - basket.width - 20);
        spawnTimer -= dt;

        if (spawnTimer <= 0) {
          spawnItem();
          spawnTimer = Math.max(0.22, 0.66 - elapsed * 0.012);
        }

        for (index = items.length - 1; index >= 0; index -= 1) {
          items[index].y += items[index].speed * dt;

          if (
            circleRectHit(items[index], {
              x: basket.x,
              y: basket.y,
              width: basket.width,
              height: basket.height
            })
          ) {
            if (items[index].type === "star") {
              points += 8;
            } else {
              lives -= 1;
            }
            items.splice(index, 1);
            continue;
          }

          if (items[index].y - items[index].radius > canvas.height) {
            if (items[index].type === "star") {
              lives -= 1;
            }
            items.splice(index, 1);
          }
        }

        if (lives <= 0) {
          finishGame("Perdiste demasiadas oportunidades en Solar Catch.");
          return;
        }

        setScore(points);
      },
      draw: function () {
        var index;
        drawBackdrop("#241811", "#0f0a08", "rgba(248,216,106,0.86)");

        ctx.fillStyle = "#f8d86a";
        ctx.beginPath();
        ctx.moveTo(basket.x, basket.y);
        ctx.lineTo(basket.x + basket.width, basket.y);
        ctx.lineTo(basket.x + basket.width - 16, basket.y + basket.height);
        ctx.lineTo(basket.x + 16, basket.y + basket.height);
        ctx.closePath();
        ctx.fill();

        for (index = 0; index < items.length; index += 1) {
          if (items[index].type === "star") {
            ctx.fillStyle = "#f8d86a";
            ctx.beginPath();
            ctx.arc(items[index].x, items[index].y, items[index].radius, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = "#fff0b8";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(items[index].x - items[index].radius - 4, items[index].y);
            ctx.lineTo(items[index].x + items[index].radius + 4, items[index].y);
            ctx.moveTo(items[index].x, items[index].y - items[index].radius - 4);
            ctx.lineTo(items[index].x, items[index].y + items[index].radius + 4);
            ctx.stroke();
          } else {
            ctx.fillStyle = "#4d5968";
            ctx.beginPath();
            ctx.arc(items[index].x, items[index].y, items[index].radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        ctx.fillStyle = colors.text;
        ctx.font = '28px "Bahnschrift Condensed", "Arial Narrow", sans-serif';
        ctx.fillText("VIDAS " + lives, 42, 54);
      }
    };
  }

  function createNeonBreakerMode() {
    var paddle;
    var ball;
    var bricks;
    var points;
    var clearedRounds;

    function buildBricks() {
      var row;
      var column;
      bricks = [];

      for (row = 0; row < 3; row += 1) {
        for (column = 0; column < 6; column += 1) {
          bricks.push({
            x: 86 + column * 132,
            y: 82 + row * 52,
            width: 112,
            height: 28,
            active: true
          });
        }
      }
    }

    function resetBall() {
      ball = {
        x: canvas.width / 2,
        y: canvas.height - 120,
        radius: 11,
        vx: 240 + clearedRounds * 20,
        vy: -280 - clearedRounds * 20
      };
    }

    function hasActiveBricks() {
      var index;

      for (index = 0; index < bricks.length; index += 1) {
        if (bricks[index].active) {
          return true;
        }
      }

      return false;
    }

    return {
      reset: function () {
        paddle = { x: canvas.width / 2 - 72, y: canvas.height - 54, width: 144, height: 18, speed: 420 };
        points = 0;
        clearedRounds = 0;
        buildBricks();
        resetBall();
      },
      start: function () {},
      update: function (dt) {
        var brickIndex;

        if (state.input.left) {
          paddle.x -= paddle.speed * dt;
        }
        if (state.input.right) {
          paddle.x += paddle.speed * dt;
        }

        paddle.x += (state.input.pointerX - paddle.width / 2 - paddle.x) * Math.min(1, dt * 6);
        paddle.x = clamp(paddle.x, 20, canvas.width - paddle.width - 20);

        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;

        if (ball.x - ball.radius <= 0 || ball.x + ball.radius >= canvas.width) {
          ball.vx *= -1;
        }

        if (ball.y - ball.radius <= 0) {
          ball.vy *= -1;
        }

        if (
          circleRectHit(ball, {
            x: paddle.x,
            y: paddle.y,
            width: paddle.width,
            height: paddle.height
          }) &&
          ball.vy > 0
        ) {
          ball.vy = -Math.abs(ball.vy);
          ball.vx += (ball.x - (paddle.x + paddle.width / 2)) * 1.6;
        }

        for (brickIndex = 0; brickIndex < bricks.length; brickIndex += 1) {
          if (
            bricks[brickIndex].active &&
            circleRectHit(ball, {
              x: bricks[brickIndex].x,
              y: bricks[brickIndex].y,
              width: bricks[brickIndex].width,
              height: bricks[brickIndex].height
            })
          ) {
            bricks[brickIndex].active = false;
            ball.vy *= -1;
            points += 10;
            break;
          }
        }

        if (ball.y - ball.radius > canvas.height + 12) {
          finishGame("La bola se perdio en Neon Breaker.");
          return;
        }

        if (!hasActiveBricks()) {
          clearedRounds += 1;
          points += 25;
          buildBricks();
          resetBall();
        }

        setScore(points);
      },
      draw: function () {
        var brickIndex;
        drawBackdrop("#201413", "#110a09", "rgba(255,141,209,0.86)");

        for (brickIndex = 0; brickIndex < bricks.length; brickIndex += 1) {
          if (!bricks[brickIndex].active) {
            continue;
          }

          ctx.fillStyle = brickIndex % 2 === 0 ? "#ff8dd1" : "#f7cf8f";
          drawRoundedRect(ctx, bricks[brickIndex].x, bricks[brickIndex].y, bricks[brickIndex].width, bricks[brickIndex].height, 12);
          ctx.fill();
        }

        ctx.fillStyle = "#f8efdf";
        drawRoundedRect(ctx, paddle.x, paddle.y, paddle.width, paddle.height, 10);
        ctx.fill();

        ctx.fillStyle = "#ff8dd1";
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };
  }

  function createLaneShiftMode() {
    var lanes;
    var player;
    var targetLane;
    var traffic;
    var spawnTimer;
    var passed;
    var elapsed;

    function changeLane(direction) {
      if (!state.running) {
        return;
      }

      targetLane = clamp(targetLane + direction, 0, lanes.length - 1);
    }

    return {
      reset: function () {
        lanes = [canvas.width * 0.26, canvas.width * 0.5, canvas.width * 0.74];
        player = { x: lanes[1], y: canvas.height - 108, width: 68, height: 108 };
        targetLane = 1;
        traffic = [];
        spawnTimer = 0.76;
        passed = 0;
        elapsed = 0;
      },
      start: function () {},
      update: function (dt) {
        var index;
        elapsed += dt;
        player.x += (lanes[targetLane] - player.x) * Math.min(1, dt * 10);

        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          traffic.push({
            lane: Math.floor(randomRange(0, lanes.length)),
            x: 0,
            y: -120,
            width: 64,
            height: 100,
            speed: randomRange(220, 320) + elapsed * 10
          });
          spawnTimer = Math.max(0.34, 0.72 - elapsed * 0.014);
        }

        for (index = traffic.length - 1; index >= 0; index -= 1) {
          traffic[index].x = lanes[traffic[index].lane];
          traffic[index].y += traffic[index].speed * dt;

          if (
            rectsOverlap(
              {
                x: player.x - player.width / 2,
                y: player.y,
                width: player.width,
                height: player.height
              },
              {
                x: traffic[index].x - traffic[index].width / 2,
                y: traffic[index].y,
                width: traffic[index].width,
                height: traffic[index].height
              }
            )
          ) {
            finishGame("El trafico te cerro el paso en Lane Shift.");
            return;
          }

          if (traffic[index].y > canvas.height + 30) {
            traffic.splice(index, 1);
            passed += 1;
          }
        }

        setScore(passed * 10 + elapsed * 4);
      },
      draw: function () {
        var laneIndex;
        var trafficIndex;
        drawBackdrop("#241813", "#0f0a09", "rgba(247,163,123,0.86)");

        ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
        drawRoundedRect(ctx, 150, 42, canvas.width - 300, canvas.height - 84, 26);
        ctx.fill();

        ctx.strokeStyle = "rgba(255, 243, 224, 0.18)";
        ctx.lineWidth = 4;
        for (laneIndex = 0; laneIndex < lanes.length - 1; laneIndex += 1) {
          ctx.beginPath();
          ctx.setLineDash([18, 18]);
          ctx.moveTo((lanes[laneIndex] + lanes[laneIndex + 1]) / 2, 60);
          ctx.lineTo((lanes[laneIndex] + lanes[laneIndex + 1]) / 2, canvas.height - 60);
          ctx.stroke();
        }
        ctx.setLineDash([]);

        ctx.fillStyle = "#f8efdf";
        drawRoundedRect(ctx, player.x - player.width / 2, player.y, player.width, player.height, 20);
        ctx.fill();

        for (trafficIndex = 0; trafficIndex < traffic.length; trafficIndex += 1) {
          ctx.fillStyle = trafficIndex % 2 === 0 ? "#f7a37b" : "#b8f0c8";
          drawRoundedRect(
            ctx,
            traffic[trafficIndex].x - traffic[trafficIndex].width / 2,
            traffic[trafficIndex].y,
            traffic[trafficIndex].width,
            traffic[trafficIndex].height,
            18
          );
          ctx.fill();
        }
      },
      onKeyDown: function (key) {
        if (key === "arrowleft" || key === "a") {
          changeLane(-1);
        }
        if (key === "arrowright" || key === "d") {
          changeLane(1);
        }
      },
      onPointerDown: function (x) {
        changeLane(x < canvas.width / 2 ? -1 : 1);
      }
    };
  }

  function createSignalMemoryMode() {
    var pads;
    var sequence;
    var phase;
    var showIndex;
    var showTimer;
    var inputIndex;
    var litIndex;
    var litTimer;
    var roundDelay;
    var padIdleColors;

    function nextRound() {
      sequence.push(Math.floor(randomRange(0, pads.length)));
      phase = "show";
      showIndex = 0;
      showTimer = 0.6;
      litIndex = sequence[0];
      inputIndex = 0;
      litTimer = 0;
    }

    function handleSelection(index) {
      if (!state.running || phase !== "input") {
        return;
      }

      litIndex = index;
      litTimer = 0.18;

      if (sequence[inputIndex] !== index) {
        finishGame("La secuencia se rompio en Signal Memory.");
        return;
      }

      inputIndex += 1;

      if (inputIndex >= sequence.length) {
        setScore(sequence.length * 10);
        phase = "round-delay";
        roundDelay = 0.65;
      }
    }

    return {
      reset: function () {
        pads = [
          { x: 168, y: 92, width: 220, height: 150, color: "#8fe1ff" },
          { x: 404, y: 92, width: 220, height: 150, color: "#f7cf8f" },
          { x: 168, y: 258, width: 220, height: 150, color: "#b8f0c8" },
          { x: 404, y: 258, width: 220, height: 150, color: "#f7a37b" }
        ];
        padIdleColors = [
          "rgba(143,225,255,0.28)",
          "rgba(247,207,143,0.26)",
          "rgba(184,240,200,0.28)",
          "rgba(247,163,123,0.28)"
        ];
        sequence = [];
        phase = "idle";
        showIndex = 0;
        showTimer = 0;
        inputIndex = 0;
        litIndex = -1;
        litTimer = 0;
        roundDelay = 0;
      },
      start: function () {
        nextRound();
      },
      update: function (dt) {
        if (phase === "show") {
          showTimer -= dt;

          if (showTimer <= 0) {
            if (litIndex !== -1) {
              litIndex = -1;
              showTimer = 0.18;
            } else {
              showIndex += 1;

              if (showIndex >= sequence.length) {
                phase = "input";
              } else {
                litIndex = sequence[showIndex];
                showTimer = 0.6;
              }
            }
          }
        }

        if (phase === "round-delay") {
          roundDelay -= dt;
          if (roundDelay <= 0) {
            nextRound();
          }
        }

        if (litTimer > 0) {
          litTimer -= dt;

          if (litTimer <= 0 && phase === "input") {
            litIndex = -1;
          }
        }
      },
      draw: function () {
        var index;
        drawBackdrop("#1d1611", "#0f0a08", "rgba(143,225,255,0.8)");

        for (index = 0; index < pads.length; index += 1) {
          ctx.fillStyle = litIndex === index ? pads[index].color : padIdleColors[index];
          drawRoundedRect(ctx, pads[index].x, pads[index].y, pads[index].width, pads[index].height, 22);
          ctx.fill();
        }

        ctx.fillStyle = colors.text;
        ctx.font = '26px "Bahnschrift Condensed", "Arial Narrow", sans-serif';
        ctx.fillText(
          phase === "input"
            ? "REPETIR SECUENCIA"
            : phase === "show"
              ? "OBSERVA LA SECUENCIA"
              : "PREPARANDO SIGUIENTE RONDA",
          42,
          52
        );
      },
      onKeyDown: function (key) {
        if (key === "1") {
          handleSelection(0);
        }
        if (key === "2") {
          handleSelection(1);
        }
        if (key === "3") {
          handleSelection(2);
        }
        if (key === "4") {
          handleSelection(3);
        }
      },
      onPointerDown: function (x, y) {
        var index;

        for (index = 0; index < pads.length; index += 1) {
          if (
            x >= pads[index].x &&
            x <= pads[index].x + pads[index].width &&
            y >= pads[index].y &&
            y <= pads[index].y + pads[index].height
          ) {
            handleSelection(index);
            return;
          }
        }
      }
    };
  }

  function createTargetBurstMode() {
    var target;
    var timeLeft;
    var misses;
    var combo;
    var points;

    function spawnTarget() {
      target = {
        x: randomRange(110, canvas.width - 110),
        y: randomRange(110, canvas.height - 110),
        radius: randomRange(30, 46),
        life: 1.15
      };
    }

    function tryHit(x, y) {
      if (!state.running || !target) {
        return;
      }

      if (distance(x, y, target.x, target.y) <= target.radius) {
        combo += 1;
        points += 8 + Math.min(combo, 5) * 2;
        spawnTarget();
      } else {
        combo = 0;
      }

      setScore(points);
    }

    return {
      reset: function () {
        timeLeft = 30;
        misses = 0;
        combo = 0;
        points = 0;
        spawnTarget();
      },
      start: function () {},
      update: function (dt) {
        timeLeft -= dt;
        target.life -= dt;

        if (target.life <= 0) {
          misses += 1;
          combo = 0;

          if (misses >= 3) {
            finishGame("Se agotaron tus intentos en Target Burst.");
            return;
          }

          spawnTarget();
        }

        if (timeLeft <= 0) {
          finishGame("El tiempo termino en Target Burst.");
        }
      },
      draw: function () {
        drawBackdrop("#24160f", "#100a08", "rgba(255,179,110,0.82)");

        ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
        drawRoundedRect(ctx, 40, 40, canvas.width - 80, canvas.height - 80, 28);
        ctx.fill();

        ctx.strokeStyle = "#ffb36e";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(target.x, target.y, target.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = "#90f0cf";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(target.x, target.y, target.radius * 0.55, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#ffb36e";
        ctx.beginPath();
        ctx.arc(target.x, target.y, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = colors.text;
        ctx.font = '28px "Bahnschrift Condensed", "Arial Narrow", sans-serif';
        ctx.fillText("TIEMPO " + Math.ceil(Math.max(0, timeLeft)), 42, 54);
        ctx.fillText("MISS " + misses + "/3", canvas.width - 170, 54);
      },
      onPointerDown: function (x, y) {
        tryHit(x, y);
      }
    };
  }

  function normalizeKey(event) {
    if (event.code === "Space") {
      return "space";
    }

    return String(event.key || "").toLowerCase();
  }

  function shouldPreventDefault(key) {
    return (
      key === "space" ||
      key === "arrowup" ||
      key === "arrowdown" ||
      key === "arrowleft" ||
      key === "arrowright"
    );
  }

  function handleDirectionalState(key, pressed) {
    if (key === "arrowleft" || key === "a") {
      state.input.left = pressed;
    }
    if (key === "arrowright" || key === "d") {
      state.input.right = pressed;
    }
    if (key === "arrowup" || key === "w") {
      state.input.up = pressed;
    }
    if (key === "arrowdown" || key === "s") {
      state.input.down = pressed;
    }
  }

  function handleKeyDown(event) {
    var key = normalizeKey(event);

    if (shouldPreventDefault(key)) {
      event.preventDefault();
    }

    handleDirectionalState(key, true);

    if (key === "p") {
      togglePause();
      return;
    }

    if (key === "r") {
      restartGame();
      return;
    }

    if ((key === "space" || key === "enter") && !state.running && !state.paused) {
      startGame();
    }

    if (state.mode && state.mode.onKeyDown) {
      state.mode.onKeyDown(key, event);
    }
  }

  function handleKeyUp(event) {
    var key = normalizeKey(event);
    handleDirectionalState(key, false);

    if (state.mode && state.mode.onKeyUp) {
      state.mode.onKeyUp(key, event);
    }
  }

  function getCanvasPoint(event) {
    var bounds = canvas.getBoundingClientRect();
    var scaleX = canvas.width / bounds.width;
    var scaleY = canvas.height / bounds.height;

    return {
      x: (event.clientX - bounds.left) * scaleX,
      y: (event.clientY - bounds.top) * scaleY
    };
  }

  function handlePointerDown(event) {
    var point = getCanvasPoint(event);
    state.input.pointerDown = true;
    state.input.pointerX = point.x;
    state.input.pointerY = point.y;

    if (state.mode && state.mode.onPointerDown) {
      state.mode.onPointerDown(point.x, point.y, event);
    }
  }

  function handlePointerMove(event) {
    var point = getCanvasPoint(event);
    state.input.pointerX = point.x;
    state.input.pointerY = point.y;

    if (state.mode && state.mode.onPointerMove) {
      state.mode.onPointerMove(point.x, point.y, event);
    }
  }

  function handlePointerUp(event) {
    state.input.pointerDown = false;

    if (state.mode && state.mode.onPointerUp) {
      state.mode.onPointerUp(event);
    }
  }

  function createMode(slug) {
    if (slug === "sky-drift") {
      return createSkyDriftMode();
    }
    if (slug === "orbit-tap") {
      return createOrbitTapMode();
    }
    if (slug === "meteor-dodge") {
      return createMeteorDodgeMode();
    }
    if (slug === "cactus-blitz") {
      return createCactusBlitzMode();
    }
    if (slug === "pulse-runner") {
      return createPulseRunnerMode();
    }
    if (slug === "solar-catch") {
      return createSolarCatchMode();
    }
    if (slug === "neon-breaker") {
      return createNeonBreakerMode();
    }
    if (slug === "lane-shift") {
      return createLaneShiftMode();
    }
    if (slug === "signal-memory") {
      return createSignalMemoryMode();
    }
    if (slug === "target-burst") {
      return createTargetBurstMode();
    }

    return createPulseRunnerMode();
  }

  function drawFrame() {
    if (state.mode && state.mode.draw) {
      state.mode.draw();
    }
  }

  function animationFrame(timestamp) {
    var delta;

    if (!state.lastTime) {
      state.lastTime = timestamp;
    }

    delta = Math.min((timestamp - state.lastTime) / 1000, 0.033);
    state.lastTime = timestamp;

    if (state.running && state.mode && state.mode.update) {
      state.mode.update(delta);
    }

    drawFrame();
    window.requestAnimationFrame(animationFrame);
  }

  ui.startBtn.addEventListener("click", startGame);
  ui.pauseBtn.addEventListener("click", togglePause);
  ui.restartBtn.addEventListener("click", restartGame);
  document.addEventListener("keydown", handleKeyDown);
  document.addEventListener("keyup", handleKeyUp);
  canvas.addEventListener("pointerdown", handlePointerDown);
  canvas.addEventListener("pointermove", handlePointerMove);
  window.addEventListener("pointerup", handlePointerUp);

  currentGame = findGame(requestedSlug) || catalog[0];
  state.best = readBest(currentGame.slug);
  updatePageInfo();
  updateScoreUI();
  state.mode = createMode(currentGame.slug);
  resetState(false);
  window.requestAnimationFrame(animationFrame);
})();
