import { logoutSession } from "@/features/user/authThunk";
import { useAppDispatch } from "@/hooks/store";
import { useNavigate } from "react-router-dom";
import { useCallback } from "react";

export const useLogout = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  return useCallback(async () => {
    await dispatch(logoutSession());
    navigate("/login", { replace: true });
  }, [dispatch, navigate]);
};
