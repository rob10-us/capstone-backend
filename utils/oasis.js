import { travelCaravan } from "#utils/journey";
import { CARGO_CAPACITY } from "#utils/caravanSetup";

export const MAX_OASIS_REFILL = 3;
export const CONTAMINATION_CHANCE = 0.5;
export const ILLNESS_DAYS = 2;

/** returns an error for invalid oasis choice or null if valid */
export function validateOasisChoice(caravan, choice) {
  if (!["pool", "continue", "guide"].includes(choice)) {
    return "Choose a valid oasis option";
  }

  if (choice === "guide" && !caravan.has_guide) {
    return "You need a guide to choose this option";
  }

  return null;
}

/** adds up to three waterskins without exceeding cargo capacity */
export function refillWater(caravan) {
  const cargoCapacity = caravan.camels * CARGO_CAPACITY;
  const availableSpace = Math.max(
    0,
    cargoCapacity - caravan.salt - caravan.water,
  );
  const waterAdded = Math.min(MAX_OASIS_REFILL, availableSpace);
  const water = caravan.water + waterAdded;

  return {
    ...caravan,
    water,
    days_without_water: water > 0 ? 0 : caravan.days_without_water,
  };
}

/** refills water at the pool, risking illness and water and time loss */
export function refillAtPool(caravan, roll = Math.random()) {
  const isContaminated = roll < CONTAMINATION_CHANCE;

  if (isContaminated) {
    return travelCaravan(caravan, ILLNESS_DAYS, "leaving_oasis");
  }

  const refilledCaravan = refillWater(caravan);

  return {
    ...refilledCaravan,
    current_scene: "leaving_oasis",
  };
}

/** Leaves without changing supplies or days elapsed */
export function continueWithoutRefilling(caravan) {
  return {
    ...caravan,
    current_scene: "leaving_oasis",
  };
}

/** Use guide to filter water, avoids illness or time delay*/
export function filterWaterWithGuide(caravan) {
  const refilledCaravan = refillWater(caravan);

  return {
    ...refilledCaravan,
    current_scene: "leaving_oasis",
  };
}
