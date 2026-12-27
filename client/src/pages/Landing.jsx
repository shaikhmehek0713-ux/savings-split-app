import { Link } from "react-router-dom";
import Mascot from "../components/Mascot.jsx";

const coins = [
  { x: "6%", s: "26px", d: "0s" },
  { x: "18%", s: "18px", d: "4s" },
  { x: "33%", s: "30px", d: "8s" },
  { x: "52%", s: "20px", d: "2s" },
  { x: "68%", s: "28px", d: "6s" },
  { x: "82%", s: "18px", d: "10s" },
  { x: "93%", s: "24px", d: "3s" },
];

const features = [
  ["✂️", "Smart split", "Pick 50-30-20, 70-20-10 or 60-30-10 and your money divides itself into Needs, Wants and Savings."],
  ["⇄", "Instant transfer", "Move money between your accounts in a tap. Balances always stay exact."],
  ["🕘", "Clear history", "Every split and transfer is recorded, so you always know where your money went."],
];

export default function Landing() {
  return (
    <div className="landing">
      {coins.map((c, i) => (
        <span key={i} className="coin-float" style={{ "--x": c.x, "--s": c.s, "--d": c.d }}>₹</span>
      ))}

      <header className="land-nav">
        <div className="bank-brand">
          <div className="brand-mark">S</div>
          <div><h2>Savings Split</h2></div>
        </div>
        <div className="land-actions">
          <Link to="/login" className="land-btn">Log in</Link>
          <Link to="/register" className="land-btn gold">Sign up</Link>
        </div>
      </header>

      <section className="land-hero">
        <div>
          <span className="land-eyebrow rise d1">MAKE EVERY RUPEE COUNT</span>
          <h1 className="rise d2">Split your savings. <em>Spark</em> your goals.</h1>
          <p className="rise d3">
            Choose a savings scheme and watch your money divide itself into Needs,
            Wants and Savings. Simple, secure and a little bit fun.
          </p>
          <div className="land-cta rise d4">
            <Link to="/register" className="land-btn gold">Get started free</Link>
            <Link to="/login" className="land-btn">I have an account</Link>
          </div>
        </div>
        <div className="land-art rise d2"><Mascot /></div>
      </section>

      <section className="land-features">
        {features.map(([ico, title, text]) => (
          <article key={title} className="feature-card">
            <div className="feature-ico">{ico}</div>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
