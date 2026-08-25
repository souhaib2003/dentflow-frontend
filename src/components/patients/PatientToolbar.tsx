import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  UserPlus,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface PatientToolbarProps {
  search: string;
  setSearch: (value: string) => void;

  status: string;
  setStatus: (value: string) => void;

  gender: string;
  setGender: (value: string) => void;

  sort: string;
  setSort: (value: string) => void;

  onAddPatient: () => void;
}

export default function PatientToolbar({
  search,
  setSearch,
  status,
  setStatus,
  gender,
  setGender,
  sort,
  setSort,
  onAddPatient,
}: PatientToolbarProps) {
  const hasFilters =
    search !== "" ||
    status !== "" ||
    gender !== "" ||
    sort !== "newest";

  const clearFilters = () => {
    setSearch("");
    setStatus("");
    setGender("");
    setSort("newest");
  };

  return (
    <div
      className="
        rounded-2xl
        border
        border-border/80
        bg-card
        p-4
        shadow-soft
        transition-all
        duration-300
        hover:shadow-card
      "
    >
      {/* =====================================================
          TOP ROW
      ===================================================== */}

      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">

        {/* LEFT SIDE */}

        <div className="flex flex-1 flex-col gap-3 lg:flex-row lg:items-center">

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

            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patients..."
              className="
                h-10
                rounded-xl
                border-border
                bg-muted/30
                pl-10
                pr-9
                text-sm
                shadow-none
                transition-all
                focus:bg-background
                focus:ring-4
                focus:ring-primary/10
              "
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="
                  absolute
                  right-3
                  top-1/2
                  flex
                  h-5
                  w-5
                  -translate-y-1/2
                  items-center
                  justify-center
                  rounded-md
                  text-muted-foreground
                  transition-colors
                  hover:bg-muted
                  hover:text-foreground
                "
              >
                <X
                  className="h-3.5 w-3.5"
                  strokeWidth={2}
                />
              </button>
            )}
          </div>

          {/* STATUS */}

          <div className="relative">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="
                h-10
                w-full
                appearance-none
                rounded-xl
                border
                border-border
                bg-background
                px-3
                pr-9
                text-sm
                text-foreground
                outline-none
                transition-all
                hover:border-primary/40
                focus:border-primary
                focus:ring-4
                focus:ring-primary/10
                lg:w-[145px]
              "
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            <SlidersHorizontal
              className="
                pointer-events-none
                absolute
                right-3
                top-1/2
                h-3.5
                w-3.5
                -translate-y-1/2
                text-muted-foreground
              "
              strokeWidth={2}
            />
          </div>

          {/* GENDER */}

          <div className="relative">
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="
                h-10
                w-full
                appearance-none
                rounded-xl
                border
                border-border
                bg-background
                px-3
                pr-9
                text-sm
                text-foreground
                outline-none
                transition-all
                hover:border-primary/40
                focus:border-primary
                focus:ring-4
                focus:ring-primary/10
                lg:w-[135px]
              "
            >
              <option value="">All Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>

            <SlidersHorizontal
              className="
                pointer-events-none
                absolute
                right-3
                top-1/2
                h-3.5
                w-3.5
                -translate-y-1/2
                text-muted-foreground
              "
              strokeWidth={2}
            />
          </div>

          {/* SORT */}

          <div className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="
                h-10
                w-full
                appearance-none
                rounded-xl
                border
                border-border
                bg-background
                px-3
                pr-9
                text-sm
                text-foreground
                outline-none
                transition-all
                hover:border-primary/40
                focus:border-primary
                focus:ring-4
                focus:ring-primary/10
                lg:w-[145px]
              "
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="name_asc">Name A-Z</option>
              <option value="name_desc">Name Z-A</option>
            </select>

            <ArrowUpDown
              className="
                pointer-events-none
                absolute
                right-3
                top-1/2
                h-3.5
                w-3.5
                -translate-y-1/2
                text-muted-foreground
              "
              strokeWidth={2}
            />
          </div>

          {/* CLEAR */}

          {hasFilters && (
            <Button
              type="button"
              variant="ghost"
              onClick={clearFilters}
              className="
                h-10
                shrink-0
                rounded-xl
                px-3
                text-xs
                font-medium
                text-muted-foreground
                hover:bg-muted
                hover:text-foreground
              "
            >
              <X
                className="mr-1.5 h-3.5 w-3.5"
                strokeWidth={2}
              />
              Clear
            </Button>
          )}
        </div>

        {/* =====================================================
            ADD PATIENT
        ===================================================== */}

        <Button
          type="button"
          onClick={onAddPatient}
          className="
            h-10
            shrink-0
            rounded-xl
            px-4
            text-sm
            font-semibold
            shadow-sm
            transition-all
            duration-200
            hover:-translate-y-0.5
            hover:shadow-md
            active:scale-[0.98]
          "
        >
          <UserPlus
            className="mr-2 h-4 w-4"
            strokeWidth={2}
          />

          Add Patient
        </Button>
      </div>

      {/* =====================================================
          ACTIVE FILTER INDICATOR
      ===================================================== */}

      {hasFilters && (
        <div
          className="
            mt-3
            flex
            items-center
            gap-2
            border-t
            border-border/60
            pt-3
          "
        >
          <span
            className="
              h-1.5
              w-1.5
              rounded-full
              bg-primary
            "
          />

          <span className="text-xs text-muted-foreground">
            Filters applied
          </span>
        </div>
      )}
    </div>
  );
}