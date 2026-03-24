(function () {
  "use strict";

  var shell = document.querySelector(".page-shell");
  var footer = document.querySelector(".site-footer");
  var storageKey = "nsr-site-language";
  var defaultLanguage = "es";
  var activeLanguage = defaultLanguage;
  var textBases = new WeakMap();
  var placeholderBases = new WeakMap();
  var isApplying = false;
  var ui = null;

  if (!shell || !footer) {
    return;
  }

  var LANGUAGES = [
    { code: "es", label: "Español" },
    { code: "en", label: "English" },
    { code: "fr", label: "Français" },
    { code: "pt", label: "Português" }
  ];

  var UI_COPY = {
    es: {
      eyebrow: "Idioma",
      title: "Traductor propio del sitio",
      intro:
        "Cambia entre español, ingles, frances y portugues con una traduccion interna del contenido visible del sitio, sin depender de Google ni de servicios externos.",
      cardTitle: "Selecciona tu idioma",
      cardText:
        "El traductor aplica una capa manual sobre la interfaz, el contenido editorial y los mensajes principales del sitio, manteniendo intacto el juego y sus scripts.",
      selectLabel: "Idioma disponible",
      apply: "Aplicar idioma",
      reset: "Volver al original",
      sideTitle: "Que se mantiene igual",
      sideText:
        "El runner principal, el canvas, la logica del juego y el catalogo siguen funcionando igual. Solo cambia el idioma del contenido visible y de los mensajes mas importantes.",
      statusDefault: "El sitio esta usando su idioma original.",
      statusApplied: "El idioma del sitio se actualizo correctamente.",
      statusReset: "El sitio volvio a su idioma original.",
      statusMissing: "Elige uno de los cuatro idiomas disponibles.",
      statusUnavailable: "Ese idioma todavia no tiene traduccion disponible."
    },
    en: {
      eyebrow: "Language",
      title: "Built-in site translator",
      intro:
        "Switch between Spanish, English, French, and Portuguese with an internal translation layer for the visible site content, without depending on Google or external services.",
      cardTitle: "Choose your language",
      cardText:
        "This translator applies a manual layer to the interface, editorial content, and the main site messages while keeping the game and its scripts untouched.",
      selectLabel: "Available language",
      apply: "Apply language",
      reset: "Back to original",
      sideTitle: "What stays the same",
      sideText:
        "The main runner, the canvas, the game logic, and the catalog keep working the same way. Only the visible content and the most important messages change language.",
      statusDefault: "The site is using its original language.",
      statusApplied: "The site language was updated successfully.",
      statusReset: "The site returned to its original language.",
      statusMissing: "Choose one of the four available languages.",
      statusUnavailable: "That language is not available yet."
    },
    fr: {
      eyebrow: "Langue",
      title: "Traducteur intégré du site",
      intro:
        "Passe de l'espagnol à l'anglais, au français ou au portugais grâce à une traduction interne du contenu visible du site, sans dépendre de Google ni de services externes.",
      cardTitle: "Choisissez votre langue",
      cardText:
        "Ce traducteur applique une couche manuelle à l'interface, au contenu éditorial et aux principaux messages du site, tout en gardant le jeu et ses scripts intacts.",
      selectLabel: "Langue disponible",
      apply: "Appliquer la langue",
      reset: "Revenir à l'original",
      sideTitle: "Ce qui reste identique",
      sideText:
        "Le runner principal, le canvas, la logique du jeu et le catalogue continuent de fonctionner de la même manière. Seule la langue du contenu visible et des messages principaux change.",
      statusDefault: "Le site utilise sa langue d'origine.",
      statusApplied: "La langue du site a été mise à jour avec succès.",
      statusReset: "Le site est revenu à sa langue d'origine.",
      statusMissing: "Choisissez l'une des quatre langues disponibles.",
      statusUnavailable: "Cette langue n'est pas encore disponible."
    },
    pt: {
      eyebrow: "Idioma",
      title: "Tradutor próprio do site",
      intro:
        "Alterne entre espanhol, ingles, frances e portugues com uma traducao interna do conteudo visivel do site, sem depender do Google nem de servicos externos.",
      cardTitle: "Escolha seu idioma",
      cardText:
        "Este tradutor aplica uma camada manual sobre a interface, o conteudo editorial e as principais mensagens do site, mantendo o jogo e seus scripts intactos.",
      selectLabel: "Idioma disponivel",
      apply: "Aplicar idioma",
      reset: "Voltar ao original",
      sideTitle: "O que continua igual",
      sideText:
        "O runner principal, o canvas, a logica do jogo e o catalogo continuam funcionando da mesma forma. So muda o idioma do conteudo visivel e das mensagens principais.",
      statusDefault: "O site esta usando seu idioma original.",
      statusApplied: "O idioma do site foi atualizado com sucesso.",
      statusReset: "O site voltou ao idioma original.",
      statusMissing: "Escolha um dos quatro idiomas disponiveis.",
      statusUnavailable: "Esse idioma ainda nao esta disponivel."
    }
  };

  var TEXTS = {
    en: {
      "Inicio": "Home",
      "Jugar": "Play",
      "Juego principal": "Main game",
      "Catalogo": "Catalog",
      "Catalogo completo": "Full catalog",
      "Sobre el sitio": "About the site",
      "Sobre nosotros": "About us",
      "Contacto": "Contact",
      "Privacidad": "Privacy",
      "Politica de privacidad": "Privacy policy",
      "Terminos": "Terms",
      "Terminos de uso": "Terms of use",
      "Volver al juego": "Back to the game",
      "Volver a destacados": "Back to featured",
      "Volver al catalogo": "Back to catalog",
      "Jugar aqui": "Play here",
      "Ver mas juegos": "See more games",
      "Descargar app": "Download app",
      "Jugar ahora": "Play now",
      "Conocer el proyecto": "Learn about the project",
      "Explorar": "Explore",
      "Informacion": "Information",
      "Preguntas frecuentes": "Frequently asked questions",
      "Runner web inspirado en el icono offline": "Web runner inspired by the offline icon",
      "Juego runner para navegador": "Browser runner game",
      "Offline icon, rebuilt with intention": "Offline icon, rebuilt with intention",
      "Canvas + JS nativo": "Native canvas + JS",
      "Desktop y touch controls": "Desktop and touch controls",
      "Sin frameworks ni dependencias": "No frameworks or dependencies",
      "Build Status": "Build status",
      "Offline Ready": "Offline ready",
      "Professional UI": "Professional UI",
      "Touch Friendly": "Touch friendly",
      "Pure HTML CSS JS": "Pure HTML CSS JS",
      "Canvas Gameplay": "Canvas gameplay",
      "Score Tracking": "Score tracking",
      "Informacion Clara": "Clear information",
      "Responsive Layout": "Responsive layout",
      "Playable stage": "Playable stage",
      "Score": "Score",
      "Best": "Best",
      "Presiona espacio para empezar": "Press space to start",
      "Iniciar": "Start",
      "Pausar": "Pause",
      "Reiniciar": "Restart",
      "Otra ronda": "Another run",
      "Saltar": "Jump",
      "Agacharse": "Duck",
      "Espada": "Sword",
      "Pausa": "Pause",
      "ESCUDO": "SHIELD",
      "PROX ESCUDO": "NEXT SHIELD",
      "SWORD ON": "SWORD ON",
      "SWORD OFF": "SWORD OFF",
      "Controles": "Controls",
      "Telemetria": "Telemetry",
      "Proyecto": "Project",
      "Estado": "Status",
      "Ritmo": "Pace",
      "Distancia": "Distance",
      "Escudo": "Shield",
      "Proximo": "Next",
      "Esperando salida": "Awaiting start",
      "Inactivo": "Inactive",
      "Guardada": "Stored",
      "Equipada": "Equipped",
      "Como jugar": "How to play",
      "Caracteristicas del juego": "Game features",
      "Ver guia": "See guide",
      "Buscar juego": "Search game",
      "Fuente": "Source",
      "Categoria": "Category",
      "Todos": "All",
      "Todas": "All",
      "Cargando catalogo...": "Loading catalog...",
      "Cargar mas juegos": "Load more games",
      "Llegaste al final": "You reached the end",
      "No se encontraron juegos": "No games found",
      "Jugador": "Player",
      "Cargando juego...": "Loading game...",
      "Abrir juego": "Open game",
      "Abrir juego oficial": "Open official game",
      "Abrir oficial": "Open official site",
      "Abrir sitio oficial": "Open official site",
      "Requiere WebGL 2": "Requires WebGL 2",
      "Ver juegos compatibles": "See compatible games",
      "Este titulo puede necesitar WebGL 2 en este navegador.": "This title may require WebGL 2 in this browser.",
      "WebGL 2 esta disponible en este navegador. Los juegos 3D del catalogo pueden intentar abrirse con normalidad.": "WebGL 2 is available in this browser. The 3D games in the catalog can try to open normally.",
      "Este navegador no reporta soporte WebGL 2. El catalogo sigue completo, pero algunos juegos 3D pueden no iniciar en este equipo.": "This browser does not report WebGL 2 support. The catalog stays complete, but some 3D games may not start on this device.",
      "Abrir en nueva pestana": "Open in a new tab",
      "Acciones": "Actions",
      "Detalles": "Details",
      "Ficha": "Overview",
      "Informacion rapida": "Quick information",
      "Continuar explorando": "Keep exploring",
      "Arcade extra": "Extra arcade",
      "Cargando juego adicional...": "Loading extra game...",
      "Vista previa": "Preview",
      "Objetivo": "Goal",
      "Siguiente paso": "Next step",
      "App instalada": "App installed",
      "Ready": "Ready",
      "Running": "Running",
      "Paused": "Paused",
      "Crashed": "Crashed",
      "Partida en curso": "Run in progress",
      "Pausa tactica": "Tactical pause",
      "Impacto detectado": "Impact detected",
      "Escudo inmortal activo": "Immortal shield active",
      "Continuar": "Continue",
      "Juego en pausa": "Game paused"
    },
    fr: {
      "Inicio": "Accueil",
      "Jugar": "Jouer",
      "Juego principal": "Jeu principal",
      "Catalogo": "Catalogue",
      "Catalogo completo": "Catalogue complet",
      "Sobre el sitio": "À propos du site",
      "Sobre nosotros": "À propos de nous",
      "Contacto": "Contact",
      "Privacidad": "Confidentialité",
      "Politica de privacidad": "Politique de confidentialité",
      "Terminos": "Conditions",
      "Terminos de uso": "Conditions d'utilisation",
      "Volver al juego": "Retour au jeu",
      "Volver a destacados": "Retour aux vedettes",
      "Volver al catalogo": "Retour au catalogue",
      "Jugar aqui": "Jouer ici",
      "Ver mas juegos": "Voir plus de jeux",
      "Descargar app": "Télécharger l'app",
      "Jugar ahora": "Jouer maintenant",
      "Conocer el proyecto": "Découvrir le projet",
      "Explorar": "Explorer",
      "Informacion": "Informations",
      "Preguntas frecuentes": "Questions fréquentes",
      "Runner web inspirado en el icono offline": "Runner web inspiré de l'icône hors ligne",
      "Juego runner para navegador": "Jeu runner pour navigateur",
      "Offline icon, rebuilt with intention": "Icône hors ligne repensée avec intention",
      "Canvas + JS nativo": "Canvas + JS natif",
      "Desktop y touch controls": "Desktop et commandes tactiles",
      "Sin frameworks ni dependencias": "Sans framework ni dépendances",
      "Build Status": "État du build",
      "Offline Ready": "Prêt hors ligne",
      "Professional UI": "Interface professionnelle",
      "Touch Friendly": "Adapté au tactile",
      "Pure HTML CSS JS": "HTML CSS JS pur",
      "Canvas Gameplay": "Gameplay sur canvas",
      "Score Tracking": "Suivi du score",
      "Informacion Clara": "Information claire",
      "Responsive Layout": "Mise en page responsive",
      "Playable stage": "Zone jouable",
      "Score": "Score",
      "Best": "Meilleur",
      "Presiona espacio para empezar": "Appuie sur espace pour commencer",
      "Iniciar": "Démarrer",
      "Pausar": "Pause",
      "Reiniciar": "Redémarrer",
      "Otra ronda": "Une autre manche",
      "Saltar": "Sauter",
      "Agacharse": "Se baisser",
      "Espada": "Épée",
      "Pausa": "Pause",
      "ESCUDO": "BOUCLIER",
      "PROX ESCUDO": "PROCHAIN BOUCLIER",
      "SWORD ON": "ÉPÉE ACTIVE",
      "SWORD OFF": "ÉPÉE INACTIVE",
      "Controles": "Commandes",
      "Telemetria": "Télémétrie",
      "Proyecto": "Projet",
      "Estado": "État",
      "Ritmo": "Rythme",
      "Distancia": "Distance",
      "Escudo": "Bouclier",
      "Proximo": "Suivant",
      "Esperando salida": "En attente du départ",
      "Inactivo": "Inactif",
      "Guardada": "Rangée",
      "Equipada": "Équipée",
      "Como jugar": "Comment jouer",
      "Caracteristicas del juego": "Caractéristiques du jeu",
      "Ver guia": "Voir le guide",
      "Buscar juego": "Rechercher un jeu",
      "Fuente": "Source",
      "Categoria": "Catégorie",
      "Todos": "Tous",
      "Todas": "Toutes",
      "Cargando catalogo...": "Chargement du catalogue...",
      "Cargar mas juegos": "Charger plus de jeux",
      "Llegaste al final": "Vous êtes arrivé à la fin",
      "No se encontraron juegos": "Aucun jeu trouvé",
      "Jugador": "Joueur",
      "Cargando juego...": "Chargement du jeu...",
      "Abrir juego": "Ouvrir le jeu",
      "Abrir juego oficial": "Ouvrir le jeu officiel",
      "Abrir oficial": "Ouvrir le site officiel",
      "Abrir sitio oficial": "Ouvrir le site officiel",
      "Requiere WebGL 2": "WebGL 2 requis",
      "Ver juegos compatibles": "Voir les jeux compatibles",
      "Este titulo puede necesitar WebGL 2 en este navegador.": "Ce titre peut necessiter WebGL 2 dans ce navigateur.",
      "WebGL 2 esta disponible en este navegador. Los juegos 3D del catalogo pueden intentar abrirse con normalidad.": "WebGL 2 est disponible dans ce navigateur. Les jeux 3D du catalogue peuvent essayer de s'ouvrir normalement.",
      "Este navegador no reporta soporte WebGL 2. El catalogo sigue completo, pero algunos juegos 3D pueden no iniciar en este equipo.": "Ce navigateur ne signale pas de prise en charge WebGL 2. Le catalogue reste complet, mais certains jeux 3D peuvent ne pas demarrer sur cet appareil.",
      "Abrir en nueva pestana": "Ouvrir dans un nouvel onglet",
      "Acciones": "Actions",
      "Detalles": "Détails",
      "Ficha": "Fiche",
      "Informacion rapida": "Informations rapides",
      "Continuar explorando": "Continuer à explorer",
      "Arcade extra": "Arcade supplémentaire",
      "Cargando juego adicional...": "Chargement du jeu supplémentaire...",
      "Vista previa": "Aperçu",
      "Objetivo": "Objectif",
      "Siguiente paso": "Prochaine étape",
      "App instalada": "App installée",
      "Ready": "Prêt",
      "Running": "En cours",
      "Paused": "En pause",
      "Crashed": "Crash",
      "Partida en curso": "Partie en cours",
      "Pausa tactica": "Pause tactique",
      "Impacto detectado": "Impact détecté",
      "Escudo inmortal activo": "Bouclier immortel actif",
      "Continuar": "Continuer",
      "Juego en pausa": "Jeu en pause"
    },
    pt: {
      "Inicio": "Início",
      "Jugar": "Jogar",
      "Juego principal": "Jogo principal",
      "Catalogo": "Catálogo",
      "Catalogo completo": "Catálogo completo",
      "Sobre el sitio": "Sobre o site",
      "Sobre nosotros": "Sobre nós",
      "Contacto": "Contato",
      "Privacidad": "Privacidade",
      "Politica de privacidad": "Política de privacidade",
      "Terminos": "Termos",
      "Terminos de uso": "Termos de uso",
      "Volver al juego": "Voltar ao jogo",
      "Volver a destacados": "Voltar aos destaques",
      "Volver al catalogo": "Voltar ao catálogo",
      "Jugar aqui": "Jogar aqui",
      "Ver mas juegos": "Ver mais jogos",
      "Descargar app": "Baixar app",
      "Jugar ahora": "Jogar agora",
      "Conocer el proyecto": "Conhecer o projeto",
      "Explorar": "Explorar",
      "Informacion": "Informação",
      "Preguntas frecuentes": "Perguntas frequentes",
      "Runner web inspirado en el icono offline": "Runner web inspirado no ícone offline",
      "Juego runner para navegador": "Jogo runner para navegador",
      "Offline icon, rebuilt with intention": "Ícone offline reconstruído com intenção",
      "Canvas + JS nativo": "Canvas + JS nativo",
      "Desktop y touch controls": "Controles para desktop e toque",
      "Sin frameworks ni dependencias": "Sem frameworks nem dependências",
      "Build Status": "Status da build",
      "Offline Ready": "Pronto para offline",
      "Professional UI": "Interface profissional",
      "Touch Friendly": "Compatível com toque",
      "Pure HTML CSS JS": "HTML CSS JS puro",
      "Canvas Gameplay": "Gameplay em canvas",
      "Score Tracking": "Acompanhamento de pontuação",
      "Informacion Clara": "Informação clara",
      "Responsive Layout": "Layout responsivo",
      "Playable stage": "Área jogável",
      "Score": "Pontuação",
      "Best": "Melhor",
      "Presiona espacio para empezar": "Pressione espaço para começar",
      "Iniciar": "Iniciar",
      "Pausar": "Pausar",
      "Reiniciar": "Reiniciar",
      "Otra ronda": "Outra rodada",
      "Saltar": "Pular",
      "Agacharse": "Abaixar",
      "Espada": "Espada",
      "Pausa": "Pausa",
      "ESCUDO": "ESCUDO",
      "PROX ESCUDO": "PROX ESCUDO",
      "SWORD ON": "ESPADA ATIVA",
      "SWORD OFF": "ESPADA INATIVA",
      "Controles": "Controles",
      "Telemetria": "Telemetria",
      "Proyecto": "Projeto",
      "Estado": "Estado",
      "Ritmo": "Ritmo",
      "Distancia": "Distância",
      "Escudo": "Escudo",
      "Proximo": "Próximo",
      "Esperando salida": "Esperando a largada",
      "Inactivo": "Inativo",
      "Guardada": "Guardada",
      "Equipada": "Equipada",
      "Como jugar": "Como jogar",
      "Caracteristicas del juego": "Características do jogo",
      "Ver guia": "Ver guia",
      "Buscar juego": "Buscar jogo",
      "Fuente": "Fonte",
      "Categoria": "Categoria",
      "Todos": "Todos",
      "Todas": "Todas",
      "Cargando catalogo...": "Carregando catálogo...",
      "Cargar mas juegos": "Carregar mais jogos",
      "Llegaste al final": "Você chegou ao fim",
      "No se encontraron juegos": "Nenhum jogo encontrado",
      "Jugador": "Jogador",
      "Cargando juego...": "Carregando jogo...",
      "Abrir juego": "Abrir jogo",
      "Abrir juego oficial": "Abrir jogo oficial",
      "Abrir oficial": "Abrir site oficial",
      "Abrir sitio oficial": "Abrir site oficial",
      "Requiere WebGL 2": "Requer WebGL 2",
      "Ver juegos compatibles": "Ver jogos compativeis",
      "Este titulo puede necesitar WebGL 2 en este navegador.": "Este titulo pode precisar de WebGL 2 neste navegador.",
      "WebGL 2 esta disponible en este navegador. Los juegos 3D del catalogo pueden intentar abrirse con normalidad.": "WebGL 2 esta disponivel neste navegador. Os jogos 3D do catalogo podem tentar abrir normalmente.",
      "Este navegador no reporta soporte WebGL 2. El catalogo sigue completo, pero algunos juegos 3D pueden no iniciar en este equipo.": "Este navegador nao informa suporte a WebGL 2. O catalogo continua completo, mas alguns jogos 3D podem nao iniciar neste dispositivo.",
      "Abrir en nueva pestana": "Abrir em nova aba",
      "Acciones": "Ações",
      "Detalles": "Detalhes",
      "Ficha": "Ficha",
      "Informacion rapida": "Informações rápidas",
      "Continuar explorando": "Continuar explorando",
      "Arcade extra": "Arcade extra",
      "Cargando juego adicional...": "Carregando jogo adicional...",
      "Vista previa": "Prévia",
      "Objetivo": "Objetivo",
      "Siguiente paso": "Próximo passo",
      "App instalada": "App instalada",
      "Ready": "Pronto",
      "Running": "Rodando",
      "Paused": "Pausado",
      "Crashed": "Colisão",
      "Partida en curso": "Partida em andamento",
      "Pausa tactica": "Pausa tática",
      "Impacto detectado": "Impacto detectado",
      "Escudo inmortal activo": "Escudo imortal ativo",
      "Continuar": "Continuar",
      "Juego en pausa": "Jogo pausado"
    }
  };

  var PATTERNS = {
    en: [
      { regex: /^Juego (\d+)$/, replace: function (m, number) { return "Game " + number; } },
      {
        regex: /^Fin de ronda en (\d+) puntos$/,
        replace: function (m, score) {
          return "End of run at " + score + " points";
        }
      },
      {
        regex: /^(\d+) juegos mostrados de (\d+) visibles y un total de (\d+) jugables dentro del sitio\.$/,
        replace: function (m, shown, visible, total) {
          return shown + " games shown out of " + visible + " visible and " + total + " playable on site.";
        }
      },
      {
        regex: /^(\d+) juegos mostrados de (\d+) compatibles con tu navegador\. Algunos juegos 3D fueron ocultados porque tu equipo no soporta WebGL 2\.$/,
        replace: function (m, shown, compatible) {
          return shown + " games shown out of " + compatible + " compatible with your browser. Some 3D games were hidden because your device does not support WebGL 2.";
        }
      },
      { regex: /^(\d+(?:\.\d+)?)s activos$/, replace: function (m, seconds) { return seconds + "s active"; } }
    ],
    fr: [
      { regex: /^Juego (\d+)$/, replace: function (m, number) { return "Jeu " + number; } },
      {
        regex: /^Fin de ronda en (\d+) puntos$/,
        replace: function (m, score) {
          return "Fin de manche à " + score + " points";
        }
      },
      {
        regex: /^(\d+) juegos mostrados de (\d+) visibles y un total de (\d+) jugables dentro del sitio\.$/,
        replace: function (m, shown, visible, total) {
          return shown + " jeux affichés sur " + visible + " visibles et " + total + " jouables dans le site.";
        }
      },
      {
        regex: /^(\d+) juegos mostrados de (\d+) compatibles con tu navegador\. Algunos juegos 3D fueron ocultados porque tu equipo no soporta WebGL 2\.$/,
        replace: function (m, shown, compatible) {
          return shown + " jeux affichés sur " + compatible + " compatibles avec votre navigateur. Certains jeux 3D ont été masqués car votre appareil ne prend pas en charge WebGL 2.";
        }
      },
      { regex: /^(\d+(?:\.\d+)?)s activos$/, replace: function (m, seconds) { return seconds + "s actifs"; } }
    ],
    pt: [
      { regex: /^Juego (\d+)$/, replace: function (m, number) { return "Jogo " + number; } },
      {
        regex: /^Fin de ronda en (\d+) puntos$/,
        replace: function (m, score) {
          return "Fim da rodada em " + score + " pontos";
        }
      },
      {
        regex: /^(\d+) juegos mostrados de (\d+) visibles y un total de (\d+) jugables dentro del sitio\.$/,
        replace: function (m, shown, visible, total) {
          return shown + " jogos mostrados de " + visible + " visíveis e um total de " + total + " jogáveis dentro do site.";
        }
      },
      {
        regex: /^(\d+) juegos mostrados de (\d+) compatibles con tu navegador\. Algunos juegos 3D fueron ocultados porque tu equipo no soporta WebGL 2\.$/,
        replace: function (m, shown, compatible) {
          return shown + " jogos mostrados de " + compatible + " compatíveis com seu navegador. Alguns jogos 3D foram ocultados porque seu dispositivo não suporta WebGL 2.";
        }
      },
      { regex: /^(\d+(?:\.\d+)?)s activos$/, replace: function (m, seconds) { return seconds + "s ativos"; } }
    ]
  };

  function normalize(text) {
    return String(text).replace(/\s+/g, " ").trim();
  }

  function preserveWhitespace(original, translated) {
    var leading = String(original).match(/^\s*/)[0];
    var trailing = String(original).match(/\s*$/)[0];
    return leading + translated + trailing;
  }

  function readStoredLanguage() {
    try {
      return window.localStorage.getItem(storageKey) || defaultLanguage;
    } catch (error) {
      return defaultLanguage;
    }
  }

  function writeStoredLanguage(language) {
    try {
      window.localStorage.setItem(storageKey, language);
    } catch (error) {
      return;
    }
  }

  function shouldSkip(node) {
    var parent = node.parentElement;
    if (!parent) {
      return true;
    }
    if (parent.closest('[translate="no"], [data-translate-skip], canvas, script, style, noscript')) {
      return true;
    }
    return /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|OPTION)$/i.test(parent.tagName);
  }

  function getTextNodes(root) {
    var nodes = [];
    var walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: function (node) {
          if (!node.nodeValue || !normalize(node.nodeValue) || shouldSkip(node)) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );
    var current;
    while ((current = walker.nextNode())) {
      nodes.push(current);
    }
    return nodes;
  }

  function getPlaceholderFields(root) {
    return Array.from(root.querySelectorAll("[placeholder]")).filter(function (field) {
      return !field.closest('[translate="no"], [data-translate-skip]');
    });
  }

  function translateString(source, language) {
    var key = normalize(source);
    var dictionary = TEXTS[language] || {};
    var patterns = PATTERNS[language] || [];
    var index;
    var match;

    if (!key || language === defaultLanguage) {
      return source;
    }

    if (dictionary[key]) {
      return preserveWhitespace(source, dictionary[key]);
    }

    for (index = 0; index < patterns.length; index += 1) {
      match = key.match(patterns[index].regex);
      if (match) {
        return preserveWhitespace(source, patterns[index].replace.apply(null, match));
      }
    }

    return source;
  }

  function applyTextNode(node, updateBase) {
    var base = updateBase || !textBases.has(node) ? node.nodeValue : textBases.get(node);
    textBases.set(node, base);
    node.nodeValue = activeLanguage === defaultLanguage ? base : translateString(base, activeLanguage);
  }

  function applyPlaceholder(field, updateBase) {
    var base =
      updateBase || !placeholderBases.has(field)
        ? field.getAttribute("placeholder")
        : placeholderBases.get(field);
    placeholderBases.set(field, base);
    field.setAttribute(
      "placeholder",
      activeLanguage === defaultLanguage ? base : translateString(base, activeLanguage)
    );
  }

  function translateRoot(root, updateBase) {
    getTextNodes(root).forEach(function (node) {
      applyTextNode(node, updateBase);
    });
    getPlaceholderFields(root).forEach(function (field) {
      applyPlaceholder(field, updateBase);
    });
  }

  function createTranslatorSection() {
    var optionsHtml = LANGUAGES.map(function (language) {
      return '<option value="' + language.code + '">' + language.label + "</option>";
    }).join("");
    var section = document.createElement("section");

    section.className = "content-section";
    section.setAttribute("translate", "no");
    section.setAttribute("data-translate-skip", "true");
    section.innerHTML =
      '<div class="section-heading">' +
      "<div>" +
      '<p id="siteLanguageEyebrow" class="eyebrow"></p>' +
      '<h2 id="siteLanguageTitle"></h2>' +
      "</div>" +
      '<p id="siteLanguageIntro"></p>' +
      "</div>" +
      '<div class="translate-grid">' +
      '<article class="feature-detail-card translate-card">' +
      "<div>" +
      '<h3 id="siteLanguageCardTitle"></h3>' +
      '<p id="siteLanguageCardText"></p>' +
      "</div>" +
      '<div class="translate-tools">' +
      '<label class="translate-label" for="siteLanguageSelect">' +
      '<span id="siteLanguageLabel"></span>' +
      '<select id="siteLanguageSelect" class="catalog-input">' + optionsHtml + "</select>" +
      "</label>" +
      '<div class="hero-actions translate-actions">' +
      '<button id="siteTranslateApply" class="button button-primary" type="button"></button>' +
      '<button id="siteTranslateReset" class="button button-secondary" type="button"></button>' +
      "</div>" +
      '<p id="siteTranslateStatus" class="translate-status"></p>' +
      "</div>" +
      "</article>" +
      '<article class="story-card">' +
      '<h3 id="siteLanguageSideTitle"></h3>' +
      '<p id="siteLanguageSideText"></p>' +
      "</article>" +
      "</div>";

    shell.insertBefore(section, footer);

    ui = {
      select: section.querySelector("#siteLanguageSelect"),
      apply: section.querySelector("#siteTranslateApply"),
      reset: section.querySelector("#siteTranslateReset"),
      status: section.querySelector("#siteTranslateStatus"),
      eyebrow: section.querySelector("#siteLanguageEyebrow"),
      title: section.querySelector("#siteLanguageTitle"),
      intro: section.querySelector("#siteLanguageIntro"),
      cardTitle: section.querySelector("#siteLanguageCardTitle"),
      cardText: section.querySelector("#siteLanguageCardText"),
      label: section.querySelector("#siteLanguageLabel"),
      sideTitle: section.querySelector("#siteLanguageSideTitle"),
      sideText: section.querySelector("#siteLanguageSideText")
    };
  }

  function updateSectionCopy(language, statusKey) {
    var copy = UI_COPY[language] || UI_COPY[defaultLanguage];
    ui.eyebrow.textContent = copy.eyebrow;
    ui.title.textContent = copy.title;
    ui.intro.textContent = copy.intro;
    ui.cardTitle.textContent = copy.cardTitle;
    ui.cardText.textContent = copy.cardText;
    ui.label.textContent = copy.selectLabel;
    ui.sideTitle.textContent = copy.sideTitle;
    ui.sideText.textContent = copy.sideText;
    ui.apply.textContent = copy.apply;
    ui.reset.textContent = copy.reset;
    ui.status.textContent = copy[statusKey] || copy.statusDefault;
  }

  function setLanguage(language, statusKey) {
    if (!UI_COPY[language]) {
      updateSectionCopy(activeLanguage, "statusUnavailable");
      return;
    }

    activeLanguage = language;
    writeStoredLanguage(language);
    updateSectionCopy(language, statusKey || "statusApplied");

    isApplying = true;
    try {
      translateRoot(document.body, false);
    } finally {
      isApplying = false;
    }
  }

  createTranslatorSection();
  updateSectionCopy(defaultLanguage, "statusDefault");
  ui.select.value = readStoredLanguage();

  ui.apply.addEventListener("click", function () {
    if (!ui.select.value) {
      updateSectionCopy(activeLanguage, "statusMissing");
      return;
    }

    setLanguage(ui.select.value, ui.select.value === defaultLanguage ? "statusDefault" : "statusApplied");
  });

  ui.reset.addEventListener("click", function () {
    ui.select.value = defaultLanguage;
    setLanguage(defaultLanguage, "statusReset");
  });

  window.NSRTranslator = {
    getActiveLanguage: function () {
      return activeLanguage;
    },
    translateText: function (text) {
      return translateString(text, activeLanguage);
    },
    translateRoot: function (root) {
      if (!root) {
        return;
      }

      isApplying = true;
      try {
        translateRoot(root, true);
      } finally {
        isApplying = false;
      }
    },
    setLanguage: function (language) {
      ui.select.value = language;
      setLanguage(language, language === defaultLanguage ? "statusDefault" : "statusApplied");
    }
  };

  if (ui.select.value !== defaultLanguage) {
    setLanguage(ui.select.value, "statusApplied");
  }
})();
