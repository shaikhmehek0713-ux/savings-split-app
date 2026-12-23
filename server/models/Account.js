const mongoose = require("mongoose");

const accountSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true },          // Needs, Wants, Savings
  accountNumber: { type: String, required: true, unique: true },
  balance: { type: Number, default: 0, min: 0 },   // stored in paise
  percentage: { type: Number, required: true }     // e.g. 50
}, { timestamps: true });

module.exports = mongoose.model("Account", accountSchema);