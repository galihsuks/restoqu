import { authClient, api } from "../axios";
import type { ApiResponse } from "@/interfaces/api";
import type { Session } from "@/interfaces/auth";
import type { LoginPayload, RegisterPayload, ProfilePayload } from "@/schemas/authSchema";

export const authApi = {
  login: async (payload: LoginPayload) =>
    (await authClient.post<ApiResponse<Session>>("/auth/login", payload)).data.data,
  register: async (payload: RegisterPayload) =>
    (await authClient.post<ApiResponse<unknown>>("/auth/register", payload)).data.message,
  updateProfile: async (payload: ProfilePayload) =>
    (await api.patch<ApiResponse<Session["user"]>>("/auth/me", payload)).data.data,
  logout: async () => {
    await api.post("/auth/logout");
  },
};
