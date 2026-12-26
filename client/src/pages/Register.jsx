import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { errMsg } from "../api";
import { useAuth } from "../AuthContext.jsx";
import Field from "../components/Field.jsx";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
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

    if (!form.name.trim()) err.name = "Enter your name";
    if (!/^\S+@\S+\.\S+$/.test(form.email))
      err.email = "Enter a valid email";
    if (form.password.length < 6)
      err.password = "At least 6 characters";

    setErrors(err);
    setServerError("");

    if (Object.keys(err).length) return;

    setLoading(true);

    try {
      await api.post("/auth/register", form);

      const { data } = await api.post("/auth/login", {
        email: form.email,
        password: form.password,
      });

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
        <span className="auth-eyebrow">GET STARTED</span>

        <h1>Create your account</h1>

        <p className="auth-description">
          Start organizing your money and building better savings habits.
        </p>

        <Field
          label="Full Name"
          name="name"
          value={form.name}
          onChange={change}
          error={errors.name}
        />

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
          {loading ? "Creating account..." : "Create Account"}
        </button>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>

      <p className="auth-footer">
        YOUR MONEY. YOUR GOALS. YOUR FUTURE.
      </p>
    </div>
  );
}