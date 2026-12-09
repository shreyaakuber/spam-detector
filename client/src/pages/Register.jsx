import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { api, saveAuth, isLoggedIn } from "../api.js";
import { SparkleIcon } from "../components/NavBar.jsx";

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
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
      const data = await api("/api/auth/register", { method: "POST", body: { name, email, password } });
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
        <h1>Join the sprite!</h1>
        <label htmlFor="name">Name</label>
        <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
        <label htmlFor="email">Email</label>
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        <label htmlFor="password">Password</label>
        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password" />
        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create account"}
        </button>
        {error && <p className="form-error" role="alert">{error}</p>}
        <p className="switch">
          Already have an account? <Link to="/login">Sniff in</Link>
        </p>
      </form>
    </div>
  );
}
