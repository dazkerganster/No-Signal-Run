"use strict";

const coinPacks = [
  {
    id: "pulse",
    coins: 150,
    priceValue: "0.30",
    currencyCode: "USD",
    title: "Paquete Pulse",
  },
  {
    id: "starter",
    coins: 500,
    priceValue: "0.99",
    currencyCode: "USD",
    title: "Paquete Scout",
  },
  {
    id: "runner",
    coins: 1200,
    priceValue: "2.49",
    currencyCode: "USD",
    title: "Paquete Runner",
  },
  {
    id: "storm",
    coins: 2800,
    priceValue: "4.99",
    currencyCode: "USD",
    title: "Paquete Sandstorm",
  },
  {
    id: "vault",
    coins: 6500,
    priceValue: "9.99",
    currencyCode: "USD",
    title: "Paquete Vault",
  },
  {
    id: "titan",
    coins: 10000,
    priceValue: "15.99",
    currencyCode: "USD",
    title: "Paquete Titan",
  },
  {
    id: "empire",
    coins: 25000,
    priceValue: "29.99",
    currencyCode: "USD",
    title: "Paquete Empire",
  },
  {
    id: "colossus",
    coins: 50000,
    priceValue: "50.00",
    currencyCode: "USD",
    title: "Paquete Colossus",
  },
  {
    id: "legend",
    coins: 100000,
    priceValue: "99.99",
    currencyCode: "USD",
    title: "Paquete Legend",
  },
];

const gamePasses = [
  {
    id: "immortal-pass",
    itemType: "pass",
    entitlementId: "immortal-pass",
    priceCoins: 20000,
    priceValue: "5.99",
    currencyCode: "USD",
    title: "Pase Inmortal",
  },
];

function getPackById(packId) {
  return (
    coinPacks.find(function (pack) {
      return pack.id === packId;
    }) || null
  );
}

function getGamePassById(passId) {
  return (
    gamePasses.find(function (pass) {
      return pass.id === passId;
    }) || null
  );
}

function getStoreItem(itemType, itemId) {
  if (itemType === "pass") {
    return getGamePassById(itemId);
  }

  return getPackById(itemId);
}

module.exports = {
  coinPacks,
  gamePasses,
  getPackById,
  getGamePassById,
  getStoreItem,
};
