import { useEffect, useState } from "react";
import api, { errMsg } from "../api";

export default function History() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const { data } = await api.get("/transactions");
        setTransactions(data);
      } catch (err) {
        setError(errMsg(err));
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  if (loading) return <p>Loading transactions...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="history-page">
      <header className="dashboard-header">
        <div>
          <h1>Transaction History</h1>
          <p>Track your savings activity and money movements.</p>
        </div>
      </header>

      <section className="balance-card">
        <p>Total Transactions</p>
        <h1>{transactions.length}</h1>
        <span>Your complete savings activity.</span>
      </section>

      <section className="history-section">
        <h2>All Transactions</h2>

        {transactions.length === 0 ? (
          <div className="history-empty">
            <span>◷</span>
            <h3>No transactions yet</h3>
            <p>Your transactions will appear here once you start saving.</p>
          </div>
        ) : (
          <div className="history-list">
            {transactions.map((t) => (
              <div className="history-card" key={t.id}>
                <div className="history-info">
                  <div className="history-icon">↔</div>
                  <div>
                    <h3>{t.account}</h3>
                    <p>{t.type.toUpperCase()}</p>
                    <small>
                      {new Date(t.date).toLocaleString("en-IN")}
                    </small>
                  </div>
                </div>

                <h3 className="history-amount">
                  {t.amount < 0 ? "-" : "+"}
                  ₹{Math.abs(Number(t.amount)).toFixed(2)}
                </h3>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}