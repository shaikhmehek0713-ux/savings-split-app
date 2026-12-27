import { useCallback, useState } from "react";
import api, { errMsg } from "../api";
import Toast from "../components/Toast.jsx";
import Confetti from "../components/Confetti.jsx";

const schemes = {
  "50-30-20": [50, 30, 20],
  "70-20-10": [70, 20, 10],
  "60-30-10": [60, 30, 10],
};

const NAMES = ["Needs", "Wants", "Savings"];
const COLORS = ["#E5BD72", "#D6A17B", "#A9C28D"];
const QUICK = [500, 1000, 5000, 10000];

const money = (n) =>
  Number(n || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

/* Donut chart: one coloured arc per account */
function Donut({ percents, amount }) {
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let used = 0;

  return (
    <svg className="donut" viewBox="0 0 160 160" aria-hidden="true">
      <circle className="donut-bg" cx="80" cy="80" r={radius} />
      {percents.map((p, i) => {
        const length = (circumference * p) / 100;
        const circle = (
          <circle
            key={i}
            className="donut-seg"
            cx="80"
            cy="80"
            r={radius}
            style={{
              stroke: COLORS[i],
              strokeDasharray: `${length - 3} ${circumference - length + 3}`,
              strokeDashoffset: -used,
            }}
          />
        );
        used += length;
        return circle;
      })}
      <text className="donut-lbl" x="80" y="76" textAnchor="middle">Total</text>
      <text className="donut-val" x="80" y="99" textAnchor="middle">
        ₹{amount.toLocaleString("en-IN")}
      </text>
    </svg>
  );
}

export default function Split() {
  const [amount, setAmount] = useState("");
  const [scheme, setScheme] = useState("50-30-20");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const [burst, setBurst] = useState(0);

  const closeToast = useCallback(() => setToast(null), []);

  const percentages = schemes[scheme];
  const splitAmount = Number(amount) || 0;

  /* Same rounding as the server: round down each share, the leftover goes to the last account */
  const totalPaise = Math.round(splitAmount * 100);
  const shares = [];
  let used = 0;
  percentages.forEach((p, i) => {
    const share = i === percentages.length - 1 ? totalPaise - used : Math.floor((totalPaise * p) / 100);
    used += share;
    shares.push(share);
  });

  const handleSplit = async () => {
    setError("");

    if (!amount || splitAmount <= 0) {
      setError("Please enter an amount above 0.");
      return;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(String(amount))) {
      setError("Use at most 2 decimal places.");
      return;
    }

    try {
      setLoading(true);
      await api.post("/accounts/split", { scheme, amount: splitAmount });
      setToast({ type: "success", text: `₹${money(splitAmount)} split with ${scheme}` });
      setBurst((b) => b + 1);
      setAmount("");
    } catch (err) {
      setToast({ type: "error", text: errMsg(err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <Toast toast={toast} onClose={closeToast} />
      <Confetti burst={burst} />

      <header className="dashboard-header reveal">
        <div>
          <h1>Split Money</h1>
          <p>Divide your money into your savings goals.</p>
        </div>
      </header>

      <section className="accounts-section">
        <div className="split-layout">
          {/* ---------- Left: controls ---------- */}
          <div className="split-panel reveal" style={{ "--delay": ".1s" }}>
            <label>Enter Amount (₹)</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              inputMode="decimal"
              placeholder="Enter amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSplit()}
            />

            <div className="chips">
              {QUICK.map((q) => (
                <button type="button" className="chip" key={q} onClick={() => setAmount(String(q))}>
                  ₹{q.toLocaleString("en-IN")}
                </button>
              ))}
            </div>

            <label>Choose a Scheme</label>
            <div className="scheme-grid">
              {Object.entries(schemes).map(([name, p]) => (
                <button
                  type="button"
                  key={name}
                  className={`scheme-card ${scheme === name ? "active" : ""}`}
                  onClick={() => setScheme(name)}
                  aria-pressed={scheme === name}
                >
                  <strong>{name}</strong>
                  <div className="mini-bar">
                    {p.map((v, i) => (
                      <i key={i} style={{ width: `${v}%`, background: COLORS[i] }} />
                    ))}
                  </div>
                  <small>{p.join(" / ")}</small>
                </button>
              ))}
            </div>

            {error && <p className="error">{error}</p>}

            <button type="button" className="split-submit" onClick={handleSplit} disabled={loading}>
              {loading ? "Splitting..." : "Split Money"}
            </button>
          </div>

          {/* ---------- Right: live preview ---------- */}
          <div className="preview-card reveal" style={{ "--delay": ".2s" }}>
            <h2>Live Preview</h2>
            <Donut percents={percentages} amount={splitAmount} />

            {NAMES.map((name, i) => (
              <div className="transaction-row" key={name}>
                <div className="tx-left">
                  <span className="dot" style={{ background: COLORS[i] }} />
                  <div>
                    <h4>{name}</h4>
                    <small>{percentages[i]}%</small>
                  </div>
                </div>
                <strong>₹{money(shares[i] / 100)}</strong>
              </div>
            ))}
            <p className="note">Any leftover paise go to Savings, so the total is always exact.</p>
          </div>
        </div>
      </section>
    </div>
  );
}