import express from "express";
const router = express.Router();
export default router;

import { createCaravan } from "#db/queries/caravans";
import requireUser from "#middleware/requireUser";
import requireBody from "#middleware/requireBody";
import {
  validateCaravanSetup,
  calculateRemainingGold,
} from "#utils/caravanSetup";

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
