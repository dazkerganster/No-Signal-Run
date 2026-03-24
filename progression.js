(function () {
  "use strict";

  if (!window.NSREconomy) {
    return;
  }

  const balanceEl = document.getElementById("coinBalance");
  const telemetryCoinsEl = document.getElementById("coinsValue");
  const telemetryModeEl = document.getElementById("modeValue");
  const telemetrySkinEl = document.getElementById("skinValue");
  const skinsGrid = document.getElementById("skinsGrid");
  const modesGrid = document.getElementById("modesGrid");
  const rewardedBtn = document.getElementById("rewardedCoinsBtn");
  const rewardedStatusEl = document.getElementById("rewardedCoinsStatus");
  const swordBtn = document.getElementById("swordRentalBtn");
  const swordStatusEl = document.getElementById("swordRentalStatus");
  const immortalPassBtn = document.getElementById("buyImmortalPassCoinsBtn");
  const immortalPassToggleBtn = document.getElementById("toggleImmortalPassBtn");
  const immortalPassStatusEl = document.getElementById("immortalPassStatus");
  const economyBalanceEl = document.getElementById("economyBalance");
  const economyModeEl = document.getElementById("economyMode");
  const economySkinEl = document.getElementById("economySkin");

  let rewardedCountdown = null;
  let swordCountdown = null;

  function formatCoins(value) {
    return new Intl.NumberFormat("es-DO").format(value);
  }

  function renderBalance(snapshot) {
    const coins = snapshot.coins;
    const mode = snapshot.mode;
    const skin = snapshot.equippedSkin;

    if (balanceEl) {
      balanceEl.textContent = formatCoins(coins);
    }

    if (telemetryCoinsEl) {
      telemetryCoinsEl.textContent = formatCoins(coins);
    }

    if (telemetryModeEl) {
      telemetryModeEl.textContent = mode.name;
    }

    if (telemetrySkinEl) {
      telemetrySkinEl.textContent = skin.name;
    }

    if (economyBalanceEl) {
      economyBalanceEl.textContent = formatCoins(coins) + " monedas";
    }

    if (economyModeEl) {
      economyModeEl.textContent = mode.name;
    }

    if (economySkinEl) {
      economySkinEl.textContent = skin.name;
    }
  }

  function renderSkins(snapshot) {
    if (!skinsGrid) {
      return;
    }

    const ownedSkins = snapshot.ownedSkins;
    const equippedId = snapshot.equippedSkinId;

    skinsGrid.innerHTML = "";

    window.NSREconomy.skins.forEach(function (skin) {
      const card = document.createElement("article");
      const owned = ownedSkins.indexOf(skin.id) !== -1;
      const equipped = equippedId === skin.id;
      const button = document.createElement("button");
      const priceLabel = skin.price === 0 ? "Gratis" : skin.price + " monedas";

      card.className = "feature-detail-card skin-card";
      if (equipped) {
        card.className += " skin-card-active";
      }

      card.innerHTML =
        '<div class="skin-card-top">' +
        '<span class="card-tag">' +
        priceLabel +
        "</span>" +
        '<div class="skin-preview" style="--skin-body:' +
        skin.palette.body +
        ";--skin-accent:" +
        skin.palette.accent +
        ";--skin-eye:" +
        skin.palette.eye +
        '">' +
        '<span class="skin-preview-glow skin-preview-glow-' +
        skin.effect +
        '"></span>' +
        '<span class="skin-preview-dino">' +
        '<span class="skin-preview-body"></span>' +
        '<span class="skin-preview-head"></span>' +
        '<span class="skin-preview-arm"></span>' +
        '<span class="skin-preview-leg skin-preview-leg-a"></span>' +
        '<span class="skin-preview-leg skin-preview-leg-b"></span>' +
        '<span class="skin-preview-eye"></span>' +
        "</span>" +
        "</div>" +
        "</div>" +
        "<h3>" +
        skin.name +
        "</h3>" +
        "<p>" +
        skin.tagline +
        "</p>" +
        '<p class="skin-effect-label">Efecto: ' +
        skin.effectLabel +
        "</p>";

      button.className = owned ? "button button-primary" : "button button-secondary";
      button.type = "button";
      button.textContent = equipped ? "Equipada" : owned ? "Equipar" : "Comprar skin";
      button.disabled = equipped;
      button.addEventListener("click", function () {
        if (owned) {
          window.NSREconomy.equipSkin(skin.id);
          return;
        }

        const result = window.NSREconomy.purchaseSkin(skin.id);

        if (!result.ok) {
          window.alert(
            "No tienes suficientes monedas para esta skin. Puedes ganar mas jugando o usando la seccion de anuncios recompensados."
          );
        }
      });

      card.appendChild(button);
      skinsGrid.appendChild(card);
    });
  }

  function renderModes(snapshot) {
    if (!modesGrid) {
      return;
    }

    const activeModeId = snapshot.modeId;
    modesGrid.innerHTML = "";

    window.NSREconomy.modes.forEach(function (mode) {
      const card = document.createElement("article");
      const button = document.createElement("button");

      card.className = "feature-detail-card mode-card";
      if (mode.id === activeModeId) {
        card.className += " mode-card-active";
      }

      card.innerHTML =
        '<div class="mode-card-top">' +
        '<span class="card-tag">' +
        mode.difficulty +
        "</span>" +
        '<span class="mode-pill">' +
        mode.name +
        "</span>" +
        "</div>" +
        "<h3>" +
        mode.name +
        "</h3>" +
        "<p>" +
        mode.tagline +
        "</p>" +
        '<p class="mode-detail">' +
        mode.detail +
        "</p>";

      button.className = mode.id === activeModeId ? "button button-primary" : "button button-secondary";
      button.type = "button";
      button.textContent = mode.id === activeModeId ? "Modo activo" : "Elegir modo";
      button.disabled = mode.id === activeModeId;
      button.addEventListener("click", function () {
        window.NSREconomy.setMode(mode.id);
      });

      card.appendChild(button);
      modesGrid.appendChild(card);
    });
  }

  function updateRewardStatus(snapshot) {
    if (!rewardedStatusEl) {
      return;
    }

    if (rewardedCountdown) {
      return;
    }

    if (snapshot.reward.ready) {
      if (window.NSRRewardedAds && window.NSRRewardedAds.isConfigured()) {
        rewardedStatusEl.textContent =
          "Puedes ver un anuncio recompensado real y ganar 50 monedas gratis.";
      } else {
        rewardedStatusEl.textContent =
          "Puedes ver una demostracion de anuncio recompensado y ganar 50 monedas gratis.";
      }
      return;
    }

    rewardedStatusEl.textContent =
      "Siguiente recompensa gratis disponible en " +
      window.NSREconomy.formatTimeRemaining(snapshot.reward.remainingMs) +
      ".";
  }

  function updateSwordStatus(snapshot) {
    if (!swordStatusEl || !swordBtn) {
      return;
    }

    if (swordCountdown) {
      return;
    }

    if (snapshot.swordRental && snapshot.swordRental.active) {
      swordBtn.disabled = true;
      swordStatusEl.textContent =
        "La espada esta activa por " +
        window.NSREconomy.formatTimeRemaining(snapshot.swordRental.remainingMs) +
        ".";
      return;
    }

    swordBtn.disabled = false;
    swordStatusEl.textContent =
      "Mira un anuncio de 30 segundos para activar la espada durante 30 minutos.";
  }

  function updateImmortalPassStatus(snapshot) {
    if (!immortalPassStatusEl || !immortalPassBtn) {
      return;
    }

    if (snapshot.immortalPass && snapshot.immortalPass.owned) {
      immortalPassBtn.disabled = true;
      immortalPassBtn.textContent = "Pase comprado";
      if (immortalPassToggleBtn) {
        immortalPassToggleBtn.disabled = false;
        immortalPassToggleBtn.textContent = snapshot.immortalPass.equipped
          ? "Guardar pase"
          : "Equipar pase";
      }
      immortalPassStatusEl.textContent = snapshot.immortalPass.equipped
        ? "El pase inmortal esta equipado. Pulsa I durante la partida para desequiparlo."
        : "El pase inmortal esta comprado pero guardado. Pulsa I durante la partida para equiparlo.";
      return;
    }

    immortalPassBtn.disabled = false;
    immortalPassBtn.textContent = "20,000 monedas";
    if (immortalPassToggleBtn) {
      immortalPassToggleBtn.disabled = true;
      immortalPassToggleBtn.textContent = "Equipar o guardar";
    }
    immortalPassStatusEl.textContent =
      "Activalo por 20,000 monedas o entra a la tienda para comprarlo por US$5.99.";
  }

  function startRewardCountdown() {
    if (!rewardedBtn || rewardedCountdown) {
      return;
    }

    const rewardState = window.NSREconomy.getRewardedState();

    if (!rewardState.ready) {
      updateRewardStatus(window.NSREconomy.getSnapshot());
      return;
    }

    let remaining = 12;
    rewardedBtn.disabled = true;
    rewardedStatusEl.textContent = "Reproduciendo demostracion de anuncio recompensado... " + remaining + "s";

    rewardedCountdown = window.setInterval(function () {
      remaining -= 1;

      if (remaining > 0) {
        rewardedStatusEl.textContent =
          "Reproduciendo demostracion de anuncio recompensado... " + remaining + "s";
        return;
      }

      window.clearInterval(rewardedCountdown);
      rewardedCountdown = null;

      const result = window.NSREconomy.claimRewardedCoins();
      rewardedBtn.disabled = false;

      if (result.ok) {
        rewardedStatusEl.textContent =
          "Listo. Ganaste " + formatCoins(result.rewardAmount) + " monedas gratis.";
      } else {
        updateRewardStatus(window.NSREconomy.getSnapshot());
      }
    }, 1000);
  }

  function startSwordCountdown() {
    if (!swordBtn || swordCountdown) {
      return;
    }

    const rentalState = window.NSREconomy.getSwordRentalState();

    if (rentalState.active) {
      updateSwordStatus(window.NSREconomy.getSnapshot());
      return;
    }

    let remaining = 30;
    swordBtn.disabled = true;
    swordStatusEl.textContent = "Reproduciendo anuncio de espada... " + remaining + "s";

    swordCountdown = window.setInterval(function () {
      remaining -= 1;

      if (remaining > 0) {
        swordStatusEl.textContent = "Reproduciendo anuncio de espada... " + remaining + "s";
        return;
      }

      window.clearInterval(swordCountdown);
      swordCountdown = null;
      window.NSREconomy.activateSwordRental();
      updateSwordStatus(window.NSREconomy.getSnapshot());
    }, 1000);
  }

  function runRewardDemoFallback() {
    startRewardCountdown();
  }

  function runSwordDemoFallback() {
    startSwordCountdown();
  }

  function startRewardFlow() {
    if (!rewardedBtn || rewardedCountdown) {
      return;
    }

    const rewardState = window.NSREconomy.getRewardedState();

    if (!rewardState.ready) {
      updateRewardStatus(window.NSREconomy.getSnapshot());
      return;
    }

    if (!window.NSRRewardedAds || !window.NSRRewardedAds.isConfigured()) {
      runRewardDemoFallback();
      return;
    }

    rewardedBtn.disabled = true;
    rewardedStatusEl.textContent = "Preparando anuncio recompensado...";

    window.NSRRewardedAds.requestReward({
      onStatus: function (message) {
        rewardedStatusEl.textContent = message;
      },
    }).then(function (result) {
      rewardedBtn.disabled = false;

      if (result.ok && result.granted) {
        const claim = window.NSREconomy.claimRewardedCoins();

        if (claim.ok) {
          rewardedStatusEl.textContent =
            "Listo. Ganaste " + formatCoins(claim.rewardAmount) + " monedas gratis.";
        } else {
          updateRewardStatus(window.NSREconomy.getSnapshot());
        }
        return;
      }

      if (result.fallback) {
        rewardedStatusEl.textContent = result.message || "No hubo fill. Activando demostracion local...";
        window.setTimeout(function () {
          runRewardDemoFallback();
        }, 500);
        return;
      }

      rewardedStatusEl.textContent = result.message || "No se pudo completar el anuncio recompensado.";
    });
  }

  function startSwordFlow() {
    if (!swordBtn || swordCountdown) {
      return;
    }

    const rentalState = window.NSREconomy.getSwordRentalState();

    if (rentalState.active) {
      updateSwordStatus(window.NSREconomy.getSnapshot());
      return;
    }

    if (!window.NSRRewardedAds || !window.NSRRewardedAds.isConfigured()) {
      runSwordDemoFallback();
      return;
    }

    swordBtn.disabled = true;
    swordStatusEl.textContent = "Preparando anuncio de espada...";

    window.NSRRewardedAds.requestReward({
      onStatus: function (message) {
        swordStatusEl.textContent = message;
      },
    }).then(function (result) {
      swordBtn.disabled = false;

      if (result.ok && result.granted) {
        window.NSREconomy.activateSwordRental();
        updateSwordStatus(window.NSREconomy.getSnapshot());
        return;
      }

      if (result.fallback) {
        swordStatusEl.textContent = result.message || "No hubo fill. Activando demostracion local...";
        window.setTimeout(function () {
          runSwordDemoFallback();
        }, 500);
        return;
      }

      swordStatusEl.textContent = result.message || "No se pudo completar el anuncio de espada.";
      updateSwordStatus(window.NSREconomy.getSnapshot());
    });
  }

  function render() {
    const snapshot = window.NSREconomy.getSnapshot();
    renderBalance(snapshot);
    renderSkins(snapshot);
    renderModes(snapshot);
    updateRewardStatus(snapshot);
    updateSwordStatus(snapshot);
    updateImmortalPassStatus(snapshot);
  }

  if (rewardedBtn) {
    rewardedBtn.addEventListener("click", function () {
      startRewardFlow();
    });
  }

  if (swordBtn) {
    swordBtn.addEventListener("click", function () {
      startSwordFlow();
    });
  }

  if (immortalPassBtn) {
    immortalPassBtn.addEventListener("click", function () {
      const purchase = window.NSREconomy.purchaseImmortalPassWithCoins();

      if (!purchase.ok) {
        window.alert(
          "No tienes suficientes monedas para activar el Pase Inmortal todavia."
        );
        return;
      }
    });
  }

  if (immortalPassToggleBtn) {
    immortalPassToggleBtn.addEventListener("click", function () {
      const result = window.NSREconomy.toggleImmortalPass();

      if (!result.ok) {
        window.alert("Primero debes comprar el Pase Inmortal para poder equiparlo o guardarlo.");
      }
    });
  }

  window.addEventListener("nsr:economy-changed", render);
  render();
})();
