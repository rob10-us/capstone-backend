import { travelCaravan } from "#utils/journey";
import { CARGO_CAPACITY } from "#utils/caravanSetup";

export const STORM_WAIT_DAYS = 3;
export const STORM_GUIDE_DAYS = 1;
export const CAMEL_LOSS_CHANCE = 0.5;

/** returns an error for invalid storm choice or null if valid */
export function validateStormChoice(caravan, choice) {
  if (!["wait", "push", "guide"].includes(choice)) {
    return "Choose a valid way to face the storm";
  }

  if (choice === "guide" && !caravan.has_guide) {
    return "You need a guide to choose this option";
  }

  return null;
}

/** applies the time and water cost of waiting out the storm */

export function waitOutStorm(caravan) {
  return travelCaravan(caravan, STORM_WAIT_DAYS, "after_sandstorm");
}

/** applies the time and water cost of following the guide to shelter */
export function followGuide(caravan) {
  return travelCaravan(caravan, STORM_GUIDE_DAYS, "after_sandstorm");
}

/** Pushes through storm, 50/50 chance at losing a camel and losing cargo*/
export function pushThroughStorm(caravan, roll = Math.random()) {
  const losesCamel = roll < CAMEL_LOSS_CHANCE;
  const camels = losesCamel ? caravan.camels - 1 : caravan.camels;
  const cargoCapacity = camels * CARGO_CAPACITY;

  const water = Math.min(caravan.water, cargoCapacity);
  const salt = Math.min(caravan.salt, cargoCapacity - water);

  return {
    ...caravan,
    camels,
    water,
    salt,
    current_scene: "after_sandstorm",
  };
}
