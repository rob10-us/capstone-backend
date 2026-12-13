import { travelCaravan } from "#utils/journey";

export const STORM_WAIT_DAYS = 3;
export const STORM_GUIDE_DAYS = 1;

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
