(function () {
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

  function splitTitle(value) {
    var words = String(value).split(" ");
    var lines = ["", ""];
    var index;

    for (index = 0; index < words.length; index += 1) {
      if ((lines[0] + " " + words[index]).trim().length <= 14 || !lines[0]) {
        lines[0] = (lines[0] + " " + words[index]).trim();
      } else {
        lines[1] = (lines[1] + " " + words[index]).trim();
      }
    }

    if (!lines[1]) {
      return [lines[0]];
    }

    return [lines[0], lines[1]];
  }

  function createPlaceholderThumbnail(title, category, provider) {
    var palettes = {
      original: ["#f7cf8f", "#df8d47"],
      q42: ["#8fd4ff", "#0d6b8e"],
      "neal-fun": ["#ffef9f", "#f0aa4f"],
      doublespeak: ["#c4f6b3", "#33845d"],
      fosiper: ["#f4b3ff", "#8d43af"],
      playpager: ["#ffb0aa", "#d65c4b"]
    };
    var providerKey = slugify(provider);
    var palette = palettes[providerKey] || ["#f7cf8f", "#df8d47"];
    var titleLines = splitTitle(title);
    var titleMarkup = titleLines
      .map(function (line, index) {
        return (
          '<tspan x="44" dy="' + (index === 0 ? "0" : "52") + '">' + escapeSvg(line) + "</tspan>"
        );
      })
      .join("");
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" role="img" aria-label="' +
      escapeSvg(title) +
      '">' +
      '<defs>' +
      '<linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#1c1512" />' +
      '<stop offset="100%" stop-color="#0f0a08" />' +
      "</linearGradient>" +
      '<linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="' +
      palette[0] +
      '" />' +
      '<stop offset="100%" stop-color="' +
      palette[1] +
      '" />' +
      "</linearGradient>" +
      "</defs>" +
      '<rect width="640" height="400" rx="40" fill="url(#bg)" />' +
      '<circle cx="512" cy="118" r="88" fill="url(#accent)" opacity="0.95" />' +
      '<path d="M0 302h640v98H0z" fill="#140d0b" />' +
      '<path d="M0 292h640v10H0z" fill="url(#accent)" opacity="0.9" />' +
      '<path d="M42 84h146" stroke="' +
      palette[0] +
      '" stroke-width="16" stroke-linecap="round" opacity="0.9" />' +
      '<path d="M42 126h96" stroke="' +
      palette[0] +
      '" stroke-width="16" stroke-linecap="round" opacity="0.48" />' +
      '<text x="44" y="208" fill="#fff2d8" font-size="46" font-family="Arial, sans-serif" font-weight="700">' +
      titleMarkup +
      "</text>" +
      '<text x="44" y="346" fill="#fff2d8" font-size="20" font-family="Arial, sans-serif" opacity="0.82">' +
      escapeSvg(category.toUpperCase()) +
      " · " +
      escapeSvg(provider.toUpperCase()) +
      "</text>" +
      "</svg>";

    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  function buildGames(provider, items) {
    return items.map(function (item, index) {
      var thumbnail = item[3] || createPlaceholderThumbnail(item[0], item[1], provider);

      return {
        id: slugify(provider) + "-" + slugify(item[0]),
        order: index + 1,
        title: item[0],
        category: item[1],
        provider: provider,
        playUrl: item[2],
        thumbnail: thumbnail,
        tagline: item[4],
        description:
          item[0] +
          " es un juego web de tipo " +
          item[1].toLowerCase() +
          " disponible desde " +
          provider +
          ", ideal para jugar directamente desde el navegador.",
        note: item[5] || ""
      };
    });
  }

  var officialGames = buildGames("Original", [
    [
      "2048 Original",
      "Puzzle",
      "https://gabrielecirulli.github.io/2048/",
      "",
      "La version clasica y elegante del fenomeno de fusionar numeros."
    ],
    [
      "Hextris Official",
      "Puzzle",
      "https://hextris.github.io/",
      "",
      "Una relectura moderna de Tetris con tablero hexagonal y ritmo excelente."
    ],
    [
      "Sandspiel",
      "Sandbox",
      "https://sandspiel.club/",
      "",
      "Juega con fuego, agua, humo y naturaleza en una caja de arena creativa."
    ]
  ]);

  var q42Games = buildGames("Q42", [
    [
      "0h h1",
      "Puzzle",
      "https://0hh1.com/",
      "",
      "Un rompecabezas limpio y adictivo de logica binaria y patrones."
    ],
    [
      "0h n0",
      "Puzzle",
      "https://0hn0.com/",
      "",
      "La secuela ideal si te gustan los retos minimalistas con reglas claras."
    ],
    [
      "Quento",
      "Puzzle",
      "https://quento.com/game/",
      "",
      "Numeros, sumas y velocidad mental en una presentacion muy pulida."
    ],
    [
      "DuoMoji",
      "Memoria",
      "https://duomoji.com/",
      "",
      "Memoriza parejas de emoji en partidas diarias cortas y muy agradables."
    ],
    [
      "Flippy Bit",
      "Puzzle",
      "https://flippybitandtheattackofthehexadecimalsfrombase16.com/",
      "",
      "Un reto ingenioso de bits y hexadecimal con personalidad propia."
    ]
  ]);

  var nealFunGames = buildGames("Neal.fun", [
    [
      "Infinite Craft",
      "Sandbox",
      "https://neal.fun/infinite-craft/",
      "",
      "Combina elementos y descubre recetas imposibles en uno de los juegos web mas populares."
    ],
    [
      "The Password Game",
      "Puzzle",
      "https://neal.fun/password-game/",
      "",
      "Una locura brillante de reglas que se multiplican y te obligan a pensar distinto."
    ],
    [
      "Stimulation Clicker",
      "Clicker",
      "https://neal.fun/stimulation-clicker/",
      "",
      "Satira, caos y progreso constante en una experiencia clicker muy actual."
    ],
    [
      "Spend Bill Gates' Money",
      "Simulacion",
      "https://neal.fun/spend/",
      "",
      "Un simulador ligero y viral para gastar una fortuna absurda en segundos."
    ],
    [
      "The Auction Game",
      "Estrategia",
      "https://neal.fun/auction-game/",
      "",
      "Lee la mesa, sube la apuesta y gana rondas en un duelo corto de farol y calculo."
    ],
    [
      "Draw a Perfect Circle",
      "Arcade",
      "https://neal.fun/perfect-circle/",
      "",
      "Parece simple, pero dibujar un circulo perfecto siempre termina picando."
    ],
    [
      "I'm Not a Robot",
      "Puzzle",
      "https://neal.fun/not-a-robot/",
      "",
      "Una vuelta creativa y divertida al clasico captcha convertido en mini juego."
    ],
    [
      "Sandboxels",
      "Sandbox",
      "https://neal.fun/sandboxels/",
      "",
      "Simulador de particulas con cientos de elementos, reacciones y una profundidad enorme.",
      "Desarrollado por R74n y distribuido tambien desde Neal.fun."
    ]
  ]);

  var doublespeakGames = buildGames("Doublespeak", [
    [
      "Gridland",
      "Puzzle",
      "https://gridland.doublespeakgames.com/",
      "",
      "Combina match-3 y gestion de recursos en una de las ideas web mas elegantes de su tipo."
    ],
    [
      "A Dark Room",
      "Narrativa",
      "https://adarkroom.doublespeakgames.com/",
      "",
      "Una aventura de texto minimalista que arranca tranquila y termina sorprendiendote.",
      "Si el navegador muestra una advertencia tecnica, usa la opcion de continuar para jugar."
    ],
    [
      "Radum",
      "Estrategia",
      "https://radum.doublespeakgames.com/",
      "",
      "Defiende tu espacio y optimiza cada turno en este juego tactico de apariencia limpia."
    ]
  ]);

  var fosiperGames = buildGames("Fosiper", [
    [
      "Hextris Lite",
      "Puzzle",
      "https://fosiper.com/games/hextris-lite/",
      "https://fosiper.com/games/_logo/hextris-lite.png",
      "Tetris hexagonal con mucho ritmo."
    ],
    [
      "The Pond",
      "Arcade",
      "https://fosiper.com/games/pond/",
      "https://fosiper.com/games/_logo/pond.png",
      "Nada, come y sobrevive en el estanque."
    ],
    [
      "2048 Lite",
      "Puzzle",
      "https://fosiper.com/games/2048-lite/",
      "https://fosiper.com/games/_logo/2048-lite.png",
      "Fusiona numeros hasta llegar a 2048."
    ],
    [
      "Tap Tap Tap",
      "Arcade",
      "https://fosiper.com/games/taptaptap/play/",
      "https://fosiper.com/games/_logo/taptaptap.png",
      "Reflejos puros: toca el color correcto."
    ],
    [
      "Particle Clicker",
      "Clicker",
      "https://fosiper.com/games/particle-clicker/",
      "https://fosiper.com/games/_logo/particle-clicker.png",
      "Clicker cientifico inspirado en CERN."
    ],
    [
      "Tower",
      "Arcade",
      "https://fosiper.com/games/tower/",
      "https://fosiper.com/games/_logo/tower.png",
      "Apila bloques con timing fino."
    ],
    [
      "HexGL",
      "Carreras",
      "https://fosiper.com/games/hexgl-lite/",
      "https://fosiper.com/games/_logo/hexgl-lite.png",
      "Carreras futuristas en WebGL."
    ],
    [
      "3d.city",
      "Estrategia",
      "https://fosiper.com/games/3d.city/",
      "https://fosiper.com/games/_logo/3d.city.png",
      "Construye y gestiona tu ciudad."
    ],
    [
      "Clumsy Bird",
      "Arcade",
      "https://fosiper.com/games/clumsy-bird/",
      "https://fosiper.com/games/_logo/clumsy-bird.png",
      "Uno de los clones web mas conocidos de Flappy Bird."
    ],
    [
      "Fire 'n Ice",
      "Puzzle",
      "https://fosiper.com/games/fire-n-ice/",
      "https://fosiper.com/games/_logo/fire-n-ice.png",
      "Empuja hielo y resuelve niveles."
    ],
    [
      "Paint Run",
      "Arcade",
      "https://fosiper.com/games/paint-run/",
      "https://fosiper.com/games/_logo/paint-run.png",
      "Recorre el mapa pintando el suelo."
    ],
    [
      "Hyperspace Garbage Collection",
      "Arcade",
      "https://fosiper.com/games/hyperspace-garbage-collection/",
      "https://fosiper.com/games/_logo/hyperspace-garbage-collection.png",
      "Recoge basura espacial a toda velocidad."
    ],
    [
      "Pacman Lite",
      "Arcade",
      "https://fosiper.com/games/pacman-lite/",
      "https://fosiper.com/games/_logo/pacman-lite.png",
      "Pacman web limpio y directo."
    ],
    [
      "The House",
      "Aventura",
      "https://fosiper.com/games/the-house/",
      "https://fosiper.com/games/_logo/the-house.png",
      "Explora una casa y resuelve su misterio."
    ],
    [
      "Dead Valley",
      "Supervivencia",
      "https://fosiper.com/games/dead-valley/",
      "https://fosiper.com/games/_logo/dead-valley.png",
      "Carretera, zombis y supervivencia."
    ],
    [
      "Classic Pool",
      "Arcade",
      "https://fosiper.com/games/classic-pool/",
      "https://fosiper.com/games/_logo/classic-pool.png",
      "Pool clasico con fisica web."
    ],
    [
      "Twisty Polyhedra",
      "Puzzle",
      "https://fosiper.com/games/twisty-polyhedra/",
      "https://fosiper.com/games/_logo/twisty-polyhedra.png",
      "Rota formas y resuelve patrones."
    ],
    [
      "Raging Gardens",
      "Accion",
      "https://fosiper.com/games/raging-gardens/",
      "https://fosiper.com/games/_logo/raging-gardens.png",
      "Defiende el jardin con un tono absurdo y divertido."
    ],
    [
      "Underrun",
      "Accion",
      "https://fosiper.com/games/underrun/index-debug.html",
      "https://fosiper.com/games/_logo/underrun.png",
      "Corre y lucha en un mundo cyberpunk."
    ],
    [
      "Snakisms",
      "Arcade",
      "https://fosiper.com/games/snakisms/",
      "https://fosiper.com/games/_logo/snakisms.png",
      "Snake con un giro filosofico inesperado."
    ],
    [
      "Hearts",
      "Cartas",
      "https://fosiper.com/games/html5-hearts/",
      "https://fosiper.com/games/_logo/html5-hearts.png",
      "Juego de cartas clasico para pensar jugadas."
    ],
    [
      "Eight Queens",
      "Puzzle",
      "https://fosiper.com/games/EightQueens/",
      "https://fosiper.com/games/_logo/EightQueens.png",
      "El clasico problema de las ocho reinas."
    ],
    [
      "Asteroids",
      "Arcade",
      "https://fosiper.com/games/html5-asteroids/",
      "https://fosiper.com/games/_logo/html5-asteroids.png",
      "Asteroids retro hecho para navegador."
    ],
    [
      "Missile Game",
      "Arcade",
      "https://fosiper.com/games/missile-game/",
      "https://fosiper.com/games/_logo/missile-game.png",
      "Esquiva paredes a toda velocidad."
    ],
    [
      "NS-Shaft",
      "Arcade",
      "https://fosiper.com/games/ns-shaft/",
      "https://fosiper.com/games/_logo/ns-shaft.png",
      "Desciende plataformas sin caer mal."
    ],
    [
      "Colorful Life",
      "Sandbox",
      "https://fosiper.com/games/colorful-life/",
      "https://fosiper.com/games/_logo/colorful-life.png",
      "Experimenta con vida celular y color en una simulacion hipnotica."
    ],
    [
      "Life",
      "Sandbox",
      "https://fosiper.com/games/life/",
      "https://fosiper.com/games/_logo/life.png",
      "Una version web del clasico Juego de la Vida de Conway."
    ],
    [
      "Javascript Piano",
      "Musica",
      "https://fosiper.com/games/javascript-piano/",
      "https://fosiper.com/games/_logo/javascript-piano.png",
      "Toca melodias al vuelo con un piano ligero y directo."
    ],
    [
      "Virtual Piano",
      "Musica",
      "https://fosiper.com/games/virtual-piano/",
      "https://fosiper.com/games/_logo/virtual-piano.png",
      "Una alternativa mas clasica para improvisar desde el navegador."
    ],
    [
      "Chordomatic",
      "Musica",
      "https://fosiper.com/games/chordomatic/app/chord-player.html",
      "https://fosiper.com/games/_logo/chordomatic.png",
      "Genera acordes y rasgueos con un enfoque musical mas jugueton."
    ],
    [
      "Attogram Chess",
      "Mesa",
      "https://fosiper.com/games/chess/",
      "https://fosiper.com/games/_logo/chess.png",
      "Ajedrez adicional para quien quiere otra interfaz y otro ritmo."
    ],
    [
      "Mah-jongg",
      "Puzzle",
      "https://fosiper.com/games/mah-jongg/",
      "https://fosiper.com/games/_logo/mah-jongg.png",
      "Otra variante de mahjong para ampliar la parte de puzzle tradicional."
    ]
  ]);

  var playpagerGames = buildGames("Playpager", [
    [
      "Ludo",
      "Mesa",
      "https://playpager.com/ludo/",
      "https://playpager.com/app-images/ludo/Ludo-300x300.jpg",
      "Lanza el dado y domina el tablero."
    ],
    [
      "Othello Reversi",
      "Mesa",
      "https://playpager.com/othello-reversi/",
      "https://playpager.com/app-images/1x1/Othello-Reversi-1x1-300.jpg",
      "Captura fichas y controla las esquinas."
    ],
    [
      "Chess",
      "Mesa",
      "https://playpager.com/easy-chess/",
      "https://playpager.com/app-images/1x1/chess-1x1-300.jpg",
      "Ajedrez online rapido y limpio."
    ],
    [
      "Checkers",
      "Mesa",
      "https://playpager.com/checkers-online/",
      "https://playpager.com/app-images/checkers/Checkers-1x1-300.jpg",
      "Movimiento simple, decisiones serias."
    ],
    [
      "Backgammon",
      "Mesa",
      "https://playpager.com/backgammon-online/",
      "https://playpager.com/app-images/1x1/Backgammon-Online-300px-1x1.jpg",
      "Riesgo, dados y estrategia de carrera."
    ],
    [
      "Nine Men's Morris",
      "Mesa",
      "https://playpager.com/mill-game/",
      "https://playpager.com/app-images/ninemenmorris/NineMenMorris-300-1x1.jpg",
      "Forma molinos y bloquea al rival."
    ],
    [
      "Dominoes",
      "Mesa",
      "https://playpager.com/domino-game/",
      "https://playpager.com/app-images/dominoes/dominoes-300-1x1.jpg",
      "Domino clasico de partida ligera."
    ],
    [
      "Battleship",
      "Mesa",
      "https://playpager.com/battleship/",
      "https://playpager.com/app-images/battleship/battleship-300-1x1.jpg",
      "Ubica la flota y dispara con cabeza."
    ],
    [
      "Snakes and Ladders",
      "Mesa",
      "https://playpager.com/snakes-ladders/",
      "https://playpager.com/app-images/ladders/snakes-and-ladders-300-1x1.jpg",
      "Sube por las escaleras y evita las serpientes."
    ],
    [
      "Find The Word",
      "Puzzle",
      "https://playpager.com/find-word-puzzle/",
      "https://playpager.com/app-images/word-puzzle/find-the-word-300.jpg",
      "Busca terminos ocultos contrarreloj."
    ],
    [
      "Mahjong",
      "Puzzle",
      "https://playpager.com/mahjong/",
      "https://playpager.com/app-images/mahjong/mahjong-300-1x1.jpg",
      "Empareja fichas y limpia el tablero."
    ],
    [
      "Sudoku",
      "Puzzle",
      "https://playpager.com/sudoku-online/",
      "https://playpager.com/app-images/sudoku/sudoku-300-1x1.jpg",
      "Numeros, logica y ritmo relajado."
    ],
    [
      "Baseball Titan",
      "Arcade",
      "https://playpager.com/baseball-titan/",
      "https://playpager.com/app-images/baseball/baseball-titan-300.jpg",
      "Golpea con timing y busca distancia."
    ],
    [
      "Falling Cubes",
      "Arcade",
      "https://playpager.com/falling-cubes/",
      "https://playpager.com/app-images/cubes/Cubes-300-1x1.jpg",
      "Acomoda piezas y resiste el caos."
    ],
    [
      "Pinball",
      "Arcade",
      "https://playpager.com/pinball-online/",
      "https://playpager.com/app-images/pinball/pinball-300-1x1.jpg",
      "Pinball web con rebotes muy rapidos."
    ],
    [
      "8 Ball Pool",
      "Arcade",
      "https://playpager.com/pool-billiards/",
      "https://playpager.com/app-images/8ball/8-ball-pool-300-1x1.jpg",
      "Tacos, angulos y control fino."
    ],
    [
      "Snake",
      "Arcade",
      "https://playpager.com/snake/",
      "https://playpager.com/app-images/snake/snake-300-1x1.jpg",
      "La serpiente clasica de siempre."
    ],
    [
      "Bubble Shooter",
      "Arcade",
      "https://playpager.com/the-sorcerer/",
      "https://playpager.com/app-images/BubbleShooter/bubble-shooter-300-1x1.jpg",
      "Apunta burbujas y limpia colores."
    ],
    [
      "Brick Breakout",
      "Arcade",
      "https://playpager.com/brick-breakout/",
      "https://playpager.com/app-images/breakout/breakout-300-1x1.jpg",
      "Rompe bloques y cuida cada rebote."
    ],
    [
      "Rummy",
      "Cartas",
      "https://playpager.com/rummy/",
      "https://playpager.com/app-images/rummy/rummy-300-1x1.jpg",
      "Forma escaleras y baja combinaciones."
    ],
    [
      "Blackjack",
      "Cartas",
      "https://playpager.com/blackjack-game/",
      "https://playpager.com/app-images/blackjack/blackjack-300-1x1.jpg",
      "Ve por 21 sin pasarte."
    ],
    [
      "Roulette",
      "Casino",
      "https://playpager.com/roulette/",
      "https://playpager.com/app-images/roulette/roulette-300.jpg",
      "Apuesta rapido y deja girar la rueda."
    ],
    [
      "Baccarat",
      "Casino",
      "https://playpager.com/baccarat/",
      "https://playpager.com/app-images/baccarat/baccarat-300.jpg",
      "Partidas cortas y ritmo elegante."
    ],
    [
      "Craps",
      "Casino",
      "https://playpager.com/craps/",
      "https://playpager.com/app-images/craps/craps-300.jpg",
      "Dados, nervios y decisiones instantaneas."
    ],
    [
      "Slots",
      "Casino",
      "https://playpager.com/free-slots-online/",
      "https://playpager.com/app-images/common/slots-300.jpg",
      "La tragaperras en formato web ligero."
    ],
    [
      "Red Dog",
      "Casino",
      "https://playpager.com/red-dog/",
      "https://playpager.com/app-images/reddog/red-dog-300.jpg",
      "Un juego de cartas rapido y directo."
    ],
    [
      "3-Card Poker",
      "Cartas",
      "https://playpager.com/poker/",
      "https://playpager.com/app-images/poker/3-card-poker-300-1x1.jpg",
      "Poker simple para partidas rapidas."
    ],
    [
      "Freecell Solitaire",
      "Solitario",
      "https://playpager.com/freecell-solitaire/",
      "https://playpager.com/app-images/freecell-solitaire/freecell-solitaire-300-1x1.jpg",
      "Ordena cartas con margen para pensar."
    ],
    [
      "Klondike Solitaire",
      "Solitario",
      "https://playpager.com/klondike-solitaire/",
      "https://playpager.com/app-images/klondike-solitaire/klondike-solitaire-300-1x1.jpg",
      "El solitario clasico de toda la vida."
    ],
    [
      "Spider Solitaire",
      "Solitario",
      "https://playpager.com/spider-solitaire/",
      "https://playpager.com/app-images/spider/spider-solitaire-300-1x1.jpg",
      "Mas columnas, mas estrategia."
    ],
    [
      "Pyramid Solitaire",
      "Solitario",
      "https://playpager.com/pyramide/",
      "https://playpager.com/app-images/pyramid/pyramid-solitaire-300-1x1.jpg",
      "Despeja la piramide sumando 13."
    ],
    [
      "Scorpion Solitaire",
      "Solitario",
      "https://playpager.com/scorpion/",
      "https://playpager.com/app-images/scorpion/scorpion-solitaire-300-1x1.jpg",
      "Version exigente para quien quiere reto."
    ],
    [
      "Tri Peaks Solitaire",
      "Solitario",
      "https://playpager.com/tri-peaks/",
      "https://playpager.com/app-images/tripeaks/tripeaks-solitaire-300-1x1.jpg",
      "Tres montanas de cartas por resolver."
    ],
    [
      "Golf Solitaire",
      "Solitario",
      "https://playpager.com/golf-solitaire/",
      "https://playpager.com/app-images/golf/golf-solitaire-300-1x1.jpg",
      "Cadena de cartas y ritmo agradable."
    ],
    [
      "Trivia Quiz",
      "Trivia",
      "https://playpager.com/quiz-trivia/",
      "https://playpager.com/quiz-trivia/images/1x1/quiz-trivia-1x1.jpg",
      "Preguntas rapidas para medir cultura general."
    ]
  ]);

  var pokiGames = buildGames("Poki", [
    [
      "Stickman Battle",
      "Accion",
      "https://poki.com/en/g/stickman-battle",
      "",
      "Combates rapidos con fisica ligera y ritmo de partida inmediata."
    ],
    [
      "Subway Surfers",
      "Runner",
      "https://poki.com/en/g/subway-surfers",
      "",
      "Uno de los runners mas famosos del mundo, perfecto para sesiones cortas."
    ],
    [
      "MR RACER - Car Racing",
      "Carreras",
      "https://poki.com/en/g/mr-racer-car-racing",
      "",
      "Velocidad arcade, trafico denso y carreras faciles de entrar."
    ],
    [
      "Combat Online 2",
      "Shooter",
      "https://poki.com/en/g/combat-online-2",
      "",
      "Disparos multijugador en primera persona para quien busca accion directa."
    ],
    [
      "Cricket World Cup",
      "Deportes",
      "https://poki.com/en/g/cricket-world-cup",
      "",
      "Version accesible y muy pulida de cricket arcade."
    ],
    [
      "Tag",
      "Arcade",
      "https://poki.com/en/g/tag",
      "",
      "Persigue, esquiva y cambia el ritmo en partidas sencillas y adictivas."
    ],
    [
      "Drift Boss",
      "Carreras",
      "https://poki.com/en/g/drift-boss",
      "",
      "Un toque para girar y otro para intentar no caer al vacio."
    ],
    [
      "Retro Bowl",
      "Deportes",
      "https://poki.com/en/g/retro-bowl",
      "",
      "Futbol americano retro con gestion ligera y muchisimo carisma."
    ],
    [
      "Stickman Hook",
      "Arcade",
      "https://poki.com/en/g/stickman-hook",
      "",
      "Balanceo rapido y control fino en uno de los hits mas consistentes de Poki."
    ],
    [
      "Monkey Mart",
      "Simulacion",
      "https://poki.com/en/g/monkey-mart",
      "",
      "Gestiona tu mercado y entra en un bucle de progreso muy satisfactorio."
    ],
    [
      "Blocky Blast Puzzle",
      "Puzzle",
      "https://poki.com/en/g/blocky-blast-puzzle",
      "",
      "Bloques, limpieza de lineas y decisiones rapidas con look actual."
    ],
    [
      "Level Devil",
      "Plataformas",
      "https://poki.com/en/g/level-devil",
      "",
      "Un plataformero troll que castiga la confianza con trampas muy creativas."
    ],
    [
      "Vortella's Dress Up",
      "Moda",
      "https://poki.com/en/g/vortellas-dress-up",
      "",
      "Moda, combinaciones y presentacion muy cuidada para partidas relajadas."
    ],
    [
      "SnapStyle Dress Up",
      "Moda",
      "https://poki.com/en/g/snapstyle-dress-up",
      "",
      "Otro juego visual fuerte para quienes disfrutan personalizar personajes."
    ],
    [
      "Moto X3M",
      "Carreras",
      "https://poki.com/en/g/moto-x3m",
      "",
      "Motos, saltos y trampas en una serie ya clasica del juego web."
    ],
    [
      "Beauty Salon",
      "Moda",
      "https://poki.com/en/g/beauty-salon",
      "",
      "Un juego casual con estetica pulida y acciones cortas."
    ],
    [
      "Brain Test: Tricky Puzzles",
      "Puzzle",
      "https://poki.com/en/g/brain-test-tricky-puzzles",
      "",
      "Acertijos tramposos pensados para sacarte una sonrisa."
    ],
    [
      "Drive Mad",
      "Carreras",
      "https://poki.com/en/g/drive-mad",
      "",
      "Fisica exagerada y niveles cortos que siempre piden una mas."
    ],
    [
      "Slice Master",
      "Arcade",
      "https://poki.com/en/g/slice-master",
      "",
      "Corta, rebota y mantente vivo en una experiencia de reflejos muy limpia."
    ],
    [
      "Neon Challenge Legends",
      "Arcade",
      "https://poki.com/en/g/neon-challenge-legends",
      "",
      "Neon, ritmo y microretos con energia visual fuerte."
    ],
    [
      "67 Game",
      "Puzzle",
      "https://poki.com/en/g/67-game",
      "",
      "Un juego de numeros rapido para quien quiere algo mental y distinto."
    ],
    [
      "Tunnel Rush",
      "Arcade",
      "https://poki.com/en/g/tunnel-rush",
      "",
      "Velocidad pura en tuneles psicodelicos que exigen mucha reaccion."
    ],
    [
      "Watermelon Drop",
      "Puzzle",
      "https://poki.com/en/g/watermelon-drop",
      "",
      "Combina frutas y busca la pieza grande en un loop muy viral."
    ],
    [
      "My Perfect Hotel",
      "Simulacion",
      "https://poki.com/en/g/my-perfect-hotel",
      "",
      "Gestion ligera con progreso constante y buen ritmo de recompensa."
    ],
    [
      "Flat Baseball",
      "Deportes",
      "https://poki.com/en/g/flat-baseball",
      "",
      "Golpea con timing limpio y apunta a marcas mas largas."
    ],
    [
      "Jumping Shell",
      "Plataformas",
      "https://poki.com/en/g/jumping-shell",
      "",
      "Un plataformas con una mecanica central muy buena y muy clara."
    ],
    [
      "Plonky",
      "Arcade",
      "https://poki.com/en/g/plonky",
      "",
      "Partidas cortas y simpaticas con movimientos precisos."
    ],
    [
      "Stunt Bike Extreme",
      "Carreras",
      "https://poki.com/en/g/stunt-bike-extreme",
      "",
      "Acrobacias sobre moto con pistas hechas para el caos divertido."
    ],
    [
      "Blacktop Police Chase",
      "Carreras",
      "https://poki.com/en/g/blacktop-police-chase",
      "",
      "Persecuciones y esquivas en una propuesta de conduccion mas agresiva."
    ],
    [
      "PolyTrack",
      "Carreras",
      "https://poki.com/en/g/polytrack",
      "",
      "Carreras limpias con estilo low poly y sensacion futurista."
    ],
    [
      "Cat Simulator",
      "Simulacion",
      "https://poki.com/en/g/cat-simulator",
      "",
      "Haz travesuras felinas en un sandbox ligero y simpatico."
    ],
    [
      "Bounce Ball",
      "Arcade",
      "https://poki.com/en/g/bounce-ball",
      "",
      "Mantener el ritmo del rebote es mas adictivo de lo que parece."
    ],
    [
      "Mr. Squarely",
      "Arcade",
      "https://poki.com/en/g/mr-squarely",
      "",
      "Accion compacta con personaje cuadrado y buen tempo arcade."
    ],
    [
      "Snow Riders",
      "Carreras",
      "https://poki.com/en/g/snow-riders",
      "",
      "Deslizate por nieve y mantente en control a toda velocidad."
    ],
    [
      "Jump Only",
      "Plataformas",
      "https://poki.com/en/g/jump-only",
      "",
      "Mecanica simple, dificultad exigente y mucha claridad visual."
    ],
    [
      "Fashion Legends",
      "Moda",
      "https://poki.com/en/g/fashion-legends",
      "",
      "Un juego visualmente fuerte para combinar looks con un tono mas actual."
    ],
    [
      "Indoor Soccer",
      "Deportes",
      "https://poki.com/en/g/indoor-soccer",
      "",
      "Partidos rapidos y buena sensacion arcade para jugar sin rodeos."
    ],
    [
      "Soccer Skills World Cup",
      "Deportes",
      "https://poki.com/en/g/soccer-skills-world-cup",
      "",
      "Control fluido y enfoque mas tecnico para quienes quieren futbol mas pulido."
    ],
    [
      "Snake vs Worms",
      "Arcade",
      "https://poki.com/en/g/snake-vs-worms",
      "",
      "Una variante de serpientes mucho mas competitiva y moderna."
    ],
    [
      "Happy Glass",
      "Puzzle",
      "https://poki.com/en/g/happy-glass",
      "",
      "Traza lineas con cabeza para llenar el vaso en niveles cortos y adictivos."
    ],
    [
      "Snake Vs Human",
      "Arcade",
      "https://poki.com/en/g/snake-vs-human",
      "",
      "Otra vuelta curiosa a la formula de snake con mas caos y persecucion."
    ],
    [
      "We Become What We Behold",
      "Narrativa",
      "https://poki.com/en/g/we-become-what-we-behold",
      "",
      "Una experiencia breve, inteligente y muy comentada por su idea central."
    ],
    [
      "War Master",
      "Accion",
      "https://poki.com/en/g/war-master",
      "",
      "Sube de nivel, recluta y avanza en un loop de accion y progreso."
    ],
    [
      "Harvest Simulator",
      "Simulacion",
      "https://poki.com/en/g/harvest-simulator",
      "",
      "Cosecha y optimiza rutas en una propuesta relajada pero pegajosa."
    ],
    [
      "Capitalist Bus Driver",
      "Simulacion",
      "https://poki.com/en/g/capitalist-bus-driver",
      "",
      "Gestion ligera con humor y un ritmo de mejora constante."
    ],
    [
      "Maze: Path of Light",
      "Puzzle",
      "https://poki.com/en/g/maze-path-of-light",
      "",
      "Recorre laberintos con una presentacion limpia y muy agradable."
    ],
    [
      "Fruit Ninja",
      "Arcade",
      "https://poki.com/en/g/fruit-ninja",
      "",
      "El clasico de cortar frutas sigue siendo muy eficaz para sesiones cortas."
    ],
    [
      "Murder",
      "Arcade",
      "https://poki.com/en/g/murder",
      "",
      "Traicion y reflejos en un juego corto que siempre provoca una revancha."
    ],
    [
      "Shenzhen Mahjong",
      "Puzzle",
      "https://poki.com/en/g/shenzhen-mahjong",
      "",
      "Mahjong con una presentacion actual y partidas muy comodas de seguir."
    ],
    [
      "Ragdoll Hit",
      "Accion",
      "https://poki.com/en/g/ragdoll-hit",
      "",
      "Golpes exagerados y fisica blanda en combates muy entretenidos."
    ],
    [
      "Temple Run 2",
      "Runner",
      "https://poki.com/en/g/temple-run-2",
      "",
      "Otro runner gigante del navegador con velocidad y obstaculos constantes."
    ],
    [
      "Hill Climb Racing Lite",
      "Carreras",
      "https://poki.com/en/g/hill-climb-racing-lite",
      "",
      "Subidas imposibles y control de inercia en un clasico del genero."
    ],
    [
      "Obby Roads",
      "Carreras",
      "https://poki.com/en/g/obby-roads",
      "",
      "Conduccion ligera con obstaculos y un tono visual muy internet."
    ],
    [
      "Glam Girl: Dress Up and Makeover",
      "Moda",
      "https://poki.com/en/g/glam-girl-dress-up-and-makeover",
      "",
      "Otra opcion fuerte del lado fashion con enfoque casual y vistoso."
    ],
    [
      "Who Is?",
      "Puzzle",
      "https://poki.com/en/g/who-is",
      "",
      "Acertijos cortos que mezclan deduccion, humor y lectura visual."
    ],
    [
      "Basketball Stars",
      "Deportes",
      "https://poki.com/en/g/basketball-stars",
      "",
      "Baloncesto arcade muy popular, ideal para duelos y partidas veloces."
    ],
    [
      "Pool Club",
      "Arcade",
      "https://poki.com/en/g/pool-club",
      "",
      "Billar mas refinado para quienes quieren una opcion extra de pool."
    ],
    [
      "Planet Destruction",
      "Arcade",
      "https://poki.com/en/g/planet-destruction",
      "",
      "Caos espacial y destruccion inmediata con un look muy llamativo."
    ],
    [
      "Marble Run 3D",
      "Arcade",
      "https://poki.com/en/g/marble-run-3d",
      "",
      "Mueve la canica con precision en pistas largas y muy hipnoticas."
    ],
    [
      "Count Control Legends",
      "Arcade",
      "https://poki.com/en/g/count-control-legends",
      "",
      "Multiplica unidades y busca el mejor camino con ritmo constante."
    ],
    [
      "Rocket Soccer Derby",
      "Carreras",
      "https://poki.com/en/g/rocket-soccer-derby",
      "",
      "Una mezcla de futbol y coches que entra muy facil."
    ],
    [
      "Football Legends",
      "Deportes",
      "https://poki.com/en/g/football-legends",
      "",
      "Duelo de futbol arcade muy conocido, rapido y perfecto para volver a jugar."
    ],
    [
      "Connect Puzzle",
      "Puzzle",
      "https://poki.com/en/g/connect-puzzle",
      "",
      "Conecta piezas y despeja el tablero en un loop simple y efectivo."
    ],
    [
      "Party Time",
      "Arcade",
      "https://poki.com/en/g/party-time",
      "",
      "Minijuegos cortos y dinamicos para descansar del ritmo mas exigente."
    ],
    [
      "Sweet Ball Sprint",
      "Runner",
      "https://poki.com/en/g/sweet-ball-sprint",
      "",
      "Runner colorido con energia casual y progreso facil de entender."
    ],
    [
      "Bullet Bros",
      "Accion",
      "https://poki.com/en/g/bullet-bros",
      "",
      "Tiros y movilidad en una propuesta moderna con buena sensacion de impacto."
    ],
    [
      "Urban Racer",
      "Carreras",
      "https://poki.com/en/g/urban-racer",
      "",
      "Carreras callejeras mas directas para quien quiere velocidad sin complicarse."
    ],
    [
      "Carnado Stunt Car",
      "Carreras",
      "https://poki.com/en/g/carnado-stunt-car",
      "",
      "Acrobacias, rampas y choques con un tono puramente arcade."
    ],
    [
      "Cryzen.io",
      "Shooter",
      "https://poki.com/en/g/cryzen-io",
      "",
      "Shooter online con look actual para ampliar la parte competitiva del catalogo."
    ],
    [
      "MineFun.io",
      "Sandbox",
      "https://poki.com/en/g/minefun-io",
      "",
      "Mundo abierto ligero con sabor a construccion y aventura social."
    ]
  ]);

  var crazyGames = buildGames("CrazyGames", [
    [
      "Zombie Derby: Blocky Roads",
      "Carreras",
      "https://www.crazygames.com/game/zombie-derby-blocky-roads",
      "",
      "Conduce, atropella zombis y sobrevive a rutas llenas de obstaculos."
    ],
    [
      "Drift King",
      "Carreras",
      "https://www.crazygames.com/game/drift-king-ntl",
      "",
      "Derrapes largos y sensacion arcade para quien disfruta controlar el giro."
    ],
    [
      "Bubbits",
      "Puzzle",
      "https://www.crazygames.com/game/bubbits",
      "",
      "Puzzle de burbujas con look moderno y ritmo agradable."
    ],
    [
      "SkillWarz",
      "Shooter",
      "https://www.crazygames.com/game/skillwarz",
      "",
      "Disparos online con una puesta al dia mucho mas moderna."
    ],
    [
      "WorldGuessr",
      "Trivia",
      "https://www.crazygames.com/game/worldguessr",
      "",
      "Adivina lugares y prueba tu intuicion geografica."
    ],
    [
      "Carrom Masti Challenges",
      "Mesa",
      "https://www.crazygames.com/game/carrom-masti-challenges",
      "",
      "Flicks precisos y tactica ligera en una mesa muy entretenida."
    ],
    [
      "Shell Shockers",
      "Shooter",
      "https://www.crazygames.com/game/shellshockersio",
      "",
      "Huevos armados, multijugador y un tono absurdo que engancha."
    ],
    [
      "Agar.io",
      "IO",
      "https://www.crazygames.com/game/agario",
      "",
      "Uno de los clasicos del genero io, simple y brutalmente competitivo."
    ],
    [
      "UNO Online",
      "Cartas",
      "https://www.crazygames.com/game/uno-online",
      "",
      "La formula de UNO llevada al navegador con partidas inmediatas."
    ],
    [
      "Geometry Dash Online",
      "Arcade",
      "https://www.crazygames.com/game/geometry-dash-online",
      "",
      "Saltos, ritmo y precision extrema en formato web."
    ],
    [
      "Moto X3M",
      "Carreras",
      "https://www.crazygames.com/game/moto-x3m",
      "",
      "Otra puerta directa a la serie Moto X3M desde CrazyGames."
    ],
    [
      "Smash Karts",
      "Carreras",
      "https://www.crazygames.com/game/smash-karts",
      "",
      "Karts con armas, caos online y partidas muy faciles de repetir."
    ],
    [
      "Hangman",
      "Palabras",
      "https://www.crazygames.com/game/hangman-zjo",
      "",
      "El clasico de adivinar palabras con interfaz moderna y rapida."
    ]
  ]);

  var featuredIds = {
    "original-2048-original": true,
    "original-hextris-official": true,
    "original-sandspiel": true,
    "q42-0h-h1": true,
    "q42-quento": true,
    "q42-duomoji": true,
    "neal-fun-infinite-craft": true,
    "neal-fun-the-password-game": true,
    "neal-fun-stimulation-clicker": true,
    "neal-fun-sandboxels": true,
    "doublespeak-a-dark-room": true,
    "fosiper-tower": true,
    "fosiper-hexgl": true,
    "fosiper-dead-valley": true,
    "poki-subway-surfers": true,
    "poki-retro-bowl": true,
    "poki-drive-mad": true,
    "poki-stickman-hook": true,
    "poki-tunnel-rush": true,
    "poki-basketball-stars": true,
    "poki-temple-run-2": true,
    "poki-football-legends": true,
    "poki-fruit-ninja": true,
    "crazygames-shell-shockers": true,
    "crazygames-smash-karts": true,
    "playpager-pinball": true,
    "playpager-bubble-shooter": true
  };

  var externalProviders = {
    Poki: true,
    CrazyGames: true
  };

  window.REAL_GAMES = officialGames
    .concat(q42Games)
    .concat(nealFunGames)
    .concat(doublespeakGames)
    .concat(fosiperGames)
    .concat(pokiGames)
    .concat(crazyGames)
    .concat(playpagerGames)
    .map(function (game, index) {
      return Object.assign({}, game, {
        number: index + 1,
        featured: Boolean(featuredIds[game.id]),
        launchMode: externalProviders[game.provider] ? "external" : "player"
      });
    });
})();
