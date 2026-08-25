import {
  UserPlus,
  CalendarPlus,
  FilePlus,
  Wallet,
  Zap,
  ArrowUpRight,
} from "lucide-react";

const actions = [
  {
    title: "New Patient",
    icon: UserPlus,
    color: "bg-blue-50 text-blue-600",
    hover: "hover:bg-blue-100/70",
  },
  {
    title: "New Appointment",
    icon: CalendarPlus,
    color: "bg-emerald-50 text-emerald-600",
    hover: "hover:bg-emerald-100/70",
  },
  {
    title: "Create Invoice",
    icon: FilePlus,
    color: "bg-violet-50 text-violet-600",
    hover: "hover:bg-violet-100/70",
  },
  {
    title: "Receive Payment",
    icon: Wallet,
    color: "bg-amber-50 text-amber-600",
    hover: "hover:bg-amber-100/70",
  },
];

export default function QuickActions() {
  return (
    <div
      className="
        group
        flex
        h-full
        w-full
        flex-col
        rounded-2xl
        border
        border-slate-200/80
        bg-white
        p-4
        shadow-sm
        transition-all
        duration-300
        hover:border-primary/20
        hover:shadow-md
        sm:rounded-3xl
        sm:p-5
      "
    >
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div
            className="
              flex
              h-9
              w-9
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-primary/10
              text-primary
              sm:h-10
              sm:w-10
            "
          >
            <Zap className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900 sm:text-base">
              Quick Actions
            </h2>

            <p className="hidden text-[11px] text-slate-400 sm:block">
              Common clinic actions
            </p>
          </div>
        </div>

        <ArrowUpRight
          className="
            h-4
            w-4
            text-slate-300
            transition-all
            duration-200
            group-hover:text-primary
          "
        />
      </div>

      {/* Actions */}
      <div
        className="
          grid
          grid-cols-2
          gap-2
          sm:grid-cols-1
          sm:gap-2.5
        "
      >
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <button
              key={action.title}
              type="button"
              className={`
                group/action
                flex
                min-h-[58px]
                items-center
                gap-2.5
                rounded-xl
                border
                border-transparent
                px-3
                py-2.5
                text-left
                transition-all
                duration-200
                active:scale-[0.98]
                sm:min-h-[52px]
                sm:px-3.5
                ${action.color}
                ${action.hover}
                hover:border-current/10
              `}
            >
              <div
                className="
                  flex
                  h-8
                  w-8
                  shrink-0
                  items-center
                  justify-center
                  rounded-lg
                  bg-white/70
                  shadow-sm
                  transition-transform
                  duration-200
                  group-hover/action:scale-105
                "
              >
                <Icon className="h-4 w-4" />
              </div>

              <span
                className="
                  min-w-0
                  flex-1
                  truncate
                  text-[11px]
                  font-semibold
                  sm:text-xs
                "
              >
                {action.title}
              </span>

              <ArrowUpRight
                className="
                  hidden
                  h-3.5
                  w-3.5
                  shrink-0
                  opacity-0
                  transition-all
                  duration-200
                  group-hover/action:translate-x-0.5
                  group-hover/action:opacity-60
                  sm:block
                "
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}