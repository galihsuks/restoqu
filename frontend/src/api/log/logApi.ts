import { api } from "../axios";
import type { Page, ApiResponse } from "@/interfaces/api";
import type { LogEntry, LogQuery } from "@/interfaces/log";

export const logApi = {
  deleteByDate: async (date: string) =>
    (await api.delete<ApiResponse<{ date: string }>>("/logs", { params: { date } })).data.data,
  index: async (params: LogQuery, signal: AbortSignal) =>
    (await api.get<Page<LogEntry>>("/logs", { params, signal })).data,
};
