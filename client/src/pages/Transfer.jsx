import { useEffect, useState } from "react";
import api, { errMsg } from "../api";

export default function Transfer() {
  const [accounts, setAccounts] = useState([]);
  const [fromAccountId, setFromAccountId] = useState("");
  const [toAccountId, setToAccountId] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadAccounts = async () => {
      try {
        const { data } = await api.get("/accounts");
        setAccounts(data);
      } catch (err) {
        setError(errMsg(err));
      }
    };

    loadAccounts();
  }, []);

  const handleTransfer = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!fromAccountId || !toAccountId) {
      setError("Please select both accounts.");
      return;
    }

    if (fromAccountId === toAccountId) {
      setError("Please select two different accounts.");
      return;
    }

    if (Number(amount) <= 0) {
      setError("Please enter a valid amount.");
      return;
    }

    try {
      setLoading(true);

      const { data } = await api.post("/accounts/transfer", {
        fromAccountId,
        toAccountId,
        amount: Number(amount),
      });

      setMessage(data.message || "Transfer successful!");
      setAmount("");

      const updated = await api.get("/accounts");
      setAccounts(updated.data);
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
          <h1>Transfer Money</h1>
          <p>Move money between your savings accounts.</p>
        </div>
      </header>

      <section className="balance-card">
        <p>Transfer Amount</p>
        <h1>₹{(Number(amount) || 0).toLocaleString("en-IN")}</h1>
        <span>Transfer securely between your accounts.</span>
      </section>

      <section className="accounts-section">
        <h2>Transfer Details</h2>

        <form onSubmit={handleTransfer}>
          <label>From Account</label>
          <select
            value={fromAccountId}
            onChange={(e) => setFromAccountId(e.target.value)}
            required
          >
            <option value="">Select source account</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name} — ₹{Number(account.balance || 0).toFixed(2)}
              </option>
            ))}
          </select>

          <label>To Account</label>
          <select
            value={toAccountId}
            onChange={(e) => setToAccountId(e.target.value)}
            required
          >
            <option value="">Select destination account</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
          </select>

          <label>Amount (₹)</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Enter amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />

          {error && <p>{error}</p>}
          {message && <p>{message}</p>}

          <button type="submit" disabled={loading || accounts.length < 2}>
            {loading ? "Transferring..." : "Transfer Money"}
          </button>
        </form>
      </section>
    </div>
  );
}