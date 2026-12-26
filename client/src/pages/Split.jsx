import { useState } from "react";
import api, { errMsg } from "../api";

const schemes = {
  "50-30-20": [50, 30, 20],
  "70-20-10": [70, 20, 10],
  "60-30-10": [60, 30, 10],
};

export default function Split() {
  const [amount, setAmount] = useState("");
  const [scheme, setScheme] = useState("50-30-20");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const percentages = schemes[scheme];

  const splitAmount = Number(amount) || 0;

  const handleSplit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (splitAmount <= 0) {
      setError("Please enter a valid amount.");
      return;
    }

    try {
      setLoading(true);

      const { data } = await api.post("/accounts/split", {
        scheme,
        amount: splitAmount,
      });

      setMessage(data.message || "Money split successfully!");
      setAmount("");
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Split Money</h1>
          <p>Divide your money into your savings goals.</p>
        </div>
      </header>

      <section className="balance-card">
        <p>Amount to distribute</p>
        <h1>₹{splitAmount.toLocaleString("en-IN")}</h1>
        <span>Choose a scheme and split your money.</span>
      </section>

      <section className="accounts-section">
        <h2>Choose Your Savings Scheme</h2>

        <form onSubmit={handleSplit}>
          <label>Enter Amount (₹)</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Enter amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />

          <label>Select Scheme</label>
          <select
            value={scheme}
            onChange={(e) => setScheme(e.target.value)}
          >
            {Object.keys(schemes).map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <h2>Your Allocation</h2>

          {["Needs", "Wants", "Savings"].map((name, index) => (
            <div className="transaction-row" key={name}>
              <div>
                <h4>{name}</h4>
                <small>{percentages[index]}%</small>
              </div>
              <strong>
                ₹{(splitAmount * percentages[index] / 100).toFixed(2)}
              </strong>
            </div>
          ))}

          {error && <p>{error}</p>}
          {message && <p>{message}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Splitting..." : "Split Money"}
          </button>
        </form>
      </section>
    </div>
  );
}