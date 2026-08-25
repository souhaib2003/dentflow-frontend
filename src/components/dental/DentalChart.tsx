
import { useMemo, useState } from "react";

/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */

export type ToothType =
  | "central-incisor"
  | "lateral-incisor"
  | "canine"
  | "premolar"
  | "molar";

export type ToothStatus =
  | "healthy"
  | "caries"
  | "filling"
  | "crown"
  | "root"
  | "implant"
  | "missing"
  | "extracted";

type ToothData = {
  number: number;
  type: ToothType;
  status: ToothStatus;
};

/* -------------------------------------------------------------------------- */
/* STATUS                                                                     */
/* -------------------------------------------------------------------------- */

const statusLabel: Record<ToothStatus, string> = {
  healthy: "Healthy",
  caries: "Caries",
  filling: "Filling",
  crown: "Crown",
  root: "Root Canal",
  implant: "Implant",
  missing: "Missing",
  extracted: "Extracted",
};

const statusColors: Record<ToothStatus, string> = {
  healthy: "#F7F8FA",
  caries: "#D97706",
  filling: "#94A3B8",
  crown: "#D4AF37",
  root: "#C77A72",
  implant: "#64748B",
  missing: "transparent",
  extracted: "#DC6B6B",
};

const statusDot: Record<ToothStatus, string> = {
  healthy: "bg-slate-100 border border-slate-300",
  caries: "bg-amber-500",
  filling: "bg-slate-400",
  crown: "bg-yellow-500",
  root: "bg-rose-400",
  implant: "bg-slate-500",
  missing: "border border-dashed border-slate-400 bg-transparent",
  extracted: "bg-red-400",
};

/* -------------------------------------------------------------------------- */
/* FDI                                                                        */
/* -------------------------------------------------------------------------- */

const upperRow = [
  18, 17, 16, 15, 14, 13, 12, 11,
  21, 22, 23, 24, 25, 26, 27, 28,
];

const lowerRow = [
  48, 47, 46, 45, 44, 43, 42, 41,
  31, 32, 33, 34, 35, 36, 37, 38,
];

function getToothType(number: number): ToothType {
  const digit = number % 10;

  if (digit === 1) return "central-incisor";
  if (digit === 2) return "lateral-incisor";
  if (digit === 3) return "canine";
  if (digit === 4 || digit === 5) return "premolar";

  return "molar";
}

/* -------------------------------------------------------------------------- */
/* DEMO DATA                                                                  */
/* -------------------------------------------------------------------------- */

const initialStatus: Record<number, ToothStatus> = {
  16: "filling",
  14: "crown",
  12: "filling",
  22: "caries",
  25: "root",
  27: "implant",
  46: "extracted",
  45: "missing",
  44: "crown",
  36: "crown",
  35: "root",
  34: "missing",
};

const treatmentLog: Record<
  number,
  {
    date: string;
    treatment: string;
  }[]
> = {
  36: [
    {
      date: "May 10, 2026",
      treatment: "Crown placement",
    },
    {
      date: "Apr 22, 2026",
      treatment: "Root canal completed",
    },
    {
      date: "Apr 08, 2026",
      treatment: "Initial X-ray & diagnosis",
    },
  ],
};

/* -------------------------------------------------------------------------- */
/* ICONS                                                                      */
/* -------------------------------------------------------------------------- */

function ChevronDownIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
      <path
        d="M5 7.5L10 12.5L15 7.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
      <path
        d="M10 4V16M4 10H16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ToothIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <path
        d="M7.5 4.5C5.2 4.5 4 6.2 4 8.4C4 10.7 5.2 11.8 5.8 13.3C6.5 15 6.7 19.5 8.6 19.5C10 19.5 10.1 15.4 12 15.4C13.9 15.4 14 19.5 15.4 19.5C17.3 19.5 17.5 15 18.2 13.3C18.8 11.8 20 10.7 20 8.4C20 6.2 18.8 4.5 16.5 4.5C14.8 4.5 13.6 5.3 12 5.3C10.4 5.3 9.2 4.5 7.5 4.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function ActivityIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <path
        d="M4 12H8L10 5L14 19L16 12H20"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* TOOTH SVG                                                                  */
/* -------------------------------------------------------------------------- */

function ToothShape({
  type,
  status,
  number,
  isLower,
  selected,
}: {
  type: ToothType;
  status: ToothStatus;
  number: number;
  isLower: boolean;
  selected: boolean;
}) {
  const fill = statusColors[status];
  const missing = status === "missing";
  const id = `dentflow-tooth-${number}`;

  return (
    <svg
      viewBox="0 0 100 150"
      className={`
        h-[104px]
        w-[68px]
        overflow-visible
        transition-all
        duration-300
        ease-out
        ${isLower ? "rotate-180" : ""}
        ${selected ? "scale-[1.12]" : "group-hover:scale-[1.07]"}
      `}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`${id}-enamel`}
          x1="20"
          y1="10"
          x2="80"
          y2="145"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            offset="0"
            stopColor={
              missing
                ? "transparent"
                : status === "healthy"
                  ? "#ffffff"
                  : fill
            }
          />
          <stop
            offset="0.45"
            stopColor={
              missing
                ? "transparent"
                : status === "healthy"
                  ? "#F3F5F7"
                  : fill
            }
          />
          <stop
            offset="1"
            stopColor={
              missing
                ? "transparent"
                : status === "healthy"
                  ? "#B7BEC6"
                  : fill
            }
          />
        </linearGradient>

        <radialGradient
          id={`${id}-crown`}
          cx="50"
          cy="30"
          r="55"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#F2F4F6" />
          <stop offset="1" stopColor="#AAB2BA" />
        </radialGradient>

        <linearGradient
          id={`${id}-root`}
          x1="50"
          y1="55"
          x2="50"
          y2="145"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#F7F8FA" />
          <stop offset="0.55" stopColor="#D9DEE3" />
          <stop offset="1" stopColor="#8F98A2" />
        </linearGradient>

        <filter
          id={`${id}-shadow`}
          x="-50%"
          y="-30%"
          width="200%"
          height="200%"
        >
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="3"
            floodColor="#000000"
            floodOpacity="0.18"
          />
        </filter>

        <filter
          id={`${id}-glow`}
          x="-100%"
          y="-100%"
          width="300%"
          height="300%"
        >
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      {selected && !missing && (
        <ellipse
          cx="50"
          cy="67"
          rx="40"
          ry="57"
          fill="var(--primary)"
          opacity="0.16"
          filter={`url(#${id}-glow)`}
        />
      )}

      {/* INCISOR */}

      {(type === "central-incisor" ||
        type === "lateral-incisor") && (
        <>
          <path
            d="
              M32 61
              C31 80 29 99 31 114
              C33 129 40 141 47 145
              C51 148 55 146 60 140
              C66 131 69 117 69 102
              C69 87 67 74 68 61
              Z
            "
            fill={`url(#${id}-root)`}
            stroke="#8E969F"
            strokeWidth="1.5"
            filter={`url(#${id}-shadow)`}
          />

          <path
            d={
              type === "central-incisor"
                ? `
                  M22 13
                  C29 7 40 5 50 6
                  C60 5 71 7 78 13
                  C85 20 84 34 82 44
                  C80 54 76 62 69 67
                  C63 72 57 75 50 75
                  C43 75 37 72 31 67
                  C24 62 20 54 18 44
                  C16 34 15 20 22 13
                  Z
                `
                : `
                  M25 14
                  C31 8 40 7 50 8
                  C60 7 69 8 75 14
                  C81 21 80 34 79 44
                  C77 54 72 62 66 67
                  C60 72 55 74 50 74
                  C45 74 40 72 34 67
                  C28 62 23 54 21 44
                  C20 34 19 21 25 14
                  Z
                `
            }
            fill={`url(#${id}-crown)`}
            stroke="#89919A"
            strokeWidth="1.7"
            filter={`url(#${id}-shadow)`}
          />

          <path
            d="M27 16 C38 12 62 12 73 16"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            opacity="0.85"
            strokeLinecap="round"
          />

          <path
            d="M37 19 C34 36 37 53 40 63"
            fill="none"
            stroke="#B4BBC2"
            strokeWidth="1.3"
            opacity="0.55"
          />

          <path
            d="M63 19 C66 36 63 53 60 63"
            fill="none"
            stroke="#AAB2BA"
            strokeWidth="1.3"
            opacity="0.45"
          />
        </>
      )}

      {/* CANINE */}

      {type === "canine" && (
        <>
          <path
            d="
              M34 64
              C34 82 31 101 33 115
              C35 130 41 142 47 146
              C51 149 55 146 60 140
              C66 130 68 117 67 101
              C67 85 65 74 66 63
              Z
            "
            fill={`url(#${id}-root)`}
            stroke="#89929B"
            strokeWidth="1.5"
            filter={`url(#${id}-shadow)`}
          />

          <path
            d="
              M50 6
              C42 10 34 13 29 20
              C24 27 24 38 26 48
              C28 58 35 67 42 71
              C46 74 48 76 50 80
              C52 76 54 74 58 71
              C65 67 72 58 74 48
              C76 38 76 27 71 20
              C66 13 58 10 50 6
              Z
            "
            fill={`url(#${id}-crown)`}
            stroke="#89919A"
            strokeWidth="1.7"
            filter={`url(#${id}-shadow)`}
          />

          <path
            d="M50 7L44 27L50 22L56 27Z"
            fill="#ffffff"
            opacity="0.85"
          />

          <path
            d="M34 20 C41 16 45 16 50 15"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            opacity="0.8"
            strokeLinecap="round"
          />
        </>
      )}

      {/* PREMOLAR */}

      {type === "premolar" && (
        <>
          <path
            d="
              M28 64
              C27 82 25 100 28 114
              C31 128 37 141 43 145
              C47 148 50 143 50 136
              L50 82
              Z
            "
            fill={`url(#${id}-root)`}
            stroke="#8C949D"
            strokeWidth="1.4"
            filter={`url(#${id}-shadow)`}
          />

          <path
            d="
              M50 82
              L50 136
              C50 143 53 148 57 145
              C63 141 69 128 72 114
              C75 100 73 82 72 64
              Z
            "
            fill={`url(#${id}-root)`}
            stroke="#8C949D"
            strokeWidth="1.4"
            filter={`url(#${id}-shadow)`}
          />

          <path
            d="
              M22 15
              C29 9 40 8 50 10
              C60 8 71 9 78 15
              C84 21 83 34 80 44
              C78 53 72 62 64 68
              C59 72 54 74 50 74
              C46 74 41 72 36 68
              C28 62 22 53 20 44
              C17 34 16 21 22 15
              Z
            "
            fill={`url(#${id}-crown)`}
            stroke="#858E97"
            strokeWidth="1.7"
            filter={`url(#${id}-shadow)`}
          />

          <ellipse
            cx="38"
            cy="34"
            rx="10"
            ry="8"
            fill="#ffffff"
            opacity="0.62"
          />

          <ellipse
            cx="62"
            cy="34"
            rx="10"
            ry="8"
            fill="#ffffff"
            opacity="0.62"
          />

          <path
            d="M37 31C43 39 46 40 50 41C54 40 57 39 63 31"
            fill="none"
            stroke="#A3ABB3"
            strokeWidth="1.5"
            opacity="0.8"
          />

          <path
            d="M30 17C39 13 43 14 50 14"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            opacity="0.85"
            strokeLinecap="round"
          />
        </>
      )}

      {/* MOLAR */}

      {type === "molar" && (
        <>
          <path
            d="
              M25 62
              C22 78 19 94 20 110
              C21 126 26 141 33 146
              C38 149 43 142 45 133
              L50 81
              Z
            "
            fill={`url(#${id}-root)`}
            stroke="#858E97"
            strokeWidth="1.5"
            filter={`url(#${id}-shadow)`}
          />

          <path
            d="
              M50 81
              L55 133
              C57 142 62 149 67 146
              C74 141 79 126 80 110
              C81 94 78 78 75 62
              Z
            "
            fill={`url(#${id}-root)`}
            stroke="#858E97"
            strokeWidth="1.5"
            filter={`url(#${id}-shadow)`}
          />

          <path
            d="
              M16 17
              C21 10 31 8 40 10
              C45 11 47 14 50 16
              C53 14 55 11 60 10
              C69 8 79 10 84 17
              C89 24 87 37 84 46
              C82 54 76 62 68 68
              C61 73 56 76 50 76
              C44 76 39 73 32 68
              C24 62 18 54 16 46
              C13 37 11 24 16 17
              Z
            "
            fill={`url(#${id}-crown)`}
            stroke="#858E97"
            strokeWidth="1.8"
            filter={`url(#${id}-shadow)`}
          />

          <ellipse
            cx="32"
            cy="30"
            rx="11"
            ry="9"
            fill="#ffffff"
            opacity="0.6"
          />

          <ellipse
            cx="68"
            cy="30"
            rx="11"
            ry="9"
            fill="#ffffff"
            opacity="0.6"
          />

          <ellipse
            cx="35"
            cy="51"
            rx="10"
            ry="8"
            fill="#DCE1E5"
            opacity="0.75"
          />

          <ellipse
            cx="65"
            cy="51"
            rx="10"
            ry="8"
            fill="#D5DBE0"
            opacity="0.75"
          />

          <path
            d="
              M29 28
              C37 36 43 39 50 40
              C57 39 63 36 71 28
              M35 50
              C41 45 45 43 50 42
              C55 43 59 45 65 50
            "
            fill="none"
            stroke="#969FA8"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          <path
            d="M27 17C36 13 43 15 50 17"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            opacity="0.85"
            strokeLinecap="round"
          />
        </>
      )}

      {/* STATUS */}

      {status === "caries" && (
        <>
          <ellipse
            cx="65"
            cy="42"
            rx="8"
            ry="7"
            fill="#6B3E2E"
            opacity="0.95"
          />
          <ellipse
            cx="65"
            cy="40"
            rx="4"
            ry="3"
            fill="#3E241C"
          />
        </>
      )}

      {status === "filling" && (
        <ellipse
          cx="50"
          cy="40"
          rx="13"
          ry="9"
          fill="#C8CDD2"
          stroke="#8B9299"
          strokeWidth="1.2"
        />
      )}

      {status === "crown" && (
        <>
          <path
            d="
              M20 18
              C28 9 72 9 80 18
              L77 58
              C68 70 59 74 50 74
              C41 74 32 70 23 58
              Z
            "
            fill="none"
            stroke="#D7B85C"
            strokeWidth="3"
            opacity="0.95"
          />

          <path
            d="M28 20C39 15 61 15 72 20"
            fill="none"
            stroke="#FFF4B0"
            strokeWidth="2"
            opacity="0.8"
          />
        </>
      )}

      {status === "root" && (
        <path
          d="
            M50 72
            C46 85 44 99 45 113
            M50 72
            C54 85 56 99 55 113
          "
          fill="none"
          stroke="#B66B63"
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}

      {status === "implant" && (
        <>
          <rect
            x="43"
            y="76"
            width="14"
            height="49"
            rx="3"
            fill="#777F88"
            stroke="#4D555D"
            strokeWidth="1.5"
          />

          <path
            d="
              M43 84H57
              M43 92H57
              M43 100H57
              M43 108H57
              M43 116H57
            "
            stroke="#DCE1E5"
            strokeWidth="1.5"
          />
        </>
      )}

      {status === "extracted" && (
        <>
          <path
            d="M24 20L76 70"
            stroke="#B84D4D"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M76 20L24 70"
            stroke="#B84D4D"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </>
      )}

      {missing && (
        <>
          <path
            d="
              M20 18
              C28 9 72 9 80 18
              C88 30 82 52 68 66
              C60 74 40 74 32 66
              C18 52 12 30 20 18
              Z
            "
            fill="none"
            stroke="#94A3B8"
            strokeWidth="2"
            strokeDasharray="5 4"
          />

          <path
            d="M30 25L70 60M70 25L30 60"
            stroke="#94A3B8"
            strokeWidth="1.5"
            opacity="0.7"
          />
        </>
      )}

      {!missing && status === "healthy" && (
        <path
          d="M27 20C30 15 36 13 42 13"
          fill="none"
          stroke="#ffffff"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.9"
        />
      )}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* TOOTH                                                                      */
/* -------------------------------------------------------------------------- */

function Tooth({
  number,
  status,
  isLower,
  selected,
  onClick,
}: {
  number: number;
  status: ToothStatus;
  isLower: boolean;
  selected: boolean;
  onClick: () => void;
}) {
  const type = getToothType(number);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        group
        relative
        flex
        w-[74px]
        shrink-0
        flex-col
        items-center
        rounded-2xl
        px-1
        py-2
        transition-all
        duration-300
        focus:outline-none
        focus-visible:ring-2
        focus-visible:ring-primary/50
        ${
          selected
            ? "bg-primary-soft/70 shadow-[0_8px_30px_rgba(0,150,255,0.14)]"
            : "hover:bg-primary-soft/25"
        }
      `}
      aria-label={`Tooth ${number}, ${statusLabel[status]}`}
    >
      {!isLower && (
        <span
          className={`
            mb-1.5
            text-[10px]
            font-semibold
            tabular-nums
            ${
              selected
                ? "text-primary"
                : "text-muted-foreground"
            }
          `}
        >
          {number}
        </span>
      )}

      <ToothShape
        type={type}
        number={number}
        status={status}
        isLower={isLower}
        selected={selected}
      />

      {isLower && (
        <span
          className={`
            mt-1.5
            text-[10px]
            font-semibold
            tabular-nums
            ${
              selected
                ? "text-primary"
                : "text-muted-foreground"
            }
          `}
        >
          {number}
        </span>
      )}

      {status !== "healthy" && status !== "missing" && (
        <span
          className={`
            absolute
            ${
              isLower
                ? "bottom-1"
                : "top-1"
            }
            h-1.5
            w-1.5
            rounded-full
            ${
              status === "caries"
                ? "bg-amber-500"
                : status === "crown"
                  ? "bg-yellow-500"
                  : "bg-primary"
            }
          `}
        />
      )}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* DENTAL CHART                                                               */
/* -------------------------------------------------------------------------- */

export function DentalChart({
  selectedTooth,
  onSelect,
}: {
  selectedTooth: number;
  onSelect: (
    n: number,
    status: ToothStatus,
  ) => void;
}) {
  const [mode, setMode] =
    useState<"adult" | "child">("adult");

  const [view, setView] =
    useState<"all" | "current">("all");

  const [statusMap, setStatusMap] =
    useState<Record<number, ToothStatus>>(
      initialStatus,
    );

  const upperTeeth = useMemo<ToothData[]>(
    () =>
      upperRow.map((number) => ({
        number,
        type: getToothType(number),
        status:
          statusMap[number] ?? "healthy",
      })),
    [statusMap],
  );

  const lowerTeeth = useMemo<ToothData[]>(
    () =>
      lowerRow.map((number) => ({
        number,
        type: getToothType(number),
        status:
          statusMap[number] ?? "healthy",
      })),
    [statusMap],
  );

  const visibleUpperTeeth =
    view === "current"
      ? upperTeeth.filter(
          (tooth) =>
            tooth.status !== "healthy",
        )
      : upperTeeth;

  const visibleLowerTeeth =
    view === "current"
      ? lowerTeeth.filter(
          (tooth) =>
            tooth.status !== "healthy",
        )
      : lowerTeeth;

  const selectedStatus =
    selectedTooth > 0
      ? statusMap[selectedTooth] ?? "healthy"
      : null;

  const affectedCount =
    Object.values(statusMap).filter(
      (status) => status !== "healthy",
    ).length;

  const currentTreatment =
    selectedTooth > 0
      ? treatmentLog[selectedTooth] ?? []
      : [];

  const handleSelect = (
    tooth: ToothData,
  ) => {
    onSelect(
      tooth.number,
      tooth.status,
    );
  };

  const totalDisplayed =
    visibleUpperTeeth.length +
    visibleLowerTeeth.length;

  return (
    <div className="overflow-hidden rounded-[28px] border border-border bg-card shadow-soft">
      {/* ================================================================== */}
      {/* HEADER                                                             */}
      {/* ================================================================== */}

      <div className="border-b border-border">
        <div className="flex flex-col gap-5 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <ToothIcon />
            </div>

            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg font-semibold tracking-tight">
                  Dental Chart
                </h2>

                <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  FDI
                </span>
              </div>

              <p className="mt-1 text-xs text-muted-foreground">
                Clinical tooth chart & treatment status
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Dentition */}

            <div className="flex items-center rounded-xl border border-border bg-muted/60 p-1">
              {(["adult", "child"] as const).map(
                (item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() =>
                      setMode(item)
                    }
                    className={`
                      rounded-lg
                      px-3
                      py-1.5
                      text-xs
                      font-medium
                      capitalize
                      transition-all
                      ${
                        mode === item
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }
                    `}
                  >
                    {item}
                  </button>
                ),
              )}
            </div>

            {/* View */}

            <div className="flex items-center rounded-xl border border-border bg-muted/60 p-1">
              {(["all", "current"] as const).map(
                (item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() =>
                      setView(item)
                    }
                    className={`
                      rounded-lg
                      px-3
                      py-1.5
                      text-xs
                      font-medium
                      capitalize
                      transition-all
                      ${
                        view === item
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }
                    `}
                  >
                    {item}
                  </button>
                ),
              )}
            </div>
          </div>
        </div>

        {/* Quick stats */}

        <div className="grid grid-cols-3 border-t border-border">
          <div className="px-5 py-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Teeth
            </p>

            <p className="mt-0.5 text-sm font-semibold">
              {mode === "adult" ? 32 : 20}
            </p>
          </div>

          <div className="border-l border-border px-5 py-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Affected
            </p>

            <p className="mt-0.5 text-sm font-semibold text-primary">
              {affectedCount}
            </p>
          </div>

          <div className="border-l border-border px-5 py-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Selected
            </p>

            <p className="mt-0.5 text-sm font-semibold">
              {selectedTooth
                ? `#${selectedTooth}`
                : "—"}
            </p>
          </div>
        </div>
      </div>

      {/* ================================================================== */}
      {/* BODY                                                               */}
      {/* ================================================================== */}

      <div className="p-5 lg:p-6">
        {/* ================================================================ */}
        {/* JAW — FULL WIDTH                                                 */}
        {/* ================================================================ */}

        <div className="relative overflow-hidden rounded-[26px] border border-border bg-gradient-to-b from-primary-soft/20 via-background to-primary-soft/10">
          {/* subtle grid */}

          <div
            className="
              pointer-events-none
              absolute
              inset-0
              opacity-[0.25]
              [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)]
              [background-size:40px_40px]
            "
          />

          <div className="relative p-5 lg:p-7">
            {/* Upper label */}

            <div className="mb-3 flex items-center justify-center gap-3">
              <div className="h-px w-12 bg-border" />

              <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-muted-foreground">
                Upper Jaw
              </span>

              <div className="h-px w-12 bg-border" />
            </div>

            {/* Upper teeth */}

            <div className="overflow-x-auto pb-3 scrollbar-thin">
              <div
                className={`
                  mx-auto
                  flex
                  w-max
                  justify-center
                  gap-1
                  px-4
                  ${
                    view === "all"
                      ? "min-w-[1240px]"
                      : "min-w-[620px]"
                  }
                `}
              >
                {visibleUpperTeeth.length > 0 ? (
                  visibleUpperTeeth.map(
                    (tooth) => (
                      <Tooth
                        key={tooth.number}
                        number={tooth.number}
                        status={tooth.status}
                        isLower={false}
                        selected={
                          selectedTooth ===
                          tooth.number
                        }
                        onClick={() =>
                          handleSelect(
                            tooth,
                          )
                        }
                      />
                    ),
                  )
                ) : (
                  <div className="flex h-[130px] items-center justify-center text-xs text-muted-foreground">
                    No affected teeth
                  </div>
                )}
              </div>
            </div>

            {/* Midline */}

            <div className="my-1 flex items-center gap-3 px-5">
              <div className="h-px flex-1 bg-border" />

              <div className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-[8px] font-bold tracking-wider text-muted-foreground shadow-sm">
                MID
              </div>

              <div className="h-px flex-1 bg-border" />
            </div>

            {/* Lower teeth */}

            <div className="overflow-x-auto pt-3 scrollbar-thin">
              <div
                className={`
                  mx-auto
                  flex
                  w-max
                  justify-center
                  gap-1
                  px-4
                  ${
                    view === "all"
                      ? "min-w-[1240px]"
                      : "min-w-[620px]"
                  }
                `}
              >
                {visibleLowerTeeth.length > 0 ? (
                  visibleLowerTeeth.map(
                    (tooth) => (
                      <Tooth
                        key={tooth.number}
                        number={tooth.number}
                        status={tooth.status}
                        isLower
                        selected={
                          selectedTooth ===
                          tooth.number
                        }
                        onClick={() =>
                          handleSelect(
                            tooth,
                          )
                        }
                      />
                    ),
                  )
                ) : (
                  <div className="flex h-[130px] items-center justify-center text-xs text-muted-foreground">
                    No affected teeth
                  </div>
                )}
              </div>
            </div>

            {/* Lower label */}

            <div className="mt-3 flex items-center justify-center gap-3">
              <div className="h-px w-12 bg-border" />

              <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-muted-foreground">
                Lower Jaw
              </span>

              <div className="h-px w-12 bg-border" />
            </div>

            {/* Orientation */}

            <div className="mt-5 flex justify-center">
              <div className="flex items-center gap-3 rounded-full border border-border bg-card/80 px-4 py-2 text-[9px] font-medium text-muted-foreground shadow-sm backdrop-blur">
                <span>Patient's right</span>

                <span className="h-1 w-1 rounded-full bg-border" />

                <span>Patient's left</span>
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================ */}
        {/* DETAILS CARDS — BELOW THE JAW                                   */}
        {/* ================================================================ */}

        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          {/* Tooth Details */}

          <section className="rounded-[24px] border border-border bg-surface p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  Tooth Details
                </p>

                <h3 className="mt-1 text-xl font-semibold tracking-tight">
                  {selectedTooth
                    ? `#${selectedTooth}`
                    : "No tooth selected"}
                </h3>
              </div>

              {selectedTooth && (
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <ToothIcon />
                </div>
              )}
            </div>

            {selectedTooth ? (
              <div className="mt-4 rounded-2xl border border-border bg-card p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    Current status
                  </span>

                  <span
                    className={`
                      rounded-full
                      px-2.5
                      py-1
                      text-[10px]
                      font-semibold
                      ${
                        selectedStatus ===
                        "healthy"
                          ? "bg-muted text-muted-foreground"
                          : "bg-primary-soft text-primary"
                      }
                    `}
                  >
                    {selectedStatus
                      ? statusLabel[
                          selectedStatus
                        ]
                      : "Healthy"}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-muted/60 p-3">
                    <p className="text-[9px] uppercase tracking-wider text-muted-foreground">
                      Type
                    </p>

                    <p className="mt-1 text-xs font-medium capitalize">
                      {getToothType(
                        selectedTooth,
                      ).replace(
                        "-",
                        " ",
                      )}
                    </p>
                  </div>

                  <div className="rounded-xl bg-muted/60 p-3">
                    <p className="text-[9px] uppercase tracking-wider text-muted-foreground">
                      Number
                    </p>

                    <p className="mt-1 text-xs font-medium">
                      FDI {selectedTooth}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-dashed border-border p-7 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                  <ToothIcon />
                </div>

                <p className="mt-3 text-sm font-medium">
                  Select a tooth
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  Click any tooth above to view its clinical details.
                </p>
              </div>
            )}
          </section>

          {/* Treatment History */}

          <section className="rounded-[24px] border border-border bg-surface p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <ActivityIcon />
                </div>

                <div>
                  <h4 className="text-sm font-semibold">
                    Treatment History
                  </h4>

                  <p className="text-[10px] text-muted-foreground">
                    Clinical timeline
                  </p>
                </div>
              </div>

              <span className="rounded-full bg-muted px-2 py-1 text-[10px] text-muted-foreground">
                {currentTreatment.length}
              </span>
            </div>

            {selectedTooth ? (
              currentTreatment.length > 0 ? (
                <div className="mt-5 space-y-4">
                  {currentTreatment.map(
                    (item, index) => (
                      <div
                        key={`${item.date}-${index}`}
                        className="relative pl-7"
                      >
                        <span className="absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full bg-primary shadow-[0_0_0_4px_rgba(0,150,255,0.08)]" />

                        {index <
                          currentTreatment.length -
                            1 && (
                          <span className="absolute left-[5px] top-4 h-[calc(100%+10px)] w-px bg-border" />
                        )}

                        <p className="text-xs font-medium">
                          {item.treatment}
                        </p>

                        <p className="mt-1 text-[10px] text-muted-foreground">
                          {item.date}
                        </p>
                      </div>
                    ),
                  )}
                </div>
              ) : (
                <div className="mt-5 rounded-xl border border-dashed border-border p-6 text-center">
                  <p className="text-xs text-muted-foreground">
                    No treatment history
                  </p>
                </div>
              )
            ) : (
              <div className="mt-5 rounded-xl border border-dashed border-border p-6 text-center">
                <p className="text-xs text-muted-foreground">
                  Select a tooth to view treatment history
                </p>
              </div>
            )}
          </section>
        </div>

        {/* ================================================================ */}
        {/* STATUS LEGEND                                                    */}
        {/* ================================================================ */}

        <section className="mt-5 rounded-[24px] border border-border bg-surface p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h4 className="text-sm font-semibold">
                Clinical Status
              </h4>

              <p className="mt-0.5 text-[10px] text-muted-foreground">
                Current condition across the dental chart
              </p>
            </div>

            <span className="text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
              {totalDisplayed} displayed
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
            {(
              Object.keys(
                statusLabel,
              ) as ToothStatus[]
            ).map((status) => {
              const count =
                Object.values(
                  statusMap,
                ).filter(
                  (value) =>
                    value === status,
                ).length;

              return (
                <div
                  key={status}
                  className="flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={`
                        h-2.5
                        w-2.5
                        shrink-0
                        rounded-full
                        ${statusDot[status]}
                      `}
                    />

                    <span className="truncate text-[10px] text-foreground/80">
                      {statusLabel[status]}
                    </span>
                  </div>

                  <span className="ml-2 text-[9px] tabular-nums text-muted-foreground">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* ================================================================ */}
        {/* ACTION BAR                                                       */}
        {/* ================================================================ */}

        <div className="mt-5 flex flex-col gap-4 rounded-[22px] border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                ${
                  selectedTooth
                    ? "bg-primary-soft text-primary"
                    : "bg-muted text-muted-foreground"
                }
              `}
            >
              <ToothIcon />
            </div>

            <div>
              <p className="text-sm font-medium">
                {selectedTooth
                  ? `Tooth #${selectedTooth} selected`
                  : "Select a tooth"}
              </p>

              <p className="mt-0.5 text-xs text-muted-foreground">
                View clinical details or add a treatment
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={!selectedTooth}
            onClick={() => {
              if (!selectedTooth) return;

              const current =
                statusMap[
                  selectedTooth
                ] ?? "healthy";

              onSelect(
                selectedTooth,
                current,
              );
            }}
            className="
              inline-flex
              items-center
              justify-center
              gap-2
              rounded-xl
              bg-primary
              px-4
              py-2.5
              text-sm
              font-medium
              text-primary-foreground
              shadow-glow
              transition-all
              hover:bg-primary/90
              active:scale-[0.98]
              disabled:pointer-events-none
              disabled:opacity-40
            "
          >
            <PlusIcon />

            Add Treatment

            <ChevronDownIcon />
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* EXPORTS                                                                    */
/* -------------------------------------------------------------------------- */

export {
  getToothType,
  statusLabel,
  treatmentLog,
};
