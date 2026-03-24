(function () {
  "use strict";

  const AUTH_FUNCTION_URL = "/.netlify/functions/auth-client-config";
  const SUPABASE_SDK_URL = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
  const header = document.querySelector(".site-header");
  const accountPage = document.querySelector("[data-auth-page]");

  let authConfig = null;
  let authClient = null;
  let sdkPromise = null;
  let authShell = null;
  let authStatusEl = null;
  let loginForm = null;
  let registerForm = null;
  let accountPanel = null;
  let accountEmailEl = null;
  let accountStateEl = null;
  let accountLogoutBtn = null;
  let userSearchForm = null;
  let userSearchResultsEl = null;
  let registerEmailCheckEl = null;

  function getAccountHref() {
    return "./account.html";
  }

  function setHeaderLoadingState(message) {
    if (!header) {
      return;
    }

    ensureHeaderAuthShell();
    authShell.innerHTML =
      '<a class="button button-secondary header-auth-link" href="' +
      getAccountHref() +
      '">Cuenta</a>' +
      '<span class="header-auth-email">' +
      message +
      "</span>";
  }

  function ensureHeaderAuthShell() {
    if (!header) {
      return null;
    }

    if (authShell && document.contains(authShell)) {
      return authShell;
    }

    authShell = document.createElement("div");
    authShell.className = "header-auth-shell";

    const anchor = header.querySelector(".global-coin-pill, .header-cta");
    if (anchor) {
      header.insertBefore(authShell, anchor);
    } else {
      header.appendChild(authShell);
    }

    return authShell;
  }

  function cacheAccountElements() {
    if (!accountPage) {
      return;
    }

    authStatusEl = document.getElementById("authStatusMessage");
    loginForm = document.getElementById("loginForm");
    registerForm = document.getElementById("registerForm");
    accountPanel = document.getElementById("accountPanel");
    accountEmailEl = document.getElementById("accountEmailValue");
    accountStateEl = document.getElementById("accountStateValue");
    accountLogoutBtn = document.getElementById("accountLogoutBtn");
    userSearchForm = document.getElementById("userSearchForm");
    userSearchResultsEl = document.getElementById("userSearchResults");
    registerEmailCheckEl = document.getElementById("registerEmailCheck");
  }

  function setAccountMessage(message, tone) {
    if (!authStatusEl) {
      return;
    }

    authStatusEl.textContent = message;
    authStatusEl.dataset.tone = tone || "neutral";
  }

  function setInlineMessage(element, message, tone) {
    if (!element) {
      return;
    }

    element.textContent = message;
    element.dataset.tone = tone || "neutral";
  }

  function looksLikeDuplicateSignup(result) {
    const identities =
      result &&
      result.data &&
      result.data.user &&
      Array.isArray(result.data.user.identities)
        ? result.data.user.identities
        : null;

    return !!identities && identities.length === 0 && !(result.data && result.data.session);
  }

  async function lookupAccountByEmail(email) {
    const response = await fetch(
      "/.netlify/functions/account-lookup?mode=detect&email=" + encodeURIComponent(email),
      {
        cache: "no-store",
      }
    );
    const payload = await response.json();

    if (!response.ok || !payload.ok) {
      throw new Error(payload.message || "No se pudo comprobar la cuenta.");
    }

    return payload;
  }

  async function runRegisterEmailCheck(email) {
    const safeEmail = String(email || "").trim();

    if (!safeEmail) {
      setInlineMessage(
        registerEmailCheckEl,
        "El sistema comprobara automaticamente si ese correo ya tiene una cuenta creada.",
        "neutral"
      );
      return {
        created: false,
      };
    }

    setInlineMessage(registerEmailCheckEl, "Comprobando si ya existe una cuenta con ese correo...", "neutral");

    try {
      const payload = await lookupAccountByEmail(safeEmail);

      if (payload.created) {
        setInlineMessage(
          registerEmailCheckEl,
          "Ya existe una cuenta con ese correo. Inicia sesion o usa otro correo para registrarte.",
          "warning"
        );
      } else {
        setInlineMessage(
          registerEmailCheckEl,
          "No hay una cuenta creada con ese correo. Puedes registrarte sin problema.",
          "success"
        );
      }

      return payload;
    } catch (error) {
      setInlineMessage(
        registerEmailCheckEl,
        error.message || "No se pudo comprobar si esa cuenta ya existe.",
        "error"
      );
      return {
        created: false,
        error: true,
      };
    }
  }

  async function fetchAuthConfig() {
    if (authConfig) {
      return authConfig;
    }

    const response = await fetch(AUTH_FUNCTION_URL + "?ts=" + Date.now(), {
      cache: "no-store",
    });
    const payload = await response.json();

    if (!response.ok || !payload.ready) {
      throw new Error(
        (payload && payload.message) ||
          "El sistema de acceso todavia no esta configurado en este sitio."
      );
    }

    authConfig = payload;
    return authConfig;
  }

  function loadSupabaseSdk() {
    if (window.supabase && typeof window.supabase.createClient === "function") {
      return Promise.resolve(window.supabase);
    }

    if (sdkPromise) {
      return sdkPromise;
    }

    sdkPromise = new Promise(function (resolve, reject) {
      const existing = document.querySelector('script[data-supabase-sdk="true"]');

      if (existing) {
        existing.addEventListener("load", function () {
          resolve(window.supabase);
        });
        existing.addEventListener("error", function () {
          reject(new Error("No se pudo cargar Supabase Auth."));
        });
        return;
      }

      const script = document.createElement("script");
      script.src = SUPABASE_SDK_URL;
      script.async = true;
      script.setAttribute("data-supabase-sdk", "true");
      script.onload = function () {
        if (window.supabase && typeof window.supabase.createClient === "function") {
          resolve(window.supabase);
          return;
        }

        reject(new Error("Supabase cargo sin el cliente esperado."));
      };
      script.onerror = function () {
        reject(new Error("No se pudo cargar Supabase Auth."));
      };
      document.head.appendChild(script);
    });

    return sdkPromise;
  }

  async function getAuthClient() {
    if (authClient) {
      return authClient;
    }

    const config = await fetchAuthConfig();
    const supabase = await loadSupabaseSdk();
    authClient = supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
    return authClient;
  }

  function updateHeaderSession(session) {
    if (!header) {
      return;
    }

    ensureHeaderAuthShell();

    if (session && session.user) {
      authShell.innerHTML =
        '<a class="button button-secondary header-auth-link" href="' +
        getAccountHref() +
        '">Cuenta</a>' +
        '<span class="header-auth-email">' +
        session.user.email +
        "</span>" +
        '<button class="button button-secondary header-auth-logout" type="button">Salir</button>';

      const logoutBtn = authShell.querySelector(".header-auth-logout");
      logoutBtn.addEventListener("click", async function () {
        const client = await getAuthClient();
        await client.auth.signOut();
      });
      return;
    }

    authShell.innerHTML =
      '<a class="button button-secondary header-auth-link" href="' +
      getAccountHref() +
      '">Cuenta</a>';
  }

  function updateAccountSession(session) {
    if (!accountPanel || !accountEmailEl || !accountStateEl || !accountLogoutBtn) {
      return;
    }

    if (session && session.user) {
      accountPanel.hidden = false;
      accountEmailEl.textContent = session.user.email || "Sesion activa";
      accountStateEl.textContent = "Autenticado";
      accountLogoutBtn.disabled = false;
      return;
    }

    accountPanel.hidden = false;
    accountEmailEl.textContent = "Sin sesion";
    accountStateEl.textContent = "Invitado";
    accountLogoutBtn.disabled = true;
  }

  async function wireAccountForms(client) {
    if (userSearchForm) {
      userSearchForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const query = userSearchForm.querySelector('input[name="query"]').value.trim();

        if (!query || query.length < 2) {
          userSearchResultsEl.innerHTML =
            '<p class="auth-inline-result" data-tone="warning">Escribe al menos 2 caracteres para buscar usuarios.</p>';
          return;
        }

        userSearchResultsEl.innerHTML =
          '<p class="auth-inline-result" data-tone="neutral">Buscando usuarios...</p>';

        try {
          const response = await fetch(
            "/.netlify/functions/account-lookup?q=" + encodeURIComponent(query),
            {
              cache: "no-store",
            }
          );
          const payload = await response.json();

          if (!response.ok || !payload.ok) {
            throw new Error(payload.message || "No se pudo buscar usuarios.");
          }

          if (!payload.results || !payload.results.length) {
            userSearchResultsEl.innerHTML =
              '<p class="auth-inline-result" data-tone="warning">No se encontraron usuarios con ese termino.</p>';
            return;
          }

          userSearchResultsEl.innerHTML = payload.results
            .map(function (user) {
              return (
                '<article class="auth-user-result">' +
                "<strong>" +
                user.username +
                "</strong>" +
                "<span>" +
                user.email +
                "</span>" +
                "<small>" +
                (user.confirmed ? "Correo confirmado" : "Correo pendiente") +
                "</small>" +
                "</article>"
              );
            })
            .join("");
        } catch (error) {
          userSearchResultsEl.innerHTML =
            '<p class="auth-inline-result" data-tone="error">' +
            (error.message || "No se pudo completar la busqueda de usuarios.") +
            "</p>";
        }
      });
    }

    if (registerForm) {
      const registerEmailInput = registerForm.querySelector('input[name="email"]');

      if (registerEmailInput && registerEmailCheckEl) {
        registerEmailInput.addEventListener("blur", function () {
          runRegisterEmailCheck(registerEmailInput.value);
        });
      }

      registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const username = registerForm.querySelector('input[name="username"]').value.trim();
        const email = registerForm.querySelector('input[name="email"]').value.trim();
        const password = registerForm.querySelector('input[name="password"]').value;
        const confirmPassword = registerForm.querySelector('input[name="confirmPassword"]').value;

        if (!username || !email || !password) {
          setAccountMessage("Completa nombre de usuario, correo y contrasena para registrarte.", "warning");
          return;
        }

        if (password !== confirmPassword) {
          setAccountMessage("Las contrasenas no coinciden.", "warning");
          return;
        }

        const accountCheck = await runRegisterEmailCheck(email);

        if (accountCheck.error) {
          setAccountMessage(
            "No se pudo comprobar si ese correo ya existe. Intenta otra vez en un momento.",
            "warning"
          );
          return;
        }

        if (accountCheck.created) {
          setAccountMessage(
            "Ese correo ya tiene una cuenta creada. Inicia sesion o usa otro correo.",
            "warning"
          );
          return;
        }

        setAccountMessage("Creando tu cuenta...", "neutral");

        const result = await client.auth.signUp({
          email,
          password,
          options: {
            data: {
              username,
              display_name: username,
            },
            emailRedirectTo: window.location.origin + "/account.html",
          },
        });

        if (result.error) {
          setAccountMessage(result.error.message || "No se pudo crear la cuenta.", "error");
          return;
        }

        if (looksLikeDuplicateSignup(result)) {
          setAccountMessage(
            "Ese correo ya estaba registrado. Inicia sesion o usa otro correo para crear una cuenta nueva.",
            "warning"
          );
          setInlineMessage(
            registerEmailCheckEl,
            "Ese correo ya esta ocupado por una cuenta existente.",
            "warning"
          );
          return;
        }

        if (result.data && result.data.session) {
          setAccountMessage("Cuenta creada y sesion iniciada correctamente.", "success");
        } else {
          setAccountMessage(
            "Cuenta creada. Revisa tu correo para confirmar el acceso si Supabase tiene verificacion por email activa.",
            "success"
          );
        }

        registerForm.reset();
        setInlineMessage(
          registerEmailCheckEl,
          "El sistema comprobara automaticamente si ese correo ya tiene una cuenta creada.",
          "neutral"
        );
      });
    }

    if (loginForm) {
      loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = loginForm.querySelector('input[name="email"]').value.trim();
        const password = loginForm.querySelector('input[name="password"]').value;

        if (!email || !password) {
          setAccountMessage("Completa correo y contrasena para iniciar sesion.", "warning");
          return;
        }

        setAccountMessage("Iniciando sesion...", "neutral");

        const result = await client.auth.signInWithPassword({
          email,
          password,
        });

        if (result.error) {
          setAccountMessage(result.error.message || "No se pudo iniciar sesion.", "error");
          return;
        }

        setAccountMessage("Sesion iniciada correctamente.", "success");
        loginForm.reset();
      });
    }

    if (accountLogoutBtn) {
      accountLogoutBtn.addEventListener("click", async function () {
        setAccountMessage("Cerrando sesion...", "neutral");
        const result = await client.auth.signOut();

        if (result.error) {
          setAccountMessage(result.error.message || "No se pudo cerrar la sesion.", "error");
          return;
        }

        setAccountMessage("Sesion cerrada.", "success");
      });
    }
  }

  async function bootAuth() {
    cacheAccountElements();
    setHeaderLoadingState("Cuenta");

    try {
      const client = await getAuthClient();
      const sessionResult = await client.auth.getSession();
      const session = sessionResult.data ? sessionResult.data.session : null;

      updateHeaderSession(session);
      updateAccountSession(session);

      client.auth.onAuthStateChange(function (_event, nextSession) {
        updateHeaderSession(nextSession);
        updateAccountSession(nextSession);
      });

      await wireAccountForms(client);

      if (accountPage) {
        setAccountMessage(
          session && session.user
            ? "Tu cuenta esta lista y la sesion ya quedo activa en este navegador."
            : "Puedes crear una cuenta real o iniciar sesion con email y contrasena.",
          "neutral"
        );
      }
    } catch (error) {
      updateHeaderSession(null);

      if (accountPage) {
        updateAccountSession(null);
        setAccountMessage(
          error.message || "El sistema de acceso todavia no esta disponible en este sitio.",
          "warning"
        );
      }
    }
  }

  bootAuth();
})();
