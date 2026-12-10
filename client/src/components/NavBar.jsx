import { NavLink, useNavigate } from "react-router-dom";
import { clearAuth, getUser } from "../api.js";

export function Logo() {
  return (
    <span className="logo">
      <img src="/icon.svg" alt="" width="28" height="28" />
      Spam Detector
    </span>
  );
}

export default function NavBar() {
  const navigate = useNavigate();
  const user = getUser();

  function logout() {
    clearAuth();
    navigate("/login", { replace: true });
  }

  const links = [
    ["/check", "Check"],
    ["/history", "History"],
    ["/insights", "Insights"],
    ...(user?.role === "admin" ? [["/admin", "Admin"]] : []),
  ];

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Logo />
        <nav aria-label="Main">
          {links.map(([to, name]) => (
            <NavLink key={to} to={to} className="nav-link">
              {name}
            </NavLink>
          ))}
        </nav>
        <div className="nav-user">
          <NavLink to="/account" className="nav-link">
            {user?.name || "Account"}
          </NavLink>
          <button type="button" className="btn-quiet" onClick={logout}>
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
