(function () {
  if (!Array.isArray(window.REAL_GAMES)) {
    return;
  }

  function slugify(value) {
    return String(value)
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function escapeSvg(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function titleFromSlug(slug) {
    var replacements = {
      io: "io",
      diy: "DIY",
      fps: "FPS",
      rpg: "RPG",
      vr: "VR",
      mmo: "MMO",
      ufo: "UFO",
      gta: "GTA",
      nba: "NBA",
      nfl: "NFL",
      mr: "MR",
      obby: "Obby",
      kpop: "K-Pop",
      x3m: "X3M",
      "2d": "2D",
      "3d": "3D",
      vs: "vs"
    };

    return slug
      .split("-")
      .filter(Boolean)
      .map(function (part) {
        if (replacements[part]) {
          return replacements[part];
        }
        return part.charAt(0).toUpperCase() + part.slice(1);
      })
      .join(" ");
  }

  function inferCategory(slug) {
    if (/(dress|makeup|salon|fashion|nails|hair|makeover|beauty|diva|glam|catwalk)/.test(slug)) {
      return "Moda";
    }
    if (/(soccer|football|basket|baseball|cricket|pool|golf|tennis|skate)/.test(slug)) {
      return "Deportes";
    }
    if (/(racer|race|drift|bike|moto|car|kart|rider|drive|roads|skate|stunt)/.test(slug)) {
      return "Carreras";
    }
    if (/(hotel|mart|simulator|tycoon|manager|builder|capitalist|idle|farm|harvest|rancher|city)/.test(slug)) {
      return "Simulacion";
    }
    if (/(mahjong|puzzle|brain|connect|draw|find|hidden|2048|sort|count|hex|logic|merge|who|maze)/.test(slug)) {
      return "Puzzle";
    }
    if (/(run|runner|rush|temple|subway|sprint|tunnel)/.test(slug)) {
      return "Runner";
    }
    if (/(platform|shell|obby|jump|dino)/.test(slug)) {
      return "Plataformas";
    }
    if (/(shoot|shooter|battle|war|hero|fight|ninja|sword|zombie|raid|bros|gun)/.test(slug)) {
      return "Accion";
    }
    if (/(story|mystery|behold|quest)/.test(slug)) {
      return "Narrativa";
    }
    if (/(snake|ball|marble|tag|fruit|planet|party|destroy|knockout)/.test(slug)) {
      return "Arcade";
    }
    return "Arcade";
  }

  function taglineFor(category) {
    var taglines = {
      Moda: "Estetica cuidada y acciones cortas para jugar sin complicaciones.",
      Deportes: "Partidas directas con ritmo arcade y controles faciles de captar.",
      Carreras: "Velocidad, riesgo y buen ritmo para sesiones cortas o largas.",
      Simulacion: "Progreso continuo y bucles de mejora que enganchan rapido.",
      Puzzle: "Retos claros, lectura visual limpia y mucha capacidad de enganchar.",
      Runner: "Reflejos, obstaculos y velocidad en experiencias que piden revancha.",
      Plataformas: "Salta, calcula y vuelve a intentarlo en niveles de precision.",
      Accion: "Movimiento rapido, enfrentamientos y energia constante.",
      Narrativa: "Una propuesta breve o curiosa que destaca por su idea central.",
      Arcade: "Accion inmediata y facil de entender desde la primera partida."
    };

    return taglines[category] || taglines.Arcade;
  }

  function createPlaceholder(title, category) {
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" role="img" aria-label="' +
      escapeSvg(title) +
      '">' +
      '<defs>' +
      '<linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#1a1611" />' +
      '<stop offset="100%" stop-color="#0f0c08" />' +
      '</linearGradient>' +
      '<linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#ffce86" />' +
      '<stop offset="100%" stop-color="#dd6d33" />' +
      '</linearGradient>' +
      '</defs>' +
      '<rect width="640" height="400" rx="40" fill="url(#bg)" />' +
      '<circle cx="520" cy="116" r="92" fill="url(#accent)" opacity="0.92" />' +
      '<path d="M0 296h640v104H0z" fill="#140f0c" />' +
      '<path d="M0 287h640v10H0z" fill="url(#accent)" opacity="0.92" />' +
      '<path d="M48 84h162" stroke="#ffce86" stroke-width="16" stroke-linecap="round" opacity="0.9" />' +
      '<path d="M48 128h114" stroke="#ffce86" stroke-width="16" stroke-linecap="round" opacity="0.45" />' +
      '<text x="48" y="200" fill="#fff2d8" font-size="44" font-family="Arial, sans-serif" font-weight="700">' +
      escapeSvg(title) +
      '</text>' +
      '<text x="48" y="346" fill="#fff2d8" font-size="20" font-family="Arial, sans-serif" opacity="0.84">' +
      escapeSvg(category.toUpperCase()) +
      ' ? POKI</text>' +
      '</svg>';

    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  var urls = [
  "https://poki.com/en/g/tricky-witch",
  "https://poki.com/en/g/sprunki",
  "https://poki.com/en/g/wreck-the-robot",
  "https://poki.com/en/g/lips-diy-master",
  "https://poki.com/en/g/magic-battleground",
  "https://poki.com/en/g/free-skate",
  "https://poki.com/en/g/tictoc-catwalk-fashion",
  "https://poki.com/en/g/fashion-tour-simulator",
  "https://poki.com/en/g/tuning-car-racing",
  "https://poki.com/en/g/cozyville-find-hidden-objects",
  "https://poki.com/en/g/alien-raid-monster-evolution",
  "https://poki.com/en/g/kpop-concert-dress-up",
  "https://poki.com/en/g/punchy-guy",
  "https://poki.com/en/g/real-city-bikes",
  "https://poki.com/en/g/sword-road",
  "https://poki.com/en/g/metamon",
  "https://poki.com/en/g/blast-buddies",
  "https://poki.com/en/g/freaky-clown-town-mystery",
  "https://poki.com/en/g/crazy-race",
  "https://poki.com/en/g/knockout-penguins",
  "https://poki.com/en/g/astro-rancher",
  "https://poki.com/en/g/diva-makeup-studio",
  "https://poki.com/en/g/crazy-merge",
  "https://poki.com/en/g/bot-crash-combat-arena",
  "https://poki.com/en/g/diy-desk-designer",
  "https://poki.com/en/g/you-monster",
  "https://poki.com/en/g/tower-emoji-defense",
  "https://poki.com/en/g/zombie-merge",
  "https://poki.com/en/g/ludo-king",
  "https://poki.com/en/g/chef-bacon",
  "https://poki.com/en/g/3d-chibi-dressup",
  "https://poki.com/en/g/idle-spinner-factory-builder",
  "https://poki.com/en/g/adventure-miner",
  "https://poki.com/en/g/skill-knight",
  "https://poki.com/en/g/mine-and-dig",
  "https://poki.com/en/g/apocalypse-merge",
  "https://poki.com/en/g/tank-stars",
  "https://poki.com/en/g/deadrise-io",
  "https://poki.com/en/g/4th-and-goal-2026",
  "https://poki.com/en/g/first-and-ten",
  "https://poki.com/en/g/speed-stars",
  "https://poki.com/en/g/pizza-planet",
  "https://poki.com/en/g/push-titans",
  "https://poki.com/en/g/gas-station",
  "https://poki.com/en/g/collect-n-evolve",
  "https://poki.com/en/g/grass-knight",
  "https://poki.com/en/g/slime-dunk",
  "https://poki.com/en/g/janes-fashion-studio",
  "https://poki.com/en/g/carrom-multiplayer",
  "https://poki.com/en/g/the-superhero-league-2",
  "https://poki.com/en/g/moley-miner",
  "https://poki.com/en/g/bombhopper-io",
  "https://poki.com/en/g/jelly-fruit-merge",
  "https://poki.com/en/g/draw-the-road",
  "https://poki.com/en/g/mad-skills-rallycross",
  "https://poki.com/en/g/mirror-image",
  "https://poki.com/en/g/turnament",
  "https://poki.com/en/g/pixel-pop",
  "https://poki.com/en/g/papa-louie-3",
  "https://poki.com/en/g/bos-bedroom",
  "https://poki.com/en/g/racing-rampage",
  "https://poki.com/en/g/snek-left",
  "https://poki.com/en/g/bubble-heroes",
  "https://poki.com/en/g/whip-flip",
  "https://poki.com/en/g/funny-rescue-sumo",
  "https://poki.com/en/g/yummy-ice-cream-factory",
  "https://poki.com/en/g/papa-louie-2",
  "https://poki.com/en/g/jackfrost",
  "https://poki.com/en/g/ice-beak",
  "https://poki.com/en/g/graveyard-shift",
  "https://poki.com/en/g/human-bullet-gun",
  "https://poki.com/en/g/beast-barber",
  "https://poki.com/en/g/keyboard-warrior",
  "https://poki.com/en/g/stickman-climb-3d",
  "https://poki.com/en/g/step-and-slash",
  "https://poki.com/en/g/magikmon",
  "https://poki.com/en/g/brain-test-special",
  "https://poki.com/en/g/cat-bird",
  "https://poki.com/en/g/eggsplosion",
  "https://poki.com/en/g/kates-cooking-party",
  "https://poki.com/en/g/tictoc-nightlife-fashion",
  "https://poki.com/en/g/bff-math-class",
  "https://poki.com/en/g/tear-blocks-down",
  "https://poki.com/en/g/mike-and-mia-1st-day-at-school",
  "https://poki.com/en/g/doc-honeyberry-puppy-surgery",
  "https://poki.com/en/g/little-tricky-prankster",
  "https://poki.com/en/g/no-pain-no-gain",
  "https://poki.com/en/g/battle-blast",
  "https://poki.com/en/g/bubble-storm",
  "https://poki.com/en/g/archer-master-3d-castle-defense",
  "https://poki.com/en/g/rebound-shift",
  "https://poki.com/en/g/cube-builder",
  "https://poki.com/en/g/hexa-war-idle-battle",
  "https://poki.com/en/g/elf-backpack",
  "https://poki.com/en/g/wonder-high-dressup",
  "https://poki.com/en/g/doc-honeyberry-kitty-surgery",
  "https://poki.com/en/g/pizza-day",
  "https://poki.com/en/g/bacon-survivor",
  "https://poki.com/en/g/blumgi-bounce",
  "https://poki.com/en/g/ludo-online",
  "https://poki.com/en/g/funny-angie-haircut",
  "https://poki.com/en/g/ragdoll-drop",
  "https://poki.com/en/g/dino-quake",
  "https://poki.com/en/g/beardie-craft-survival",
  "https://poki.com/en/g/doc-darling-bone-surgery",
  "https://poki.com/en/g/decor-life",
  "https://poki.com/en/g/pro-shooter",
  "https://poki.com/en/g/my-city-horse-stable",
  "https://poki.com/en/g/royal-flush-merge",
  "https://poki.com/en/g/world-of-screw",
  "https://poki.com/en/g/monster-max",
  "https://poki.com/en/g/life-choices-2-life-simulator",
  "https://poki.com/en/g/nail-salon",
  "https://poki.com/en/g/evolution-game",
  "https://poki.com/en/g/subway-surfers-blast",
  "https://poki.com/en/g/subway-surfers-match",
  "https://poki.com/en/g/scary-teacher-playtime-adventure",
  "https://poki.com/en/g/sky-race",
  "https://poki.com/en/g/thung-wars",
  "https://poki.com/en/g/grass-cutter",
  "https://poki.com/en/g/right-jump",
  "https://poki.com/en/g/color-merge-lines",
  "https://poki.com/en/g/roller",
  "https://poki.com/en/g/cleanscape-masters",
  "https://poki.com/en/g/stickman-maze-run",
  "https://poki.com/en/g/dwerg",
  "https://poki.com/en/g/detective-loupe-puzzle-2",
  "https://poki.com/en/g/hockey-taka",
  "https://poki.com/en/g/tictoc-paris-fashion",
  "https://poki.com/en/g/steal-and-run",
  "https://poki.com/en/g/bunny-bistro",
  "https://poki.com/en/g/the-third-piglets-tower",
  "https://poki.com/en/g/pocket-car-city",
  "https://poki.com/en/g/stupidella-horror-2",
  "https://poki.com/en/g/merge-monster-battles",
  "https://poki.com/en/g/brainrot-merge",
  "https://poki.com/en/g/critters-quest",
  "https://poki.com/en/g/the-real-juggle",
  "https://poki.com/en/g/build-league",
  "https://poki.com/en/g/build-my-brainrot",
  "https://poki.com/en/g/porki-poke",
  "https://poki.com/en/g/squid-dash",
  "https://poki.com/en/g/rumble-rush",
  "https://poki.com/en/g/blocky-out",
  "https://poki.com/en/g/beach-boxing-simulator",
  "https://poki.com/en/g/find-the-nibbys",
  "https://poki.com/en/g/drills-merge-master",
  "https://poki.com/en/g/meme-madness",
  "https://poki.com/en/g/i-am-hall-security",
  "https://poki.com/en/g/buck-bounce",
  "https://poki.com/en/g/zombie-bounce",
  "https://poki.com/en/g/kigurumi-dress-up",
  "https://poki.com/en/g/drawing-contest",
  "https://poki.com/en/g/pixwars-3",
  "https://poki.com/en/g/bee-sort-by-sam",
  "https://poki.com/en/g/cafe-bara",
  "https://poki.com/en/g/a-cleaning-story",
  "https://poki.com/en/g/soccer-league",
  "https://poki.com/en/g/sort-the-court",
  "https://poki.com/en/g/snow-plow",
  "https://poki.com/en/g/ball-guys",
  "https://poki.com/en/g/upwarp",
  "https://poki.com/en/g/cube-miner-escape-from-prison",
  "https://poki.com/en/g/the-superhero-league",
  "https://poki.com/en/g/morph-balls",
  "https://poki.com/en/g/wheat-farming",
  "https://poki.com/en/g/block-sandbox",
  "https://poki.com/en/g/grow-my-farm",
  "https://poki.com/en/g/jetpack-fury",
  "https://poki.com/en/g/swordtail",
  "https://poki.com/en/g/diva-hair-salon",
  "https://poki.com/en/g/car-stunts-adventure",
  "https://poki.com/en/g/golden-hit",
  "https://poki.com/en/g/screw-jam-puzzle",
  "https://poki.com/en/g/cats-vs-zombies",
  "https://poki.com/en/g/mafia-merge",
  "https://poki.com/en/g/need-for-madness",
  "https://poki.com/en/g/pets-park",
  "https://poki.com/en/g/dino-miner",
  "https://poki.com/en/g/domino",
  "https://poki.com/en/g/doodle-race",
  "https://poki.com/en/g/dogfight",
  "https://poki.com/en/g/heroes-league",
  "https://poki.com/en/g/coin-machine",
  "https://poki.com/en/g/flying-wheels-evolution",
  "https://poki.com/en/g/crazy-descent",
  "https://poki.com/en/g/run-3",
  "https://poki.com/en/g/ant-art-tycoon",
  "https://poki.com/en/g/chest-warriors",
  "https://poki.com/en/g/chaotic-war-3",
  "https://poki.com/en/g/merge-solitaire",
  "https://poki.com/en/g/moving-blocks",
  "https://poki.com/en/g/blockpost",
  "https://poki.com/en/g/blockpost-legacy",
  "https://poki.com/en/g/digger-escape",
  "https://poki.com/en/g/auto-ninja",
  "https://poki.com/en/g/cougar-simulator-big-cats",
  "https://poki.com/en/g/gobattle2",
  "https://poki.com/en/g/space-burst",
  "https://poki.com/en/g/terradome",
  "https://poki.com/en/g/schools-out-the-great-escape",
  "https://poki.com/en/g/basketball-superstars",
  "https://poki.com/en/g/samurai-punch",
  "https://poki.com/en/g/merge-zoo",
  "https://poki.com/en/g/circloo-xl",
  "https://poki.com/en/g/brainrot-clicker",
  "https://poki.com/en/g/elemental-master",
  "https://poki.com/en/g/tower-merge",
  "https://poki.com/en/g/checkers-multiplayer",
  "https://poki.com/en/g/nekopirate-quest-for-gold",
  "https://poki.com/en/g/flick-goal",
  "https://poki.com/en/g/brainrot-craft",
  "https://poki.com/en/g/plane-wars",
  "https://poki.com/en/g/cozy-garden-design",
  "https://poki.com/en/g/duel-of-chance",
  "https://poki.com/en/g/perfect-landing-plane-pilot",
  "https://poki.com/en/g/mech-bots-arena",
  "https://poki.com/en/g/distraction-driver",
  "https://poki.com/en/g/merge-rot",
  "https://poki.com/en/g/blobby-slime-quest",
  "https://poki.com/en/g/cow-castle",
  "https://poki.com/en/g/my-cozy-home",
  "https://poki.com/en/g/ranch-ufo",
  "https://poki.com/en/g/master-assassin",
  "https://poki.com/en/g/hot-air",
  "https://poki.com/en/g/brainrot-puzzle",
  "https://poki.com/en/g/sticker-book-puzzle",
  "https://poki.com/en/g/under-the-grave",
  "https://poki.com/en/g/fruits-of-fury",
  "https://poki.com/en/g/tiny-towers",
  "https://poki.com/en/g/car-detailing-master",
  "https://poki.com/en/g/swole-simulator",
  "https://poki.com/en/g/chess-multiplayer",
  "https://poki.com/en/g/cook-house",
  "https://poki.com/en/g/cashchubbies-islands",
  "https://poki.com/en/g/j-j-jump",
  "https://poki.com/en/g/hot-air-2",
  "https://poki.com/en/g/rubble-trouble-tokyo",
  "https://poki.com/en/g/scary-little-prankster",
  "https://poki.com/en/g/hexellent",
  "https://poki.com/en/g/tank-vs-zombies",
  "https://poki.com/en/g/dasi-spa-manager",
  "https://poki.com/en/g/star-blogger-left-or-right",
  "https://poki.com/en/g/mystery-digger",
  "https://poki.com/en/g/one-line-draw",
  "https://poki.com/en/g/escape-from-spider",
  "https://poki.com/en/g/mad-skills-motocross-2",
  "https://poki.com/en/g/chicken-merge-2",
  "https://poki.com/en/g/emoji-builder",
  "https://poki.com/en/g/vortex-racer",
  "https://poki.com/en/g/portal-pusher",
  "https://poki.com/en/g/johnny-trigger-sniper-game",
  "https://poki.com/en/g/rainbogeddon",
  "https://poki.com/en/g/flipside",
  "https://poki.com/en/g/bloku",
  "https://poki.com/en/g/car-parking-school",
  "https://poki.com/en/g/merge-and-double",
  "https://poki.com/en/g/fishing-league",
  "https://poki.com/en/g/eyes-drop",
  "https://poki.com/en/g/blumgi-merge",
  "https://poki.com/en/g/sushi-merge",
  "https://poki.com/en/g/calamari",
  "https://poki.com/en/g/detective-lawrence",
  "https://poki.com/en/g/family-tree",
  "https://poki.com/en/g/diamond-makeup",
  "https://poki.com/en/g/heist-io",
  "https://poki.com/en/g/blocks-fusion",
  "https://poki.com/en/g/fishing-world",
  "https://poki.com/en/g/draw-wire",
  "https://poki.com/en/g/emoji-party",
  "https://poki.com/en/g/draw-my-path-obby",
  "https://poki.com/en/g/slime-journey",
  "https://poki.com/en/g/ragdoll-soccer",
  "https://poki.com/en/g/wacky-doodle-fixes",
  "https://poki.com/en/g/swerve-survive",
  "https://poki.com/en/g/roar-rampage",
  "https://poki.com/en/g/exhibit-of-sorrows",
  "https://poki.com/en/g/snackio",
  "https://poki.com/en/g/hidden-pigeon",
  "https://poki.com/en/g/mall-tycoon",
  "https://poki.com/en/g/scary-teacher-3d",
  "https://poki.com/en/g/sweet-and-fruity-makeup",
  "https://poki.com/en/g/fashion-odyssey-country2country",
  "https://poki.com/en/g/guess-the-emojis",
  "https://poki.com/en/g/car-machines",
  "https://poki.com/en/g/lucky-claw-machine",
  "https://poki.com/en/g/stupidella-horror",
  "https://poki.com/en/g/truck-slam",
  "https://poki.com/en/g/mr-bullet",
  "https://poki.com/en/g/kitty-loves-birds",
  "https://poki.com/en/g/goblock",
  "https://poki.com/en/g/bulletz-io",
  "https://poki.com/en/g/street-slickers",
  "https://poki.com/en/g/kronchnroll",
  "https://poki.com/en/g/cat-pizza",
  "https://poki.com/en/g/polygon-master",
  "https://poki.com/en/g/dual-cat-max",
  "https://poki.com/en/g/bunny-farm",
  "https://poki.com/en/g/where-is-find-hidden-objects",
  "https://poki.com/en/g/anime-dress-up",
  "https://poki.com/en/g/retro-rex",
  "https://poki.com/en/g/pocket-zoo",
  "https://poki.com/en/g/disco-droids",
  "https://poki.com/en/g/fruitmates-adventure",
  "https://poki.com/en/g/microwars-2",
  "https://poki.com/en/g/merge-mosaics",
  "https://poki.com/en/g/animal-obby",
  "https://poki.com/en/g/fantasy-sandbox",
  "https://poki.com/en/g/eggy-car",
  "https://poki.com/en/g/color-artist",
  "https://poki.com/en/g/inside-job",
  "https://poki.com/en/g/not-not",
  "https://poki.com/en/g/my-kitten-home",
  "https://poki.com/en/g/crafty-cooks",
  "https://poki.com/en/g/color-pencil-run",
  "https://poki.com/en/g/dasi-library-manager",
  "https://poki.com/en/g/noob-zombie-prison-escape",
  "https://poki.com/en/g/combimon",
  "https://poki.com/en/g/cricket-superstar",
  "https://poki.com/en/g/domino-merge",
  "https://poki.com/en/g/tic-tac-toe",
  "https://poki.com/en/g/raze-3",
  "https://poki.com/en/g/bump-battle-royale",
  "https://poki.com/en/g/worlds-hardest-game",
  "https://poki.com/en/g/prison-punch",
  "https://poki.com/en/g/zomrage",
  "https://poki.com/en/g/merge-and-decor",
  "https://poki.com/en/g/blocky-merge",
  "https://poki.com/en/g/love-balls",
  "https://poki.com/en/g/2048-balls-number-puzzle",
  "https://poki.com/en/g/dungeon-dash"
];
  var nextNumber = window.REAL_GAMES.length;
  var existingUrls = {};
  var existingIds = {};

  window.REAL_GAMES.forEach(function (game) {
    existingUrls[game.playUrl] = true;
    existingIds[game.id] = true;
  });

  var bulkGames = urls
    .map(function (url, index) {
      var slug = url.split("/").pop();
      var title = titleFromSlug(slug);
      var category = inferCategory(slug);
      return {
        id: "poki-" + slugify(title),
        order: nextNumber + index + 1,
        number: nextNumber + index + 1,
        title: title,
        category: category,
        provider: "Poki",
        playUrl: url,
        thumbnail: createPlaceholder(title, category),
        tagline: taglineFor(category),
        description:
          title +
          " es un juego web disponible desde Poki, integrado en No Signal Run para ampliar la biblioteca con mas experiencias jugables desde navegador.",
        note: "Se abre desde el proveedor oficial. Si el iframe no carga, usa el enlace directo.",
        featured: false,
        launchMode: "external"
      };
    })
    .filter(function (game) {
      if (existingUrls[game.playUrl] || existingIds[game.id]) {
        return false;
      }
      existingUrls[game.playUrl] = true;
      existingIds[game.id] = true;
      return true;
    });

  window.REAL_GAMES = window.REAL_GAMES.concat(bulkGames);
})();
