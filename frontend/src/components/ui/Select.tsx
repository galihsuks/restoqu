import { useEffect, useId, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Field, Input } from "./Field";

type Option = { value: string; label: string; disabled?: boolean };
type SelectProps = {
  label: string;
  hideLabel?: boolean;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  searchable?: boolean;
  remote?: {
    key: string[];
    search: (keywords: string, signal: AbortSignal) => Promise<string[]>;
  };
};

const useSelectOptions = (
  options: Option[],
  keywords: string,
  ready: string,
  remote: SelectProps["remote"],
): { items: Option[]; message?: string } => {
  const term = remote ? keywords : "";
  const query = useQuery({
    queryKey: [...(remote?.key ?? []), "select", ready],
    queryFn: ({ signal }) => remote!.search(ready, signal),
    enabled: !!term && ready === term,
    retry: false,
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
  if (!keywords) return { items: options };
  const matches = (option: Option) => option.label.toLowerCase().includes(keywords.toLowerCase());
  if (!remote) return { items: options.filter(matches) };
  if (ready !== term || query.isFetching || query.isPending)
    return { items: [], message: "Searching…" };
  if (query.isError) return { items: [], message: "Could not load options." };
  const values = new Set(query.data);
  return { items: options.filter((option) => values.has(option.value)) };
};

export const Select = ({
  label,
  hideLabel,
  value,
  options,
  onChange,
  placeholder = "Select an option",
  disabled,
  searchable = false,
  remote,
}: SelectProps) => {
  const id = useId();

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [highlight, setHighlight] = useState("");
  const expanded = open && !disabled;
  const [ready, setReady] = useState("");
  const hasRemote = !!remote;
  const term = expanded && searchable ? search.trim() : "";
  useEffect(() => {
    if (!hasRemote || !term) return;
    const timer = window.setTimeout(() => setReady(term), 350);
    return () => window.clearTimeout(timer);
  }, [term, hasRemote]);
  const { items, message } = useSelectOptions(options, term, ready, remote);
  const selected = options.find((option) => option.value === value);
  const enabled = items.filter((option) => !option.disabled);
  const active = enabled.find((option) => option.value === highlight) ?? enabled[0];
  const activeId = expanded && active ? id + "-" + items.indexOf(active) : undefined;
  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);
  const close = () => {
    setOpen(false);
    setSearch("");
    setReady("");
    setHighlight("");
  };
  const show = () => {
    setOpen(true);
    setHighlight(value);
  };
  const choose = (option: Option) => {
    if (option.disabled) return;
    close();
    if (option.value !== value) onChange(option.value);
  };
  const handleKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    const { key } = event;
    if (key === "Escape" && expanded) {
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault();
      if (!expanded) show();
      else if (active) {
        const step = key === "ArrowDown" ? 1 : -1;
        setHighlight(
          enabled[(enabled.indexOf(active) + step + enabled.length) % enabled.length].value,
        );
      }
    } else if (key === "Enter" || (!searchable && key === " ")) {
      event.preventDefault();
      if (!expanded) show();
      else if (active) choose(active);
    }
  };
  return (
    <div className="relative min-w-0 flex-1">
      <Field label={hideLabel ? "" : label}>
        <div className="relative">
          <Input
            role="combobox"
            aria-label={label}
            aria-expanded={expanded}
            aria-controls={expanded ? id : undefined}
            aria-activedescendant={activeId}
            aria-autocomplete={searchable ? "list" : "none"}
            autoComplete="off"
            className={searchable ? "pr-10" : "cursor-pointer pr-10"}
            disabled={disabled}
            readOnly={!searchable}
            value={expanded && searchable ? search : (selected?.label ?? "")}
            placeholder={expanded && searchable ? "Search…" : placeholder}
            onFocus={searchable ? show : undefined}
            onClick={() => {
              if (!expanded) show();
              else if (!searchable) close();
            }}
            onKeyDown={handleKey}
            onBlur={close}
            onChange={(event) => {
              if (event.target.value.trim() !== term) setReady("");
              setSearch(event.target.value);
              setHighlight("");
              setOpen(true);
            }}
          />
          <ChevronDown
            className={
              "pointer-events-none absolute right-3 top-1/2 size-3 menu:size-4 -translate-y-1/2 text-muted transition-transform " +
              (expanded ? "rotate-180" : "")
            }
          />
        </div>
      </Field>
      {expanded && (
        <div
          className="absolute inset-x-0 top-full z-50 mt-1 rounded-xl border border-line bg-surface p-1 text-xs menu:text-sm text-dark shadow-lg"
          onMouseDown={(event) => event.preventDefault()}
        >
          <ul
            id={id}
            role="listbox"
            aria-label={label}
            className="max-h-52 overflow-y-auto overscroll-contain"
          >
            {items.map((option, index) => (
              <li
                key={option.value}
                id={id + "-" + index}
                role="option"
                aria-selected={option.value === value}
                aria-disabled={!!option.disabled}
                className={
                  "flex items-center justify-between gap-2 rounded-lg px-3 py-2 break-words " +
                  (option.disabled
                    ? "cursor-not-allowed text-muted opacity-60"
                    : option === active
                      ? "cursor-pointer bg-primary/10 text-primary"
                      : "cursor-pointer hover:bg-light")
                }
                onClick={() => choose(option)}
              >
                {option.label}
                {option.value === value && <Check className="size-4 shrink-0" />}
              </li>
            ))}
          </ul>
          {!items.length && (
            <p role="status" className="px-3 py-2 text-muted">
              {message ?? "No options found"}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
