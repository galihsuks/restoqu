import { useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { RefreshCw, Search, Trash2 } from "lucide-react";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useLogListQuery } from "@/api/log/logQuery";
import type { LogQuery, LogLevel } from "@/interfaces/log";
import { AdminHeading } from "@/components/ui/Section";
import { Field, Input } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Loader } from "@/components/ui/Loader";
import { Notice, EmptyState } from "@/components/ui/Notice";
import { RequestError } from "@/components/ui/RequestError";
import { Pagination } from "@/components/ui/Pagination";
import { DeleteLogDialog } from "./components/DeleteLogDialog";
import { LogRow } from "./components/LogRow";

const levels: LogLevel[] = ["info", "warning", "error"];
const initial: LogQuery = { page: 1, page_size: 20, sort_order: "desc" };
const filters = z.object({
  page: z.coerce.number().int().min(1).max(1000000).catch(initial.page),
  page_size: z.coerce.number().int().min(1).max(100).catch(initial.page_size),
  sort_order: z.enum(["asc", "desc"]).catch(initial.sort_order),
  level: z.enum(levels).optional().catch(undefined),
  keywords: z.string().trim().min(1).max(100).optional().catch(undefined),
  date: z.iso.date().optional().catch(undefined),
  start_time: z.iso.time({ precision: 0 }).optional().catch(undefined),
  end_time: z.iso.time({ precision: 0 }).optional().catch(undefined),
});
const toSearch = (params: LogQuery) => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) search.set(key, String(value));
  }
  return search;
};
const time = (value: string) => (value.length === 5 ? value + ":00" : value || undefined);

export const AdminLogPage = () => {
  usePageMeta({ title: "Admin logs" });
  const [deleted, setDeleted] = useState("");
  const [search, setSearch] = useSearchParams();
  const params = filters.parse(Object.fromEntries(search));
  const normalized = toSearch(params).toString();
  if (search.toString() !== normalized)
    return <Navigate replace to={{ search: "?" + normalized }} />;
  return (
    <>
      {deleted && (
        <Notice tone="success">
          {deleted}.log was deleted. New activity can create a new file for the same date.
        </Notice>
      )}
      <LogView
        key={normalized}
        params={params}
        setParams={(next) => {
          setDeleted("");
          setSearch(toSearch(next));
        }}
        onDeleted={(date) => {
          setDeleted(date);
          if (params.page > 1 && (!params.date || params.date === date))
            setSearch(toSearch({ ...params, page: 1 }), { replace: true });
        }}
      />
    </>
  );
};

const LogView = ({
  params,
  setParams,
  onDeleted,
}: {
  params: LogQuery;
  onDeleted: (date: string) => void;
  setParams: (next: LogQuery) => void;
}) => {
  const [deleting, setDeleting] = useState(false);
  const [level, setLevel] = useState<string>(params.level ?? "");
  const [sort, setSort] = useState<string>(params.sort_order);
  const [invalid, setInvalid] = useState(false);
  const query = useLogListQuery(params);
  const pagination = query.data?.pagination;
  const apply = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "").trim();
    const start = time(field("start"));
    const end = time(field("end"));
    if (start && end && start > end) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    setParams({
      page: 1,
      page_size: params.page_size,
      date: field("date") || undefined,
      keywords: field("keywords") || undefined,
      level: levels.find((item) => item === level),
      sort_order: sort === "asc" ? "asc" : "desc",
      start_time: start,
      end_time: end,
    });
  };
  return (
    <>
      <AdminHeading
        title="Logs"
        subtitle="Review server activity and request details. Times follow the server clock."
      >
        <div className="flex flex-wrap gap-2">
          <Button variant="danger" onClick={() => setDeleting(true)}>
            <Trash2 />
            Delete by date
          </Button>
          <Button variant="outline" disabled={query.isFetching} onClick={() => query.refetch()}>
            <RefreshCw className={query.isFetching ? "animate-spin" : ""} />
            Refresh
          </Button>
        </div>
      </AdminHeading>
      {deleting && (
        <DeleteLogDialog
          initialDate={params.date}
          onClose={() => setDeleting(false)}
          onDeleted={(date) => {
            setDeleting(false);
            onDeleted(date);
          }}
        />
      )}
      <form
        onSubmit={apply}
        onReset={() => {
          setLevel("");
          setSort("desc");
          setInvalid(false);
          setParams(initial);
        }}
        className="space-y-4 rounded-2xl border border-line bg-surface p-4"
      >
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="col-span-2">
            <Field label="Search logs">
              <Input
                name="keywords"
                defaultValue={params.keywords}
                type="search"
                maxLength={100}
                placeholder="Message, path, request ID…"
              />
            </Field>
          </div>
          <Select
            label="Level"
            value={level}
            onChange={setLevel}
            options={[
              { value: "", label: "All levels" },
              ...levels.map((value) => ({
                value,
                label: value.charAt(0).toUpperCase() + value.slice(1),
              })),
            ]}
          />
          <Select
            label="Sort by"
            value={sort}
            onChange={setSort}
            options={[
              { value: "desc", label: "Newest first" },
              { value: "asc", label: "Oldest first" },
            ]}
          />
        </div>
        <div className="grid grid-cols-2 items-end gap-3 md:grid-cols-[1.3fr_1fr_1fr_auto]">
          <div className="col-span-2 md:col-span-1">
            <Field label="Date (defaults to today)">
              <Input name="date" defaultValue={params.date} type="date" />
            </Field>
          </div>
          <Field label="Start time">
            <Input type="time" name="start" defaultValue={params.start_time} step={1} />
          </Field>
          <Field label="End time">
            <Input type="time" name="end" defaultValue={params.end_time} step={1} />
          </Field>
          <div className="col-span-2 flex justify-end gap-1 md:col-span-1">
            <Button type="reset" variant="plain">
              Reset
            </Button>
            <Button type="submit">
              <Search />
              Apply
            </Button>
          </div>
        </div>
        <Notice>{invalid && "End time must be at or after start time."}</Notice>
      </form>
      <RequestError error={query.error} />
      {query.isPending ? (
        <Loader />
      ) : (
        pagination && (
          <>
            <div
              className="flex flex-wrap justify-between gap-2 text-xs text-muted"
              aria-live="polite"
            >
              <span>
                {pagination.total_items} {pagination.total_items === 1 ? "entry" : "entries"} ·{" "}
                {params.date ?? "Today"}
              </span>
              {pagination.total_pages > 0 && (
                <span>
                  Page {params.page} of {pagination.total_pages}
                </span>
              )}
            </div>
            {query.data?.data.length ? (
              <div className="divide-y divide-line rounded-2xl border border-line">
                {query.data.data.map((entry, index) => (
                  <LogRow key={entry.request_id ?? entry.timestamp + "-" + index} entry={entry} />
                ))}
              </div>
            ) : (
              <EmptyState>No logs found for these filters.</EmptyState>
            )}
            <Pagination
              page={params.page}
              total={pagination.total_pages}
              onChange={(page) => setParams({ ...params, page })}
            />
          </>
        )
      )}
    </>
  );
};
