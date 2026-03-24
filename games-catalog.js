(function () {
  var grid = document.getElementById("gamesCatalogGrid");
  var searchInput = document.getElementById("gamesSearch");
  var providerFilter = document.getElementById("gamesProviderFilter");
  var categoryFilter = document.getElementById("gamesCategoryFilter");
  var countLabel = document.getElementById("gamesCount");
  var compatibilityNote = document.getElementById("compatibilidad-webgl2");
  var loadMoreButton = document.getElementById("gamesLoadMoreBtn");
  var endState = document.getElementById("gamesEndState");
  var pageSize = 24;
  var visibleCount = pageSize;
  var supportsWebGL2 = detectWebGL2Support();

  if (
    !grid ||
    !searchInput ||
    !providerFilter ||
    !categoryFilter ||
    !countLabel ||
    !loadMoreButton ||
    !Array.isArray(window.REAL_GAMES)
  ) {
    return;
  }

  var playableGames = window.REAL_GAMES.filter(function (game) {
    return game.launchMode !== "external";
  });
  var catalogGames = playableGames;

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

  function gameNeedsWebGL2(game) {
    var haystack =
      (game.title || "") +
      " " +
      (game.description || "") +
      " " +
      (game.note || "") +
      " " +
      (game.category || "") +
      " " +
      (game.provider || "") +
      " " +
      (game.playUrl || "");
    var normalized = haystack.toLowerCase();

    if (game.provider === "MadKidGames") {
      return true;
    }

    return (
      normalized.indexOf("webgl") !== -1 ||
      normalized.indexOf("unity") !== -1 ||
      normalized.indexOf(" 3d") !== -1 ||
      normalized.indexOf("3d ") !== -1
    );
  }

  function fillSelect(select, values, allLabel) {
    values.forEach(function (value) {
      var option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    });

    if (select.options[0]) {
      select.options[0].textContent = allLabel;
    }
  }

  function createCard(game, index) {
    var card = document.createElement("article");
    var warningForGraphics = !supportsWebGL2 && gameNeedsWebGL2(game);
    var playUrl = "./play.html?game=" + encodeURIComponent(game.id);
    var locked =
      window.NSREconomy &&
      typeof window.NSREconomy.isGameUnlocked === "function" &&
      !window.NSREconomy.isGameUnlocked(game.id);
    var unlockPrice =
      window.NSREconomy && typeof window.NSREconomy.getGameUnlockPrice === "function"
        ? window.NSREconomy.getGameUnlockPrice(game)
        : 0;
    var linkAttrs = "";
    var gameNumber = index + 1 < 10 ? "0" + (index + 1) : String(index + 1);
    var noteHtml = warningForGraphics
      ? '<p class="more-game-compatibility">Este titulo puede necesitar WebGL 2 en este navegador.</p>'
      : locked
        ? '<p class="more-game-lock">Necesitas ' + unlockPrice + " monedas para abrir este juego.</p>"
        : "";

    card.className = "more-game-card";
    if (warningForGraphics) {
      card.className += " more-game-card-warning";
    }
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
      game.tagline +
      "</p>" +
      noteHtml +
      "</div>" +
      '<div class="more-game-meta">' +
      '<span class="more-game-chip">' +
      game.category +
      "</span>" +
      '<span class="more-game-chip">' +
      game.provider +
      "</span>" +
      "</div>" +
      (locked
        ? '<span class="more-game-price">' + unlockPrice + " monedas</span>"
        : "") +
      '<a class="button button-primary more-game-button" href="' + playUrl + '">' +
      (locked ? "Desbloquear" : "Jugar") +
      "</a>" +
      "</div>";

    return card;
  }

  function sortGames(list, query, provider, category) {
    return list.slice().sort(function (a, b) {
      if (!query && provider === "all" && category === "all" && a.featured !== b.featured) {
        return a.featured ? -1 : 1;
      }

      return a.number - b.number;
    });
  }

  function renderCatalog() {
    var query = searchInput.value.trim().toLowerCase();
    var provider = providerFilter.value;
    var category = categoryFilter.value;
    var filteredGames = catalogGames.filter(function (game) {
      var matchesProvider = provider === "all" || game.provider === provider;
      var matchesCategory = category === "all" || game.category === category;
      var haystack =
        game.title.toLowerCase() +
        " " +
        game.category.toLowerCase() +
        " " +
        game.provider.toLowerCase() +
        " " +
        game.tagline.toLowerCase() +
        " " +
        game.description.toLowerCase() +
        " " +
        game.note.toLowerCase();

      return matchesProvider && matchesCategory && (!query || haystack.indexOf(query) !== -1);
    });
    var sortedGames = sortGames(filteredGames, query, provider, category);
    var visibleGames = sortedGames.slice(0, visibleCount);

    grid.innerHTML = "";

    if (!visibleGames.length) {
      var emptyCard = document.createElement("article");
      emptyCard.className = "feature-detail-card";
      emptyCard.innerHTML =
        "<h3>No se encontraron juegos</h3>" +
        "<p>Prueba con otro termino o combina otro proveedor y categoria para descubrir mas opciones.</p>";
      grid.appendChild(emptyCard);
    } else {
      visibleGames.forEach(function (game, index) {
        grid.appendChild(createCard(game, index));
      });
    }

    countLabel.textContent =
      visibleGames.length +
      " juegos mostrados de " +
      sortedGames.length +
      " visibles, todos jugables dentro del sitio, y un total de " +
      catalogGames.length +
      " disponibles para desbloquear.";

    if (compatibilityNote) {
      compatibilityNote.textContent = supportsWebGL2
        ? "WebGL 2 esta disponible en este navegador. Los juegos 3D del catalogo pueden intentar abrirse con normalidad."
        : "Este navegador no reporta soporte WebGL 2. El catalogo sigue completo, pero algunos juegos 3D pueden no iniciar en este equipo.";
    }

    if (endState) {
      endState.hidden = !(sortedGames.length > 0 && sortedGames.length <= visibleGames.length);
    }

    loadMoreButton.hidden = sortedGames.length <= visibleGames.length;

    if (window.NSRTranslator && typeof window.NSRTranslator.translateRoot === "function") {
      window.NSRTranslator.translateRoot(grid);
      window.NSRTranslator.translateRoot(countLabel);
      if (compatibilityNote) {
        window.NSRTranslator.translateRoot(compatibilityNote);
      }

      if (endState && !endState.hidden) {
        window.NSRTranslator.translateRoot(endState);
      }
    }
  }

  function resetCatalogView() {
    visibleCount = pageSize;
    renderCatalog();
  }

  fillSelect(
    providerFilter,
    Array.from(
      new Set(
        catalogGames.map(function (game) {
          return game.provider;
        })
      )
    ),
    "Todos"
  );

  fillSelect(
    categoryFilter,
    Array.from(
      new Set(
        catalogGames.map(function (game) {
          return game.category;
        })
      )
    ),
    "Todas"
  );

  searchInput.addEventListener("input", resetCatalogView);
  providerFilter.addEventListener("change", resetCatalogView);
  categoryFilter.addEventListener("change", resetCatalogView);
  loadMoreButton.addEventListener("click", function () {
    visibleCount += pageSize;
    renderCatalog();
  });
  window.addEventListener("nsr:economy-changed", renderCatalog);
  renderCatalog();
})();
