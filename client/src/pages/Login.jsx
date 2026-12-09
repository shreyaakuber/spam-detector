import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { api, saveAuth, isLoggedIn } from "../api.js";
import { SparkleIcon } from "../components/NavBar.jsx";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isLoggedIn()) return <Navigate to="/check" replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api("/api/auth/login", { method: "POST", body: { email, password } });
      saveAuth(data);
      navigate("/check", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page center">
      <form className="card auth-card" onSubmit={onSubmit}>
        <div className="auth-logo">
          <SparkleIcon size={32} />
          <span>Spam Sprite</span>
        </div>
        <h1>Welcome back!</h1>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Sniffing in..." : "Sniff in"}
        </button>
        {error && <p className="form-error" role="alert">{error}</p>}
        <p className="switch">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </div>
  );
}
