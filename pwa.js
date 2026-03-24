(function () {
  var installButton = document.getElementById("installAppBtn");
  var statusLabel = document.getElementById("appInstallStatus");
  var deferredPrompt = null;

  function tr(message) {
    if (window.NSRTranslator && typeof window.NSRTranslator.translateText === "function") {
      return window.NSRTranslator.translateText(message);
    }

    return message;
  }

  function setStatus(message) {
    if (statusLabel) {
      statusLabel.textContent = tr(message);
    }
  }

  function setInstalledState() {
    if (installButton) {
      installButton.disabled = true;
      installButton.textContent = tr("App instalada");
    }

    setStatus("No Signal Run ya esta instalada o abierta como app.");
  }

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./service-worker.js").catch(function () {
        setStatus("No se pudo registrar el modo app sin conexion en este navegador.");
      });
    });
  }

  if (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone) {
    setInstalledState();
  }

  window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    deferredPrompt = event;

    if (installButton) {
      installButton.disabled = false;
    }

    setStatus("La instalacion esta lista. Usa el boton para agregar la app al PC.");
  });

  window.addEventListener("appinstalled", function () {
    deferredPrompt = null;
    setInstalledState();
  });

  if (installButton) {
    installButton.addEventListener("click", function () {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function () {
          deferredPrompt = null;
        });
        return;
      }

      setStatus(
        "Si no aparece el instalador, abre esta pagina en Chrome o Edge y usa el menu del navegador para instalar la app."
      );
    });
  }

  if (!deferredPrompt && !window.matchMedia("(display-mode: standalone)").matches) {
    setStatus(
      "En Chrome o Edge para PC puedes instalar No Signal Run desde el icono de instalacion o desde el menu del navegador."
    );
  }
})();
