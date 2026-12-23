function splitAmount(totalPaise, percentages) {
  // round each share down
  const parts = percentages.map((p) => Math.floor((totalPaise * p) / 100));

  // leftover paise go to the last account
  const used = parts.reduce((sum, x) => sum + x, 0);
  parts[parts.length - 1] += totalPaise - used;

  return parts;
}

module.exports = splitAmount;