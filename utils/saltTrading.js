import { CARGO_CAPACITY } from "#utils/caravanSetup";

export const SALT_COST = 2;

/** returns error message for an invalid purchase, or null if valid */
export function validateSaltPurchase(caravan, saltToBuy, waterToUnload) {
  if (!Number.isInteger(saltToBuy) || saltToBuy < 0) {
    return "You must enter a whole number of 0 or more for purchasing Salt";
  }

  if (!Number.isInteger(waterToUnload) || waterToUnload < 0) {
    return "You must enter a whole number of 0 or more for unloading Water";
  }

  if (waterToUnload > caravan.water) {
    return "You cannot unload more water than your caravan currently has";
  }

  const purchaseCost = saltToBuy * SALT_COST;

  if (purchaseCost > caravan.gold) {
    return "You do not have enough gold for this salt.";
  }

  const waterRemaining = caravan.water - waterToUnload;
  const totalSalt = caravan.salt + saltToBuy;
  const cargoCapacity = caravan.camels * CARGO_CAPACITY;

  if (waterRemaining + totalSalt > cargoCapacity) {
    return "This purchase would put you over your caravan's cargo capacity.";
  }

  return null;
}

/** calculates supplies after salt purchase and unloading water */
export function purchaseSalt(caravan, saltToBuy, waterToUnload) {
  return {
    ...caravan,
    water: caravan.water - waterToUnload,
    salt: caravan.salt + saltToBuy,
    gold: caravan.gold - saltToBuy * SALT_COST,
  };
}
