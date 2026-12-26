import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { errMsg } from "../api";
import { useAuth } from "../AuthContext.jsx";
import Field from "../components/Field.jsx";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const change = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();

    const err = {};

    if (!/^\S+@\S+\.\S+$/.test(form.email))
      err.email = "Enter a valid email";

    if (!form.password)
      err.password = "Enter your password";

    setErrors(err);
    setServerError("");

    if (Object.keys(err).length) return;

    setLoading(true);

    try {
      const { data } = await api.post("/auth/login", form);
      login(data.token, data.user);
      navigate("/");
    } catch (ex) {
      setServerError(errMsg(ex));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <div className="auth-logo">S</div>
        <h2>Savings Split</h2>
        <p>Make every rupee count.</p>
      </div>

      <form className="auth-card" onSubmit={submit} noValidate>
        <span className="auth-eyebrow">WELCOME BACK</span>

        <h1>Welcome back</h1>

        <p className="auth-description">
          Log in to manage your savings and stay on top of your financial goals.
        </p>

        <Field
          label="Email Address"
          name="email"
          type="email"
          value={form.email}
          onChange={change}
          error={errors.email}
        />

        <Field
          label="Password"
          name="password"
          type="password"
          value={form.password}
          onChange={change}
          error={errors.password}
        />

        {serverError && <p className="error">{serverError}</p>}

        <button className="auth-submit" disabled={loading}>
          {loading ? "Logging in..." : "Log In"}
        </button>

        <p className="auth-switch">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </form>

      <p className="auth-footer">
        YOUR MONEY. YOUR GOALS. YOUR FUTURE.
      </p>
    </div>
  );
}