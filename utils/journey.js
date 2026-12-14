export const DAYS_TO_TAGHAZA = 5;
export const DAYS_TO_SANDSTORM = 3;
export const DAYS_WITHOUT_WATER_LIMIT = 3;
export const DAYS_TO_OASIS = 3;

/**Travel advances 1 day at a time, stops if the caravan perishes. */
export function travelCaravan(caravan, travelDays, nextScene) {
  let water = caravan.water;
  let daysElapsed = caravan.days_elapsed;
  let daysWithoutWater = caravan.days_without_water;
  let status = caravan.status;

  for (let day = 0; day < travelDays && status === "active"; day++) {
    daysElapsed++;

    if (water > 0) {
      water--;
      daysWithoutWater = 0;
    } else {
      daysWithoutWater++;
    }

    if (daysWithoutWater >= DAYS_WITHOUT_WATER_LIMIT) {
      status = "perished";
    }
  }

  return {
    ...caravan,
    water,
    days_elapsed: daysElapsed,
    days_without_water: daysWithoutWater,
    status,
    current_scene: status === "active" ? nextScene : caravan.current_scene,
  };
}
