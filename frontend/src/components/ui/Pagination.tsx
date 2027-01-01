import { IconButton } from "@/components/ui/Button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export const Pagination = ({
  page,
  total,
  onChange,
}: {
  page: number;
  total: number;
  onChange: (value: number) => void;
}) => {
  if (total <= 1) return null;
  const start = Math.max(1, Math.min(page - 2, total - 4));
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1">
      <IconButton label="Previous page" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        <ChevronLeft />
      </IconButton>
      {Array.from({ length: Math.min(total, 5) }, (_, index) => start + index).map((n) => (
        <button
          key={n}
          type="button"
          aria-current={page === n ? "page" : undefined}
          className="size-9 cursor-pointer rounded-full text-sm hover:bg-primary/10 aria-[current=page]:bg-primary aria-[current=page]:text-surface"
          onClick={() => onChange(n)}
        >
          {n}
        </button>
      ))}
      <IconButton label="Next page" disabled={page >= total} onClick={() => onChange(page + 1)}>
        <ChevronRight />
      </IconButton>
    </nav>
  );
};
