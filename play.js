(function () {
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
  var opensExternalOnly = game.launchMode === "external";

  title.textContent = game.title;
  intro.textContent = opensExternalOnly
    ? game.description + " Este proveedor abre mejor el juego desde su sitio oficial."
    : game.description;
  infoTitle.textContent = game.title;
  category.textContent = game.category;
  provider.textContent = game.provider;
  description.textContent = game.tagline + " " + game.note;
  preview.src = game.thumbnail;
  preview.alt = "Vista previa de " + game.title;
  if (opensExternalOnly) {
    directLink.href = game.playUrl;
    directLink.target = "_blank";
    directLink.rel = "noopener noreferrer";
    newTabLink.href = game.playUrl;
    newTabLink.target = "_blank";
    newTabLink.rel = "noopener noreferrer";
    directLink.textContent = "Abrir juego oficial";
    newTabLink.textContent = "Abrir sitio oficial";
  } else {
    directLink.href = "#gameFrame";
    directLink.target = "_self";
    directLink.rel = "";
    newTabLink.href = "./games.html";
    newTabLink.target = "_self";
    newTabLink.rel = "";
    directLink.textContent = "Jugar aqui";
    newTabLink.textContent = "Volver al catalogo";
  }
  if (frameNote) {
    frameNote.textContent = opensExternalOnly
      ? "Este proveedor bloquea la vista incrustada en sitios externos. Usa el boton principal para abrir el juego en su pagina oficial."
      : "Este juego ya esta cargado dentro del sitio. Usa el marco principal para jugar sin salir de No Signal Run.";
  }

  if (opensExternalOnly) {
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
  } else {
    frame.src = game.playUrl;
  }
  frame.title = game.title;
  document.title = game.title + " | Jugar | No Signal Run";

  if (meta) {
    meta.setAttribute("content", game.description + " " + game.tagline);
  }

  if (window.NSRTranslator && typeof window.NSRTranslator.translateRoot === "function") {
    window.NSRTranslator.translateRoot(document.body);
  }
})();
