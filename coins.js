(function () {
  "use strict";

  if (!window.NSREconomy) {
    return;
  }

  const balanceEl = document.getElementById("shopBalanceValue");
  const packsGrid = document.getElementById("coinPacksGrid");
  const purchaseStatusEl = document.getElementById("purchaseStatus");
  const packSelectionEl = document.getElementById("paypalSelectedPack");
  const paypalButtonsEl = document.getElementById("paypalButtons");
  const paypalStatusEl = document.getElementById("paypalStatus");
  const immortalPassCoinsBtn = document.getElementById("shopImmortalPassCoinsBtn");
  const immortalPassStatusEl = document.getElementById("shopImmortalPassStatus");
  const immortalPassPaypalButtonsEl = document.getElementById("immortalPassPaypalButtons");
  const immortalPassPaypalStatusEl = document.getElementById("immortalPassPaypalStatus");
  const rewardBtn = document.getElementById("shopRewardBtn");
  const rewardStatusEl = document.getElementById("shopRewardStatus");
  const swordBtn = document.getElementById("shopSwordBtn");
  const swordStatusEl = document.getElementById("shopSwordStatus");
  const FUNCTION_BASE = "/.netlify/functions";

  let rewardCountdown = null;
  let swordCountdown = null;
  let activePackId = null;
  let paypalConfig = null;
  let paypalSdkPromise = null;
  let paypalRenderToken = 0;
  let immortalPassRenderToken = 0;
  let purchaseCelebrationTimeout = null;
  let loadedPaypalSdkKey = "";
  const PAYPAL_NAMESPACE = "paypalNSR";

  function formatCoins(value) {
    return new Intl.NumberFormat("es-DO").format(value);
  }

  function updateBalance() {
    if (!balanceEl) {
      return;
    }

    balanceEl.textContent = formatCoins(window.NSREconomy.getCoins());
  }

  function getPackById(packId) {
    return window.NSREconomy.coinPacks.find(function (pack) {
      return pack.id === packId;
    }) || null;
  }

  function setPurchaseMessage(message) {
    if (purchaseStatusEl) {
      purchaseStatusEl.textContent = message;
    }
  }

  function setPaypalMessage(message) {
    if (paypalStatusEl) {
      paypalStatusEl.textContent = message;
    }
  }

  function setImmortalPassMessage(message) {
    if (immortalPassStatusEl) {
      immortalPassStatusEl.textContent = message;
    }
  }

  function setImmortalPassPaypalMessage(message) {
    if (immortalPassPaypalStatusEl) {
      immortalPassPaypalStatusEl.textContent = message;
    }
  }

  function playPurchaseCelebration(pack, payment) {
    if (typeof document === "undefined" || !document.body) {
      return;
    }

    const previous = document.querySelector(".purchase-celebration");

    if (previous) {
      previous.remove();
    }

    if (purchaseCelebrationTimeout) {
      window.clearTimeout(purchaseCelebrationTimeout);
      purchaseCelebrationTimeout = null;
    }

    const overlay = document.createElement("div");
    overlay.className = "purchase-celebration";
    overlay.innerHTML =
      '<div class="purchase-celebration-card">' +
      '<div class="purchase-celebration-coin-wrap">' +
      '<span class="purchase-celebration-coin"></span>' +
      "</div>" +
      '<p class="purchase-celebration-kicker">Compra completada</p>' +
      "<h3>+" +
      formatCoins(payment.coins) +
      " monedas</h3>" +
      "<p>" +
      pack.title +
      " se acredito correctamente en tu balance." +
      "</p>" +
      '<span class="purchase-celebration-total">Total actual: ' +
      formatCoins(window.NSREconomy.getCoins()) +
      " monedas</span>" +
      "</div>";

    document.body.appendChild(overlay);

    function closeCelebration() {
      overlay.classList.remove("purchase-celebration-visible");
      window.setTimeout(function () {
        overlay.remove();
      }, 280);
    }

    window.requestAnimationFrame(function () {
      overlay.classList.add("purchase-celebration-visible");
    });

    overlay.addEventListener("click", closeCelebration, { once: true });

    purchaseCelebrationTimeout = window.setTimeout(closeCelebration, 2600);
  }

  function playImmortalPassCelebration() {
    if (typeof document === "undefined" || !document.body) {
      return;
    }

    const previous = document.querySelector(".purchase-celebration");

    if (previous) {
      previous.remove();
    }

    if (purchaseCelebrationTimeout) {
      window.clearTimeout(purchaseCelebrationTimeout);
      purchaseCelebrationTimeout = null;
    }

    const overlay = document.createElement("div");
    overlay.className = "purchase-celebration";
    overlay.innerHTML =
      '<div class="purchase-celebration-card purchase-celebration-card-pass">' +
      '<div class="purchase-celebration-coin-wrap">' +
      '<span class="purchase-celebration-shield"></span>' +
      "</div>" +
      '<p class="purchase-celebration-kicker">Pase activado</p>' +
      "<h3>PASE INMORTAL</h3>" +
      "<p>Tu dinosaurio ahora corre con inmunidad premium al dano en este navegador.</p>" +
      '<span class="purchase-celebration-total">Vidas protegidas para todas tus partidas</span>' +
      "</div>";

    document.body.appendChild(overlay);

    function closeCelebration() {
      overlay.classList.remove("purchase-celebration-visible");
      window.setTimeout(function () {
        overlay.remove();
      }, 280);
    }

    window.requestAnimationFrame(function () {
      overlay.classList.add("purchase-celebration-visible");
    });

    overlay.addEventListener("click", closeCelebration, { once: true });
    purchaseCelebrationTimeout = window.setTimeout(closeCelebration, 2800);
  }

  function setSelectedPack(packId) {
    const pack = getPackById(packId);

    if (!pack) {
      return;
    }

    activePackId = pack.id;
    renderPacks();

    if (packSelectionEl) {
      packSelectionEl.textContent =
        "Paquete seleccionado: " +
        pack.title +
        " (" +
        formatCoins(pack.coins) +
        " monedas por " +
        pack.priceLabel +
        ").";
    }

    setPurchaseMessage(
      "Checkout listo para " +
        pack.title +
        ". Pulsa el boton de PayPal para completar la compra dentro del sitio."
    );
    renderPayPalButtons();
  }

  function renderPacks() {
    if (!packsGrid) {
      return;
    }

    packsGrid.innerHTML = "";

    window.NSREconomy.coinPacks.forEach(function (pack) {
      const card = document.createElement("article");
      const button = document.createElement("button");
      const isActive = pack.id === activePackId;

      card.className = "feature-detail-card store-pack-card";
      if (isActive) {
        card.classList.add("store-pack-card-active");
      }
      card.innerHTML =
        '<div class="store-pack-top">' +
        '<span class="card-tag">' +
        pack.priceLabel +
        "</span>" +
        '<span class="store-pack-amount">' +
        formatCoins(pack.coins) +
        " monedas</span>" +
        "</div>" +
        "<h3>" +
        pack.title +
        "</h3>" +
        "<p>" +
        pack.detail +
        "</p>";

      button.className = "button button-primary";
      button.type = "button";
      button.textContent = isActive ? "Paquete activo" : "Elegir paquete";
      button.addEventListener("click", function () {
        setSelectedPack(pack.id);
      });

      card.appendChild(button);
      packsGrid.appendChild(card);
    });
  }

  async function fetchJson(url, options) {
    const response = await fetch(url, options || {});
    const text = await response.text();
    const payload = text ? JSON.parse(text) : {};

    if (!response.ok || payload.ok === false) {
      throw new Error(payload.message || "La operacion no pudo completarse.");
    }

    return payload;
  }

  async function getPaypalConfig() {
    if (paypalConfig) {
      return paypalConfig;
    }

    const payload = await fetchJson(FUNCTION_BASE + "/paypal-client-config?ts=" + Date.now(), {
      cache: "no-store",
    });

    if (!payload.ready || !payload.clientId) {
      throw new Error("Elige un paquete para comprar.");
    }

    paypalConfig = payload;
    return paypalConfig;
  }

  function removeExistingPaypalSdk() {
    document.querySelectorAll('script[data-paypal-sdk-nsr="true"]').forEach(function (node) {
      node.remove();
    });

    try {
      delete window[PAYPAL_NAMESPACE];
    } catch (error) {
      window[PAYPAL_NAMESPACE] = undefined;
    }
  }

  function loadPaypalSdk(clientId, currencyCode, environment) {
    const sdkKey = [clientId, currencyCode || "USD", environment || "sandbox"].join("|");
    const existingSdk = window[PAYPAL_NAMESPACE];

    if (loadedPaypalSdkKey === sdkKey && existingSdk && typeof existingSdk.Buttons === "function") {
      return Promise.resolve(existingSdk);
    }

    if (loadedPaypalSdkKey !== sdkKey) {
      removeExistingPaypalSdk();
      paypalSdkPromise = null;
    }

    if (paypalSdkPromise) {
      return paypalSdkPromise;
    }

    paypalSdkPromise = new Promise(function (resolve, reject) {
      const script = document.createElement("script");
      script.src =
        "https://www.paypal.com/sdk/js?client-id=" +
        encodeURIComponent(clientId) +
        "&currency=" +
        encodeURIComponent(currencyCode || "USD") +
        "&intent=capture&components=buttons";
      script.setAttribute("data-namespace", PAYPAL_NAMESPACE);
      script.setAttribute("data-paypal-sdk-nsr", "true");
      script.async = true;
      script.onload = function () {
        const paypalSdk = window[PAYPAL_NAMESPACE];

        if (paypalSdk && typeof paypalSdk.Buttons === "function") {
          loadedPaypalSdkKey = sdkKey;
          resolve(paypalSdk);
          return;
        }

        reject(new Error("PayPal cargo sin el componente de botones."));
      };
      script.onerror = function () {
        paypalSdkPromise = null;
        reject(new Error("No se pudo cargar el SDK de PayPal."));
      };
      document.head.appendChild(script);
    });

    return paypalSdkPromise;
  }

  async function renderPayPalButtons() {
    if (!paypalButtonsEl) {
      return;
    }

    const pack = getPackById(activePackId);
    const renderToken = ++paypalRenderToken;
    paypalButtonsEl.innerHTML = "";

    if (!pack) {
      paypalButtonsEl.dataset.state = "idle";
      setPaypalMessage("La pasarela de PayPal se cargara aqui cuando elijas un paquete.");
      return;
    }

    paypalButtonsEl.dataset.state = "loading";
    setPaypalMessage("Cargando checkout seguro para " + pack.title + "...");

    try {
      const config = await getPaypalConfig();
      const paypal = await loadPaypalSdk(config.clientId, config.currencyCode, config.environment);

      if (renderToken !== paypalRenderToken || activePackId !== pack.id) {
        return;
      }

      const host = document.createElement("div");
      host.className = "paypal-button-host";
      paypalButtonsEl.innerHTML = "";
      paypalButtonsEl.appendChild(host);

      await paypal
        .Buttons({
          style: {
            layout: "vertical",
            color: "gold",
            shape: "pill",
            label: "paypal",
            tagline: false,
            height: 46,
          },
          createOrder: function () {
            setPurchaseMessage("Creando la orden segura para " + pack.title + "...");

            return fetchJson(FUNCTION_BASE + "/create-paypal-order", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                packId: pack.id,
                walletId: window.NSREconomy.getWalletId(),
              }),
            }).then(function (payload) {
              return payload.orderId;
            });
          },
          onApprove: function (data) {
            setPurchaseMessage("Pago aprobado. Confirmando captura en PayPal...");
            setPaypalMessage("Acreditando monedas en tu balance...");

            return fetchJson(FUNCTION_BASE + "/capture-paypal-order", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                orderId: data.orderID,
              }),
            })
              .then(function (payload) {
                const grant = window.NSREconomy.applyPaidCoinGrant(payload.payment);
                updateBalance();

                if (!grant.ok) {
                  throw new Error("PayPal confirmo el pago, pero no se pudo acreditar localmente.");
                }

                if (grant.duplicate) {
                  setPurchaseMessage("Este pedido ya habia sido acreditado anteriormente.");
                  setPaypalMessage("No se duplicaron monedas para el mismo pedido.");
                  return;
                }

                setPurchaseMessage(
                  "Compra confirmada: " +
                    pack.title +
                    " sumo " +
                    formatCoins(payload.payment.coins) +
                    " monedas a tu balance."
                );
                setPaypalMessage("Pago completado con exito en " + payload.payment.currencyCode + ".");
                playPurchaseCelebration(pack, payload.payment);
              })
              .catch(function (error) {
                setPurchaseMessage(error.message || "No se pudo confirmar la compra.");
                setPaypalMessage("PayPal devolvio un error durante la captura.");
              });
          },
          onCancel: function () {
            setPurchaseMessage("Pago cancelado. Tu balance no cambio.");
            setPaypalMessage("Puedes intentarlo de nuevo con el mismo paquete o cambiar de pack.");
          },
          onError: function () {
            setPurchaseMessage("PayPal no pudo completar el checkout.");
            setPaypalMessage("Revisa la configuracion de PayPal o prueba mas tarde.");
          },
        })
        .render(host);

      if (renderToken !== paypalRenderToken || activePackId !== pack.id) {
        return;
      }

      paypalButtonsEl.dataset.state = "ready";
      setPaypalMessage(
        "El boton de PayPal ya esta listo para comprar " +
          formatCoins(pack.coins) +
          " monedas."
      );
    } catch (error) {
      if (renderToken !== paypalRenderToken) {
        return;
      }

      paypalButtonsEl.dataset.state = "error";
      paypalButtonsEl.innerHTML = "";
      setPurchaseMessage(error.message || "No se pudo inicializar la tienda de PayPal.");
      setPaypalMessage("Elige un paquete para comprar.");
    }
  }

  async function renderImmortalPassPaypalButtons() {
    if (!immortalPassPaypalButtonsEl) {
      return;
    }

    const pass = window.NSREconomy.getImmortalPassData();
    const renderToken = ++immortalPassRenderToken;
    immortalPassPaypalButtonsEl.innerHTML = "";

    if (pass.owned) {
      immortalPassPaypalButtonsEl.dataset.state = "ready";
      setImmortalPassPaypalMessage("El Pase Inmortal ya esta activo en este navegador.");
      return;
    }

    immortalPassPaypalButtonsEl.dataset.state = "loading";
    setImmortalPassPaypalMessage("Cargando checkout seguro para el Pase Inmortal...");

    try {
      const config = await getPaypalConfig();
      const paypal = await loadPaypalSdk(config.clientId, config.currencyCode, config.environment);

      if (renderToken !== immortalPassRenderToken) {
        return;
      }

      const host = document.createElement("div");
      host.className = "paypal-button-host";
      immortalPassPaypalButtonsEl.innerHTML = "";
      immortalPassPaypalButtonsEl.appendChild(host);

      await paypal
        .Buttons({
          style: {
            layout: "vertical",
            color: "gold",
            shape: "pill",
            label: "paypal",
            tagline: false,
            height: 46,
          },
          createOrder: function () {
            setPurchaseMessage("Creando la orden segura para el Pase Inmortal...");

            return fetchJson(FUNCTION_BASE + "/create-paypal-order", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                itemType: "pass",
                itemId: pass.id,
                walletId: window.NSREconomy.getWalletId(),
              }),
            }).then(function (payload) {
              return payload.orderId;
            });
          },
          onApprove: function (data) {
            setPurchaseMessage("Pago aprobado. Confirmando el Pase Inmortal...");
            setImmortalPassPaypalMessage("Activando el pase en tu balance local...");

            return fetchJson(FUNCTION_BASE + "/capture-paypal-order", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                orderId: data.orderID,
              }),
            })
              .then(function (payload) {
                const grant = window.NSREconomy.applyPaidPurchase(payload.payment);
                updateBalance();

                if (!grant.ok) {
                  throw new Error("PayPal confirmo el pago, pero no se pudo activar el pase.");
                }

                setPurchaseMessage("Compra confirmada: el Pase Inmortal ya esta activo.");
                setImmortalPassMessage(
                  "El pase inmortal se activo correctamente y ya protege las vidas del runner."
                );
                setImmortalPassPaypalMessage("Pago completado con exito en " + payload.payment.currencyCode + ".");
                playImmortalPassCelebration();
                refreshImmortalPassState();
              })
              .catch(function (error) {
                setPurchaseMessage(error.message || "No se pudo confirmar la compra del pase.");
                setImmortalPassPaypalMessage("PayPal devolvio un error durante la captura.");
              });
          },
          onCancel: function () {
            setPurchaseMessage("Pago cancelado. El Pase Inmortal no se activo.");
            setImmortalPassPaypalMessage("Puedes intentarlo de nuevo cuando quieras.");
          },
          onError: function () {
            setPurchaseMessage("PayPal no pudo completar el checkout del pase.");
            setImmortalPassPaypalMessage("Revisa la configuracion de PayPal o prueba mas tarde.");
          },
        })
        .render(host);

      if (renderToken !== immortalPassRenderToken) {
        return;
      }

      immortalPassPaypalButtonsEl.dataset.state = "ready";
      setImmortalPassPaypalMessage("El boton de PayPal ya esta listo para activar el pase.");
    } catch (error) {
      if (renderToken !== immortalPassRenderToken) {
        return;
      }

      immortalPassPaypalButtonsEl.dataset.state = "error";
      immortalPassPaypalButtonsEl.innerHTML = "";
      setPurchaseMessage(error.message || "No se pudo inicializar la compra del pase.");
      setImmortalPassPaypalMessage("Elige una opcion para comprar el pase.");
    }
  }

  function refreshImmortalPassState() {
    const pass = window.NSREconomy.getImmortalPassData();

    if (immortalPassCoinsBtn) {
      immortalPassCoinsBtn.disabled = pass.owned;
      immortalPassCoinsBtn.textContent = pass.owned
        ? "Pase activo"
        : "Comprar por " + formatCoins(pass.priceCoins) + " monedas";
    }

    if (pass.owned) {
      setImmortalPassMessage(
        pass.equipped
          ? "El pase inmortal esta equipado y protege las vidas del dinosaurio. Puedes guardarlo o equiparlo con la tecla I."
          : "El pase inmortal esta comprado, pero ahora mismo esta guardado. Pulsa I en la partida para volver a equiparlo."
      );
      if (immortalPassPaypalButtonsEl) {
        immortalPassPaypalButtonsEl.innerHTML = "";
        immortalPassPaypalButtonsEl.dataset.state = "ready";
      }
      setImmortalPassPaypalMessage(
        pass.equipped
          ? "El Pase Inmortal ya esta equipado en este navegador."
          : "El Pase Inmortal esta comprado y puede volver a equiparse con I."
      );
      return;
    }

    setImmortalPassMessage(
      "Todavia no tienes el Pase Inmortal. Puedes activarlo por 20,000 monedas o US$5.99."
    );
    renderImmortalPassPaypalButtons();
  }

  function purchaseImmortalPassWithCoins() {
    const purchase = window.NSREconomy.purchaseImmortalPassWithCoins();

    if (!purchase.ok) {
      setImmortalPassMessage(
        "Necesitas " + formatCoins(purchase.price || 20000) + " monedas para activar el pase."
      );
      return;
    }

    updateBalance();
    setPurchaseMessage("Compra completada: el Pase Inmortal ya protege tus partidas.");
    setImmortalPassMessage("Pase activado correctamente con monedas.");
    playImmortalPassCelebration();
    refreshImmortalPassState();
  }

  function setRewardMessage(message) {
    if (rewardStatusEl) {
      rewardStatusEl.textContent = message;
    }
  }

  function refreshRewardState() {
    if (!rewardBtn || rewardCountdown) {
      return;
    }

    const state = window.NSREconomy.getRewardedState();
    rewardBtn.disabled = !state.ready;

    if (state.ready) {
      setRewardMessage("La recompensa gratuita esta lista para usarse.");
      return;
    }

    setRewardMessage(
      "Vuelve en " + window.NSREconomy.formatTimeRemaining(state.remainingMs) + " para reclamar mas monedas gratis."
    );
  }

  function setSwordMessage(message) {
    if (swordStatusEl) {
      swordStatusEl.textContent = message;
    }
  }

  function refreshSwordState() {
    if (!swordBtn || swordCountdown) {
      return;
    }

    const state = window.NSREconomy.getSwordRentalState();
    swordBtn.disabled = state.active;

    if (state.active) {
      setSwordMessage(
        "La espada esta activa por " +
          window.NSREconomy.formatTimeRemaining(state.remainingMs) +
          " y seguira con el dino en todo momento."
      );
      return;
    }

    setSwordMessage("Mira un anuncio de 30 segundos para activar la espada por 30 minutos.");
  }

  function startRewardFlow() {
    if (!rewardBtn || rewardCountdown) {
      return;
    }

    const state = window.NSREconomy.getRewardedState();

    if (!state.ready) {
      refreshRewardState();
      return;
    }

    if (window.NSRRewardedAds && window.NSRRewardedAds.isConfigured()) {
      rewardBtn.disabled = true;
      setRewardMessage("Preparando anuncio recompensado...");

      window.NSRRewardedAds.requestReward({
        onStatus: function (message) {
          setRewardMessage(message);
        },
      }).then(function (result) {
        rewardBtn.disabled = false;

        if (result.ok && result.granted) {
          const grant = window.NSREconomy.claimRewardedCoins();

          if (grant.ok) {
            updateBalance();
            setRewardMessage(
              "Listo. Ganaste " + formatCoins(grant.rewardAmount) + " monedas en tu balance local."
            );
          } else {
            refreshRewardState();
          }
          return;
        }

        if (result.fallback) {
          setRewardMessage(result.message || "No hubo fill. Activando demostracion local...");
          window.setTimeout(function () {
            startRewardDemoFallback();
          }, 500);
          return;
        }

        setRewardMessage(result.message || "No se pudo completar el anuncio recompensado.");
        refreshRewardState();
      });
      return;
    }

    startRewardDemoFallback();
  }

  function startRewardDemoFallback() {
    if (!rewardBtn || rewardCountdown) {
      return;
    }

    let remaining = 12;
    rewardBtn.disabled = true;
    setRewardMessage("Reproduciendo demostracion de anuncio recompensado... " + remaining + "s");

    rewardCountdown = window.setInterval(function () {
      remaining -= 1;

      if (remaining > 0) {
        setRewardMessage("Reproduciendo demostracion de anuncio recompensado... " + remaining + "s");
        return;
      }

      window.clearInterval(rewardCountdown);
      rewardCountdown = null;

      const result = window.NSREconomy.claimRewardedCoins();

      if (result.ok) {
        updateBalance();
        setRewardMessage(
          "Listo. Ganaste " + formatCoins(result.rewardAmount) + " monedas en tu balance local."
        );
      }

      refreshRewardState();
    }, 1000);
  }

  function startSwordFlow() {
    if (!swordBtn || swordCountdown) {
      return;
    }

    const rentalState = window.NSREconomy.getSwordRentalState();

    if (rentalState.active) {
      refreshSwordState();
      return;
    }

    if (window.NSRRewardedAds && window.NSRRewardedAds.isConfigured()) {
      swordBtn.disabled = true;
      setSwordMessage("Preparando anuncio de espada...");

      window.NSRRewardedAds.requestReward({
        onStatus: function (message) {
          setSwordMessage(message);
        },
      }).then(function (result) {
        swordBtn.disabled = false;

        if (result.ok && result.granted) {
          window.NSREconomy.activateSwordRental();
          refreshSwordState();
          return;
        }

        if (result.fallback) {
          setSwordMessage(result.message || "No hubo fill. Activando demostracion local...");
          window.setTimeout(function () {
            startSwordDemoFallback();
          }, 500);
          return;
        }

        setSwordMessage(result.message || "No se pudo completar el anuncio de espada.");
        refreshSwordState();
      });
      return;
    }

    startSwordDemoFallback();
  }

  function startSwordDemoFallback() {
    if (!swordBtn || swordCountdown) {
      return;
    }

    let remaining = 30;
    swordBtn.disabled = true;
    setSwordMessage("Reproduciendo anuncio de espada... " + remaining + "s");

    swordCountdown = window.setInterval(function () {
      remaining -= 1;

      if (remaining > 0) {
        setSwordMessage("Reproduciendo anuncio de espada... " + remaining + "s");
        return;
      }

      window.clearInterval(swordCountdown);
      swordCountdown = null;
      window.NSREconomy.activateSwordRental();
      refreshSwordState();
    }, 1000);
  }

  if (rewardBtn) {
    rewardBtn.addEventListener("click", function () {
      startRewardFlow();
    });
  }

  if (swordBtn) {
    swordBtn.addEventListener("click", function () {
      startSwordFlow();
    });
  }

  if (immortalPassCoinsBtn) {
    immortalPassCoinsBtn.addEventListener("click", function () {
      purchaseImmortalPassWithCoins();
    });
  }

  window.addEventListener("nsr:economy-changed", function () {
    updateBalance();
    refreshRewardState();
    refreshSwordState();
    refreshImmortalPassState();
  });

  activePackId = (getPackById("runner") || window.NSREconomy.coinPacks[0] || {}).id || null;
  updateBalance();
  renderPacks();
  if (activePackId) {
    setSelectedPack(activePackId);
  }
  refreshRewardState();
  refreshSwordState();
  refreshImmortalPassState();
})();
