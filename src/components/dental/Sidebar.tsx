
import {
  Activity,
  BarChart3,
  Bot,
  CalendarClock,
  FileText,
  FolderOpen,
  LayoutDashboard,
  MoreHorizontal,
  Receipt,
  Settings,
  Stethoscope,
  Users,
} from "lucide-react";

import { Link, useRouterState } from "@tanstack/react-router";
import type { Dispatch, SetStateAction } from "react";

const nav = [
  {
    icon: LayoutDashboard,
    label: "Dashboard",
    to: "/",
    comingSoon: false,
  },
  {
    icon: Users,
    label: "Patients",
    to: "/patients",
    comingSoon: false,
  },
  {
    icon: CalendarClock,
    label: "Appointments",
    to: "/appointments",
    comingSoon: false,
  },
  {
    icon: Stethoscope,
    label: "Treatments",
    to: "/treatments",
    comingSoon: false,
  },
  {
    icon: Activity,
    label: "Dental Chart",
    to: "/dental-chart",
    comingSoon: true,
  },
  {
    icon: FileText,
    label: "Medical Records",
    to: "/medical-records",
    comingSoon: true,
  },
  {
    icon: FolderOpen,
    label: "Files",
    to: "/files",
    comingSoon: true,
  },
  {
    icon: Receipt,
    label: "Billing",
    to: "/billing",
    comingSoon: false,
  },
  {
    icon: Bot,
    label: "AI Assistant",
    to: "/ai",
    comingSoon: true,
  },
  {
    icon: BarChart3,
    label: "Reports",
    to: "/reports",
    comingSoon: false,
  },
  {
    icon: Settings,
    label: "Settings",
    to: "/settings",
    comingSoon: false,
  },
] as const;

type SidebarProps = {
  collapsed: boolean;
  setCollapsed: Dispatch<SetStateAction<boolean>>;
};

export function Sidebar({
  collapsed,
  setCollapsed,
}: SidebarProps) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const isActive = (to: string) => {
    if (to === "/") {
      return pathname === "/";
    }

    return pathname.startsWith(to);
  };

  return (
    <aside
      className={`
        sticky top-0
        hidden lg:flex
        h-screen shrink-0
        flex-col
        border-r border-border/70
        bg-surface
        transition-[width]
        duration-300
        ease-out
        ${collapsed ? "w-[76px]" : "w-[250px]"}
      `}
    >
      {/* ============================================================
          BRAND
      ============================================================ */}

      <div
        className={`
          flex h-[68px] shrink-0
          items-center
          border-b border-border/60
          ${collapsed ? "justify-center" : "px-5"}
        `}
      >
        <div className="flex items-center gap-3">
          {/* Logo */}

          <div
            className="
              flex h-9 w-9 shrink-0
              items-center justify-center
              rounded-xl
              bg-primary
              text-primary-foreground
              shadow-glow
            "
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-[19px] w-[19px]"
            >
              <path
                d="M12 3c-3 0-4 2-6.5 2S2 6.5 2 10c0 5 2 11 4.5 11 1.5 0 2-3 3.5-3s2 3 3.5 3S18 15 18 10c0-3.5-1-5-3.5-5S15 3 12 3Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
                fill="white"
              />
            </svg>
          </div>

          {!collapsed && (
            <div className="leading-none">
              <div className="text-[17px] font-bold tracking-tight">
                DentFlow
              </div>

              <div
                className="
                  mt-1
                  text-[9px]
                  font-medium
                  uppercase
                  tracking-[0.16em]
                  text-muted-foreground
                "
              >
                Dental SaaS
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ============================================================
          NAVIGATION
      ============================================================ */}

      <nav className="sidebar-scroll flex-1 overflow-y-auto px-3 py-5">
        <ul className="space-y-1">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.to);

            return (
              <li key={item.label}>
                <Link
                  to={item.to}
                  title={
                    collapsed
                      ? item.comingSoon
                        ? `${item.label} — Coming Soon`
                        : item.label
                      : undefined
                  }
                  className={`
                    group relative
                    flex h-10
                    items-center
                    rounded-xl
                    text-[13px]
                    font-medium
                    transition-all
                    duration-200

                    ${
                      collapsed
                        ? "justify-center px-2"
                        : "gap-3 px-3"
                    }

                    ${
                      active
                        ? "bg-primary-soft text-primary"
                        : "text-foreground/65 hover:bg-muted/70 hover:text-foreground"
                    }

                    ${
                      item.comingSoon
                        ? "opacity-80"
                        : ""
                    }
                  `}
                >
                  {/* Active indicator */}

                  {active && (
                    <span
                      className="
                        absolute left-0
                        h-5 w-[3px]
                        rounded-r-full
                        bg-primary
                      "
                    />
                  )}

                  {/* Icon */}

                  <span
                    className={`
                      flex h-7 w-7 shrink-0
                      items-center justify-center
                      rounded-lg
                      transition-colors

                      ${
                        active
                          ? "text-primary"
                          : "text-muted-foreground group-hover:text-foreground"
                      }
                    `}
                  >
                    <Icon className="h-[17px] w-[17px]" />
                  </span>

                  {/* Label */}

                  {!collapsed && (
                    <span className="min-w-0 flex-1 truncate">
                      {item.label}
                    </span>
                  )}

                  {/* Coming Soon */}

                  {!collapsed && item.comingSoon && (
                    <span
                      className="
                        shrink-0
                        rounded-full
                        border
                        border-border
                        bg-muted/60
                        px-1.5
                        py-0.5
                        text-[8px]
                        font-semibold
                        uppercase
                        tracking-wide
                        text-muted-foreground
                      "
                    >
                      Soon
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* ============================================================
            WORK IN PROGRESS
        ============================================================ */}

        {!collapsed && (
          <div
            className="
              mt-5
              rounded-xl
              border
              border-border/70
              bg-muted/30
              px-3
              py-2.5
            "
          >
            <div className="flex items-center gap-2">
              <div
                className="
                  h-1.5
                  w-1.5
                  shrink-0
                  rounded-full
                  bg-primary
                "
              />

              <span
                className="
                  text-[10px]
                  font-semibold
                  text-muted-foreground
                "
              >
                Some modules are still in development
              </span>
            </div>

            <p
              className="
                mt-1
                pl-3.5
                text-[9px]
                leading-4
                text-muted-foreground/70
              "
            >
              Dental Chart, Medical Records, Files and AI
              Assistant are coming soon.
            </p>
          </div>
        )}
      </nav>

      {/* ============================================================
          BOTTOM
      ============================================================ */}

      <div className="shrink-0 border-t border-border/60 p-3">
        {/* Profile */}

        <div
          className={`
            flex items-center
            rounded-xl
            px-2 py-2
            transition
            hover:bg-muted/70
            ${collapsed ? "justify-center" : "gap-3"}
          `}
        >
          {/* Avatar */}

          <div className="relative h-9 w-9 shrink-0">
            <div
              className="
                h-9 w-9
                rounded-full
                bg-gradient-to-br
                from-primary
                to-primary-soft
                ring-2 ring-background
              "
            />

            {/* Online indicator */}

            <span
              className="
                absolute
                bottom-0
                right-0
                h-2.5
                w-2.5
                rounded-full
                border-2
                border-surface
                bg-emerald-500
              "
            />
          </div>

          {!collapsed && (
            <>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-semibold">
                  Dr. Yassine Smaili
                </div>

                <div
                  className="
                    mt-0.5
                    text-[10px]
                    text-muted-foreground
                  "
                >
                  Administrator
                </div>
              </div>

              <button
                type="button"
                className="
                  flex h-7 w-7
                  items-center justify-center
                  rounded-lg
                  text-muted-foreground
                  transition
                  hover:bg-background
                  hover:text-foreground
                "
                aria-label="More options"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
