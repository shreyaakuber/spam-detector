import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, clearAuth, getUser } from "../api.js";

export default function Account() {
  const navigate = useNavigate();
  const user = getUser();
  const [name, setName] = useState(user?.name || "");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);

  async function save(e) {
    e.preventDefault();
    setError("");
    setStatus("");
    try {
      const data = await api("/api/auth/me", { method: "PUT", body: { name } });
      localStorage.setItem("user", JSON.stringify(data.user));
      setStatus("Name saved.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteAccount() {
    setError("");
    try {
      await api("/api/auth/me", { method: "DELETE" });
      clearAuth();
      navigate("/register", { replace: true });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="narrow">
      <h1>Account</h1>
      <form onSubmit={save}>
        <label htmlFor="name">Name</label>
        <input id="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={100} />
        <label htmlFor="email">Email</label>
        <input id="email" value={user?.email || ""} disabled />
        <button className="btn" type="submit">Save name</button>
        {status && <p role="status">{status}</p>}
        {error && <p className="error" role="alert">{error}</p>}
      </form>

      <h2 className="spaced">Delete account</h2>
      <p>This removes your account and every message you have checked. It cannot be undone.</p>
      {confirming ? (
        <div className="row-actions">
          <button type="button" className="chip danger" onClick={deleteAccount}>Delete everything</button>
          <button type="button" className="chip" onClick={() => setConfirming(false)}>Keep my account</button>
        </div>
      ) : (
        <button type="button" className="chip" onClick={() => setConfirming(true)}>Delete account</button>
      )}
    </div>
  );
}
