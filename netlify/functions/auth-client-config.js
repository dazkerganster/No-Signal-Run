"use strict";

const { jsonResponse } = require("./_lib/paypal");

function getEnv(name) {
  return String(process.env[name] || "").trim();
}

exports.handler = async function () {
  const supabaseUrl = getEnv("SUPABASE_URL");
  const supabaseAnonKey = getEnv("SUPABASE_ANON_KEY");

  if (!supabaseUrl || !supabaseAnonKey) {
    return jsonResponse(200, {
      ready: false,
      message: "Configura SUPABASE_URL y SUPABASE_ANON_KEY para activar el acceso real.",
    });
  }

  return jsonResponse(200, {
    ready: true,
    supabaseUrl: supabaseUrl.replace(/\/+$/, ""),
    supabaseAnonKey,
  });
};
