import { Navigate } from "react-router-dom";
import { isLoggedIn } from "../api.js";
import NavBar from "./NavBar.jsx";

export default function ProtectedRoute({ children }) {
  if (!isLoggedIn()) return <Navigate to="/login" replace />;
  return (
    <div className="page">
      <NavBar />
      <main className="container">{children}</main>
    </div>
  );
}
