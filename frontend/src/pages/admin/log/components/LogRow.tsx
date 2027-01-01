import { ChevronDown } from "lucide-react";
import type { LogEntry } from "@/interfaces/log";

const colors = {
  info: "bg-info/10 text-info",
  warning: "bg-warning/10 text-warning",
  error: "bg-danger/10 text-danger",
};

export const LogRow = ({ entry }: { entry: LogEntry }) => {
  const details = [
    ["Module", entry.module],
    ["Method", entry.method],
    ["Path", entry.path],
    ["HTTP status", entry.status_code],
    ["Duration", entry.duration_ms == null ? undefined : entry.duration_ms + " ms"],
    ["Response code", entry.code],
    ["Request ID", entry.request_id],
    ["User ID", entry.user_id],
  ] as const;
  return (
    <details className="group">
      <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4 hover:bg-light focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
        <div className="grid min-w-0 items-center gap-2 xl:grid-cols-[10rem_6rem_minmax(0,1fr)]">
          <time
            dateTime={entry.timestamp}
            className="text-[10px] menu:text-xs text-muted tabular-nums"
          >
            {entry.timestamp.replace("T", " ")}
          </time>
          <span
            className={
              "w-fit rounded-full px-3 py-1 text-[10px] menu:text-xs font-medium capitalize " +
              colors[entry.level]
            }
          >
            {entry.level}
          </span>
          <div className="min-w-0 space-y-1 wrap-anywhere">
            <p className="text-xs menu:text-sm font-medium text-secondary">{entry.message}</p>
            <p className="flex flex-wrap gap-x-2 text-[10px] menu:text-xs text-muted">
              {entry.status_code != null && (
                <span className="font-semibold">{entry.status_code}</span>
              )}
              <span className="font-mono">
                {entry.method} {entry.path ?? entry.module}
              </span>
              {entry.duration_ms != null && <span>{entry.duration_ms} ms</span>}
            </p>
          </div>
        </div>
        <ChevronDown
          aria-hidden="true"
          className="size-4 text-muted transition-transform group-open:rotate-180"
        />
      </summary>
      <dl className="grid gap-3 bg-light p-4 text-[10px] menu:text-xs sm:grid-cols-2">
        {details.map(
          ([label, value]) =>
            value != null && (
              <div key={label} className="min-w-0 space-y-1">
                <dt className="text-muted">{label}</dt>
                <dd className="font-mono wrap-anywhere select-all">{value}</dd>
              </div>
            ),
        )}
      </dl>
    </details>
  );
};
