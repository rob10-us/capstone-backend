export const STARTING_GOLD = 50;
export const CAMEL_COST = 10;
export const WATER_COST = 1;
export const GUIDE_COST = 8;
export const CAMEL_CAPACITY = 10;

/** Calculates remaining gold after starting caravan setup purchases */
export function calculateRemainingGold(camels, water, hasGuide) {
  const camelCost = camels * CAMEL_COST;
  const waterCost = water * WATER_COST;
  const guideCost = hasGuide ? GUIDE_COST : 0;

  return STARTING_GOLD - camelCost - waterCost - guideCost;
}
