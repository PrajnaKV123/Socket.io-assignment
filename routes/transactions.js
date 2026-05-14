const express = require("express");
const router = express.Router();
const {
  transactions,
  users,
  alerts,
  userLastLocation
} = require("../store");

module.exports = (io) => {
  router.post("/", (req, res) => {
    const { txn_id, user_id, amount, location, timestamp } = req.body;

    // Validate user
    const user = users.find(u => u.user_id === user_id);
    if (!user) {
      return res.status(404).json({ message: "Invalid user_id" });
    }

    const txn = { txn_id, user_id, amount, location, timestamp };
    transactions.push(txn);

    let isFraud = false;
    let message = "";

    // Condition 1: High amount
    if (amount > 50000) {
      isFraud = true;
      message = "High amount transaction detected";
    }

    // Condition 2: Location mismatch
    const lastLocation = userLastLocation[user_id];
    if (lastLocation && lastLocation !== location) {
      isFraud = true;
      message = "Transaction from different location";
    }

    // Update last location
    userLastLocation[user_id] = location;

    // If fraud → create alert + emit
    if (isFraud) {
      const alert = {
        alert_id: alerts.length + 1,
        txn_id,
        message
      };

      alerts.push(alert);

      io.to(user_id).emit("fraud_alert", {
        txn_id,
        message,
        amount,
        location
      });
    }

    res.json({
      message: "Transaction processed",
      fraud: isFraud
    });
  });

  return router;
};