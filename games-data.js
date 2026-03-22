(function () {
  function escapeSvgText(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function renderMotif(game) {
    var accent = game.accent;
    var accentSoft = game.accentSoft;

    switch (game.motif) {
      case "sky":
        return (
          '<circle cx="508" cy="108" r="58" fill="' +
          accentSoft +
          '" opacity="0.78" />' +
          '<rect x="92" y="246" width="420" height="18" rx="9" fill="' +
          accentSoft +
          '" opacity="0.26" />' +
          '<path d="M136 212L222 160L292 212L222 248Z" fill="' +
          accent +
          '" opacity="0.88" />' +
          '<path d="M198 178H246L270 212H170Z" fill="#111111" opacity="0.28" />'
        );
      case "orbit":
        return (
          '<circle cx="222" cy="196" r="88" stroke="' +
          accentSoft +
          '" stroke-width="18" opacity="0.42" />' +
          '<path d="M222 108A88 88 0 0 1 296 136" stroke="' +
          accent +
          '" stroke-width="18" stroke-linecap="round" />' +
          '<circle cx="307" cy="158" r="16" fill="' +
          accent +
          '" />' +
          '<circle cx="222" cy="196" r="26" fill="#f8efdf" opacity="0.92" />'
        );
      case "meteor":
        return (
          '<circle cx="154" cy="116" r="22" fill="' +
          accent +
          '" opacity="0.94" />' +
          '<path d="M132 138L80 196" stroke="' +
          accentSoft +
          '" stroke-width="12" stroke-linecap="round" opacity="0.48" />' +
          '<circle cx="280" cy="172" r="18" fill="' +
          accent +
          '" opacity="0.88" />' +
          '<path d="M262 190L214 246" stroke="' +
          accentSoft +
          '" stroke-width="10" stroke-linecap="round" opacity="0.48" />' +
          '<circle cx="366" cy="106" r="26" fill="#f8efdf" opacity="0.16" />'
        );
      case "cactus":
        return (
          '<rect x="104" y="214" width="26" height="94" rx="12" fill="' +
          accent +
          '" opacity="0.92" />' +
          '<rect x="90" y="236" width="18" height="42" rx="9" fill="' +
          accent +
          '" opacity="0.86" />' +
          '<rect x="126" y="228" width="18" height="44" rx="9" fill="' +
          accent +
          '" opacity="0.86" />' +
          '<path d="M208 220L266 172L322 220L266 270Z" fill="' +
          accentSoft +
          '" opacity="0.86" />' +
          '<path d="M226 220H306" stroke="#0b0706" stroke-width="10" stroke-linecap="round" opacity="0.22" />'
        );
      case "pulse":
        return (
          '<path d="M84 226H136L162 178L196 262L228 142L262 226H316L348 188L382 226H432" stroke="' +
          accent +
          '" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />' +
          '<circle cx="228" cy="142" r="18" fill="' +
          accentSoft +
          '" opacity="0.88" />'
        );
      case "catch":
        return (
          '<path d="M122 272H258L236 320H144Z" fill="' +
          accentSoft +
          '" opacity="0.8" />' +
          '<path d="M154 102L166 136L202 136L172 158L184 194L154 172L124 194L136 158L106 136L142 136Z" fill="' +
          accent +
          '" />' +
          '<circle cx="270" cy="146" r="18" fill="' +
          accent +
          '" opacity="0.76" />'
        );
      case "breaker":
        return (
          '<rect x="108" y="92" width="78" height="34" rx="12" fill="' +
          accent +
          '" opacity="0.92" />' +
          '<rect x="198" y="92" width="78" height="34" rx="12" fill="' +
          accentSoft +
          '" opacity="0.84" />' +
          '<rect x="288" y="92" width="78" height="34" rx="12" fill="' +
          accent +
          '" opacity="0.82" />' +
          '<rect x="378" y="92" width="78" height="34" rx="12" fill="' +
          accentSoft +
          '" opacity="0.78" />' +
          '<rect x="192" y="278" width="124" height="20" rx="10" fill="#f8efdf" opacity="0.88" />' +
          '<circle cx="344" cy="230" r="16" fill="' +
          accent +
          '" />'
        );
      case "lane":
        return (
          '<path d="M156 92V312" stroke="#f8efdf" stroke-width="6" stroke-dasharray="16 16" opacity="0.3" />' +
          '<path d="M276 92V312" stroke="#f8efdf" stroke-width="6" stroke-dasharray="16 16" opacity="0.3" />' +
          '<rect x="110" y="208" width="72" height="110" rx="22" fill="' +
          accent +
          '" opacity="0.88" />' +
          '<rect x="242" y="118" width="72" height="110" rx="22" fill="' +
          accentSoft +
          '" opacity="0.76" />'
        );
      case "memory":
        return (
          '<rect x="102" y="118" width="112" height="112" rx="22" fill="' +
          accent +
          '" opacity="0.92" />' +
          '<rect x="230" y="118" width="112" height="112" rx="22" fill="' +
          accentSoft +
          '" opacity="0.82" />' +
          '<rect x="102" y="246" width="112" height="112" rx="22" fill="#f8efdf" opacity="0.18" />' +
          '<rect x="230" y="246" width="112" height="112" rx="22" fill="' +
          accent +
          '" opacity="0.48" />'
        );
      case "target":
        return (
          '<circle cx="212" cy="198" r="84" stroke="' +
          accentSoft +
          '" stroke-width="14" opacity="0.46" />' +
          '<circle cx="212" cy="198" r="44" stroke="' +
          accent +
          '" stroke-width="14" opacity="0.92" />' +
          '<circle cx="212" cy="198" r="12" fill="' +
          accent +
          '" />' +
          '<path d="M212 82V132M212 264V314M96 198H146M278 198H328" stroke="#f8efdf" stroke-width="12" stroke-linecap="round" opacity="0.58" />'
        );
      default:
        return (
          '<circle cx="182" cy="180" r="78" fill="' +
          accent +
          '" opacity="0.28" />' +
          '<circle cx="228" cy="180" r="56" fill="' +
          accentSoft +
          '" opacity="0.22" />'
        );
    }
  }

  function createGameThumbnail(game) {
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" role="img" aria-label="' +
      escapeSvgText(game.title) +
      '">' +
      '<defs>' +
      '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#241814" />' +
      '<stop offset="100%" stop-color="#120c0a" />' +
      "</linearGradient>" +
      '<linearGradient id="shine" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' +
      game.accentSoft +
      '" stop-opacity="0.36" />' +
      '<stop offset="100%" stop-color="' +
      game.accent +
      '" stop-opacity="0.08" />' +
      "</linearGradient>" +
      "</defs>" +
      '<rect width="640" height="400" rx="34" fill="url(#bg)" />' +
      '<rect x="18" y="18" width="604" height="364" rx="28" fill="url(#shine)" opacity="0.52" />' +
      '<rect x="18" y="18" width="604" height="364" rx="28" stroke="rgba(255,243,224,0.16)" fill="none" />' +
      '<rect x="68" y="60" width="332" height="246" rx="26" fill="rgba(255,255,255,0.04)" stroke="rgba(255,243,224,0.12)" />' +
      renderMotif(game) +
      '<rect x="432" y="72" width="136" height="32" rx="16" fill="rgba(255,255,255,0.06)" stroke="rgba(255,243,224,0.12)" />' +
      '<text x="500" y="93" text-anchor="middle" font-family="Bahnschrift Condensed, Arial Narrow, sans-serif" font-size="18" fill="#f7cf8f" letter-spacing="2.2">' +
      escapeSvgText(game.category.toUpperCase()) +
      "</text>" +
      '<text x="432" y="168" font-family="Bahnschrift Condensed, Arial Narrow, sans-serif" font-size="44" fill="#f8efdf" letter-spacing="1.2">' +
      escapeSvgText(game.title) +
      "</text>" +
      '<text x="432" y="214" font-family="Trebuchet MS, Segoe UI, sans-serif" font-size="20" fill="#cebca5">' +
      escapeSvgText(game.tagline) +
      "</text>" +
      '<rect x="432" y="262" width="120" height="40" rx="20" fill="' +
      game.accent +
      '" opacity="0.92" />' +
      '<text x="492" y="287" text-anchor="middle" font-family="Bahnschrift Condensed, Arial Narrow, sans-serif" font-size="22" fill="#0b0706" letter-spacing="1.2">JUGAR</text>' +
      "</svg>";

    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  var catalog = [
    {
      slug: "sky-drift",
      title: "Sky Drift",
      category: "Dodge",
      tagline: "Desliza la nave y evita la tormenta.",
      description:
        "Un reto de reflejos en el que debes mover una nave de lado a lado para sobrevivir a una lluvia de trafico y meteoros cada vez mas rapida.",
      controls: "Izquierda / Derecha o A / D",
      goal: "Aguantar el mayor tiempo posible sin chocar.",
      tone: "Ideal para sesiones cortas y tensas.",
      motif: "sky",
      accent: "#7ae8c6",
      accentSoft: "#f7cf8f"
    },
    {
      slug: "orbit-tap",
      title: "Orbit Tap",
      category: "Timing",
      tagline: "Pulsa justo cuando el pulso entra en zona.",
      description:
        "Una prueba de precision en la que debes activar el pulso cuando la orbita cruza el arco iluminado. Cada acierto aumenta la velocidad.",
      controls: "Click, tap o espacio",
      goal: "Encadenar aciertos sin gastar tus vidas.",
      tone: "Rapido, limpio y muy facil de entender.",
      motif: "orbit",
      accent: "#f7cf8f",
      accentSoft: "#9cc7ff"
    },
    {
      slug: "meteor-dodge",
      title: "Meteor Dodge",
      category: "Arcade",
      tagline: "Muevete en todas direcciones y sobrevive.",
      description:
        "Controla un piloto en una zona cerrada mientras caen meteoros con trayectorias mixtas. El espacio de maniobra se reduce a medida que sube el ritmo.",
      controls: "WASD o flechas",
      goal: "Evitar impactos y alargar la supervivencia.",
      tone: "Mas libre que un runner, pero igual de intenso.",
      motif: "meteor",
      accent: "#ff9a7a",
      accentSoft: "#f7cf8f"
    },
    {
      slug: "cactus-blitz",
      title: "Cactus Blitz",
      category: "Action",
      tagline: "Dispara a tiempo antes de que entren al carril.",
      description:
        "Una variante de accion lateral en la que un caudal de cactus avanza desde la derecha. Debes reaccionar con disparos rapidos para mantener libre la linea.",
      controls: "Espacio o F para disparar",
      goal: "Destruir cactus y defender tu posicion.",
      tone: "Mantiene el ADN desertico del sitio con una capa de ataque.",
      motif: "cactus",
      accent: "#9df0a4",
      accentSoft: "#f7cf8f"
    },
    {
      slug: "pulse-runner",
      title: "Pulse Runner",
      category: "Runner",
      tagline: "Salta bloques en una pista de impulsos.",
      description:
        "Un micro runner independiente que se apoya en un ritmo mas luminoso. Solo necesitas medir bien el salto y resistir mientras la velocidad se acelera.",
      controls: "Espacio, W o flecha arriba",
      goal: "Superar la mayor distancia sin golpear obstaculos.",
      tone: "Familiar para quien ya disfruto No Signal Run.",
      motif: "pulse",
      accent: "#7fe6ff",
      accentSoft: "#f7cf8f"
    },
    {
      slug: "solar-catch",
      title: "Solar Catch",
      category: "Catch",
      tagline: "Recoge luz y evita residuos oscuros.",
      description:
        "Desplaza una cesta por la base del escenario para atrapar estrellas utiles y esquivar restos peligrosos. La presion aumenta con cada ola.",
      controls: "Izquierda / Derecha o A / D",
      goal: "Sumar puntos antes de quedarte sin vidas.",
      tone: "Mas amable al inicio, pero muy exigente despues.",
      motif: "catch",
      accent: "#f8d86a",
      accentSoft: "#f7cf8f"
    },
    {
      slug: "neon-breaker",
      title: "Neon Breaker",
      category: "Paddle",
      tagline: "Rompe bloques y cuida cada rebote.",
      description:
        "Una reinterpretacion minimalista del clasico brick breaker, con rebotes marcados, rondas cortas y un ritmo visual coherente con la paleta del sitio.",
      controls: "Izquierda / Derecha o mouse",
      goal: "Mantener la bola viva y limpiar bloques.",
      tone: "Perfecto para alternar con el runner principal.",
      motif: "breaker",
      accent: "#ff8dd1",
      accentSoft: "#f7cf8f"
    },
    {
      slug: "lane-shift",
      title: "Lane Shift",
      category: "Lane",
      tagline: "Cambia de carril y abre paso en segundos.",
      description:
        "Un arcade de tres carriles donde lo importante es leer el patron y moverte justo a tiempo. La simplicidad es parte del reto.",
      controls: "Izquierda / Derecha o A / D",
      goal: "Esquivar el trafico y multiplicar la puntuacion.",
      tone: "Muy accesible en movil y con teclado.",
      motif: "lane",
      accent: "#f7a37b",
      accentSoft: "#b8f0c8"
    },
    {
      slug: "signal-memory",
      title: "Signal Memory",
      category: "Memory",
      tagline: "Recuerda la secuencia y repitela sin fallar.",
      description:
        "Cuatro paneles, una secuencia creciente y una sola tarea: observar con calma y responder con precision. Cada ronda sube un paso mas.",
      controls: "Mouse, tap o teclas 1 a 4",
      goal: "Llegar lo mas lejos posible antes de equivocarte.",
      tone: "Mas mental que fisico, pero igual de adictivo.",
      motif: "memory",
      accent: "#8fe1ff",
      accentSoft: "#f7cf8f"
    },
    {
      slug: "target-burst",
      title: "Target Burst",
      category: "Aim",
      tagline: "Pulsa objetivos fugaces antes de que desaparezcan.",
      description:
        "Una prueba directa de punteria y velocidad. Los objetivos aparecen en distintas zonas y cada segundo cuenta para sostener un combo alto.",
      controls: "Mouse o tap",
      goal: "Acierta la mayor cantidad posible en el tiempo limite.",
      tone: "Breve, inmediato y perfecto para retar reflejos.",
      motif: "target",
      accent: "#ffb36e",
      accentSoft: "#90f0cf"
    }
  ];

  window.EXTRA_GAMES = catalog.map(function (game, index) {
    return Object.assign({}, game, {
      number: index + 1,
      thumbnail: createGameThumbnail(game)
    });
  });

  window.createGameThumbnail = createGameThumbnail;
})();
