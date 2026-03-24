"use strict";

const { getPublicConfig, jsonResponse } = require("./_lib/paypal");

exports.handler = async function () {
  try {
    return jsonResponse(200, getPublicConfig());
  } catch (error) {
    return jsonResponse(200, {
      ready: false,
      message: "Configura PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET y SITE_URL para activar PayPal.",
    });
  }
};
