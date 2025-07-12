import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";

export default function AdminOnly({ children }) {
  const { user } = useAuth();

  if (!user || user.role !== 'admin') {
    return <Navigate to="/" />;
  }

  return children;
}
