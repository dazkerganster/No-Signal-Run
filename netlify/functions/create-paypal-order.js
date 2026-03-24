"use strict";

const { getStoreItem } = require("./_lib/coin-packs");
const { getSiteUrl, jsonResponse, paypalFetch } = require("./_lib/paypal");

function parseBody(event) {
  try {
    return event.body ? JSON.parse(event.body) : {};
  } catch (error) {
    return null;
  }
}

exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return jsonResponse(405, {
      ok: false,
      message: "Metodo no permitido.",
    });
  }

  const body = parseBody(event);

  if (!body) {
    return jsonResponse(400, {
      ok: false,
      message: "El cuerpo de la solicitud no es valido.",
    });
  }

  const itemType = body.itemType === "pass" ? "pass" : "coins";
  const itemId = String(itemType === "pass" ? body.itemId || "" : body.packId || "").trim();
  const item = getStoreItem(itemType, itemId);

  if (!item) {
    return jsonResponse(400, {
      ok: false,
      message:
        itemType === "pass"
          ? "El pase solicitado no existe."
          : "El paquete de monedas no existe.",
    });
  }

  const walletId = String(body.walletId || "guest").trim().slice(0, 90) || "guest";

  try {
    const order = await paypalFetch("/v2/checkout/orders", {
      method: "POST",
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            reference_id: item.id,
            custom_id: (itemType + "|" + item.id + "|" + walletId).slice(0, 127),
            description:
              itemType === "pass"
                ? (item.title + " - acceso premium en No Signal Run").slice(0, 127)
                : (item.title + " - " + item.coins + " monedas en No Signal Run").slice(0, 127),
            amount: {
              currency_code: item.currencyCode,
              value: item.priceValue,
            },
          },
        ],
        payment_source: {
          paypal: {
            experience_context: {
              brand_name: "No Signal Run",
              landing_page: "LOGIN",
              user_action: "PAY_NOW",
              shipping_preference: "NO_SHIPPING",
              return_url: getSiteUrl() + "/coins.html?paypal=approved",
              cancel_url: getSiteUrl() + "/coins.html?paypal=cancelled",
            },
          },
        },
      }),
    });

    return jsonResponse(200, {
      ok: true,
      orderId: order.id,
      status: order.status,
    });
  } catch (error) {
    return jsonResponse(error.statusCode || 500, {
      ok: false,
      message: "No se pudo crear la orden de PayPal.",
      detail: error.payload || null,
    });
  }
};
