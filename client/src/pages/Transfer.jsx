import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errMsg } from "../api";
import Toast from "../components/Toast.jsx";
import Confetti from "../components/Confetti.jsx";

const COLORS = { needs: "#E5BD72", wants: "#D6A17B", savings: "#A9C28D" };
const colorOf = (name) => COLORS[name.toLowerCase()] || "#D6AD60";
const QUICK = [100, 500, 1000];

const money = (n) =>
  Number(n || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

/* One tappable account card */
function Pick({ account, selected, disabled, onClick }) {
  return (
    <button
      type="button"
      className={`pick ${selected ? "active" : ""}`}
      disabled={disabled}
      onClick={onClick}
      aria-pressed={selected}
    >
      <span className="dot" style={{ background: colorOf(account.name) }} />
      <div>
        <strong>{account.name}</strong>
        <small>₹{money(account.balance)}</small>
      </div>
      {selected && <span className="check">✓</span>}
    </button>
  );
}

export default function Transfer() {
  const [accounts, setAccounts] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [fromId, setFromId] = useState("");
  const [toId, setToId] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const [burst, setBurst] = useState(0);

  const closeToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    const loadAccounts = async () => {
      try {
        const { data } = await api.get("/accounts");
        setAccounts(data);
      } catch (err) {
        setToast({ type: "error", text: errMsg(err) });
      } finally {
        setPageLoading(false);
      }
    };
    loadAccounts();
  }, []);

  const from = accounts.find((a) => a.id === fromId);
  const to = accounts.find((a) => a.id === toId);
  const amountNumber = Number(amount) || 0;
  const amountPaise = Math.round(amountNumber * 100);
  const fromPaise = from ? Math.round(Number(from.balance) * 100) : 0;
  const toPaise = to ? Math.round(Number(to.balance) * 100) : 0;
  const tooMuch = from && amountPaise > fromPaise;

  const chooseFrom = (id) => {
    setFromId(id);
    if (id === toId) setToId("");
  };

  const swap = () => {
    setFromId(toId);
    setToId(fromId);
  };

  const handleTransfer = async () => {
    setError("");

    if (!fromId || !toId) return setError("Please choose both accounts.");
    if (fromId === toId) return setError("Please choose two different accounts.");
    if (!amount || amountNumber <= 0) return setError("Please enter an amount above 0.");
    if (!/^\d+(\.\d{1,2})?$/.test(String(amount))) return setError("Use at most 2 decimal places.");
    if (tooMuch) return setError(`Not enough balance in ${from.name}.`);

    try {
      setLoading(true);
      await api.post("/accounts/transfer", {
        fromAccountId: fromId,
        toAccountId: toId,
        amount: amountNumber,
      });
      setToast({ type: "success", text: `₹${money(amountNumber)} moved from ${from.name} to ${to.name}` });
      setBurst((b) => b + 1);
      setAmount("");
      const updated = await api.get("/accounts");
      setAccounts(updated.data);
    } catch (err) {
      setToast({ type: "error", text: errMsg(err) });
    } finally {
      setLoading(false);
    }
  };

  /* ----- Loading skeleton ----- */
  if (pageLoading) {
    return (
      <div className="dashboard">
        <div className="skeleton sk-title" />
        <div className="skeleton sk-balance" />
      </div>
    );
  }

  return (
    <div className="dashboard">
      <Toast toast={toast} onClose={closeToast} />
      <Confetti burst={burst} />

      <header className="dashboard-header reveal">
        <div>
          <h1>Transfer Money</h1>
          <p>Move money between your savings accounts.</p>
        </div>
      </header>

      <section className="accounts-section">
        {accounts.length < 2 ? (
          <div className="empty-card reveal">
            <span>🪙</span>
            <h3>You need your accounts first</h3>
            <p>Split an amount to create your Needs, Wants and Savings accounts.</p>
            <Link to="/split" className="land-btn gold">Go to Split</Link>
          </div>
        ) : (
          <div className="split-layout">
            {/* ---------- Left: controls ---------- */}
            <div className="split-panel reveal" style={{ "--delay": ".1s" }}>
              <label>From</label>
              <div className="pick-grid">
                {accounts.map((a) => (
                  <Pick key={a.id} account={a} selected={a.id === fromId} onClick={() => chooseFrom(a.id)} />
                ))}
              </div>

              <div className="swap-row">
                <button type="button" className="swap-btn" onClick={swap} disabled={!fromId && !toId} aria-label="Swap accounts">
                  ⇄
                </button>
              </div>

              <label>To</label>
              <div className="pick-grid">
                {accounts.map((a) => (
                  <Pick
                    key={a.id}
                    account={a}
                    selected={a.id === toId}
                    disabled={a.id === fromId}
                    onClick={() => setToId(a.id)}
                  />
                ))}
              </div>

              <label>Amount (₹)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                inputMode="decimal"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleTransfer()}
              />

              <div className="chips">
                {QUICK.map((q) => (
                  <button type="button" className="chip" key={q} onClick={() => setAmount(String(q))}>
                    ₹{q.toLocaleString("en-IN")}
                  </button>
                ))}
                <button
                  type="button"
                  className="chip"
                  disabled={!from}
                  onClick={() => from && setAmount((fromPaise / 100).toFixed(2))}
                >
                  Max
                </button>
              </div>

              {error && <p className="error">{error}</p>}

              <button type="button" className="split-submit" onClick={handleTransfer} disabled={loading}>
                {loading ? "Transferring..." : "Transfer Money"}
              </button>
            </div>

            {/* ---------- Right: live preview ---------- */}
            <div className="preview-card reveal" style={{ "--delay": ".2s" }}>
              <h2>After this transfer</h2>

              {!from || !to ? (
                <p className="note">Choose two accounts to see the result here.</p>
              ) : (
                <>
                  <div className="transaction-row">
                    <div className="tx-left">
                      <span className="dot" style={{ background: colorOf(from.name) }} />
                      <div>
                        <h4>{from.name}</h4>
                        <small>Now ₹{money(fromPaise / 100)}</small>
                      </div>
                    </div>
                    <strong className={tooMuch ? "amt-out" : ""}>
                      ₹{money((fromPaise - amountPaise) / 100)}
                    </strong>
                  </div>

                  <div className={`flow ${amountPaise > 0 && !tooMuch ? "on" : ""}`} aria-hidden="true" />

                  <div className="transaction-row">
                    <div className="tx-left">
                      <span className="dot" style={{ background: colorOf(to.name) }} />
                      <div>
                        <h4>{to.name}</h4>
                        <small>Now ₹{money(toPaise / 100)}</small>
                      </div>
                    </div>
                    <strong className={amountPaise > 0 && !tooMuch ? "amt-in" : ""}>
                      ₹{money((toPaise + (tooMuch ? 0 : amountPaise)) / 100)}
                    </strong>
                  </div>

                  {tooMuch && <p className="error">Not enough balance in {from.name}.</p>}
                </>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}