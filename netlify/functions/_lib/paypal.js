"use strict";

function jsonResponse(statusCode, payload) {
  return {
    statusCode: statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
    body: JSON.stringify(payload),
  };
}

function getEnv(name, fallback) {
  const value = (process.env[name] || "").trim();
  return value || fallback || "";
}

function getRequiredEnv(name) {
  const value = getEnv(name, "");

  if (!value) {
    const error = new Error("Missing environment variable " + name);
    error.statusCode = 500;
    throw error;
  }

  return value;
}

function getPayPalBaseUrl() {
  return getEnv("PAYPAL_ENV", "sandbox").toLowerCase() === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";
}

function getSiteUrl() {
  return getEnv("SITE_URL", "http://localhost:8888").replace(/\/+$/, "");
}

function getPublicConfig() {
  return {
    ready: true,
    clientId: getRequiredEnv("PAYPAL_CLIENT_ID"),
    currencyCode: "USD",
    environment: getEnv("PAYPAL_ENV", "sandbox").toLowerCase(),
  };
}

async function readJson(response) {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch (error) {
    return {
      raw: text,
    };
  }
}

async function getAccessToken() {
  const clientId = getRequiredEnv("PAYPAL_CLIENT_ID");
  const clientSecret = getRequiredEnv("PAYPAL_CLIENT_SECRET");
  const credentials = Buffer.from(clientId + ":" + clientSecret).toString("base64");
  const response = await fetch(getPayPalBaseUrl() + "/v1/oauth2/token", {
    method: "POST",
    headers: {
      Authorization: "Basic " + credentials,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  const payload = await readJson(response);

  if (!response.ok || !payload.access_token) {
    const error = new Error("No se pudo obtener el token de PayPal.");
    error.statusCode = response.status || 500;
    error.payload = payload;
    throw error;
  }

  return payload.access_token;
}

async function paypalFetch(path, options) {
  const accessToken = await getAccessToken();
  const request = options || {};
  const headers = Object.assign(
    {
      Authorization: "Bearer " + accessToken,
    },
    request.headers || {}
  );

  if (request.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(getPayPalBaseUrl() + path, {
    method: request.method || "GET",
    headers: headers,
    body: request.body,
  });
  const payload = await readJson(response);

  if (!response.ok) {
    const error = new Error("La API de PayPal respondio con error.");
    error.statusCode = response.status || 500;
    error.payload = payload;
    throw error;
  }

  return payload;
}

module.exports = {
  jsonResponse,
  getPublicConfig,
  getSiteUrl,
  paypalFetch,
};
