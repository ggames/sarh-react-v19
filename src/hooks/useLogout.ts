import { logoutSession } from "@/features/user/authThunk";
import { useAppDispatch } from "@/hooks/store";
import { useNavigate } from "react-router-dom";
import { useCallback } from "react";

export const useLogout = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  return useCallback(() => {
    // logoutSession limpia Redux de forma síncrona; navegamos de inmediato para
    // no quedar esperando una respuesta de red (o un timeout) antes del redirect.
    void dispatch(logoutSession());
    navigate("/login", { replace: true });
  }, [dispatch, navigate]);
};
