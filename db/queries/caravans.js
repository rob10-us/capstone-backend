import db from "#db/client";

/** Saves caravan belonging to a user and returns the starting supplies (water, salt, camels, gold, guide) */

export async function createCaravan(
  name,
  camels,
  water,
  gold,
  hasGuide,
  userId,
) {
  const sql = `
    INSERT INTO caravans
        (name, camels, water, gold, has_guide, user_id)
        VALUES
        ($1, $2, $3, $4, $5, $6)
        RETURNING *
        `;

  const {
    rows: [caravan],
  } = await db.query(sql, [name, camels, water, gold, hasGuide, userId]);

  return caravan;
}

/** Gets caravan by ID and checks that it belongs to that user */
export async function getCaravanByIdAndUserId(caravanId, userId) {
  const sql = `
    SELECT *
    FROM caravans
    WHERE id = $1 AND user_id = $2
    `;

  const {
    rows: [caravan],
  } = await db.query(sql, [caravanId, userId]);

  return caravan;
}

/** saves caravan journey progress for caravan belonging to the user */
export async function updateCaravanJourney(
  caravanId,
  userId,
  journey,
  expectedScene,
  expectedDaysElapsed,
) {
  const sql = `
  UPDATE caravans
  SET water = $1,
    days_elapsed = $2,
    days_without_water = $3,
    status = $4,
    current_scene = $5
  WHERE id = $6 AND user_id = $7 AND current_scene = $8 AND days_elapsed = $9 AND status = 'active'
  RETURNING *
  `;

  const {
    rows: [caravan],
  } = await db.query(sql, [
    journey.water,
    journey.days_elapsed,
    journey.days_without_water,
    journey.status,
    journey.current_scene,
    caravanId,
    userId,
    expectedScene,
    expectedDaysElapsed,
  ]);

  return caravan;
}

/** saves salt purchase if the owner's supplies have not changed. */
export async function updateCaravanSupplies(
  caravanId,
  userId,
  supplies,
  previousSupplies,
) {
  const sql = `
  UPDATE caravans
  SET water = $1,
      salt = $2,
      gold = $3
  WHERE id = $4
    AND user_id = $5
    AND current_scene = 'taghaza'
    AND status = 'active'
    AND water = $6
    AND salt = $7
    AND gold = $8
  RETURNING *
  `;

  const {
    rows: [caravan],
  } = await db.query(sql, [
    supplies.water,
    supplies.salt,
    supplies.gold,
    caravanId,
    userId,
    previousSupplies.water,
    previousSupplies.salt,
    previousSupplies.gold,
  ]);

  return caravan;
}
