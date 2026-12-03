import express from "express";
const router = express.Router();
export default router;

import { createUser, getUserByUsernameAndPassword } from "#db/queries/users";
import requireBody from "#middleware/requireBody";
import { createToken } from "#utils/jwt";

router
  .route("/register")
  .post(requireBody(["username", "password"]), async (req, res) => {
    const { username, password } = req.body;

    if (typeof username !== "string" || !username.trim()) {
      return res.status(400).send("You must enter a username.");
    }

    if (typeof password !== "string" || !password.trim()) {
      return res.status(400).send("You must enter a password.");
    }

    const user = await createUser(username, password);

    const token = await createToken({ id: user.id });
    res.status(201).send(token);
  });

router
  .route("/login")
  .post(requireBody(["username", "password"]), async (req, res) => {
    const { username, password } = req.body;

    if (typeof username !== "string" || !username.trim()) {
      return res.status(400).send("You must enter a username.");
    }

    if (typeof password !== "string" || !password.trim()) {
      return res.status(400).send("You must enter a password.");
    }

    const user = await getUserByUsernameAndPassword(username, password);
    if (!user) return res.status(401).send("Invalid username or password.");

    const token = await createToken({ id: user.id });
    res.send(token);
  });
