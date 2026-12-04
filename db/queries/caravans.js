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
