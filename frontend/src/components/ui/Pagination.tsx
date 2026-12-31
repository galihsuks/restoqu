import { FaChevronLeft, FaChevronRight } from "react-icons/fa6";

export const Pagination = ({
  page,
  total,
  onChange,
}: {
  page: number;
  total: number;
  onChange: (page: number) => void;
}) => {
  return (
    <div className="pagination gap-3">
      <span className="item" onClick={() => page > 1 && onChange(page - 1)}>
        <FaChevronLeft />
      </span>
      {Array.from({ length: total }, (_, i) => i + 1).map((n) => (
        <span
          key={n}
          className={"item " + (n === page ? "active" : "")}
          onClick={() => onChange(n)}
        >
          {n}
        </span>
      ))}
      <span className="item" onClick={() => page < total && onChange(page + 1)}>
        <FaChevronRight />
      </span>
    </div>
  );
};
