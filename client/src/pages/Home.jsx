import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errMsg } from "../api";
import { useAuth } from "../AuthContext.jsx";

/* ---------- Colours for each account ---------- */
const COLORS = { needs: "#E5BD72", wants: "#D6A17B", savings: "#A9C28D" };
const colorOf = (name) => COLORS[name.toLowerCase()] || "#D6AD60";

/* ---------- Money format ---------- */
const money = (n) =>
  Number(n || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

/* ---------- Number that counts up from 0 ---------- */
function useCountUp(target, duration = 1200) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

/* ---------- Progress ring (fills up when the page opens) ---------- */
function Ring({ percent, color }) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setShown(percent), 200);
    return () => clearTimeout(timer);
  }, [percent]);

  return (
    <svg className="ring" viewBox="0 0 80 80" aria-hidden="true">
      <circle className="ring-bg" cx="40" cy="40" r={radius} />
      <circle
        className="ring-fg"
        cx="40"
        cy="40"
        r={radius}
        style={{
          stroke: color,
          strokeDasharray: circumference,
          strokeDashoffset: circumference * (1 - shown / 100),
        }}
      />
      <text className="ring-txt" x="40" y="45" textAnchor="middle">
        {Math.round(percent)}%
      </text>
    </svg>
  );
}

/* ---------- Greeting by time of day ---------- */
function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function Home() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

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
        setTimeout(() => setReady(true), 150);
      }
    };
    loadDashboard();
  }, []);

  const totalBalance = accounts.reduce(
    (total, account) => total + Number(account.balance || 0),
    0
  );
  const animatedTotal = useCountUp(totalBalance);
  const firstName = (user?.name || "there").split(" ")[0];

  /* ----- Loading skeleton ----- */
  if (loading) {
    return (
      <div className="dashboard">
        <div className="skeleton sk-title" />
        <div className="skeleton sk-balance" />
        <div className="account-grid">
          <div className="skeleton sk-card" />
          <div className="skeleton sk-card" />
          <div className="skeleton sk-card" />
        </div>
      </div>
    );
  }

  /* ----- Error ----- */
  if (error) {
    return (
      <div className="dashboard">
        <p className="error">{error}</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Greeting */}
      <header className="dashboard-header reveal" style={{ "--delay": "0s" }}>
        <div>
          <h1>
            {greeting()}, {firstName} <span className="hand">👋</span>
          </h1>
          <p>Here's how your savings are doing today.</p>
        </div>
      </header>

      {/* Total balance (counts up) */}
      <section className="balance-card reveal" style={{ "--delay": ".1s" }}>
        <p>Total Savings Balance</p>
        <h1>₹{money(animatedTotal)}</h1>
        <span>Across all your savings accounts</span>

        {totalBalance > 0 && (
          <div className="split-bar" aria-hidden="true">
            {accounts.map((a) => (
              <div
                key={a.id}
                className="split-seg"
                style={{
                  width: ready ? `${(Number(a.balance) / totalBalance) * 100}%` : 0,
                  background: colorOf(a.name),
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* Quick actions */}
      <section className="quick-grid reveal" style={{ "--delay": ".2s" }}>
        <Link to="/split" className="quick-btn"><span>✂️</span>Split money</Link>
        <Link to="/transfer" className="quick-btn"><span>⇄</span>Transfer</Link>
        <Link to="/history" className="quick-btn"><span>🕘</span>History</Link>
      </section>

      {/* Accounts with rings */}
      <section className="accounts-section">
        <h2>Your Savings Accounts</h2>

        <div className="account-grid">
          {accounts.map((account, i) => {
            const share = totalBalance > 0 ? (Number(account.balance) / totalBalance) * 100 : 0;
            return (
              <div
                className={`account-card reveal ${account.name.toLowerCase()}`}
                style={{ "--delay": `${0.3 + i * 0.12}s` }}
                key={account.id}
              >
                <div className="account-top">
                  <div>
                    <h3>{account.name}</h3>
                    <p>Target {account.percentage}%</p>
                  </div>
                  <Ring percent={share} color={colorOf(account.name)} />
                </div>
                <h2>₹{money(account.balance)}</h2>
                <small>{account.accountNumber}</small>
              </div>
            );
          })}
        </div>

        {accounts.length === 0 && (
          <div className="empty-card reveal">
            <span>🪙</span>
            <h3>No savings accounts yet</h3>
            <p>Split your first amount and watch it divide.</p>
            <Link to="/split" className="land-btn gold">Split now</Link>
          </div>
        )}
      </section>

      {/* Recent transactions */}
      <section className="recent-section">
        <h2>Recent Transactions</h2>

        {transactions.length === 0 ? (
          <p>No transactions yet.</p>
        ) : (
          transactions.map((t, i) => (
            <div
              className="transaction-row reveal"
              style={{ "--delay": `${0.6 + i * 0.08}s` }}
              key={t.id}
            >
              <div className="tx-left">
                <div className="tx-ico">{t.type === "split" ? "✂️" : "⇄"}</div>
                <div>
                  <h4>{t.account}</h4>
                  <small>{new Date(t.date).toLocaleDateString("en-IN")}</small>
                </div>
              </div>

              <div className="tx-right">
                <strong className={t.amount < 0 ? "amt-out" : "amt-in"}>
                  {t.amount < 0 ? "-" : "+"}₹{money(Math.abs(t.amount))}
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