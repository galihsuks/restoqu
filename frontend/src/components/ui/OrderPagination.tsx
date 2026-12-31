import type { Pagination as PageInfo } from "@/interfaces/api";

export const OrderPagination = ({
  pagination,
  setPage,
}: {
  pagination: PageInfo;
  setPage: (page: number) => void;
}) => {
  const page = pagination.page;
  if (pagination.total_pages <= 1) return null;

  return (
    <nav aria-label="Order pages" className="flex gap-3 my-4">
      <button disabled={!pagination.has_prev} onClick={() => setPage(page - 1)}>
        Previous
      </button>
      <span>
        {pagination.page} / {pagination.total_pages}
      </span>
      <button disabled={!pagination.has_next} onClick={() => setPage(page + 1)}>
        Next
      </button>
    </nav>
  );
};
