import axios from "axios";
import { origin } from "@/utils/envReader";
import { useAuthStore } from "@/store/authStore";
import { queryClient } from "@/lib/queryClient";
import type { Session } from "@/interfaces/auth";
import type { ApiResponse } from "@/interfaces/api";

const config = {
  baseURL: origin + "/api/v1",
  withCredentials: true,
  timeout: 20000,
  paramsSerializer: { indexes: null },
};

export const api = axios.create(config);

export const authClient = axios.create(config);

export function changeSession(session: Session | null) {
  queryClient.clear();
  useAuthStore.getState().setSession(session);
}
let pending: Promise<void> | undefined;

export function refreshSession() {
  if (pending) return pending;
  const previous = useAuthStore.getState().session;
  pending = authClient
    .post<ApiResponse<Session>>("/auth/refresh")
    .then(({ data }) => {
      if (useAuthStore.getState().session !== previous) return;
      if (previous && previous.user._id !== data.data.user._id) queryClient.clear();
      useAuthStore.getState().setSession(data.data);
    })
    .catch((error: unknown) => {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        if (previous && useAuthStore.getState().session === previous) changeSession(null);
        return;
      }
      throw error;
    })
    .finally(() => {
      pending = undefined;
    });
  return pending;
}

api.interceptors.request.use((request) => {
  const session = useAuthStore.getState().session;
  if (session) {
    Object.assign(request, { owner: session.user._id });
    request.headers.set("Authorization", "Bearer " + session.token);
  }
  return request;
});
api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || error.response?.status !== 401 || !error.config) throw error;
    const request = error.config as typeof error.config & { retried?: boolean; owner?: string };
    const session = useAuthStore.getState().session;
    if (
      !session ||
      session.user._id !== request.owner ||
      request.retried ||
      !request.headers.Authorization
    )
      throw error;
    request.retried = true;
    if (request.headers.Authorization === "Bearer " + session.token) await refreshSession();
    if (useAuthStore.getState().session?.user._id !== session.user._id) throw error;
    return api.request(request);
  },
);
