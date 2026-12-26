const express = require("express");
const auth = require("../middleware/auth");
const Transaction = require("../models/Transaction");

const router = express.Router();

router.get("/", auth, async (req, res) => {
  try {
    const list = await Transaction.find({ user: req.userId })
      .populate("account", "name")
      .sort({ createdAt: -1 });
    res.json(list.map((t) => ({
      id: t._id, account: t.account.name, type: t.type,
      amountPaise: t.amount, amount: t.amount / 100, date: t.createdAt
    })));
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;