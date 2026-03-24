(function () {
  "use strict";

  const COINS_KEY = "no-signal-run-coins";
  const OWNED_SKINS_KEY = "no-signal-run-owned-skins";
  const EQUIPPED_SKIN_KEY = "no-signal-run-equipped-skin";
  const MODE_KEY = "no-signal-run-mode";
  const LAST_REWARDED_AD_KEY = "no-signal-run-last-rewarded-ad";
  const WALLET_ID_KEY = "no-signal-run-wallet-id";
  const CAPTURED_PAYMENTS_KEY = "no-signal-run-captured-payments";
  const OWNED_GAMES_KEY = "no-signal-run-owned-games";
  const SWORD_RENTAL_EXPIRES_KEY = "no-signal-run-sword-rental-expires";
  const IMMORTAL_PASS_KEY = "no-signal-run-immortal-pass";
  const IMMORTAL_PASS_EQUIPPED_KEY = "no-signal-run-immortal-pass-equipped";
  const REWARDED_AD_COOLDOWN = 1000 * 60 * 4;
  const SWORD_RENTAL_DURATION = 1000 * 60 * 30;
  let floatingCoinBadgeEl = null;
  let floatingCoinValueEl = null;

  const skins = [
    {
      id: "classic",
      name: "Duna Clasica",
      price: 0,
      tagline: "La silueta original del runner, limpia y familiar.",
      palette: {
        body: "#fff0d0",
        accent: "#f4c574",
        eye: "#1d140f",
      },
      effect: "classic",
      effectLabel: "Sin efecto extra",
    },
    {
      id: "obsidian",
      name: "Obsidiana",
      price: 420,
      tagline: "Acabado oscuro con contraste arena y mirada intensa.",
      palette: {
        body: "#b9b0a6",
        accent: "#f0b56c",
        eye: "#120c0a",
      },
      effect: "shadow",
      effectLabel: "Aura de sombra",
    },
    {
      id: "signal",
      name: "Signal Mint",
      price: 760,
      tagline: "Una version luminosa con acentos frescos y modernos.",
      palette: {
        body: "#dff8e8",
        accent: "#8be0b0",
        eye: "#12432b",
      },
      effect: "pulse",
      effectLabel: "Pulso neon",
    },
    {
      id: "solar",
      name: "Solar Flare",
      price: 1180,
      tagline: "La skin premium del desierto: calida, intensa y agresiva.",
      palette: {
        body: "#ffd1a6",
        accent: "#ff8b44",
        eye: "#52200d",
      },
      effect: "flame",
      effectLabel: "Brillo solar",
    },
    {
      id: "royal",
      name: "Royal Ghost",
      price: 1680,
      tagline: "Brillo elegante para quien quiere que cada carrera se vea unica.",
      palette: {
        body: "#f4f2ff",
        accent: "#cbb3ff",
        eye: "#24103f",
      },
      effect: "royal",
      effectLabel: "Destello real",
    },
  ];

  const modes = [
    {
      id: "classic",
      name: "Clasico",
      difficulty: "Base",
      tagline: "La carrera central de No Signal Run, rapida y limpia.",
      detail: "Mantiene el ritmo original con cactus, aves, espada y escudo.",
    },
    {
      id: "disasters",
      name: "Desastres Naturales",
      difficulty: "Alta",
      tagline: "Fenomenos del desierto alteran la velocidad y el control del runner.",
      detail: "Puede haber tormentas, lluvia de meteoros, ralentizaciones y congelamientos.",
    },
  ];

  const coinPacks = [
    {
      id: "pulse",
      coins: 150,
      priceLabel: "US$0.30",
      title: "Paquete Pulse",
      detail: "La compra mas ligera para un empujon rapido de monedas.",
    },
    {
      id: "starter",
      coins: 500,
      priceLabel: "US$0.99",
      title: "Paquete Scout",
      detail: "Ideal para desbloquear tu primera skin premium sin exagerar.",
    },
    {
      id: "runner",
      coins: 1200,
      priceLabel: "US$2.49",
      title: "Paquete Runner",
      detail: "El pack recomendado para combinar varias compras cosmeticas.",
    },
    {
      id: "storm",
      coins: 2800,
      priceLabel: "US$4.99",
      title: "Paquete Sandstorm",
      detail: "Pensado para quien quiere varias skins sin esperar demasiado.",
    },
    {
      id: "vault",
      coins: 6500,
      priceLabel: "US$9.99",
      title: "Paquete Vault",
      detail: "La reserva grande para llenar tu inventario y futuras novedades.",
    },
    {
      id: "titan",
      coins: 10000,
      priceLabel: "US$15.99",
      title: "Paquete Titan",
      detail: "Una bolsa seria para desbloquear varias skins y guardar reserva.",
    },
    {
      id: "empire",
      coins: 25000,
      priceLabel: "US$29.99",
      title: "Paquete Empire",
      detail: "Pensado para quien quiere una economia amplia desde el principio.",
    },
    {
      id: "colossus",
      coins: 50000,
      priceLabel: "US$50.00",
      title: "Paquete Colossus",
      detail: "Un paquete masivo para futuras novedades y compras premium.",
    },
    {
      id: "legend",
      coins: 100000,
      priceLabel: "US$99.99",
      title: "Paquete Legend",
      detail: "La reserva definitiva para jugadores que quieren un inventario enorme.",
    },
  ];

  const immortalPassProduct = {
    id: "immortal-pass",
    title: "Pase Inmortal",
    priceCoins: 20000,
    priceLabel: "US$5.99",
    priceValue: "5.99",
    currencyCode: "USD",
    detail:
      "Activa inmunidad permanente al dano durante las partidas y convierte el runner en una experiencia mas relajada y premium.",
  };

  function readNumber(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      const value = Number(raw);
      return Number.isFinite(value) ? value : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeNumber(key, value) {
    try {
      window.localStorage.setItem(key, String(value));
    } catch (error) {
      return;
    }
  }

  function readList(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) {
        return fallback.slice();
      }

      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice() : fallback.slice();
    } catch (error) {
      return fallback.slice();
    }
  }

  function writeList(key, list) {
    try {
      window.localStorage.setItem(key, JSON.stringify(list));
    } catch (error) {
      return;
    }
  }

  function readString(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw || fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeString(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      return;
    }
  }

  function ensureGlobalCoinBadge() {
    if (typeof document === "undefined" || !document.body) {
      return;
    }

    if (!floatingCoinBadgeEl || !document.contains(floatingCoinBadgeEl)) {
      floatingCoinBadgeEl = document.createElement("a");
      floatingCoinBadgeEl.className = "global-coin-pill";
      floatingCoinBadgeEl.href = "./coins.html";
      floatingCoinBadgeEl.setAttribute("aria-label", "Abrir tienda de monedas");
      floatingCoinBadgeEl.innerHTML =
        '<img src="./coin-logo.svg" alt="" aria-hidden="true" />' +
        "<span>Monedas</span>" +
        '<strong data-global-coin-value>0</strong>';

      floatingCoinValueEl = floatingCoinBadgeEl.querySelector("[data-global-coin-value]");
    }

    const header = document.querySelector(".site-header");
    const headerCta = header ? header.querySelector(".header-cta") : null;

    if (header) {
      if (headerCta) {
        header.insertBefore(floatingCoinBadgeEl, headerCta);
      } else {
        header.appendChild(floatingCoinBadgeEl);
      }
      return;
    }

    if (!document.body.contains(floatingCoinBadgeEl)) {
      document.body.appendChild(floatingCoinBadgeEl);
    }
  }

  function updateGlobalCoinBadge() {
    ensureGlobalCoinBadge();

    if (floatingCoinValueEl) {
      floatingCoinValueEl.textContent = new Intl.NumberFormat("es-DO").format(getCoins());
    }
  }

  function createWalletId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }

    return "wallet-" + Math.random().toString(36).slice(2) + "-" + Date.now().toString(36);
  }

  function getWalletId() {
    const existingId = readString(WALLET_ID_KEY, "");

    if (existingId) {
      return existingId;
    }

    const nextId = createWalletId();
    writeString(WALLET_ID_KEY, nextId);
    return nextId;
  }

  function getOwnedSkins() {
    const owned = readList(OWNED_SKINS_KEY, ["classic"]);
    if (owned.indexOf("classic") === -1) {
      owned.unshift("classic");
      writeList(OWNED_SKINS_KEY, owned);
    }
    return owned;
  }

  function getCoins() {
    return readNumber(COINS_KEY, 0);
  }

  function setCoins(value) {
    writeNumber(COINS_KEY, Math.max(0, Math.floor(value)));
    dispatchChange();
  }

  function addCoins(amount, reason) {
    const nextValue = getCoins() + Math.max(0, Math.floor(amount));
    writeNumber(COINS_KEY, nextValue);
    dispatchChange({
      amount: Math.max(0, Math.floor(amount)),
      reason: reason || "coins-added",
    });
    return nextValue;
  }

  function spendCoins(amount) {
    const price = Math.max(0, Math.floor(amount));
    const current = getCoins();

    if (current < price) {
      return false;
    }

    writeNumber(COINS_KEY, current - price);
    dispatchChange({
      amount: price,
      reason: "coins-spent",
    });
    return true;
  }

  function getCapturedPayments() {
    return readList(CAPTURED_PAYMENTS_KEY, []);
  }

  function saveCapturedPayments(orderIds) {
    writeList(CAPTURED_PAYMENTS_KEY, orderIds);
  }

  function ownsImmortalPass() {
    return readString(IMMORTAL_PASS_KEY, "") === "owned";
  }

  function hasImmortalPass() {
    return ownsImmortalPass() && readString(IMMORTAL_PASS_EQUIPPED_KEY, "equipped") === "equipped";
  }

  function getImmortalPassData() {
    return {
      id: immortalPassProduct.id,
      title: immortalPassProduct.title,
      priceCoins: immortalPassProduct.priceCoins,
      priceLabel: immortalPassProduct.priceLabel,
      detail: immortalPassProduct.detail,
      owned: ownsImmortalPass(),
      equipped: hasImmortalPass(),
    };
  }

  function purchaseImmortalPassWithCoins() {
    const price = immortalPassProduct.priceCoins;
    const currentCoins = getCoins();

    if (ownsImmortalPass()) {
      return {
        ok: true,
        alreadyOwned: true,
        owned: true,
        equipped: hasImmortalPass(),
      };
    }

    if (currentCoins < price) {
      return {
        ok: false,
        reason: "insufficient-coins",
        price,
      };
    }

    writeNumber(COINS_KEY, currentCoins - price);
    writeString(IMMORTAL_PASS_KEY, "owned");
    writeString(IMMORTAL_PASS_EQUIPPED_KEY, "equipped");
    dispatchChange({
      reason: "immortal-pass-purchased",
      source: "coins",
      price: price,
    });

    return {
      ok: true,
      alreadyOwned: false,
      owned: true,
      equipped: true,
      price: price,
    };
  }

  function setImmortalPassEquipped(active) {
    if (!ownsImmortalPass()) {
      return {
        ok: false,
        reason: "not-owned",
      };
    }

    writeString(IMMORTAL_PASS_EQUIPPED_KEY, active ? "equipped" : "stored");
    dispatchChange({
      reason: "immortal-pass-toggled",
      active: !!active,
    });

    return {
      ok: true,
      owned: true,
      equipped: !!active,
    };
  }

  function toggleImmortalPass() {
    if (!ownsImmortalPass()) {
      return {
        ok: false,
        reason: "not-owned",
      };
    }

    return setImmortalPassEquipped(!hasImmortalPass());
  }

  function applyPaidPurchase(payment) {
    if (!payment || !payment.orderId) {
      return {
        ok: false,
        reason: "invalid-payment",
      };
    }

    const capturedOrders = getCapturedPayments();

    if (capturedOrders.indexOf(payment.orderId) !== -1) {
      return {
        ok: true,
        duplicate: true,
        balance: getCoins(),
        payment,
      };
    }

    capturedOrders.push(payment.orderId);
    saveCapturedPayments(capturedOrders);

    if (payment.itemType === "pass" && payment.itemId === immortalPassProduct.id) {
      if (!ownsImmortalPass()) {
        writeString(IMMORTAL_PASS_KEY, "owned");
      }
      writeString(IMMORTAL_PASS_EQUIPPED_KEY, "equipped");

      dispatchChange({
        reason: "paypal-pass-purchase",
        payment: payment,
      });

      return {
        ok: true,
        duplicate: false,
        balance: getCoins(),
        owned: true,
        equipped: true,
        payment: payment,
      };
    }

    const rewardAmount = Math.max(0, Math.floor(Number(payment.coins) || 0));

    if (!rewardAmount) {
      return {
        ok: false,
        reason: "invalid-amount",
      };
    }

    const nextBalance = getCoins() + rewardAmount;
    writeNumber(COINS_KEY, nextBalance);
    dispatchChange({
      reason: "paypal-purchase",
      payment: payment,
    });

    return {
      ok: true,
      duplicate: false,
      balance: nextBalance,
      payment: payment,
    };
  }

  function applyPaidCoinGrant(payment) {
    return applyPaidPurchase(payment);
  }

  function getSkinById(skinId) {
    return skins.find(function (skin) {
      return skin.id === skinId;
    }) || skins[0];
  }

  function getEquippedSkinId() {
    const equippedId = readString(EQUIPPED_SKIN_KEY, "classic");
    const owned = getOwnedSkins();

    if (owned.indexOf(equippedId) === -1) {
      writeString(EQUIPPED_SKIN_KEY, "classic");
      return "classic";
    }

    return equippedId;
  }

  function getEquippedSkin() {
    return getSkinById(getEquippedSkinId());
  }

  function getOwnedGames() {
    return readList(OWNED_GAMES_KEY, []);
  }

  function getGameUnlockPrice(game) {
    if (!game) {
      return 180;
    }

    const categoryAdjustments = {
      Puzzle: 120,
      Sandbox: 220,
      Arcade: 160,
      Casual: 110,
      Strategy: 200,
      Cards: 120,
      Mesa: 130,
      Kids: 90,
      Sports: 150,
      Memoria: 95,
      Racing: 170,
      Carreras: 170,
      Shooter: 190,
      Clicker: 105,
    };

    const providerAdjustments = {
      Original: 140,
      Q42: 130,
      "Neal.fun": 160,
      MadKidGames: 90,
    };

    const orderValue = Math.max(0, Number(game.order || game.number || 0));
    const base =
      80 +
      (categoryAdjustments[game.category] || 130) +
      (providerAdjustments[game.provider] || 100) +
      (game.featured ? 60 : 0) +
      Math.min(140, (orderValue % 9) * 14);

    return Math.max(120, Math.min(680, Math.round(base / 10) * 10));
  }

  function isGameUnlocked(gameId) {
    return getOwnedGames().indexOf(gameId) !== -1;
  }

  function unlockGame(game) {
    const gameId = typeof game === "string" ? game : game && game.id;
    const ownedGames = getOwnedGames();
    const price = getGameUnlockPrice(game);
    const currentCoins = getCoins();

    if (!gameId) {
      return {
        ok: false,
        reason: "invalid-game",
      };
    }

    if (ownedGames.indexOf(gameId) !== -1) {
      return {
        ok: true,
        alreadyOwned: true,
      };
    }

    if (currentCoins < price) {
      return {
        ok: false,
        reason: "insufficient-coins",
        price,
      };
    }

    writeNumber(COINS_KEY, currentCoins - price);
    ownedGames.push(gameId);
    writeList(OWNED_GAMES_KEY, ownedGames);
    dispatchChange({
      reason: "game-unlocked",
      gameId: gameId,
      price: price,
    });

    return {
      ok: true,
      price: price,
      gameId: gameId,
    };
  }

  function purchaseSkin(skinId) {
    const skin = getSkinById(skinId);
    const owned = getOwnedSkins();

    if (!skin || owned.indexOf(skin.id) !== -1) {
      return {
        ok: true,
        alreadyOwned: true,
        skin,
      };
    }

    if (!spendCoins(skin.price)) {
      return {
        ok: false,
        reason: "insufficient-coins",
        skin,
      };
    }

    owned.push(skin.id);
    writeList(OWNED_SKINS_KEY, owned);
    writeString(EQUIPPED_SKIN_KEY, skin.id);
    dispatchChange({
      reason: "skin-purchased",
      skinId: skin.id,
    });

    return {
      ok: true,
      skin,
    };
  }

  function equipSkin(skinId) {
    const owned = getOwnedSkins();

    if (owned.indexOf(skinId) === -1) {
      return false;
    }

    writeString(EQUIPPED_SKIN_KEY, skinId);
    dispatchChange({
      reason: "skin-equipped",
      skinId,
    });
    return true;
  }

  function getMode() {
    const storedMode = readString(MODE_KEY, "classic");
    return modes.some(function (mode) {
      return mode.id === storedMode;
    })
      ? storedMode
      : "classic";
  }

  function setMode(modeId) {
    const exists = modes.some(function (mode) {
      return mode.id === modeId;
    });

    if (!exists) {
      return false;
    }

    writeString(MODE_KEY, modeId);
    dispatchChange({
      reason: "mode-changed",
      modeId,
    });
    return true;
  }

  function getModeData() {
    return modes.find(function (mode) {
      return mode.id === getMode();
    }) || modes[0];
  }

  function getSwordRentalState() {
    const expiresAt = readNumber(SWORD_RENTAL_EXPIRES_KEY, 0);
    const remainingMs = Math.max(0, expiresAt - Date.now());

    return {
      active: remainingMs > 0,
      remainingMs: remainingMs,
      durationMs: SWORD_RENTAL_DURATION,
      expiresAt: expiresAt,
    };
  }

  function hasSwordRental() {
    return getSwordRentalState().active;
  }

  function activateSwordRental() {
    const expiresAt = Date.now() + SWORD_RENTAL_DURATION;
    writeNumber(SWORD_RENTAL_EXPIRES_KEY, expiresAt);
    dispatchChange({
      reason: "sword-rental-activated",
      expiresAt: expiresAt,
    });

    return getSwordRentalState();
  }

  function getRewardedState() {
    const lastViewed = readNumber(LAST_REWARDED_AD_KEY, 0);
    const elapsed = Date.now() - lastViewed;
    const remainingMs = Math.max(0, REWARDED_AD_COOLDOWN - elapsed);

    return {
      ready: remainingMs === 0,
      remainingMs,
      rewardAmount: 50,
      cooldownMs: REWARDED_AD_COOLDOWN,
    };
  }

  function claimRewardedCoins() {
    const rewardState = getRewardedState();

    if (!rewardState.ready) {
      return {
        ok: false,
        remainingMs: rewardState.remainingMs,
        rewardAmount: rewardState.rewardAmount,
      };
    }

    writeNumber(LAST_REWARDED_AD_KEY, Date.now());
    addCoins(rewardState.rewardAmount, "rewarded-ad");

    return {
      ok: true,
      rewardAmount: rewardState.rewardAmount,
    };
  }

  function formatTimeRemaining(milliseconds) {
    const totalSeconds = Math.ceil(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    if (minutes <= 0) {
      return seconds + "s";
    }

    return minutes + "m " + String(seconds).padStart(2, "0") + "s";
  }

  function getSnapshot(extraDetail) {
    return {
      coins: getCoins(),
      walletId: getWalletId(),
      ownedSkins: getOwnedSkins(),
      equippedSkinId: getEquippedSkinId(),
      equippedSkin: getEquippedSkin(),
      modeId: getMode(),
      mode: getModeData(),
      ownedGames: getOwnedGames(),
      immortalPass: getImmortalPassData(),
      swordRental: getSwordRentalState(),
      reward: getRewardedState(),
      detail: extraDetail || null,
    };
  }

  function dispatchChange(extraDetail) {
    updateGlobalCoinBadge();
    window.dispatchEvent(
      new CustomEvent("nsr:economy-changed", {
        detail: getSnapshot(extraDetail),
      })
    );
  }

  window.NSREconomy = {
    skins,
    modes,
    coinPacks,
    immortalPassProduct,
    getCoins,
    setCoins,
    addCoins,
    spendCoins,
    getWalletId,
    applyPaidPurchase,
    applyPaidCoinGrant,
    ownsImmortalPass,
    hasImmortalPass,
    getImmortalPassData,
    purchaseImmortalPassWithCoins,
    setImmortalPassEquipped,
    toggleImmortalPass,
    getOwnedSkins,
    getSkinById,
    getEquippedSkinId,
    getEquippedSkin,
    getOwnedGames,
    getGameUnlockPrice,
    isGameUnlocked,
    unlockGame,
    purchaseSkin,
    equipSkin,
    getMode,
    getModeData,
    setMode,
    getSwordRentalState,
    hasSwordRental,
    activateSwordRental,
    getRewardedState,
    claimRewardedCoins,
    formatTimeRemaining,
    getSnapshot,
  };

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", updateGlobalCoinBadge, { once: true });
    } else {
      updateGlobalCoinBadge();
    }
  }

  if (typeof window !== "undefined") {
    window.addEventListener("pageshow", updateGlobalCoinBadge);
    window.addEventListener("focus", updateGlobalCoinBadge);
  }
})();
