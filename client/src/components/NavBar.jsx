import { NavLink, useNavigate } from "react-router-dom";
import { clearAuth, getUser } from "../api.js";

export function SparkleIcon({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 2c.6 4.6 2.4 8.4 3.6 8.4 1-.2 4.4 1.2 6.4 1.6-2 .4-5.4 1.8-6.4 1.6-1.2 0-3 3.8-3.6 8.4-.6-4.6-2.4-8.4-3.6-8.4C7.4 13.4 4 12 2 11.6c2-.4 5.4-1.8 6.4-1.6 1.2 0 3-3.8 3.6-8z"
        fill="#FFF9FB"
        stroke="#5B3A68"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function NavBar() {
  const navigate = useNavigate();
  const user = getUser();

  function logout() {
    clearAuth();
    navigate("/login", { replace: true });
  }

  return (
    <header className="navbar">
      <div className="brand">
        <SparkleIcon />
        <span>Spam Sprite</span>
      </div>
      <nav className="tabs">
        <NavLink to="/check" className={({ isActive }) => "tab" + (isActive ? " active" : "")}>
          Check
        </NavLink>
        <NavLink to="/history" className={({ isActive }) => "tab" + (isActive ? " active" : "")}>
          History
        </NavLink>
        <span className="hi">Hi, {user?.name || "friend"}!</span>
        <button type="button" className="chip sky" onClick={logout}>
          Log out
        </button>
      </nav>
    </header>
  );
}
