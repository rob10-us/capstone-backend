import express from "express";
const router = express.Router();
export default router;

import {
  createCaravan,
  getCaravanByIdAndUserId,
  updateCaravanJourney,
} from "#db/queries/caravans";
import requireUser from "#middleware/requireUser";
import requireBody from "#middleware/requireBody";
import {
  validateCaravanSetup,
  calculateRemainingGold,
} from "#utils/caravanSetup";
import { travelCaravan, DAYS_TO_TAGHAZA } from "#utils/journey";

/** Validates the caravan IDs used in this router */
router.param("id", (req, res, next, id) => {
  const caravanId = Number(id);

  if (!Number.isInteger(caravanId) || caravanId <= 0) {
    return res.status(400).send("A valid caravan ID is required.");
  }

  next();
});

/**Validates the caravan setup, calculates remaining gold, and saves the caravan values for supplies and guide */
router
  .route("/")
  .post(
    requireUser,
    requireBody(["name", "camels", "water", "hasGuide"]),
    async (req, res) => {
      const { name, camels, water, hasGuide } = req.body;

      const error = validateCaravanSetup(name, camels, water, hasGuide);

      if (error) {
        return res.status(400).send(error);
      }

      const gold = calculateRemainingGold(camels, water, hasGuide);

      const caravan = await createCaravan(
        name.trim(),
        camels,
        water,
        gold,
        hasGuide,
        req.user.id,
      );
      res.status(201).send(caravan);
    },
  );

/** Loads a saved caravan belonging to the logged-in user. */
router.route("/:id").get(requireUser, async (req, res) => {
  const caravanId = Number(req.params.id);

  const caravan = await getCaravanByIdAndUserId(caravanId, req.user.id);

  if (!caravan) {
    return res.status(404).send("Caravan not found.");
  }

  res.send(caravan);
});

/** Caravan travels from Sijilmasa to Taghaza and saves the journey outcome */
router.route("/:id/travel").post(requireUser, async (req, res) => {
  const caravanId = Number(req.params.id);

  const caravan = await getCaravanByIdAndUserId(caravanId, req.user.id);

  if (!caravan) {
    return res.status(404).send("Caravan not found.");
  }

  if (caravan.status === "perished") {
    return res
      .status(409)
      .send("Your caravan perished and is unable to continue.");
  }

  if (caravan.status === "completed") {
    return res.status(409).send("Your caravan already finished the journey");
  }
  if (caravan.current_scene !== "sijilmasa") {
    return res.status(409).send("Your caravan already left Sijilmasa.");
  }

  const updatedCaravan = travelCaravan(caravan, DAYS_TO_TAGHAZA, "taghaza");

  const savedCaravan = await updateCaravanJourney(
    caravanId,
    req.user.id,
    updatedCaravan,
    caravan.current_scene,
    caravan.days_elapsed,
  );

  if (!savedCaravan) {
    return res
      .status(409)
      .send(
        "Your caravan's progress changed - the travel request was not saved.",
      );
  }

  res.send(savedCaravan);
});
