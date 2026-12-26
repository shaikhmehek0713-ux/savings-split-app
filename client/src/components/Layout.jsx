import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

const links = [
  ["/", "Home", "⌂"],
  ["/split", "Split", "◈"],
  ["/transfer", "Transfer", "⇄"],
  ["/history", "History", "◷"],
];

export default function Layout() {
  const { user, logout } = useAuth();

  const toggleTheme = () => {
    const root = document.documentElement;
    const dark = root.dataset.theme
      ? root.dataset.theme === "dark"
      : matchMedia("(prefers-color-scheme: dark)").matches;

    root.dataset.theme = dark ? "light" : "dark";
  };

  return (
    <div className="bank-app">

      <header className="bank-header">
        <div className="bank-brand">
          <span className="brand-mark">S</span>
          <div>
            <h2>Savings Split</h2>
            <p>Welcome back, {user?.name || "User"}</p>
          </div>
        </div>

        <div className="header-actions">
          <button onClick={toggleTheme} className="header-btn">
            ◐
          </button>

          <button onClick={logout} className="header-btn">
            ↗
          </button>
        </div>
      </header>

      <main className="bank-main">
        <Outlet />
      </main>

      <nav className="bank-bottom-nav">
        {links.map(([to, label, icon]) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              isActive ? "bank-nav-item selected" : "bank-nav-item"
            }
          >
            <span className="bank-nav-icon">{icon}</span>
            <span className="bank-nav-label">{label}</span>
          </NavLink>
        ))}
      </nav>

    </div>
  );
}