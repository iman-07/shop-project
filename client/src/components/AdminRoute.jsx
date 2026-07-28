import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Loader } from "./Feedback";

export default function AdminRoute({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return <Loader label="Проверяем доступ…" />;
  if (!user || user.role !== "admin") return <Navigate to="/login" replace />;
  return children;
}
