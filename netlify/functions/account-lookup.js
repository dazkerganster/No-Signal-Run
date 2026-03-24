"use strict";

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
    body: JSON.stringify(payload),
  };
}

function getEnv(name) {
  return String(process.env[name] || "").trim();
}

async function readJson(response) {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch (error) {
    return {};
  }
}

function getDisplayName(user) {
  const metadata = user && user.user_metadata ? user.user_metadata : {};
  return (
    String(metadata.username || metadata.display_name || "").trim() ||
    String(user.email || "").split("@")[0] ||
    "Jugador"
  );
}

function maskEmail(email) {
  const safeEmail = String(email || "");
  const parts = safeEmail.split("@");

  if (parts.length !== 2) {
    return "";
  }

  const local = parts[0];
  const domain = parts[1];
  const visible = local.slice(0, 2);
  return visible + "***@" + domain;
}

async function fetchUsersPage(page) {
  const supabaseUrl = getEnv("SUPABASE_URL").replace(/\/+$/, "");
  const serviceRoleKey = getEnv("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !serviceRoleKey) {
    const error = new Error("Missing Supabase admin configuration");
    error.statusCode = 500;
    throw error;
  }

  const response = await fetch(
    supabaseUrl + "/auth/v1/admin/users?page=" + page + "&per_page=200",
    {
      headers: {
        apikey: serviceRoleKey,
        Authorization: "Bearer " + serviceRoleKey,
      },
    }
  );
  const payload = await readJson(response);

  if (!response.ok) {
    const error = new Error("Supabase admin lookup failed");
    error.statusCode = response.status || 500;
    error.payload = payload;
    throw error;
  }

  return Array.isArray(payload.users) ? payload.users : [];
}

async function collectUsers(limitPages) {
  const all = [];

  for (let page = 1; page <= limitPages; page += 1) {
    const users = await fetchUsersPage(page);
    all.push.apply(all, users);

    if (users.length < 200) {
      break;
    }
  }

  return all;
}

exports.handler = async function (event) {
  if (event.httpMethod !== "GET") {
    return jsonResponse(405, {
      ok: false,
      message: "Metodo no permitido.",
    });
  }

  if (!getEnv("SUPABASE_URL") || !getEnv("SUPABASE_SERVICE_ROLE_KEY")) {
    return jsonResponse(200, {
      ok: false,
      ready: false,
      message: "Configura SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY para activar el detector.",
    });
  }

  const params = new URLSearchParams(event.queryStringParameters || {});
  const mode = String(params.get("mode") || "search").trim().toLowerCase();

  try {
    const users = await collectUsers(5);

    if (mode === "detect") {
      const email = String(params.get("email") || "").trim().toLowerCase();

      if (!email) {
        return jsonResponse(400, {
          ok: false,
          message: "Falta el correo para comprobar la cuenta.",
        });
      }

      const match = users.find(function (user) {
        return String(user.email || "").trim().toLowerCase() === email;
      });

      return jsonResponse(200, {
        ok: true,
        ready: true,
        created: !!match,
        profile: match
          ? {
              username: getDisplayName(match),
              email: maskEmail(match.email),
              confirmed: !!match.email_confirmed_at,
            }
          : null,
      });
    }

    const query = String(params.get("q") || "")
      .trim()
      .toLowerCase();

    if (query.length < 2) {
      return jsonResponse(200, {
        ok: true,
        ready: true,
        results: [],
      });
    }

    const results = users
      .filter(function (user) {
        const username = getDisplayName(user).toLowerCase();
        const email = String(user.email || "").toLowerCase();
        return username.indexOf(query) !== -1 || email.indexOf(query) !== -1;
      })
      .slice(0, 8)
      .map(function (user) {
        return {
          id: user.id,
          username: getDisplayName(user),
          email: maskEmail(user.email),
          confirmed: !!user.email_confirmed_at,
        };
      });

    return jsonResponse(200, {
      ok: true,
      ready: true,
      results,
    });
  } catch (error) {
    return jsonResponse(error.statusCode || 500, {
      ok: false,
      ready: false,
      message: "No se pudo consultar el estado de cuentas en este momento.",
      detail: error.payload || null,
    });
  }
};
