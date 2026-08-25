import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({
  children,
}: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [ready, setReady] = useState(false);

  // ============================================================
  // RESTORE SIDEBAR STATE
  // ============================================================

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const saved = window.localStorage.getItem(
      "sidebar-collapsed",
    );

    if (saved !== null) {
      setCollapsed(saved === "true");
    }

    setReady(true);
  }, []);

  // ============================================================
  // PERSIST SIDEBAR STATE
  // ============================================================

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !ready
    ) {
      return;
    }

    window.localStorage.setItem(
      "sidebar-collapsed",
      String(collapsed),
    );
  }, [collapsed, ready]);

  return (
    <div
      className="
        min-h-screen
        bg-background
        text-foreground
        antialiased
      "
    >
      <div className="flex min-h-screen">

        {/* ====================================================
            SIDEBAR
        ===================================================== */}

        <Sidebar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
        />

        {/* ====================================================
            MAIN APPLICATION
        ===================================================== */}

        <div
          className="
            flex
            min-w-0
            flex-1
            flex-col
          "
        >

          {/* Top navigation */}
          <TopBar
            collapsed={collapsed}
            setCollapsed={setCollapsed}
          />

          {/* ==================================================
              PAGE CONTENT
          =================================================== */}

          <main
            className="
              relative
              flex-1
              min-w-0
              px-4
              py-5
              sm:px-6
              sm:py-6
              lg:px-8
              lg:py-7
            "
          >

            {/* Very subtle background glow */}
            <div
              aria-hidden="true"
              className="
                pointer-events-none
                absolute
                inset-x-0
                top-0
                -z-0
                h-64
                overflow-hidden
              "
            >
              <div
                className="
                  absolute
                  left-1/2
                  top-0
                  h-40
                  w-96
                  -translate-x-1/2
                  rounded-full
                  bg-primary/5
                  blur-3xl
                "
              />
            </div>

            {/* Content container */}
            <div
              className="
                relative
                z-10
                mx-auto
                w-full
                max-w-[1600px]
              "
            >
              {children}
            </div>

          </main>
        </div>
      </div>
    </div>
  );
}


// ============================================================
// PAGE HEADER
// ============================================================

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({
  title,
  description,
  actions,
}: PageHeaderProps) {
  return (
    <div
      className="
        mb-7
        flex
        flex-col
        gap-5
        sm:flex-row
        sm:items-end
        sm:justify-between
      "
    >

      {/* ======================================================
          TITLE
      ======================================================= */}

      <div className="min-w-0">

        <h1
          className="
            text-2xl
            font-bold
            tracking-tight
            text-foreground
            sm:text-3xl
          "
        >
          {title}
        </h1>

        {description && (
          <p
            className="
              mt-1.5
              max-w-2xl
              text-sm
              leading-6
              text-muted-foreground
            "
          >
            {description}
          </p>
        )}

      </div>


      {/* ======================================================
          ACTIONS
      ======================================================= */}

      {actions && (
        <div
          className="
            flex
            shrink-0
            flex-wrap
            items-center
            gap-2
          "
        >
          {actions}
        </div>
      )}

    </div>
  );
}