
import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface PatientPaginationProps {
  page: number;
  totalPages: number;
  totalPatients: number;
  onPageChange?: (page: number) => void;
}

export default function PatientPagination({
  page,
  totalPages,
  totalPatients,
  onPageChange,
}: PatientPaginationProps) {
  const safeTotalPages = Math.max(totalPages, 1);

  return (
    <div
      className="
        flex
        flex-col
        gap-4
        border-t
        border-border
        bg-card
        px-5
        py-4
        md:flex-row
        md:items-center
        md:justify-between
      "
    >
      {/* SUMMARY */}
      <p className="text-xs text-muted-foreground">
        Page{" "}
        <span className="font-semibold text-foreground">
          {page}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-foreground">
          {safeTotalPages}
        </span>

        <span className="mx-2 text-muted-foreground/40">
          •
        </span>

        <span className="font-semibold text-foreground">
          {totalPatients}
        </span>{" "}
        patients
      </p>

      {/* CONTROLS */}
      <div className="flex items-center gap-1.5">
        {/* PREVIOUS */}
        <button
          type="button"
          aria-label="Previous page"
          disabled={page === 1}
          onClick={() =>
            onPageChange?.(page - 1)
          }
          className="
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-lg
            border
            border-border
            bg-background
            text-muted-foreground
            transition-all
            duration-200
            hover:border-primary/30
            hover:bg-primary/5
            hover:text-primary
            active:scale-95
            disabled:pointer-events-none
            disabled:opacity-40
          "
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {/* PAGES */}
        {Array.from(
          { length: safeTotalPages },
          (_, index) => index + 1
        ).map((current) => {
          const isActive = page === current;

          return (
            <button
              key={current}
              type="button"
              aria-label={`Go to page ${current}`}
              aria-current={
                isActive
                  ? "page"
                  : undefined
              }
              onClick={() =>
                onPageChange?.(current)
              }
              className={`
                flex
                h-9
                min-w-9
                items-center
                justify-center
                rounded-lg
                px-2
                text-xs
                font-semibold
                transition-all
                duration-200
                ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "border border-border bg-background text-muted-foreground hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
                }
              `}
            >
              {current}
            </button>
          );
        })}

        {/* NEXT */}
        <button
          type="button"
          aria-label="Next page"
          disabled={page === safeTotalPages}
          onClick={() =>
            onPageChange?.(page + 1)
          }
          className="
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-lg
            border
            border-border
            bg-background
            text-muted-foreground
            transition-all
            duration-200
            hover:border-primary/30
            hover:bg-primary/5
            hover:text-primary
            active:scale-95
            disabled:pointer-events-none
            disabled:opacity-40
          "
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
