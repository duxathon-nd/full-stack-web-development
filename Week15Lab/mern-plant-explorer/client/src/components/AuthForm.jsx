import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

  export default function AuthForm({ onSuccess }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (key, value) => setForm(f => ({ ...f, [key]: value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (mode === "login") await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
      onSuccess?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="filter-panel" aria-label="Account">
      <h3>{mode === "login" ? "Log in" : "Create an account"}</h3>
      <form onSubmit={handleSubmit}>
        {mode === "register" && (
          <label>NAME
            <input value={form.name} onChange={e => update("name", e.target.value)} required />
          </label>
        )}
        <label>EMAIL
          <input type="email" value={form.email} onChange={e => update("email", e.target.value)} required />
        </label>
        <label>PASSWORD
          <input type="password" value={form.password} onChange={e => update("password", e.target.value)} required />
        </label>
        {error && <p className="error-message" role="alert">{error}</p>}
        <button className="clear-button" type="submit" disabled={submitting}>
          {submitting ? "Please wait…" : mode === "login" ? "Log in" : "Register"}
        </button>
      </form>
      <button className="clear-button" onClick={() => setMode(m => (m === "login" ? "register" : "login"))}>
        {mode === "login" ? "Need an account? Register" : "Have an account? Log in"}
      </button>
    </section>
  );
}