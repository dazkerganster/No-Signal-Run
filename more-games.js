(function () {
  var grid = document.getElementById("moreGamesGrid");

  if (!grid) {
    return;
  }

  var sourceGames = Array.isArray(window.REAL_GAMES)
    ? window.REAL_GAMES.filter(function (game) {
        return game.featured;
      })
    : Array.isArray(window.EXTRA_GAMES)
      ? window.EXTRA_GAMES
      : [];

  sourceGames.slice(0, 12).forEach(function (game, index) {
    var card = document.createElement("article");
    var isRealGame = Array.isArray(window.REAL_GAMES);
    var openDirect = isRealGame && game.launchMode === "external";
    var locked =
      isRealGame &&
      window.NSREconomy &&
      typeof window.NSREconomy.isGameUnlocked === "function" &&
      !window.NSREconomy.isGameUnlocked(game.id);
    var unlockPrice =
      isRealGame && window.NSREconomy && typeof window.NSREconomy.getGameUnlockPrice === "function"
        ? window.NSREconomy.getGameUnlockPrice(game)
        : 0;
    var playUrl = isRealGame
      ? openDirect
        ? game.playUrl
        : "./play.html?game=" + encodeURIComponent(game.id)
      : "./arcade.html?game=" + encodeURIComponent(game.slug);
    var linkAttrs = openDirect ? ' target="_blank" rel="noopener noreferrer"' : "";
    var gameNumber = index + 1 < 10 ? "0" + (index + 1) : String(index + 1);

    card.className = "more-game-card";
    if (locked) {
      card.className += " more-game-card-locked";
    }
    card.innerHTML =
      '<a class="more-game-thumb-wrap" href="' +
      playUrl +
      '"' +
      linkAttrs +
      ' aria-label="Abrir ' +
      game.title +
      '">' +
      '<span class="more-game-badge">Juego ' +
      gameNumber +
      "</span>" +
      '<img class="more-game-thumb" src="' +
      game.thumbnail +
      '" alt="Miniatura de ' +
      game.title +
      '" loading="lazy" referrerpolicy="no-referrer" />' +
      "</a>" +
      '<div class="more-game-copy">' +
      "<div>" +
      "<h3>" +
      game.title +
      "</h3>" +
      "<p>" +
      (game.tagline || game.description) +
      "</p>" +
      "</div>" +
      '<div class="more-game-meta">' +
      '<span class="more-game-chip">' +
      game.category +
      "</span>" +
      '<span class="more-game-chip">' +
      (game.provider || "Arcade local") +
      "</span>" +
      "</div>" +
      (locked
        ? '<span class="more-game-price">' + unlockPrice + " monedas</span>"
        : "") +
      '<a class="button button-primary more-game-button" href="' +
      playUrl +
      '"' +
      linkAttrs +
      ">" +
      (openDirect ? "Abrir oficial" : locked ? "Desbloquear" : "Jugar") +
      "</a>" +
      "</div>";

    grid.appendChild(card);
  });

  if (window.NSRTranslator && typeof window.NSRTranslator.translateRoot === "function") {
    window.NSRTranslator.translateRoot(grid);
  }
})();
