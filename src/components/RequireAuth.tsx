import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAppSelector } from "../hooks/store";
import { Spinner } from "./ui/Spinner";

export const RequireAuth = ({ allowedRoles, children }: { allowedRoles: string[]; children: React.ReactNode }) => {
  const { roles, isAuthenticated, loading, mustChangePassword } = useAppSelector((state) => state.auth);
  const location = useLocation();

  if (loading) {
    return <Spinner />;
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  if (mustChangePassword && location.pathname !== "/change") {
    return <Navigate to="/change" replace />;
  }

  const hasAccess = roles?.some((role) => allowedRoles.includes(role));

  if (!hasAccess) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
};
