import PatientTableRow from "./PatientTableRow";
import EmptyPatients from "./EmptyPatients";

interface PatientTableProps {
  patients: any[];
  loading: boolean;
  pagination: any;

  search: string;
  page: number;
  setPage: (page: number) => void;

  onAddPatient: () => void;
  onView: (patient: any) => void;
  onEdit: (patient: any) => void;
  onDelete: (patient: any) => void;
}

export default function PatientTable({
  patients,
  loading,
  pagination,
  search,
  page,
  setPage,
  onView,
  onEdit,
  onDelete,
  onAddPatient,
}: PatientTableProps) {
  const filteredPatients = patients.filter((patient: any) => {
    const query = search.toLowerCase().trim();

    if (!query) return true;

    const fullName =
      `${patient.first_name ?? ""} ${patient.last_name ?? ""}`.toLowerCase();

    const phone = patient.phone?.toLowerCase() ?? "";

    return (
      fullName.includes(query) ||
      phone.includes(query)
    );
  });

  if (loading) {
    return (
      <div
        className="
          overflow-hidden
          rounded-2xl
          border
          border-border
          bg-card
        "
      >
        <div className="border-b border-border bg-muted/30 px-6 py-4">
          <div className="h-4 w-full animate-pulse rounded bg-muted" />
        </div>

        <div className="divide-y divide-border/60">
          {[...Array(6)].map((_, index) => (
            <div
              key={index}
              className="
                grid
                grid-cols-[2.5fr_1.4fr_1.4fr_1fr_1fr_150px]
                items-center
                gap-4
                px-6
                py-4
              "
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 animate-pulse rounded-xl bg-muted" />

                <div className="space-y-2">
                  <div className="h-3 w-28 animate-pulse rounded bg-muted" />
                  <div className="h-2.5 w-16 animate-pulse rounded bg-muted" />
                </div>
              </div>

              <div className="h-3 w-24 animate-pulse rounded bg-muted" />

              <div className="h-3 w-20 animate-pulse rounded bg-muted" />

              <div className="h-6 w-16 animate-pulse rounded-lg bg-muted" />

              <div className="h-3 w-20 animate-pulse rounded bg-muted" />

              <div className="ml-auto h-8 w-28 animate-pulse rounded-lg bg-muted" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (patients.length === 0) {
    return (
      <EmptyPatients
        onAddPatient={onAddPatient}
      />
    );
  }

  if (filteredPatients.length === 0) {
    return (
      <div
        className="
          flex
          min-h-[360px]
          flex-col
          items-center
          justify-center
          rounded-2xl
          border
          border-border
          bg-card
          px-8
          text-center
        "
      >
        <div
          className="
            flex
            h-12
            w-12
            items-center
            justify-center
            rounded-xl
            bg-muted
            text-muted-foreground
          "
        >
          <span className="text-lg">⌕</span>
        </div>

        <h3 className="mt-4 text-sm font-semibold text-foreground">
          No matching patients
        </h3>

        <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
          Try changing your search or filters to find the patient
          you're looking for.
        </p>
      </div>
    );
  }

  const currentPage = pagination?.current_page ?? page;
  const perPage = pagination?.per_page ?? 6;
  const total = pagination?.total ?? patients.length;
  const lastPage = pagination?.last_page ?? 1;

  const from =
    total === 0
      ? 0
      : (currentPage - 1) * perPage + 1;

  const to = Math.min(
    currentPage * perPage,
    total
  );

  return (
    <div
      className="
        overflow-hidden
        rounded-2xl
        border
        border-border
        bg-card
        shadow-soft
      "
    >
      {/* TABLE HEADER */}
      <div
        className="
          border-b
          border-border
          bg-muted/30
        "
      >
        <div
          className="
            grid
            grid-cols-[2.5fr_1.4fr_1.4fr_1fr_1fr_150px]
            items-center
            px-6
            py-3.5
            text-[10px]
            font-semibold
            uppercase
            tracking-wider
            text-muted-foreground
          "
        >
          <span>Patient</span>
          <span>Phone</span>
          <span>Last Visit</span>
          <span>Status</span>
          <span>Balance</span>
          <span className="text-right">Actions</span>
        </div>
      </div>

      {/* TABLE BODY */}
      <div>
        {filteredPatients.map((patient: any) => (
          <PatientTableRow
            key={patient.id}
            patient={patient}
            onView={onView}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>

      {/* PAGINATION */}
      <div
        className="
          flex
          flex-col
          gap-4
          border-t
          border-border
          bg-muted/20
          px-6
          py-4
          md:flex-row
          md:items-center
          md:justify-between
        "
      >
        <p className="text-xs text-muted-foreground">
          Showing{" "}
          <span className="font-semibold text-foreground">
            {from}
          </span>
          {" – "}
          <span className="font-semibold text-foreground">
            {to}
          </span>
          {" of "}
          <span className="font-semibold text-foreground">
            {total}
          </span>{" "}
          patients
        </p>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setPage(currentPage - 1)}
            className="
              flex
              h-8
              items-center
              justify-center
              rounded-lg
              border
              border-border
              bg-card
              px-3
              text-xs
              font-medium
              text-muted-foreground
              transition-colors
              hover:border-primary/30
              hover:bg-primary/5
              hover:text-primary
              disabled:pointer-events-none
              disabled:opacity-40
            "
          >
            Previous
          </button>

          <div
            className="
              flex
              h-8
              min-w-8
              items-center
              justify-center
              rounded-lg
              bg-primary
              px-2.5
              text-xs
              font-semibold
              text-primary-foreground
              shadow-sm
            "
          >
            {currentPage}
          </div>

          <button
            type="button"
            disabled={currentPage === lastPage}
            onClick={() => setPage(currentPage + 1)}
            className="
              flex
              h-8
              items-center
              justify-center
              rounded-lg
              border
              border-border
              bg-card
              px-3
              text-xs
              font-medium
              text-muted-foreground
              transition-colors
              hover:border-primary/30
              hover:bg-primary/5
              hover:text-primary
              disabled:pointer-events-none
              disabled:opacity-40
            "
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}