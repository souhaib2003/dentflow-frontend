import { Link } from "@tanstack/react-router";
import { useDashboard } from "@/hooks/useDashboard";
import { Users, ArrowUpRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function RecentPatients() {
  const { data, loading } = useDashboard();

  const patients = data?.recent_patients ?? [];

  if (loading) {
    return (
      <div className="h-[320px] animate-pulse rounded-2xl border border-border bg-surface" />
    );
  }

  const isNewPatient = (date: string) => {
    const createdDate = new Date(date);
    const now = new Date();

    const diffHours =
      (now.getTime() - createdDate.getTime()) / (1000 * 60 * 60);

    return diffHours <= 24;
  };

  return (
    <section
      className="
        flex
        h-full
        w-full
        min-w-0
        flex-col
        overflow-hidden
        rounded-2xl
        border
        border-border
        bg-surface
        shadow-soft
      "
    >
      {/* Header */}
      <div
        className="
          flex
          items-center
          justify-between
          gap-3
          border-b
          border-border/70
          px-4
          py-4
          sm:px-5
        "
      >
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-primary-soft
              text-primary
            "
          >
            <Users className="h-4 w-4" />
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-foreground sm:text-[15px]">
              Recent Patients
            </h2>

            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              Recently added patients
            </p>
          </div>
        </div>

        <Link
          to="/patients"
          className="
            flex
            shrink-0
            items-center
            gap-1
            rounded-lg
            px-2
            py-1.5
            text-xs
            font-medium
            text-muted-foreground
            transition
            hover:bg-muted
            hover:text-primary
          "
        >
          View all
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Patients */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4">
        {patients.length === 0 ? (
          <div
            className="
              flex
              min-h-[230px]
              flex-col
              items-center
              justify-center
              text-center
            "
          >
            <div
              className="
                flex
                h-11
                w-11
                items-center
                justify-center
                rounded-full
                bg-muted
                text-muted-foreground
              "
            >
              <Users className="h-5 w-5" />
            </div>

            <p className="mt-3 text-sm font-medium text-foreground">
              No patients yet
            </p>

            <p className="mt-1 max-w-[220px] text-xs text-muted-foreground">
              Add your first patient to see them here.
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {patients.slice(0, 6).map((patient: any) => {
              const firstName = patient.first_name ?? "";
              const lastName = patient.last_name ?? "";

              const initials =
                `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

              const newPatient = isNewPatient(patient.created_at);

              return (
                <Link
                  key={patient.id}
                  to="/patients"
                  className="
                    group/patient
                    flex
                    min-w-0
                    items-center
                    gap-3
                    rounded-xl
                    p-3
                    transition-colors
                    hover:bg-muted/60
                  "
                >
                  {/* Avatar */}
                  <div
                    className={`
                      flex
                      h-9
                      w-9
                      shrink-0
                      items-center
                      justify-center
                      rounded-full
                      text-xs
                      font-semibold
                      ${
                        patient.gender === "female"
                          ? "bg-pink-500/10 text-pink-600"
                          : "bg-primary/10 text-primary"
                      }
                    `}
                  >
                    {initials || "P"}
                  </div>

                  {/* Patient info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-center gap-2">
                      <h3 className="truncate text-sm font-medium text-foreground">
                        {firstName} {lastName}
                      </h3>

                      {newPatient && (
                        <span
                          className="
                            hidden
                            shrink-0
                            rounded-full
                            bg-emerald-500/10
                            px-1.5
                            py-0.5
                            text-[9px]
                            font-semibold
                            text-emerald-600
                            sm:inline-flex
                          "
                        >
                          NEW
                        </span>
                      )}
                    </div>

                    <div className="mt-0.5 flex items-center gap-1.5">
                      <span className="text-[11px] text-muted-foreground">
                        {formatDistanceToNow(
                          new Date(patient.created_at),
                          {
                            addSuffix: true,
                          }
                        )}
                      </span>

                      {newPatient && (
                        <>
                          <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />

                          <span className="text-[11px] text-emerald-600">
                            New patient
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Action */}
                  <div
                    className="
                      flex
                      h-8
                      w-8
                      shrink-0
                      items-center
                      justify-center
                      rounded-lg
                      text-muted-foreground/40
                      transition-all
                      group-hover/patient:bg-background
                      group-hover/patient:text-primary
                      group-hover/patient:shadow-sm
                    "
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Mobile / bottom link */}
      {patients.length > 0 && (
        <div className="border-t border-border/70 px-4 py-3 sm:hidden">
          <Link
            to="/patients"
            className="
              flex
              w-full
              items-center
              justify-center
              rounded-xl
              bg-muted/60
              py-2.5
              text-xs
              font-medium
              text-muted-foreground
              transition
              hover:bg-muted
              hover:text-primary
            "
          >
            View all patients
            <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </section>
  );
}