import {
  BarChart3,
  CalendarClock,
  FolderOpen,
  LayoutDashboard,
  Receipt,
  Settings,
  Stethoscope,
  Users,
} from "lucide-react";
import { Link, useRouterState } from "@tanstack/react-router";
import type { Dispatch, SetStateAction } from "react";

const nav = [
  { icon: LayoutDashboard, label: "Dashboard", to: "/" },
  { icon: Users, label: "Patients", to: "/patients" },
  { icon: CalendarClock, label: "Appointments", to: "/appointments" },
  { icon: Stethoscope, label: "Treatments", to: "/treatments" },
  { icon: FolderOpen, label: "Files", to: "/files" },
  { icon: Receipt, label: "Billing", to: "/billing" },
  { icon: BarChart3, label: "Reports", to: "/reports" },
  { icon: Settings, label: "Settings", to: "/settings" },
] as const;

type SidebarProps = {
  collapsed: boolean;
  setCollapsed: Dispatch<SetStateAction<boolean>>;
};

export function Sidebar({ collapsed }: SidebarProps) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  const isActive = (to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

  // Animation en styles directs : ne dépend ni de Tailwind ni du CSS global
  const ease = "600ms cubic-bezier(0.4, 0, 0.2, 1)";
  const label = "overflow-hidden whitespace-nowrap";
  const labelStyle = {
    maxWidth: collapsed ? 0 : 160,
    marginLeft: collapsed ? 0 : 12,
    opacity: collapsed ? 0 : 1,
    transition: `max-width ${ease}, margin-left ${ease}, opacity ${ease}`,
  };

  return (
    <aside
      className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border/70 bg-surface lg:flex`}
      style={{ width: collapsed ? 76 : 250, transition: `width ${ease}` }}
    >
      {/* BRAND */}
      <div className="flex h-[68px] shrink-0 items-center overflow-hidden border-b border-border/60 px-5">
        <div className="flex items-center">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-glow">
            <svg viewBox="0 0 24 24" fill="none" className="h-[19px] w-[19px]">
              <path
                d="M12 3c-3 0-4 2-6.5 2S2 6.5 2 10c0 5 2 11 4.5 11 1.5 0 2-3 3.5-3s2 3 3.5 3S18 15 18 10c0-3.5-1-5-3.5-5S15 3 12 3Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
                fill="white"
              />
            </svg>
          </div>

          <div className={`leading-none ${label}`} style={labelStyle}>
            <div className="text-[17px] font-bold tracking-tight">DentFlow</div>
            <div className="mt-1 text-[9px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Dental SaaS
            </div>
          </div>
        </div>
      </div>

      {/* NAVIGATION */}
      <nav className="sidebar-scroll flex-1 overflow-y-auto px-3 py-5">
        <ul className="space-y-1">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.to);

            return (
              <li key={item.label}>
                <Link
                  to={item.to}
                  title={collapsed ? item.label : undefined}
                  className={`group relative flex h-10 items-center rounded-xl px-3 text-[13px] font-medium transition-colors duration-200 ${active ? "bg-primary-soft text-primary" : "text-foreground/65 hover:bg-muted/70 hover:text-foreground"}`}
                >
                  {active && <span className="absolute left-0 h-5 w-[3px] rounded-r-full bg-primary" />}

                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`}>
                    <Icon className="h-[17px] w-[17px]" />
                  </span>

                  <span className={label} style={labelStyle}>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}