(function () {
  "use strict";

  const baseConfig = window.NSRAdManagerConfig || {};
  const config = {
    enabled: Boolean(baseConfig.enabled),
    rewardedAdUnitPath: String(baseConfig.rewardedAdUnitPath || "").trim(),
    rewardAmount: Math.max(1, Math.floor(Number(baseConfig.rewardAmount) || 120)),
    rewardLabel: String(baseConfig.rewardLabel || "120 monedas").trim() || "120 monedas",
    fallbackToDemo: baseConfig.fallbackToDemo !== false,
  };

  let gptPromise = null;
  let listenersBound = false;
  let servicesEnabled = false;
  let activeRequest = null;

  function ensureGoogletag() {
    if (!window.googletag) {
      window.googletag = { cmd: [] };
    } else if (!Array.isArray(window.googletag.cmd)) {
      window.googletag.cmd = [];
    }
  }

  function destroyActiveSlot() {
    if (!activeRequest || !activeRequest.slot || !window.googletag || !window.googletag.destroySlots) {
      return;
    }

    try {
      window.googletag.destroySlots([activeRequest.slot]);
    } catch (error) {
      return;
    }
  }

  function resolveActiveRequest(result) {
    if (!activeRequest) {
      return;
    }

    const request = activeRequest;
    destroyActiveSlot();
    activeRequest = null;
    request.resolve(result);
  }

  function bindListeners() {
    if (listenersBound) {
      return;
    }

    ensureGoogletag();

    window.googletag.cmd.push(function () {
      const pubads = window.googletag.pubads();

      pubads.addEventListener("rewardedSlotReady", function (event) {
        if (!activeRequest || event.slot !== activeRequest.slot) {
          return;
        }

        if (typeof activeRequest.onStatus === "function") {
          activeRequest.onStatus("Anuncio recompensado listo. Abriendo vista...");
        }

        event.makeRewardedVisible();
      });

      pubads.addEventListener("rewardedSlotGranted", function (event) {
        if (!activeRequest || event.slot !== activeRequest.slot) {
          return;
        }

        activeRequest.granted = true;
      });

      pubads.addEventListener("rewardedSlotClosed", function (event) {
        if (!activeRequest || event.slot !== activeRequest.slot) {
          return;
        }

        if (activeRequest.granted) {
          resolveActiveRequest({
            ok: true,
            granted: true,
            rewardAmount: config.rewardAmount,
            rewardLabel: config.rewardLabel,
          });
          return;
        }

        resolveActiveRequest({
          ok: false,
          granted: false,
          cancelled: true,
          fallback: false,
          message: "El anuncio se cerro antes de completar la recompensa.",
        });
      });

      pubads.addEventListener("slotRenderEnded", function (event) {
        if (!activeRequest || event.slot !== activeRequest.slot || !event.isEmpty) {
          return;
        }

        resolveActiveRequest({
          ok: false,
          granted: false,
          fallback: config.fallbackToDemo,
          message: "No habia un anuncio recompensado disponible en este momento.",
        });
      });

      listenersBound = true;
    });
  }

  function loadGpt() {
    if (window.googletag && typeof window.googletag.apiReady === "boolean" && window.googletag.apiReady) {
      bindListeners();
      return Promise.resolve(window.googletag);
    }

    if (gptPromise) {
      return gptPromise;
    }

    ensureGoogletag();

    gptPromise = new Promise(function (resolve, reject) {
      const existing = document.querySelector('script[data-gpt-rewarded="true"]');

      if (existing) {
        existing.addEventListener("load", function () {
          bindListeners();
          resolve(window.googletag);
        });
        existing.addEventListener("error", function () {
          reject(new Error("No se pudo cargar Google Publisher Tag."));
        });
        return;
      }

      const script = document.createElement("script");
      script.async = true;
      script.src = "https://securepubads.g.doubleclick.net/tag/js/gpt.js";
      script.dataset.gptRewarded = "true";
      script.onload = function () {
        bindListeners();
        resolve(window.googletag);
      };
      script.onerror = function () {
        reject(new Error("No se pudo cargar Google Publisher Tag."));
      };
      document.head.appendChild(script);
    });

    return gptPromise;
  }

  function isConfigured() {
    return config.enabled && !!config.rewardedAdUnitPath;
  }

  function requestReward(options) {
    const requestOptions = options || {};

    if (activeRequest) {
      return Promise.resolve({
        ok: false,
        granted: false,
        fallback: false,
        message: "Ya hay un anuncio recompensado en proceso.",
      });
    }

    if (!isConfigured()) {
      return Promise.resolve({
        ok: false,
        granted: false,
        fallback: config.fallbackToDemo,
        message: "Configura tu ad unit rewarded de Google Ad Manager para activar esta ruta.",
      });
    }

    return loadGpt()
      .then(function () {
        return new Promise(function (resolve) {
          window.googletag.cmd.push(function () {
            if (!servicesEnabled) {
              window.googletag.enableServices();
              servicesEnabled = true;
            }

            const slot = window.googletag.defineOutOfPageSlot(
              config.rewardedAdUnitPath,
              window.googletag.enums.OutOfPageFormat.REWARDED
            );

            if (!slot) {
              resolve({
                ok: false,
                granted: false,
                fallback: config.fallbackToDemo,
                message: "Este dispositivo o pagina no soporta rewarded ads de GPT.",
              });
              return;
            }

            slot.addService(window.googletag.pubads());
            activeRequest = {
              slot: slot,
              resolve: resolve,
              granted: false,
              onStatus: requestOptions.onStatus,
            };

            if (typeof requestOptions.onStatus === "function") {
              requestOptions.onStatus("Buscando un anuncio recompensado disponible...");
            }

            window.googletag.display(slot);
          });
        });
      })
      .catch(function (error) {
        return {
          ok: false,
          granted: false,
          fallback: config.fallbackToDemo,
          message: error.message || "No se pudo inicializar Google Ad Manager.",
        };
      });
  }

  window.NSRRewardedAds = {
    config: config,
    isConfigured: isConfigured,
    requestReward: requestReward,
  };
})();
