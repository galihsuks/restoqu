import { authClient, api } from "../axios";
import type { ApiResponse } from "@/interfaces/api";
import type { Session } from "@/interfaces/auth";
import type { LoginPayload, RegisterPayload } from "@/schemas/authSchema";

export const authApi = {
  login: async (payload: LoginPayload) =>
    (await authClient.post<ApiResponse<Session>>("/auth/login", payload)).data.data,
  register: async (payload: RegisterPayload) =>
    (await authClient.post<ApiResponse<unknown>>("/auth/register", payload)).data.message,
  logout: async () => {
    await api.post("/auth/logout");
  },
};
