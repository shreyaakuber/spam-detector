import { Navigate, Outlet } from "react-router-dom";
import { getUser, isLoggedIn } from "../api.js";
import NavBar from "./NavBar.jsx";

export default function ProtectedRoute({ adminOnly = false }) {
  if (!isLoggedIn()) return <Navigate to="/login" replace />;
  if (adminOnly && getUser()?.role !== "admin") return <Navigate to="/check" replace />;
  return (
    <>
      <NavBar />
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
