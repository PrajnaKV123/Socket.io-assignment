const express = require("express");
const router = express.Router();
const { users } = require("../store");

router.post("/", (req, res) => {
  const { user_id, name } = req.body;

  if (!user_id || !name) {
    return res.status(400).json({ message: "Missing fields" });
  }

  users.push({ user_id, name });
  res.json({ message: "User created" });
});

module.exports = router;