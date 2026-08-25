
import {
  CalendarPlus,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";

import KpiCard from "@/components/dashboard/KpiCard";
import { usePatientStats } from "@/hooks/usePatientStats";

export default function PatientStats() {
  const { stats: data } = usePatientStats();

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {/* TOTAL PATIENTS */}
      <KpiCard
        title="Total Patients"
        value={data.total}
        icon={Users}
        iconClassName="
          bg-blue-500/10
          text-blue-600
        "
        cardClassName="
          bg-blue-50/40
          dark:bg-blue-500/[0.04]
        "
        badges={
          <span className="text-xs font-medium text-blue-600">
            ● {data.total} Registered
          </span>
        }
      />

      {/* ACTIVE PATIENTS */}
      <KpiCard
        title="Active Patients"
        value={data.active}
        icon={UserCheck}
        iconClassName="
          bg-emerald-500/10
          text-emerald-600
        "
        cardClassName="
          bg-emerald-50/40
          dark:bg-emerald-500/[0.04]
        "
        badges={
          <span className="text-xs font-medium text-emerald-600">
            ● {data.active} Active
          </span>
        }
      />

      {/* NEW THIS MONTH */}
      <KpiCard
        title="New This Month"
        value={data.new_this_month}
        icon={CalendarPlus}
        iconClassName="
          bg-violet-500/10
          text-violet-600
        "
        cardClassName="
          bg-violet-50/40
          dark:bg-violet-500/[0.04]
        "
        badges={
          <span className="text-xs font-medium text-violet-600">
            ● {data.new_this_month} New patients
          </span>
        }
      />

      {/* OUTSTANDING */}
      <KpiCard
        title="Outstanding"
        value={`${Number(
          data.outstanding ?? 0,
        ).toLocaleString()} MAD`}
        icon={Wallet}
        iconClassName="
          bg-amber-500/10
          text-amber-600
        "
        cardClassName="
          bg-amber-50/40
          dark:bg-amber-500/[0.04]
        "
        badges={
          <span className="text-xs font-medium text-amber-600">
            ● Outstanding balance
          </span>
        }
      />
    </div>
  );
}
