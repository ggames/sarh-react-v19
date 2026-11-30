import { useCallback } from "react";
import { useAppSelector } from "./store";
import { useLogout } from "./useLogout";

export const useAuth = () => {
  const logout = useLogout();
  const roles = useAppSelector((state) => state.auth.roles);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

  const hasRole = useCallback(
    (role: string) => roles.includes(role),
    [roles]
  );

  return { isAuthenticated, roles, logout, hasRole };
};
