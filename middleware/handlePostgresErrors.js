const ERRORS = {
  INVALID_TYPE: "22P02",
  UNIQUE_VIOLATION: "23505",
  FOREIGN_KEY_VIOLATION: "23503",
};

/** Uses PostgreSQL error codes to send slightly better error messages */
export default function handlePostgresErrors(err, req, res, next) {
  switch (err.code) {
    case ERRORS.INVALID_TYPE:
      return res.status(400).send(err.message);

    case ERRORS.FOREIGN_KEY_VIOLATION:
      return res.status(400).send(err.detail);

    case ERRORS.UNIQUE_VIOLATION:
      if (err.constraint === "users_username_key") {
        return res.status(409).send("That username is already taken");
      }

      return res.status(409).send("A record with those values already exists");

    default:
      next(err);
  }
}
