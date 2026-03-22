(function () {
  var grid = document.getElementById("gamesCatalogGrid");
  var searchInput = document.getElementById("gamesSearch");
  var providerFilter = document.getElementById("gamesProviderFilter");
  var categoryFilter = document.getElementById("gamesCategoryFilter");
  var countLabel = document.getElementById("gamesCount");
  var loadMoreButton = document.getElementById("gamesLoadMoreBtn");
  var endState = document.getElementById("gamesEndState");
  var pageSize = 24;
  var visibleCount = pageSize;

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
    var openDirect = game.launchMode === "external";
    var playUrl = openDirect ? game.playUrl : "./play.html?game=" + encodeURIComponent(game.id);
    var linkAttrs = openDirect ? ' target="_blank" rel="noopener noreferrer"' : "";
    var gameNumber = index + 1 < 10 ? "0" + (index + 1) : String(index + 1);

    card.className = "more-game-card";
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
      "</div>" +
      '<div class="more-game-meta">' +
      '<span class="more-game-chip">' +
      game.category +
      "</span>" +
      '<span class="more-game-chip">' +
      game.provider +
      "</span>" +
      "</div>" +
      '<a class="button button-primary more-game-button" href="' +
      playUrl +
      '"' +
      linkAttrs +
      ">" +
      (openDirect ? "Abrir oficial" : "Jugar") +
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
    var filteredGames = playableGames.filter(function (game) {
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
      " visibles y un total de " +
      playableGames.length +
      " jugables dentro del sitio.";

    if (endState) {
      endState.hidden = !(sortedGames.length > 0 && sortedGames.length <= visibleGames.length);
    }

    loadMoreButton.hidden = sortedGames.length <= visibleGames.length;

    if (window.NSRTranslator && typeof window.NSRTranslator.translateRoot === "function") {
      window.NSRTranslator.translateRoot(grid);
      window.NSRTranslator.translateRoot(countLabel);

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
        playableGames.map(function (game) {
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
        playableGames.map(function (game) {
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
  renderCatalog();
})();
