const express = require("express");
const auth = require("../middleware/auth");
const Account = require("../models/Account");
const Transaction = require("../models/Transaction");
const splitAmount = require("../utils/splitAmount");
const schemes = require("../utils/schemes");
const withTransaction = require("../utils/withTransaction");

const router = express.Router();
const fail = (status, message) => Object.assign(new Error(message), { status });
const send = (res, err) => res.status(err.status || 500).json({ message: err.message });
const makeNumber = () => "SV" + Date.now().toString().slice(-8) + Math.floor(1000 + Math.random() * 9000);
const show = (a) => ({
  id: a._id, name: a.name, accountNumber: a.accountNumber,
  percentage: a.percentage, balancePaise: a.balance, balance: a.balance / 100
});

// LIST accounts
router.get("/", auth, async (req, res) => {
  try {
    const accounts = await Account.find({ user: req.userId });
    res.json(accounts.map(show));
  } catch (err) { send(res, err); }
});

// SPLIT money by scheme
router.post("/split", auth, async (req, res) => {
  try {
    const plan = schemes[req.body.scheme];
    if (!plan) throw fail(400, "Unknown scheme");
    const paise = Math.round(Number(req.body.amount) * 100);
    if (!Number.isFinite(paise) || paise <= 0) throw fail(400, "Enter a valid amount");

    const parts = splitAmount(paise, plan.map((p) => p.percentage));

    const result = await withTransaction(async (session) => {
      const out = [];
      for (let i = 0; i < plan.length; i++) {
        let acc = await Account.findOne({ user: req.userId, name: plan[i].name }).session(session);
        if (!acc) acc = new Account({ user: req.userId, name: plan[i].name, accountNumber: makeNumber(), percentage: plan[i].percentage });
        acc.percentage = plan[i].percentage;
        acc.balance += parts[i];
        await acc.save({ session });
        await Transaction.create([{ user: req.userId, account: acc._id, type: "split", amount: parts[i] }], { session });
        out.push(show(acc));
      }
      return out;
    });
    res.status(201).json(result);
  } catch (err) { send(res, err); }
});

// TRANSFER between accounts
router.post("/transfer", auth, async (req, res) => {
  try {
    const { fromAccountId, toAccountId } = req.body;
    const paise = Math.round(Number(req.body.amount) * 100);
    if (!Number.isFinite(paise) || paise <= 0) throw fail(400, "Enter a valid amount");
    if (fromAccountId === toAccountId) throw fail(400, "Choose two different accounts");

    const result = await withTransaction(async (session) => {
      const from = await Account.findOne({ _id: fromAccountId, user: req.userId }).session(session);
      const to = await Account.findOne({ _id: toAccountId, user: req.userId }).session(session);
      if (!from || !to) throw fail(404, "Account not found");
      if (from.balance < paise) throw fail(400, "Insufficient balance");

      from.balance -= paise;
      to.balance += paise;
      await from.save({ session });
      await to.save({ session });
      await Transaction.create([
        { user: req.userId, account: from._id, type: "transfer", amount: -paise },
        { user: req.userId, account: to._id, type: "transfer", amount: paise }
      ], { session,ordered:true });
      return [show(from), show(to)];
    });
    res.json(result);
  } catch (err) { send(res, err); }
});

module.exports = router;