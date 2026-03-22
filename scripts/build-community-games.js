const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const LEGACY_DATA_PATH = path.join(ROOT, "real-games-data.js");
const OSGL_HTML_PATH = path.join(ROOT, "_vendor", "osgl-web.html");
const OUTPUT_PATH = path.join(ROOT, "community-games-data.js");
const MADKID_SCRAPED_PATH = path.join(ROOT, "_vendor", "madkidgames-scraped.json");

const FEATURED_TITLES = new Set([
  "2048 Original",
  "Hextris Official",
  "0h h1",
  "0h n0",
  "A Dark Room",
  "Hextris Lite",
  "Particle Clicker",
  "Tower",
  "HexGL",
  "Chess",
  "Pinball",
  "Bubble Shooter",
]);

const IFRAME_SAFE_PROVIDERS = new Set(["Fosiper", "Playpager"]);

const EMBED_TITLE_OVERRIDES = {
  "2048 Original": {
    launchMode: "player",
    playUrl: "./games-local/2048-original/2048-master/index.html",
    thumbnail: "./assets/game-thumbs/2048-original.png",
    note:
      "Copia alojada dentro de No Signal Run a partir del proyecto abierto de 2048.",
  },
  "Hextris Official": {
    launchMode: "player",
    playUrl: "./games-local/hextris-official/hextris-master/index.html",
    thumbnail: "./assets/game-thumbs/hextris-official.png",
    note:
      "Copia alojada dentro de No Signal Run para jugar sin salir del sitio.",
  },
  "0h h1": {
    launchMode: "player",
    thumbnail: "./assets/game-thumbs/0hh1.png",
  },
  "0h n0": {
    launchMode: "player",
    thumbnail: "./assets/game-thumbs/0hn0.png",
  },
  "A Dark Room": {
    launchMode: "player",
    thumbnail: "./assets/game-thumbs/a-dark-room.png",
  },
};

function readText(filePath) {
  return fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

function normalizeKey(value) {
  return slugify(String(value || "").replace(/-/g, " "));
}

function decodeHtml(value) {
  return String(value || "")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function toHttps(url) {
  return String(url || "").replace(/^http:\/\//i, "https://");
}

function createPlaceholder(title, category, accent) {
  const safeTitle = String(title || "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const safeCategory = String(category || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;");
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" role="img" aria-label="' +
    safeTitle +
    '">' +
    '<defs>' +
    '<linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">' +
    '<stop offset="0%" stop-color="#1c1512" />' +
    '<stop offset="100%" stop-color="#0f0a08" />' +
    "</linearGradient>" +
    '<linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="100%">' +
    '<stop offset="0%" stop-color="' +
    accent +
    '" />' +
    '<stop offset="100%" stop-color="#df8d47" />' +
    "</linearGradient>" +
    "</defs>" +
    '<rect width="640" height="400" rx="40" fill="url(#bg)" />' +
    '<circle cx="512" cy="118" r="88" fill="url(#accent)" opacity="0.95" />' +
    '<path d="M0 302h640v98H0z" fill="#140d0b" />' +
    '<path d="M0 292h640v10H0z" fill="url(#accent)" opacity="0.9" />' +
    '<path d="M42 84h146" stroke="' +
    accent +
    '" stroke-width="16" stroke-linecap="round" opacity="0.9" />' +
    '<path d="M42 126h96" stroke="' +
    accent +
    '" stroke-width="16" stroke-linecap="round" opacity="0.48" />' +
    '<text x="44" y="208" fill="#fff2d8" font-size="44" font-family="Arial, sans-serif" font-weight="700">' +
    safeTitle +
    "</text>" +
    '<text x="44" y="346" fill="#fff2d8" font-size="20" font-family="Arial, sans-serif" opacity="0.82">' +
    safeCategory +
    " gratuito para navegador" +
    "</text>" +
    "</svg>";
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

function mapCategory(tags) {
  const joined = (tags || []).join(" ").toLowerCase();

  if (/music|piano|instrument|rhythm|dance/.test(joined)) {
    return "Musica";
  }
  if (/card|board|mahjong|chess|checkers|solitaire/.test(joined)) {
    return "Mesa";
  }
  if (/racing|driving|flight|flying/.test(joined)) {
    return "Carreras";
  }
  if (/city|building|simulation|management|economy|tycoon/.test(joined)) {
    return "Simulacion";
  }
  if (/strategy|tower defense|defense|tactics/.test(joined)) {
    return "Estrategia";
  }
  if (/sandbox|creative|life/.test(joined)) {
    return "Sandbox";
  }
  if (/adventure|story|text-based|exploration|interactive fiction|rpg|role-playing/.test(joined)) {
    return "Aventura";
  }
  if (/puzzle|logic|sliding|word|numbers|queens|match|blocks/.test(joined)) {
    return "Puzzle";
  }
  if (/shooter|arcade|action|platform|runner|jump|snake|pinball|survival|combat|multiplayer/.test(joined)) {
    return "Arcade";
  }

  return "Arcade";
}

function tagToPhrase(tag) {
  const value = String(tag || "").toLowerCase();
  const tagMap = {
    "city-building": "gestion y construccion",
    simulation: "partidas de simulacion",
    puzzle: "retos de ingenio",
    "text-based": "narrativa minimalista",
    arcade: "ritmo arcade",
    strategy: "decisiones tacticas",
    clone: "un enfoque clasico bien rehecho",
    "content open": "una base abierta",
    "multiplayer local": "partidas locales",
    skill: "desafio de reflejos",
    platformer: "saltos precisos",
    shooter: "accion directa",
    racing: "velocidad constante",
    adventure: "exploracion ligera",
    sandbox: "creatividad libre",
    music: "ritmo y musica",
    word: "palabras y observacion",
    card: "reglas faciles de aprender",
    board: "estrategia de tablero",
    "sliding blocks": "movimientos encadenados",
    "tower defense": "oleadas y defensa",
    survival: "tension continua",
  };

  return tagMap[value] || value.replace(/-/g, " ");
}

function buildTagline(category, tags) {
  const flavor = tagToPhrase(tags[1] || tags[0] || "");
  const byCategory = {
    Puzzle: "Puzzle web pulido",
    Arcade: "Arcade rapido",
    Sandbox: "Sandbox creativo",
    Estrategia: "Estrategia ligera",
    Simulacion: "Simulacion web",
    Aventura: "Aventura breve",
    Mesa: "Clasico de tablero",
    Carreras: "Velocidad en navegador",
    Musica: "Experiencia musical",
  };

  const lead = byCategory[category] || "Juego web";
  return flavor ? lead + " con " + flavor + "." : lead + " gratuito para navegador.";
}

function buildDescription(title, category, tags) {
  const feature = tagToPhrase(tags[0] || category);
  return (
    title +
    " es un juego HTML5 gratuito seleccionado por su estilo indie, su acceso rapido y lo bien que funciona desde navegador. Combina " +
    feature +
    " con una experiencia directa para sesiones cortas o para descubrir algo nuevo sin instalaciones pesadas."
  );
}

function parseLegacyGames() {
  const context = { window: {}, console: console };
  vm.createContext(context);
  vm.runInContext(readText(LEGACY_DATA_PATH), context);

  return (context.window.REAL_GAMES || [])
    .filter((game) => !["Poki", "CrazyGames"].includes(game.provider))
    .map((game) => {
      const override = EMBED_TITLE_OVERRIDES[game.title] || null;
      const launchMode =
        override?.launchMode ||
        (IFRAME_SAFE_PROVIDERS.has(game.provider) ? "player" : "external");
      const nextNote = (override?.note || game.note || "").trim();
      return {
        id: game.id,
        title: game.title,
        category: game.category,
        provider: game.provider,
        playUrl: override?.playUrl || game.playUrl,
        thumbnail: override?.thumbnail || game.thumbnail,
        tagline: game.tagline,
        description: game.description,
        note:
          launchMode === "external"
            ? [nextNote, "Se abre mejor desde la pagina original del creador."].filter(Boolean).join(" ")
            : nextNote,
        featured: FEATURED_TITLES.has(game.title),
        launchMode,
      };
    });
}

function parseOsglGames(existingGames) {
  const html = readText(OSGL_HTML_PATH);
  const blocks = html.split(/<div id=\"[^\"]+\" class=\"box\">/).slice(1);
  const seenKeys = new Set(
    existingGames.flatMap((game) => [normalizeKey(game.title), normalizeKey(game.playUrl)])
  );
  const results = [];

  blocks.forEach((block) => {
    const title = decodeHtml((block.match(/<div class=\"level-item title is-4\">([\s\S]*?)<\/div>/) || [])[1]);
    const tags = [...block.matchAll(/class=\"tag is-light(?: is-link)?\">([^<]+)<\/[^>]+>/g)].map((match) =>
      decodeHtml(match[1])
    );
    const playUrl = toHttps(
      decodeHtml((block.match(/Play online:\s*<a href=\"([^\"]+)\"/i) || [])[1])
    );
    const homepage = toHttps(decodeHtml((block.match(/Homepage:\s*<a href=\"([^\"]+)\"/i) || [])[1]));
    const license = decodeHtml((block.match(/Code licenses:\s*<a[^>]*>([^<]+)<\/a>/i) || [])[1]);
    const imageSrc = decodeHtml((block.match(/<img src=\"([^\"]+)\"/i) || [])[1]);
    const key = normalizeKey(title);
    const urlKey = normalizeKey(playUrl);

    if (!title || !playUrl || !license || /\bNC\b|noncommercial/i.test(license) || seenKeys.has(key) || seenKeys.has(urlKey)) {
      return;
    }

    seenKeys.add(key);
    seenKeys.add(urlKey);

    const category = mapCategory(tags);
    const thumbnail = imageSrc
      ? "https://trilarion.github.io/opensourcegames/" + imageSrc.replace(/^\.\.\//, "")
      : createPlaceholder(title, category, "#9ce0ff");

    results.push({
      id: "open-source-web-" + slugify(title),
      title,
      category,
      provider: "Open Source Web",
      playUrl,
      thumbnail,
      tagline: buildTagline(category, tags),
      description: buildDescription(title, category, tags),
      note:
        "Fuente abierta seleccionada desde OSGL. Licencia de codigo: " +
        license +
        (homepage ? ". Sitio del proyecto: " + homepage : "."),
      featured: FEATURED_TITLES.has(title),
      launchMode: "external",
    });
  });

  return results;
}

function buildCatalog() {
  const legacyGames = parseLegacyGames();
  const osglGames = parseOsglGames(legacyGames);
  const madkidGames = fs.existsSync(MADKID_SCRAPED_PATH)
    ? JSON.parse(readText(MADKID_SCRAPED_PATH))
    : [];
  const allGames = legacyGames.concat(osglGames, madkidGames).map((game, index) => ({
    id: game.id,
    order: index + 1,
    title: game.title,
    category: game.category,
    provider: game.provider,
    playUrl: game.playUrl,
    thumbnail: game.thumbnail,
    tagline: game.tagline,
    description: game.description,
    note: game.note || "",
    number: index + 1,
    featured: Boolean(game.featured),
    launchMode: game.launchMode || "external",
  }));

  const output =
    "(function () {\n" +
    "  window.REAL_GAMES = " +
    JSON.stringify(allGames, null, 2)
      .split("\n")
      .map((line, index) => (index === 0 ? line : "  " + line))
      .join("\n") +
    ";\n})();\n";

  fs.writeFileSync(OUTPUT_PATH, output, "utf8");

  const providerCounts = allGames.reduce((acc, game) => {
    acc[game.provider] = (acc[game.provider] || 0) + 1;
    return acc;
  }, {});

  console.log("community-games-data.js generated");
  console.log("Total games:", allGames.length);
  console.log("Providers:", providerCounts);
}

buildCatalog();
