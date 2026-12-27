import { useEffect, useMemo, useState } from "react";
import api, { errMsg } from "../api";

const FILTERS = [
  ["all", "All"],
  ["split", "Splits"],
  ["transfer", "Transfers"],
];

const money = (n) =>
  Number(n || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

/* Local date as YYYY-MM-DD (used to group transactions by day) */
const dayKey = (d) => new Date(d).toLocaleDateString("en-CA");

/* "Today", "Yesterday" or "26 Dec 2026" */
function dayLabel(key) {
  const today = dayKey(new Date());
  const yesterday = dayKey(new Date(Date.now() - 86400000));
  if (key === today) return "Today";
  if (key === yesterday) return "Yesterday";
  return new Date(key + "T00:00:00").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/* Bar chart: money in (green) and money out (red) for the last 7 days */
function WeekChart({ list, replay }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000);
    return { key: dayKey(d), label: d.toLocaleDateString("en-IN", { weekday: "short" }), in: 0, out: 0 };
  });

  list.forEach((t) => {
    const day = days.find((d) => d.key === dayKey(t.date));
    if (!day) return;
    if (t.amount < 0) day.out += Math.abs(t.amount);
    else day.in += t.amount;
  });

  const max = Math.max(1, ...days.flatMap((d) => [d.in, d.out]));
  const base = 130;
  const barH = (v) => (v / max) * 100;

  return (
    <svg className="chart" viewBox="0 0 360 160" role="img" aria-label="Money in and out over the last 7 days">
      <line x1="0" y1={base} x2="360" y2={base} className="chart-axis" />
      {days.map((d, i) => {
        const x = i * 51 + 8;
        return (
          <g key={`${replay}-${d.key}`}>
            <rect className="bar bar-in" x={x} y={base - barH(d.in)} width="16" height={barH(d.in)} rx="4" style={{ animationDelay: `${i * 0.05}s` }}>
              <title>{`${d.label}: in ₹${money(d.in)}`}</title>
            </rect>
            <rect className="bar bar-out" x={x + 19} y={base - barH(d.out)} width="16" height={barH(d.out)} rx="4" style={{ animationDelay: `${i * 0.05 + 0.03}s` }}>
              <title>{`${d.label}: out ₹${money(d.out)}`}</title>
            </rect>
            <text className="chart-day" x={x + 17} y="150" textAnchor="middle">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function History() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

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

  /* Apply the chip filter and the search box */
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((t) => {
      if (filter !== "all" && t.type !== filter) return false;
      if (!q) return true;
      return `${t.account} ${t.type} ${Math.abs(t.amount)}`.toLowerCase().includes(q);
    });
  }, [transactions, filter, search]);

  const totalIn = shown.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const totalOut = shown.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);

  /* Group the list by day */
  const groups = [];
  shown.forEach((t) => {
    const key = dayKey(t.date);
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.items.push(t);
    else groups.push({ key, items: [t] });
  });

  /* ----- Loading skeleton ----- */
  if (loading) {
    return (
      <div className="history-page">
        <div className="skeleton sk-title" />
        <div className="skeleton sk-balance" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="history-page">
        <p className="error">{error}</p>
      </div>
    );
  }

  return (
    <div className="history-page">
      <header className="dashboard-header reveal">
        <div>
          <h1>Transaction History</h1>
          <p>Track your savings activity and money movements.</p>
        </div>
      </header>

      {/* Stat tiles */}
      <section className="stat-grid reveal" style={{ "--delay": ".1s" }}>
        <div className="stat-card">
          <small>Transactions</small>
          <h2>{shown.length}</h2>
        </div>
        <div className="stat-card in">
          <small>Money in</small>
          <h2>₹{money(totalIn)}</h2>
        </div>
        <div className="stat-card out">
          <small>Money out</small>
          <h2>₹{money(totalOut)}</h2>
        </div>
      </section>

      {/* Chart */}
      <section className="chart-card reveal" style={{ "--delay": ".2s" }}>
        <div className="chart-head">
          <h2>Last 7 days</h2>
          <div className="legend">
            <span><i className="lg-in" /> In</span>
            <span><i className="lg-out" /> Out</span>
          </div>
        </div>
        <WeekChart list={shown} replay={`${filter}-${search}`} />
      </section>

      {/* Filters */}
      <section className="history-toolbar reveal" style={{ "--delay": ".3s" }}>
        <div className="chips">
          {FILTERS.map(([value, label]) => (
            <button
              type="button"
              key={value}
              className={`chip ${filter === value ? "active" : ""}`}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          className="history-search"
          type="search"
          placeholder="Search account, type or amount"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </section>

      {/* List grouped by day */}
      <section className="history-section">
        {transactions.length === 0 ? (
          <div className="history-empty">
            <span>◷</span>
            <h3>No transactions yet</h3>
            <p>Your transactions will appear here once you start saving.</p>
          </div>
        ) : shown.length === 0 ? (
          <div className="history-empty">
            <span>🔍</span>
            <h3>No matching transactions</h3>
            <p>Try a different filter or search.</p>
            <button type="button" className="chip" onClick={() => { setFilter("all"); setSearch(""); }}>
              Clear filters
            </button>
          </div>
        ) : (
          groups.map((g) => (
            <div key={g.key} className="day-group">
              <h3 className="date-head">{dayLabel(g.key)}</h3>
              <div className="history-list">
                {g.items.map((t, i) => (
                  <div className="history-card reveal" style={{ "--delay": `${Math.min(i, 8) * 0.05}s` }} key={t.id}>
                    <div className="history-info">
                      <div className="history-icon">{t.type === "split" ? "✂️" : "⇄"}</div>
                      <div>
                        <h3>{t.account}</h3>
                        <p>{t.type.toUpperCase()}</p>
                        <small>{new Date(t.date).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}</small>
                      </div>
                    </div>
                    <h3 className={`history-amount ${t.amount < 0 ? "amt-out" : "amt-in"}`}>
                      {t.amount < 0 ? "-" : "+"}₹{money(Math.abs(Number(t.amount)))}
                    </h3>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}