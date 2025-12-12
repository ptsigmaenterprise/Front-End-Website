import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { clearSession } from "../utils/session.js";

export const useLogout = ({
  redirectPath = "/login",
  replace = true,
  onAfterLogout,
} = {}) => {
  const navigate = useNavigate();

  return useCallback(() => {
    clearSession();
    if (typeof onAfterLogout === "function") {
      onAfterLogout();
    }
    if (redirectPath) {
      navigate(redirectPath, { replace });
    }
  }, [navigate, onAfterLogout, redirectPath, replace]);
};
