import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";


export function useRequireAuth(): () => boolean {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return () => {
    if (isAuthenticated) return true;
    const from = location.pathname + location.search;
    navigate("/login", { state: { from } });
    return false;
  };
}