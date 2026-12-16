import express from "express";
const router = express.Router();
export default router;

import {
  createCaravan,
  getCaravanByIdAndUserId,
  getCaravansByUserId,
  updateCaravanJourney,
  updateCaravanSupplies,
} from "#db/queries/caravans";

import requireUser from "#middleware/requireUser";
import requireBody from "#middleware/requireBody";

import {
  validateCaravanSetup,
  calculateRemainingGold,
} from "#utils/caravanSetup";

import {
  travelCaravan,
  DAYS_TO_TAGHAZA,
  DAYS_TO_SANDSTORM,
  DAYS_TO_OASIS,
  DAYS_TO_WALATA,
  completeJourney,
} from "#utils/journey";

import { validateSaltPurchase, purchaseSalt } from "#utils/saltTrading";

import {
  validateStormChoice,
  waitOutStorm,
  followGuide,
  pushThroughStorm,
} from "#utils/sandstorm";

import {
  validateOasisChoice,
  refillAtPool,
  continueWithoutRefilling,
  filterWaterWithGuide,
} from "#utils/oasis";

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

/** Lists all the logged in user's saved caravans */
router.get("/", requireUser, async (req, res) => {
  const caravans = await getCaravansByUserId(req.user.id);

  res.send(caravans);
});

/** Loads a saved caravan belonging to the logged-in user. */
router.route("/:id").get(requireUser, async (req, res) => {
  const caravanId = Number(req.params.id);

  const caravan = await getCaravanByIdAndUserId(caravanId, req.user.id);

  if (!caravan) {
    return res.status(404).send("Caravan not found.");
  }

  res.send(caravan);
});

/** Caravan travels along the next available scene of the journey and saves the journey outcome */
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

  let travelDays;
  let nextScene;

  if (caravan.current_scene === "sijilmasa") {
    travelDays = DAYS_TO_TAGHAZA;
    nextScene = "taghaza";
  } else if (caravan.current_scene === "leaving_taghaza") {
    travelDays = DAYS_TO_SANDSTORM;
    nextScene = "sandstorm";
  } else if (caravan.current_scene === "after_sandstorm") {
    travelDays = DAYS_TO_OASIS;
    nextScene = "oasis";
  } else if (caravan.current_scene === "leaving_oasis") {
    travelDays = DAYS_TO_WALATA;
    nextScene = "walata";
  } else {
    return res
      .status(409)
      .send("Finish the current encounter before going forward");
  }
  let updatedCaravan = travelCaravan(caravan, travelDays, nextScene);

  if (
    updatedCaravan.status === "active" &&
    updatedCaravan.current_scene === "walata"
  ) {
    updatedCaravan = completeJourney(updatedCaravan);
  }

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

/** validates and saves caravan's salt purchase and supplies at Taghaza */
router
  .route("/:id/salt")
  .post(requireUser, requireBody(["saltToBuy"]), async (req, res) => {
    const caravanId = Number(req.params.id);
    const { saltToBuy } = req.body;

    const caravan = await getCaravanByIdAndUserId(caravanId, req.user.id);

    if (!caravan) {
      return res.status(404).send("caravan not found");
    }

    if (caravan.status !== "active" || caravan.current_scene !== "taghaza") {
      return res
        .status(409)
        .send("Only active caravans currently at Taghaza can purchase salt");
    }

    const error = validateSaltPurchase(caravan, saltToBuy);

    if (error) {
      return res.status(400).send(error);
    }

    const supplies = purchaseSalt(caravan, saltToBuy);

    const savedCaravan = await updateCaravanSupplies(
      caravanId,
      req.user.id,
      supplies,
    );

    if (!savedCaravan) {
      return res
        .status(409)
        .send("Your caravan is no longer available for this purchase");
    }

    res.send(savedCaravan);
  });

/** Applies and saves the caravan's sandstorm choice. */
router
  .route("/:id/storm")
  .post(requireUser, requireBody(["choice"]), async (req, res) => {
    const caravanId = Number(req.params.id);
    const { choice } = req.body;

    const caravan = await getCaravanByIdAndUserId(caravanId, req.user.id);

    if (!caravan) {
      return res.status(404).send("Caravan not found.");
    }

    if (caravan.status !== "active" || caravan.current_scene !== "sandstorm") {
      return res
        .status(409)
        .send(
          "Only active caravans currently caught in the sandstorm can choose an option",
        );
    }

    const error = validateStormChoice(caravan, choice);

    if (error) {
      return res.status(400).send(error);
    }

    let updatedCaravan;

    if (choice === "wait") {
      updatedCaravan = waitOutStorm(caravan);
    } else if (choice === "guide") {
      updatedCaravan = followGuide(caravan);
    } else {
      updatedCaravan = pushThroughStorm(caravan);
    }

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
          "Your caravan's progress changed, this storm choice was not saved.",
        );
    }

    res.send(savedCaravan);
  });

/** applies and saves the caravan's choice at the oasis */
router
  .route("/:id/oasis")
  .post(requireUser, requireBody(["choice"]), async (req, res) => {
    const caravanId = Number(req.params.id);
    const { choice } = req.body;

    const caravan = await getCaravanByIdAndUserId(caravanId, req.user.id);

    if (!caravan) {
      return res.status(404).send("Caravan not found.");
    }

    if (caravan.status !== "active" || caravan.current_scene !== "oasis") {
      return res
        .status(409)
        .send("Only active caravans at the oasis can choose an option");
    }

    const error = validateOasisChoice(caravan, choice);

    if (error) {
      return res.status(400).send(error);
    }

    let updatedCaravan;

    if (choice === "pool") {
      updatedCaravan = refillAtPool(caravan);
    } else if (choice === "continue") {
      updatedCaravan = continueWithoutRefilling(caravan);
    } else {
      updatedCaravan = filterWaterWithGuide(caravan);
    }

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
          "Your caravan's progress changed. This choice at the oasis was not saved.",
        );
    }

    res.send(savedCaravan);
  });
