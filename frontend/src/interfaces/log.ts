export type LogLevel = "info" | "warning" | "error";
export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  module?: string;
  request_id?: string;
  user_id?: string;
  method?: string;
  path?: string;
  status_code?: number;
  duration_ms?: number;
  code?: string;
}
export interface LogQuery {
  page: number;
  page_size: number;
  date?: string;
  keywords?: string;
  start_time?: string;
  end_time?: string;
  level?: LogLevel;
  sort_order: "asc" | "desc";
}
