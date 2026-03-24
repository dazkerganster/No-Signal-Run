(function () {
  "use strict";

  if (!Array.isArray(window.REAL_GAMES)) {
    return;
  }

  var params = new URLSearchParams(window.location.search);
  var gameId = params.get("game");
  var game = null;
  var index;

  for (index = 0; index < window.REAL_GAMES.length; index += 1) {
    if (window.REAL_GAMES[index].id === gameId) {
      game = window.REAL_GAMES[index];
      break;
    }
  }

  if (!game) {
    game = window.REAL_GAMES[0];
  }

  var title = document.getElementById("playerTitle");
  var intro = document.getElementById("playerIntro");
  var infoTitle = document.getElementById("playerInfoTitle");
  var category = document.getElementById("playerCategory");
  var provider = document.getElementById("playerProvider");
  var description = document.getElementById("playerDescription");
  var preview = document.getElementById("playerPreviewImage");
  var directLink = document.getElementById("playDirectLink");
  var newTabLink = document.getElementById("playerOpenNewTab");
  var frame = document.getElementById("gameFrame");
  var frameNote = document.querySelector(".player-note");
  var meta = document.querySelector('meta[name="description"]');
  var supportsWebGL2 = detectWebGL2Support();
  var opensExternalOnly = game.launchMode === "external";
  var blockedByGraphics = !supportsWebGL2 && gameNeedsWebGL2(game);
  var unlockPrice = getUnlockPrice();
  var locked = isLocked();
  var unlockCelebrationTimeout = null;

  function detectWebGL2Support() {
    var canvas;
    var context;

    try {
      canvas = document.createElement("canvas");
      context = canvas.getContext("webgl2");
      return Boolean(context);
    } catch (error) {
      return false;
    }
  }

  function gameNeedsWebGL2(currentGame) {
    var haystack =
      (currentGame.title || "") +
      " " +
      (currentGame.description || "") +
      " " +
      (currentGame.note || "") +
      " " +
      (currentGame.category || "") +
      " " +
      (currentGame.provider || "") +
      " " +
      (currentGame.playUrl || "");
    var normalized = haystack.toLowerCase();

    if (currentGame.provider === "MadKidGames") {
      return true;
    }

    return (
      normalized.indexOf("webgl") !== -1 ||
      normalized.indexOf("unity") !== -1 ||
      normalized.indexOf(" 3d") !== -1 ||
      normalized.indexOf("3d ") !== -1
    );
  }

  function getUnlockPrice() {
    if (window.NSREconomy && typeof window.NSREconomy.getGameUnlockPrice === "function") {
      return window.NSREconomy.getGameUnlockPrice(game);
    }

    return 180;
  }

  function isLocked() {
    if (!window.NSREconomy || typeof window.NSREconomy.isGameUnlocked !== "function") {
      return false;
    }

    return !window.NSREconomy.isGameUnlocked(game.id);
  }

  function clearEmbeddedFrame() {
    frame.removeAttribute("srcdoc");
  }

  function loadPlayableFrame() {
    clearEmbeddedFrame();
    frame.src = "about:blank";
    window.requestAnimationFrame(function () {
      frame.src = game.playUrl;
    });
  }

  function playUnlockCelebration(price) {
    var previous;
    var overlay;

    if (typeof document === "undefined" || !document.body) {
      return;
    }

    previous = document.querySelector(".game-unlock-celebration");

    if (previous) {
      previous.remove();
    }

    if (unlockCelebrationTimeout) {
      window.clearTimeout(unlockCelebrationTimeout);
      unlockCelebrationTimeout = null;
    }

    overlay = document.createElement("div");
    overlay.className = "purchase-celebration game-unlock-celebration";
    overlay.innerHTML =
      '<div class="purchase-celebration-card game-unlock-celebration-card">' +
      '<span class="game-unlock-spark game-unlock-spark-a"></span>' +
      '<span class="game-unlock-spark game-unlock-spark-b"></span>' +
      '<span class="game-unlock-spark game-unlock-spark-c"></span>' +
      '<div class="purchase-celebration-coin-wrap">' +
      '<span class="game-unlock-badge"><span>GO</span></span>' +
      "</div>" +
      '<p class="purchase-celebration-kicker">Juego desbloqueado</p>' +
      "<h3>" +
      game.title +
      "</h3>" +
      "<p>Acceso comprado correctamente por " +
      price +
      " monedas. El juego ya esta listo dentro del sitio.</p>" +
      '<span class="purchase-celebration-total">Saldo actual: ' +
      (window.NSREconomy ? new Intl.NumberFormat("es-DO").format(window.NSREconomy.getCoins()) : "0") +
      " monedas</span>" +
      "</div>";

    document.body.appendChild(overlay);

    function closeCelebration() {
      overlay.classList.remove("purchase-celebration-visible");
      window.setTimeout(function () {
        overlay.remove();
      }, 280);
    }

    window.requestAnimationFrame(function () {
      overlay.classList.add("purchase-celebration-visible");
    });

    overlay.addEventListener("click", closeCelebration, { once: true });
    unlockCelebrationTimeout = window.setTimeout(closeCelebration, 2600);
  }

  function setLockedFrame() {
    clearEmbeddedFrame();
    frame.src = "about:blank";
    frame.srcdoc =
      '<!doctype html><html lang="es"><body style="margin:0;display:grid;place-items:center;min-height:100%;background:#120c0a;color:#fff2d8;font-family:Arial,sans-serif;text-align:center;padding:32px;">' +
      '<div style="max-width:560px;">' +
      '<p style="margin:0 0 12px;color:#f7cf8f;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">Juego bloqueado</p>' +
      '<h2 style="margin:0 0 14px;font-size:32px;line-height:1.1;">' +
      game.title +
      "</h2>" +
      '<p style="margin:0 0 16px;color:#d9c7b0;line-height:1.7;">Necesitas ' +
      unlockPrice +
      ' monedas para abrir este juego dentro de No Signal Run.</p>' +
      '<p style="margin:0;color:#f7cf8f;line-height:1.7;">Compra el acceso con monedas o vuelve a la tienda para conseguir mas.</p>' +
      "</div></body></html>";
  }

  function setGraphicsFrame() {
    clearEmbeddedFrame();
    frame.src = "about:blank";
    frame.srcdoc =
      '<!doctype html><html lang="es"><body style="margin:0;display:grid;place-items:center;min-height:100%;background:#120c0a;color:#fff2d8;font-family:Arial,sans-serif;text-align:center;padding:32px;">' +
      '<div style="max-width:560px;">' +
      '<p style="margin:0 0 12px;color:#f7cf8f;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">Compatibilidad</p>' +
      '<h2 style="margin:0 0 14px;font-size:32px;line-height:1.1;">' +
      game.title +
      "</h2>" +
      '<p style="margin:0;color:#d9c7b0;line-height:1.7;">Este juego necesita WebGL 2 para iniciarse. En este navegador no esta disponible, asi que No Signal Run evita cargar una pantalla rota y te recomienda volver al catalogo compatible.</p>' +
      "</div></body></html>";
  }

  function setExternalFrame() {
    clearEmbeddedFrame();
    frame.src = "about:blank";
    frame.srcdoc =
      '<!doctype html><html lang="es"><body style="margin:0;display:grid;place-items:center;min-height:100%;background:#120c0a;color:#fff2d8;font-family:Arial,sans-serif;text-align:center;padding:32px;">' +
      '<div style="max-width:520px;">' +
      '<p style="margin:0 0 12px;color:#f7cf8f;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">Sitio oficial</p>' +
      '<h2 style="margin:0 0 14px;font-size:32px;line-height:1.1;">' +
      game.title +
      "</h2>" +
      '<p style="margin:0;color:#d9c7b0;line-height:1.7;">Este juego no permite cargarse dentro de un iframe externo. Usa el boton superior para abrirlo correctamente.</p>' +
      "</div></body></html>";
  }

  function unlockGame(event) {
    var result;

    if (event) {
      event.preventDefault();
    }

    if (!window.NSREconomy || typeof window.NSREconomy.unlockGame !== "function") {
      return;
    }

    result = window.NSREconomy.unlockGame(game);

    if (!result.ok) {
      if (result.reason === "insufficient-coins") {
        window.alert(
          "No tienes suficientes monedas para este juego. Necesitas " +
            unlockPrice +
            " monedas."
        );
      }
      return;
    }

    locked = false;
    renderGameState();
    playUnlockCelebration(result.price || unlockPrice);
  }

  function renderGameState() {
    locked = isLocked();
    unlockPrice = getUnlockPrice();

    title.textContent = game.title;
    infoTitle.textContent = game.title;
    category.textContent = game.category;
    provider.textContent = game.provider;
    preview.src = game.thumbnail;
    preview.alt = "Vista previa de " + game.title;
    document.title = game.title + " | Jugar | No Signal Run";

    if (meta) {
      meta.setAttribute("content", game.description + " " + game.tagline);
    }

    if (locked) {
      intro.textContent =
        game.description +
        " Este juego esta bloqueado hasta que lo compres con monedas dentro del sitio.";
      description.textContent =
        game.tagline + " " + game.note + " Precio de desbloqueo: " + unlockPrice + " monedas.";
      directLink.href = "#desbloquear";
      directLink.target = "_self";
      directLink.rel = "";
      directLink.textContent = "Desbloquear por " + unlockPrice;
      newTabLink.href = "./coins.html";
      newTabLink.target = "_self";
      newTabLink.rel = "";
      newTabLink.textContent = "Conseguir monedas";
      directLink.onclick = unlockGame;

      if (frameNote) {
        frameNote.textContent =
          "Este juego permanece bloqueado hasta que lo compres con monedas. Cuando lo desbloquees, se abrira dentro del sitio sin salir de No Signal Run.";
      }

      setLockedFrame();
      return;
    }

    directLink.onclick = null;
    intro.textContent = blockedByGraphics
      ? game.description +
        " Este titulo necesita WebGL 2 y tu navegador no lo ofrece ahora, por eso no se carga en el marco del sitio."
      : opensExternalOnly
        ? game.description + " Este proveedor abre mejor el juego desde su sitio oficial."
        : game.description;
    description.textContent = game.tagline + " " + game.note;

    if (blockedByGraphics) {
      directLink.href = "./games.html#compatibilidad-webgl2";
      directLink.target = "_self";
      directLink.rel = "";
      newTabLink.href = "./games.html";
      newTabLink.target = "_self";
      newTabLink.rel = "";
      directLink.textContent = "Ver juegos compatibles";
      newTabLink.textContent = "Volver al catalogo";
      if (frameNote) {
        frameNote.textContent =
          "Este juego requiere WebGL 2. Para evitar un error visual dentro del sitio, el reproductor muestra una ficha de compatibilidad y te devuelve al catalogo compatible.";
      }
      setGraphicsFrame();
      return;
    }

    if (opensExternalOnly) {
      directLink.href = game.playUrl;
      directLink.target = "_blank";
      directLink.rel = "noopener noreferrer";
      newTabLink.href = game.playUrl;
      newTabLink.target = "_blank";
      newTabLink.rel = "noopener noreferrer";
      directLink.textContent = "Abrir juego oficial";
      newTabLink.textContent = "Abrir sitio oficial";
      if (frameNote) {
        frameNote.textContent =
          "Este proveedor bloquea la vista incrustada en sitios externos. Usa el boton principal para abrir el juego en su pagina oficial.";
      }
      setExternalFrame();
      return;
    }

    clearEmbeddedFrame();
    directLink.href = "#gameFrame";
    directLink.target = "_self";
    directLink.rel = "";
    newTabLink.href = "./games.html";
    newTabLink.target = "_self";
    newTabLink.rel = "";
    directLink.textContent = "Jugar aqui";
    newTabLink.textContent = "Volver al catalogo";
    if (frameNote) {
      frameNote.textContent =
        "Este juego ya esta cargado dentro del sitio. Usa el marco principal para jugar sin salir de No Signal Run.";
    }
    loadPlayableFrame();
  }

  renderGameState();
  window.addEventListener("nsr:economy-changed", function () {
    if (!isLocked()) {
      renderGameState();
    }
  });

  if (window.NSRTranslator && typeof window.NSRTranslator.translateRoot === "function") {
    window.NSRTranslator.translateRoot(document.body);
  }
})();
