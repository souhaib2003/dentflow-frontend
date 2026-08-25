import { CalendarDays, CircleDollarSign, Clock3 } from "lucide-react";
import { useDashboard } from "@/hooks/useDashboard";

export default function WelcomeSection() {
  const { data, loading } = useDashboard();

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const appointments = data?.appointments?.total ?? 0;
  const revenue = Number(data?.revenue?.today ?? 0);
  const pendingPayments =
    data?.invoices?.overdue ?? 0;

  return (
    <section className="mb-6">
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white px-5 py-5 shadow-sm sm:px-6 sm:py-6">
        
        {/* Soft glow */}

        <div
          className="
            pointer-events-none
            absolute
            -right-16
            -top-20
            h-48
            w-48
            rounded-full
            bg-primary/5
            blur-3xl
          "
        />

        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          
          {/* Left */}

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.08)]" />

              <span className="text-xs font-medium text-emerald-600">
                Clinic Overview
              </span>
            </div>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Good morning, Dr. Souhaib 👋
            </h1>

            <p className="mt-1 text-sm text-slate-400">
              {today}
            </p>

            {/* Stats */}

            <div className="mt-4 flex flex-wrap gap-2">
              
              {/* Appointments */}

              <div
                className="
                  inline-flex
                  items-center
                  gap-2
                  rounded-xl
                  border
                  border-blue-100
                  bg-blue-50/70
                  px-3
                  py-2
                "
              >
                <CalendarDays className="h-3.5 w-3.5 text-blue-600" />

                <span className="text-xs font-semibold text-blue-700">
                  {loading ? "—" : appointments}
                </span>

                <span className="text-xs text-blue-600/70">
                  Appointments
                </span>
              </div>

              {/* Revenue */}

              <div
                className="
                  inline-flex
                  items-center
                  gap-2
                  rounded-xl
                  border
                  border-emerald-100
                  bg-emerald-50/70
                  px-3
                  py-2
                "
              >
                <CircleDollarSign className="h-3.5 w-3.5 text-emerald-600" />

                <span className="text-xs font-semibold text-emerald-700">
                  {loading
                    ? "—"
                    : `${revenue.toLocaleString()} MAD`}
                </span>

                <span className="hidden text-xs text-emerald-600/70 sm:inline">
                  Today
                </span>
              </div>

              {/* Pending */}

              <div
                className="
                  inline-flex
                  items-center
                  gap-2
                  rounded-xl
                  border
                  border-amber-100
                  bg-amber-50/70
                  px-3
                  py-2
                "
              >
                <Clock3 className="h-3.5 w-3.5 text-amber-600" />

                <span className="text-xs font-semibold text-amber-700">
                  {loading ? "—" : pendingPayments}
                </span>

                <span className="text-xs text-amber-600/70">
                  Pending
                </span>
              </div>

            </div>
          </div>

          {/* Calendar */}

          <div
            className="
              hidden
              h-14
              w-14
              shrink-0
              items-center
              justify-center
              rounded-2xl
              border
              border-slate-200
              bg-slate-50
              text-primary
              shadow-sm
              sm:flex
            "
          >
            <CalendarDays className="h-6 w-6" />
          </div>

        </div>
      </div>
    </section>
  );
}