"use strict";

const { getStoreItem } = require("./_lib/coin-packs");
const { jsonResponse, paypalFetch } = require("./_lib/paypal");

function parseBody(event) {
  try {
    return event.body ? JSON.parse(event.body) : {};
  } catch (error) {
    return null;
  }
}

function buildPaymentPayload(order) {
  const purchaseUnit = Array.isArray(order.purchase_units) ? order.purchase_units[0] || null : null;
  const customId = purchaseUnit && purchaseUnit.custom_id ? String(purchaseUnit.custom_id) : "";
  const customParts = customId.split("|");
  const itemType = customParts[0] === "pass" ? "pass" : "coins";
  const itemId = customParts[1] || (purchaseUnit && purchaseUnit.reference_id) || "";
  const walletId = customParts.slice(2).join("|");
  const item = getStoreItem(itemType, itemId);
  const captures =
    purchaseUnit &&
    purchaseUnit.payments &&
    Array.isArray(purchaseUnit.payments.captures)
      ? purchaseUnit.payments.captures
      : [];
  const capture = captures[0] || null;

  return {
    item: item,
    payment: {
      provider: "paypal",
      orderId: order.id,
      captureId: capture && capture.id ? capture.id : "",
      walletId: walletId,
      itemType: itemType,
      itemId: itemId,
      packId: itemType === "coins" ? itemId : "",
      passId: itemType === "pass" ? itemId : "",
      coins: item && itemType === "coins" ? item.coins : 0,
      amount:
        purchaseUnit && purchaseUnit.amount && purchaseUnit.amount.value
          ? purchaseUnit.amount.value
          : item
            ? item.priceValue
            : "",
      currencyCode:
        purchaseUnit && purchaseUnit.amount && purchaseUnit.amount.currency_code
          ? purchaseUnit.amount.currency_code
          : item
            ? item.currencyCode
            : "USD",
      status: order.status || (capture && capture.status) || "",
    },
  };
}

exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return jsonResponse(405, {
      ok: false,
      message: "Metodo no permitido.",
    });
  }

  const body = parseBody(event);

  if (!body || !body.orderId) {
    return jsonResponse(400, {
      ok: false,
      message: "Falta el identificador de la orden.",
    });
  }

  const orderId = String(body.orderId).trim();
  let order;

  try {
    order = await paypalFetch("/v2/checkout/orders/" + encodeURIComponent(orderId) + "/capture", {
      method: "POST",
      body: "{}",
    });
  } catch (error) {
    if (error.statusCode === 422 || error.statusCode === 409) {
      try {
        order = await paypalFetch("/v2/checkout/orders/" + encodeURIComponent(orderId));
      } catch (fallbackError) {
        return jsonResponse(fallbackError.statusCode || 500, {
          ok: false,
          message: "No se pudo confirmar el estado final del pago en PayPal.",
          detail: fallbackError.payload || null,
        });
      }
    } else {
      return jsonResponse(error.statusCode || 500, {
        ok: false,
        message: "PayPal no pudo capturar la orden.",
        detail: error.payload || null,
      });
    }
  }

  const payload = buildPaymentPayload(order);

  if (order.status !== "COMPLETED" || !payload.item) {
    return jsonResponse(409, {
      ok: false,
      message: "La orden existe, pero todavia no aparece como completada.",
    });
  }

  return jsonResponse(200, {
    ok: true,
    payment: payload.payment,
  });
};
