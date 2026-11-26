import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "./store";
import { logoutSession } from "../features/user/authThunk";

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const roles = useAppSelector((state) => state.auth.roles);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

  const logout = useCallback(async () => {
    await dispatch(logoutSession());
    navigate("/login", { replace: true });
  }, [dispatch, navigate]);

  const hasRole = useCallback(
    (role: string) => roles.includes(role),
    [roles]
  );

  return { isAuthenticated, roles, logout, hasRole };
};
