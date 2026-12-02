export const STARTING_GOLD = 50;
export const CAMEL_COST = 10;
export const WATER_COST = 1;
export const GUIDE_COST = 8;
export const CARGO_CAPACITY = 10;

/** Calculates remaining gold after starting caravan setup purchases */
export function calculateRemainingGold(camels, water, hasGuide) {
  const camelCost = camels * CAMEL_COST;
  const waterCost = water * WATER_COST;
  const guideCost = hasGuide ? GUIDE_COST : 0;

  return STARTING_GOLD - camelCost - waterCost - guideCost;
}

/** returns error message for any invalid setup, or null for a valid setup */

export function validateCaravanSetup(name, camels, water, hasGuide) {
  if (typeof name !== "string" || !name.trim()) {
    return "You must enter a caravan name.";
  }

  if (camels !== 2 && camels !== 3) {
    return "You must choose to bring either 2 or 3 camels.";
  }

  if (!Number.isInteger(water) || water < 0) {
    return "You must enter a whole number of 0 or higher for water.";
  }

  if (hasGuide !== true && hasGuide !== false) {
    return "Guide selection must be true or false.";
  }

  if (water > camels * CARGO_CAPACITY) {
    return "You have too much water and are over cargo capacity.";
  }

  if (calculateRemainingGold(camels, water, hasGuide) < 0) {
    return "You do not have enough gold to purchase these supplies. Try changing your purchase amounts.";
  }

  return null;
}
