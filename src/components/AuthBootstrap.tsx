import { useEffect, useRef } from "react";
import { useAppDispatch } from "../hooks/store";
import { bootstrapAuth } from "../features/user/authThunk";
import { loadUserSession } from "../features/user/userThunk";
import { credentialsUpdated, logout } from "../features/user";
import { credentialsSchema } from "../api/authCredentials";

export const AuthBootstrap = () => {
  const dispatch = useAppDispatch();
  const started = useRef(false);

  useEffect(() => {
    const handleLogout = () => {
      dispatch(logout());
    };

    const handleRefreshed = (event: Event) => {
      const parsed = credentialsSchema.safeParse((event as CustomEvent).detail);
      if (parsed.success) dispatch(credentialsUpdated(parsed.data));
      else dispatch(logout());
    };

    window.addEventListener("auth:logout", handleLogout);
    window.addEventListener("auth:refreshed", handleRefreshed);

    if (!started.current) {
      started.current = true;
      void dispatch(bootstrapAuth()).then((action) => {
        if (
          bootstrapAuth.fulfilled.match(action) &&
          action.payload.user &&
          !action.payload.mustChangePassword
        ) {
          void dispatch(loadUserSession({ username: action.payload.user }));
        }
      });
    }

    return () => {
      window.removeEventListener("auth:logout", handleLogout);
      window.removeEventListener("auth:refreshed", handleRefreshed);
    };
  }, [dispatch]);

  return null;
};
