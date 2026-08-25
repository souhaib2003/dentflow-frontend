
import {
  Bell,
  ChevronDown,
  PanelLeft,
  Search,
  Languages,
} from "lucide-react";

import { useRouterState } from "@tanstack/react-router";

import type {
  Dispatch,
  SetStateAction,
} from "react";

const routeMap: Record<
  string,
  {
    section: string;
    page: string;
    comingSoon?: boolean;
  }
> = {
  "/": {
    section: "Overview",
    page: "Dashboard",
  },

  "/patients": {
    section: "Patients",
    page: "Patients",
  },

  "/appointments": {
    section: "Schedule",
    page: "Appointments",
  },

  "/calendar": {
    section: "Schedule",
    page: "Calendar",
  },

  "/treatments": {
    section: "Clinical",
    page: "Treatments",
  },

  "/dental-chart": {
    section: "Clinical",
    page: "Dental Chart",
    comingSoon: true,
  },

  "/medical-records": {
    section: "Clinical",
    page: "Medical Records",
    comingSoon: true,
  },

  "/files": {
    section: "Clinical",
    page: "Files",
    comingSoon: true,
  },

  "/billing": {
    section: "Finance",
    page: "Billing",
  },

  "/reports": {
    section: "Analytics",
    page: "Reports",
  },

  "/settings": {
    section: "Workspace",
    page: "Settings",
  },

  "/ai": {
    section: "Assistant",
    page: "AI Assistant",
    comingSoon: true,
  },
};

type TopBarProps = {
  collapsed: boolean;
  setCollapsed: Dispatch<SetStateAction<boolean>>;
};

function getRouteInfo(pathname: string) {
  if (routeMap[pathname]) {
    return routeMap[pathname];
  }

  const matchedRoute = Object.keys(routeMap)
    .filter((route) => route !== "/")
    .sort((a, b) => b.length - a.length)
    .find((route) =>
      pathname.startsWith(`${route}/`),
    );

  return matchedRoute
    ? routeMap[matchedRoute]
    : {
        section: "DentFlow",
        page: "",
      };
}

export function TopBar({
  collapsed,
  setCollapsed,
}: TopBarProps) {
  const pathname = useRouterState({
    select: (state) =>
      state.location.pathname,
  });

  const crumb = getRouteInfo(pathname);

  return (
    <header
      className="
        sticky
        top-0
        z-30
        flex
        h-16
        shrink-0
        items-center
        gap-3
        border-b
        border-border/70
        bg-background/85
        px-4
        backdrop-blur-xl
        sm:gap-4
        sm:px-6
        lg:px-8
      "
    >
      {/* =====================================================
          SIDEBAR TOGGLE
      ====================================================== */}

      <button
        type="button"
        onClick={() =>
          setCollapsed((value) => !value)
        }
        aria-label={
          collapsed
            ? "Expand sidebar"
            : "Collapse sidebar"
        }
        className="
          flex
          h-9
          w-9
          shrink-0
          items-center
          justify-center
          rounded-xl
          border
          border-border
          bg-surface
          text-muted-foreground
          shadow-soft
          transition-all
          duration-200
          hover:border-primary/30
          hover:bg-primary-soft
          hover:text-primary
          active:scale-95
        "
      >
        <PanelLeft className="h-4 w-4" />
      </button>

      {/* =====================================================
          BREADCRUMB
      ====================================================== */}

      <nav
        aria-label="Breadcrumb"
        className="
          hidden
          min-w-0
          items-center
          gap-2
          text-sm
          md:flex
        "
      >
        <span
          className="
            truncate
            text-muted-foreground
          "
        >
          {crumb.section}
        </span>

        {crumb.page && (
          <>
            <span className="text-muted-foreground/40">
              /
            </span>

            <span
              className="
                truncate
                font-medium
                text-foreground
              "
            >
              {crumb.page}
            </span>

            {/* =================================================
                COMING SOON BADGE
            ================================================= */}

            {crumb.comingSoon && (
              <span
                className="
                  inline-flex
                  shrink-0
                  items-center
                  rounded-full
                  border
                  border-primary/15
                  bg-primary-soft
                  px-2
                  py-0.5
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.08em]
                  text-primary
                "
              >
                Coming Soon
              </span>
            )}
          </>
        )}
      </nav>

      {/* =====================================================
          SEARCH
      ====================================================== */}

      <div
        className="
          relative
          ml-auto
          w-full
          max-w-[420px]
          sm:ml-auto
        "
      >
        <Search
          className="
            pointer-events-none
            absolute
            left-3
            top-1/2
            h-4
            w-4
            -translate-y-1/2
            text-muted-foreground
          "
        />

        <input
          type="search"
          placeholder="Search patients, treatments, invoices..."
          aria-label="Search DentFlow"
          className="
            h-10
            w-full
            rounded-xl
            border
            border-border
            bg-surface
            pl-10
            pr-14
            text-sm
            text-foreground
            shadow-soft
            outline-none
            transition-all
            placeholder:text-muted-foreground/70
            hover:border-border/80
            focus:border-primary/40
            focus:ring-4
            focus:ring-primary/10
          "
        />

        <kbd
          className="
            pointer-events-none
            absolute
            right-2.5
            top-1/2
            hidden
            -translate-y-1/2
            rounded-lg
            border
            border-border
            bg-background
            px-1.5
            py-0.5
            text-[10px]
            font-medium
            text-muted-foreground
            md:block
          "
        >
          ⌘ K
        </kbd>
      </div>

      {/* =====================================================
          NOTIFICATIONS
      ====================================================== */}

      <button
        type="button"
        aria-label="Notifications"
        className="
          relative
          flex
          h-10
          w-10
          shrink-0
          items-center
          justify-center
          rounded-xl
          border
          border-border
          bg-surface
          text-muted-foreground
          shadow-soft
          transition-all
          duration-200
          hover:border-primary/30
          hover:bg-primary-soft
          hover:text-primary
          active:scale-95
        "
      >
        <Bell className="h-4 w-4" />

        <span
          className="
            absolute
            right-1
            top-1
            flex
            h-3.5
            min-w-3.5
            items-center
            justify-center
            rounded-full
            bg-primary
            px-1
            text-[9px]
            font-bold
            text-primary-foreground
            ring-2
            ring-surface
          "
        >
          3
        </span>
      </button>

      {/* =====================================================
          CLINIC SWITCHER
      ====================================================== */}

      <button
        type="button"
        className="
          hidden
          h-10
          shrink-0
          items-center
          gap-2.5
          rounded-xl
          border
          border-border
          bg-surface
          px-3
          text-sm
          font-medium
          text-foreground
          shadow-soft
          transition-all
          duration-200
          hover:border-primary/30
          hover:bg-primary-soft
          md:flex
        "
      >
        <span
          className="
            h-2
            w-2
            rounded-full
            bg-emerald-500
            ring-4
            ring-emerald-500/10
          "
        />

        <span className="max-w-[110px] truncate">
          Smile Clinic
        </span>

        <ChevronDown
          className="
            h-3.5
            w-3.5
            text-muted-foreground
          "
        />
      </button>

      {/* =====================================================
          LANGUAGE
      ====================================================== */}

      <div className="relative hidden md:block">
        <button
          type="button"
          aria-label="Change language"
          className="
            flex
            h-10
            items-center
            gap-2
            rounded-xl
            border
            border-border
            bg-surface
            px-3
            text-sm
            font-medium
            text-foreground
            shadow-soft
            transition-all
            duration-200
            hover:border-primary/30
            hover:bg-primary-soft
            hover:text-primary
            active:scale-95
          "
        >
          <Languages
            className="
              h-4
              w-4
              text-muted-foreground
            "
          />

          <span className="text-xs font-semibold">
            FR
          </span>

          <ChevronDown
            className="
              h-3.5
              w-3.5
              text-muted-foreground
            "
          />
        </button>
      </div>

      {/* =====================================================
          USER AVATAR
      ====================================================== */}

      <button
        type="button"
        aria-label="Open profile"
        className="
          h-10
          w-10
          shrink-0
          overflow-hidden
          rounded-full
          bg-primary-soft
          ring-2
          ring-background
          transition-all
          hover:ring-primary/20
          active:scale-95
        "
      >
        <div
          className="
            flex
            h-full
            w-full
            items-center
            justify-center
            bg-gradient-to-br
            from-primary
            via-primary/80
            to-primary-soft
            text-xs
            font-bold
            text-primary-foreground
          "
        >
          YS
        </div>
      </button>
    </header>
  );
}
