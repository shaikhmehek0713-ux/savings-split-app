import { useEffect, useState } from "react";
import api, { errMsg } from "../api";

export default function Home() {
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [accountRes, transactionRes] = await Promise.all([
          api.get("/accounts"),
          api.get("/transactions"),
        ]);

        setAccounts(accountRes.data);
        setTransactions(transactionRes.data.slice(0, 5));
      } catch (err) {
        setError(errMsg(err));
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const totalBalance = accounts.reduce(
    (total, account) => total + Number(account.balance || 0),
    0
  );

  if (loading) return <p>Loading dashboard...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back! Here's your savings overview.</p>
        </div>
      </header>

      <section className="balance-card">
        <p>Total Savings Balance</p>
        <h1>
          ₹
          {totalBalance.toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </h1>
        <span>Across all your savings accounts</span>
      </section>

      <section className="accounts-section">
        <h2>Your Savings Accounts</h2>

        <div className="account-grid">
          {accounts.map((account) => (
            <div
              className={`account-card ${account.name.toLowerCase()}`}
              key={account.id}
            >
              <h3>{account.name}</h3>
              <p>{account.percentage}% allocation</p>

              <h2>
                ₹
                {Number(account.balance || 0).toFixed(2)}
              </h2>

              <small>{account.accountNumber}</small>
            </div>
          ))}
        </div>

        {accounts.length === 0 && (
          <p>No savings accounts yet. Start by splitting your money!</p>
        )}
      </section>

      <section className="recent-section">
        <h2>Recent Transactions</h2>

        {transactions.length === 0 ? (
          <p>No transactions yet.</p>
        ) : (
          transactions.map((t) => (
            <div className="transaction-row" key={t.id}>
              <div>
                <h4>{t.account}</h4>
                <small>
                  {new Date(t.date).toLocaleDateString("en-IN")}
                </small>
              </div>

              <div>
                <strong>
                  {t.amount < 0 ? "-" : "+"}
                  ₹{Math.abs(t.amount).toFixed(2)}
                </strong>
                <small>{t.type}</small>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}