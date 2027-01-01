import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { authApi } from "./authApi";
import { useAuthStore } from "@/store/authStore";
import { changeSession } from "../axios";

export const useLoginMutation = () =>
  useMutation({ mutationFn: authApi.login, onSuccess: changeSession });

export const useRegisterMutation = () => useMutation({ mutationFn: authApi.register });

export const useUpdateProfileMutation = () =>
  useMutation({
    mutationFn: authApi.updateProfile,
    gcTime: 0,
    onSuccess: (user) => {
      const { session, setSession } = useAuthStore.getState();
      if (session?.user._id === user._id) setSession({ ...session, user });
    },
  });

export const useLogoutMutation = () => {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      changeSession(null);
      navigate("/login", { replace: true });
    },
  });
};
