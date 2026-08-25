
import {
  Search,
  ArrowUpDown,
  UserPlus,
} from "lucide-react";

import { Link } from "@tanstack/react-router";

export default function PatientFilters() {
  return (
    <div
      className="
        group
        mb-6
        flex
        flex-col
        gap-4
        rounded-2xl
        border
        border-border/80
        bg-card
        p-4
        shadow-soft
        transition-all
        duration-300
        hover:-translate-y-0.5
        hover:shadow-card
        lg:flex-row
        lg:items-center
        lg:justify-between
      "
    >
      {/* =====================================================
          LEFT — FILTERS
      ====================================================== */}

      <div className="flex min-w-0 flex-1 flex-col gap-3 lg:flex-row lg:items-center">
        {/* SEARCH */}

        <div className="relative min-w-0 flex-1 lg:max-w-md">
          <Search
            className="
              pointer-events-none
              absolute
              left-3.5
              top-1/2
              h-4
              w-4
              -translate-y-1/2
              text-muted-foreground
            "
            strokeWidth={2}
          />

          <input
            type="text"
            placeholder="Search patients..."
            className="
              h-10
              w-full
              rounded-xl
              border
              border-border
              bg-background
              pl-10
              pr-4
              text-sm
              text-foreground
              outline-none
              placeholder:text-muted-foreground
              transition-all
              duration-200
              focus:border-primary
              focus:ring-4
              focus:ring-primary/10
            "
          />
        </div>

        {/* STATUS */}

        <select
          className="
            h-10
            rounded-xl
            border
            border-border
            bg-background
            px-3.5
            text-sm
            text-foreground
            outline-none
            transition-all
            duration-200
            hover:border-primary/40
            focus:border-primary
            focus:ring-4
            focus:ring-primary/10
          "
        >
          <option>All Status</option>
          <option>Active</option>
          <option>Inactive</option>
          <option>New</option>
        </select>

        {/* GENDER */}

        <select
          className="
            h-10
            rounded-xl
            border
            border-border
            bg-background
            px-3.5
            text-sm
            text-foreground
            outline-none
            transition-all
            duration-200
            hover:border-primary/40
            focus:border-primary
            focus:ring-4
            focus:ring-primary/10
          "
        >
          <option>All Gender</option>
          <option>Male</option>
          <option>Female</option>
        </select>

        {/* SORT */}

        <button
          type="button"
          className="
            inline-flex
            h-10
            shrink-0
            items-center
            justify-center
            gap-2
            rounded-xl
            border
            border-border
            bg-background
            px-3.5
            text-sm
            font-medium
            text-foreground
            transition-all
            duration-200
            hover:border-primary
            hover:bg-primary/5
            hover:text-primary
            active:scale-[0.98]
          "
        >
          <ArrowUpDown
            className="h-4 w-4"
            strokeWidth={2}
          />

          Sort
        </button>
      </div>

      {/* =====================================================
          RIGHT — ADD PATIENT
      ====================================================== */}

      <Link
        to="/patients"
        className="
          inline-flex
          h-10
          shrink-0
          items-center
          justify-center
          gap-2
          rounded-xl
          bg-primary
          px-4
          text-sm
          font-semibold
          text-primary-foreground
          shadow-glow
          transition-all
          duration-200
          hover:-translate-y-0.5
          hover:bg-primary/90
          active:scale-[0.98]
        "
      >
        <UserPlus
          className="h-4 w-4"
          strokeWidth={2}
        />

        Add Patient
      </Link>
    </div>
  );
}
