import { useMemo, useState } from "react";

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
/* LABELS                                                                     */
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

/* -------------------------------------------------------------------------- */
/* STATUS COLORS                                                              */
/* -------------------------------------------------------------------------- */

const statusColors: Record<ToothStatus, string> = {
  healthy: "var(--tooth-healthy)",
  caries: "var(--tooth-caries)",
  filling: "var(--tooth-filling)",
  crown: "var(--tooth-crown)",
  root: "var(--tooth-root)",
  implant: "var(--tooth-implant)",
  missing: "transparent",
  extracted: "var(--tooth-extracted)",
};

/* -------------------------------------------------------------------------- */
/* LEGEND                                                                     */
/* -------------------------------------------------------------------------- */

const legend: {
  key: ToothStatus;
  dot: string;
}[] = [
  {
    key: "healthy",
    dot: "bg-tooth-healthy border border-border",
  },
  {
    key: "caries",
    dot: "bg-tooth-caries",
  },
  {
    key: "filling",
    dot: "bg-tooth-filling",
  },
  {
    key: "crown",
    dot: "bg-tooth-crown",
  },
  {
    key: "root",
    dot: "bg-tooth-root",
  },
  {
    key: "implant",
    dot: "bg-tooth-implant",
  },
  {
    key: "missing",
    dot: "border border-tooth-missing bg-transparent",
  },
  {
    key: "extracted",
    dot: "bg-tooth-extracted",
  },
];

/* -------------------------------------------------------------------------- */
/* FDI TOOTH LAYOUT                                                           */
/* -------------------------------------------------------------------------- */

/*
 * Upper:
 *
 * 18 17 16 15 14 13 12 11 | 21 22 23 24 25 26 27 28
 *
 * Lower:
 *
 * 48 47 46 45 44 43 42 41 | 31 32 33 34 35 36 37 38
 */

const upperRow = [
  18,
  17,
  16,
  15,
  14,
  13,
  12,
  11,
  21,
  22,
  23,
  24,
  25,
  26,
  27,
  28,
];

const lowerRow = [
  48,
  47,
  46,
  45,
  44,
  43,
  42,
  41,
  31,
  32,
  33,
  34,
  35,
  36,
  37,
  38,
];

/* -------------------------------------------------------------------------- */
/* TOOTH TYPE                                                                 */
/* -------------------------------------------------------------------------- */

function getToothType(number: number): ToothType {
  const digit = number % 10;

  if (digit === 1) {
    return "central-incisor";
  }

  if (digit === 2) {
    return "lateral-incisor";
  }

  if (digit === 3) {
    return "canine";
  }

  if (digit === 4 || digit === 5) {
    return "premolar";
  }

  return "molar";
}

/* -------------------------------------------------------------------------- */
/* INITIAL STATUS                                                              */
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

/* -------------------------------------------------------------------------- */
/* TREATMENT LOG                                                              */
/* -------------------------------------------------------------------------- */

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

/* ========================================================================= */
/* REALISTIC 3D TOOTH                                                        */
/* ========================================================================= */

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
  const missing = status === "missing";
  const id = `realistic-tooth-${number}`;

  const statusFill: Record<ToothStatus, string> = {
    healthy: "#f8fafc",
    caries: "#e8e0d8",
    filling: "#b8c0c8",
    crown: "#f4d77b",
    root: "#f1c7c3",
    implant: "#c7cdd3",
    missing: "transparent",
    extracted: "#f1e2e2",
  };

  const baseFill = statusFill[status];

  return (
    <svg
      viewBox="0 0 120 180"
      className={`
        h-[108px]
        w-[66px]
        overflow-visible
        transition-all
        duration-300
        ease-out
        ${isLower ? "rotate-180" : ""}
        ${
          selected
            ? "scale-[1.14] -translate-y-1"
            : "group-hover:scale-[1.07]"
        }
      `}
      aria-hidden="true"
    >
      <defs>
        {/* ============================================================ */}
        {/* ENAMEL                                                        */}
        {/* ============================================================ */}

        <linearGradient
          id={`${id}-enamel`}
          x1="20"
          y1="10"
          x2="100"
          y2="150"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            offset="0"
            stopColor={
              status === "healthy"
                ? "#ffffff"
                : baseFill
            }
          />

          <stop
            offset="0.28"
            stopColor={
              status === "healthy"
                ? "#fdfdfd"
                : baseFill
            }
          />

          <stop
            offset="0.62"
            stopColor={
              status === "healthy"
                ? "#e5e9ed"
                : baseFill
            }
          />

          <stop
            offset="1"
            stopColor={
              status === "healthy"
                ? "#aeb7c0"
                : baseFill
            }
          />
        </linearGradient>

        {/* ============================================================ */}
        {/* SIDE SHADING                                                  */}
        {/* ============================================================ */}

        <linearGradient
          id={`${id}-side`}
          x1="0"
          y1="0"
          x2="120"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            offset="0"
            stopColor="#8d969f"
            stopOpacity="0.55"
          />

          <stop
            offset="0.22"
            stopColor="#ffffff"
            stopOpacity="0.25"
          />

          <stop
            offset="0.5"
            stopColor="#ffffff"
            stopOpacity="0"
          />

          <stop
            offset="0.78"
            stopColor="#ffffff"
            stopOpacity="0.18"
          />

          <stop
            offset="1"
            stopColor="#727b84"
            stopOpacity="0.5"
          />
        </linearGradient>

        {/* ============================================================ */}
        {/* ROOT                                                           */}
        {/* ============================================================ */}

        <linearGradient
          id={`${id}-root`}
          x1="40"
          y1="65"
          x2="75"
          y2="175"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            offset="0"
            stopColor="#fafafa"
          />

          <stop
            offset="0.35"
            stopColor="#e7eaed"
          />

          <stop
            offset="0.72"
            stopColor="#c7cdd2"
          />

          <stop
            offset="1"
            stopColor="#8d969f"
          />
        </linearGradient>

        {/* ============================================================ */}
        {/* CROWN LIGHT                                                    */}
        {/* ============================================================ */}

        <radialGradient
          id={`${id}-crown-light`}
          cx="43"
          cy="28"
          r="75"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            offset="0"
            stopColor="#ffffff"
            stopOpacity="0.98"
          />

          <stop
            offset="0.35"
            stopColor="#ffffff"
            stopOpacity="0.55"
          />

          <stop
            offset="0.7"
            stopColor="#dfe4e8"
            stopOpacity="0.15"
          />

          <stop
            offset="1"
            stopColor="#747e87"
            stopOpacity="0.35"
          />
        </radialGradient>

        {/* ============================================================ */}
        {/* SHADOW                                                         */}
        {/* ============================================================ */}

        <filter
          id={`${id}-shadow`}
          x="-50%"
          y="-30%"
          width="200%"
          height="220%"
        >
          <feDropShadow
            dx="0"
            dy="6"
            stdDeviation="5"
            floodColor="#000000"
            floodOpacity="0.2"
          />
        </filter>

        {/* ============================================================ */}
        {/* GLOW                                                           */}
        {/* ============================================================ */}

        <filter
          id={`${id}-glow`}
          x="-100%"
          y="-100%"
          width="300%"
          height="300%"
        >
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      {/* ================================================================ */}
      {/* SELECTED GLOW                                                    */}
      {/* ================================================================ */}

      {selected && !missing && (
        <ellipse
          cx="60"
          cy="85"
          rx="47"
          ry="72"
          fill="var(--primary)"
          opacity="0.13"
          filter={`url(#${id}-glow)`}
        />
      )}

      {/* ================================================================ */}
      {/* CENTRAL INCISOR                                                  */}
      {/* ================================================================ */}

      {type === "central-incisor" && (
        <>
          <path
            d="
              M38 67
              C37 82 36 98 37 113
              C38 128 42 147 49 163
              C52 170 57 174 61 171
              C67 166 72 150 75 134
              C78 118 76 99 74 82
              C73 75 72 70 72 67
              Z
            "
            fill={`url(#${id}-root)`}
            stroke="#8a949d"
            strokeWidth="1.5"
            filter={`url(#${id}-shadow)`}
          />

          <path
            d="
              M29 14
              C36 7 48 5 60 6
              C72 5 84 8 91 15
              C97 22 96 38 94 49
              C92 59 88 68 82 74
              C75 81 68 84 60 84
              C52 84 45 81 38 74
              C31 68 27 59 25 49
              C23 38 22 22 29 14
              Z
            "
            fill={`url(#${id}-crown-light)`}
            stroke="#89929a"
            strokeWidth="1.7"
            filter={`url(#${id}-shadow)`}
          />

          <path
            d="
              M30 16
              C24 25 25 46 30 58
              C35 72 46 82 60 84
              C47 77 38 66 34 52
              C30 39 29 25 35 12
              Z
            "
            fill={`url(#${id}-side)`}
            opacity="0.45"
          />

          <path
            d="
              M30 16
              C43 11 77 11 90 16
            "
            fill="none"
            stroke="#ffffff"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.85"
          />

          <path
            d="
              M43 20
              C40 35 41 53 46 68
            "
            fill="none"
            stroke="#b5bdc5"
            strokeWidth="1.5"
            opacity="0.55"
          />

          <path
            d="
              M77 20
              C80 36 78 54 73 68
            "
            fill="none"
            stroke="#9ea7b0"
            strokeWidth="1.4"
            opacity="0.45"
          />
        </>
      )}

      {/* ================================================================ */}
      {/* LATERAL INCISOR                                                  */}
      {/* ================================================================ */}

      {type === "lateral-incisor" && (
        <>
          <path
            d="
              M40 67
              C39 85 37 104 39 120
              C41 138 47 156 53 168
              C56 173 60 174 64 168
              C70 157 75 141 77 125
              C79 106 76 85 75 68
              Z
            "
            fill={`url(#${id}-root)`}
            stroke="#89929a"
            strokeWidth="1.5"
            filter={`url(#${id}-shadow)`}
          />

          <path
            d="
              M33 15
              C40 8 50 7 60 8
              C70 7 80 9 87 15
              C93 22 92 36 90 47
              C88 58 83 67 77 73
              C71 80 65 83 60 83
              C54 83 48 80 42 74
              C35 68 30 58 28 47
              C26 36 27 22 33 15
              Z
            "
            fill={`url(#${id}-crown-light)`}
            stroke="#89929a"
            strokeWidth="1.7"
            filter={`url(#${id}-shadow)`}
          />

          <path
            d="
              M34 16
              C28 28 29 48 34 60
              C40 73 50 81 60 83
              C48 74 42 64 38 51
              C34 37 34 24 40 12
              Z
            "
            fill={`url(#${id}-side)`}
            opacity="0.4"
          />

          <path
            d="
              M34 17
              C45 12 75 12 86 17
            "
            fill="none"
            stroke="#ffffff"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.85"
          />

          <path
            d="
              M45 21
              C42 38 44 54 48 67
            "
            fill="none"
            stroke="#b1b9c1"
            strokeWidth="1.4"
            opacity="0.55"
          />

          <path
            d="
              M74 21
              C77 38 75 54 71 67
            "
            fill="none"
            stroke="#a3acb5"
            strokeWidth="1.3"
            opacity="0.45"
          />
        </>
      )}

      {/* ================================================================ */}
      {/* CANINE                                                            */}
      {/* ================================================================ */}

      {type === "canine" && (
        <>
          <path
            d="
              M43 70
              C43 89 41 107 43 123
              C45 141 50 158 55 169
              C58 174 62 173 66 166
              C72 153 76 137 77 120
              C78 102 75 85 74 70
              Z
            "
            fill={`url(#${id}-root)`}
            stroke="#89929a"
            strokeWidth="1.5"
            filter={`url(#${id}-shadow)`}
          />

          <path
            d="
              M60 7
              C52 10 43 13 36 20
              C30 27 30 39 32 50
              C34 61 40 70 48 76
              C53 80 57 83 60 88
              C63 83 67 80 72 76
              C80 70 86 61 88 50
              C90 39 90 27 84 20
              C77 13 68 10 60 7
              Z
            "
            fill={`url(#${id}-crown-light)`}
            stroke="#89929a"
            strokeWidth="1.8"
            filter={`url(#${id}-shadow)`}
          />

          <path
            d="
              M60 8
              L53 32
              L60 25
              L67 32
              Z
            "
            fill="#ffffff"
            opacity="0.85"
          />

          <path
            d="
              M39 21
              C46 16 54 15 60 15
            "
            fill="none"
            stroke="#ffffff"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.85"
          />

          <path
            d="
              M48 34
              C45 48 47 61 51 70
            "
            fill="none"
            stroke="#aeb6be"
            strokeWidth="1.5"
            opacity="0.55"
          />
        </>
      )}

      {/* ================================================================ */}
      {/* PREMOLAR                                                          */}
      {/* ================================================================ */}

      {type === "premolar" && (
        <>
          <path
            d="
              M34 68
              C32 86 30 105 33 121
              C36 140 42 157 48 169
              C51 174 55 170 56 163
              L60 87
              Z
            "
            fill={`url(#${id}-root)`}
            stroke="#89929a"
            strokeWidth="1.4"
            filter={`url(#${id}-shadow)`}
          />

          <path
            d="
              M60 87
              L64 163
              C65 170 69 174 72 169
              C78 157 84 140 87 121
              C90 105 88 86 86 68
              Z
            "
            fill={`url(#${id}-root)`}
            stroke="#89929a"
            strokeWidth="1.4"
            filter={`url(#${id}-shadow)`}
          />

          <path
            d="
              M28 16
              C35 10 46 9 56 11
              C58 12 59 14 60 16
              C61 14 62 12 64 11
              C74 9 85 10 92 16
              C98 23 96 37 93 48
              C90 59 84 68 76 75
              C70 80 65 83 60 83
              C55 83 50 80 44 75
              C36 68 30 59 27 48
              C24 37 22 23 28 16
              Z
            "
            fill={`url(#${id}-crown-light)`}
            stroke="#858e97"
            strokeWidth="1.8"
            filter={`url(#${id}-shadow)`}
          />

          <ellipse
            cx="42"
            cy="35"
            rx="13"
            ry="10"
            fill="#ffffff"
            opacity="0.6"
          />

          <ellipse
            cx="76"
            cy="35"
            rx="11"
            ry="9"
            fill="#f5f7f8"
            opacity="0.7"
          />

          <path
            d="
              M38 36
              C46 43 53 46 60 46
              C67 46 74 43 82 36
            "
            fill="none"
            stroke="#939ca5"
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity="0.8"
          />

          <path
            d="
              M32 18
              C42 13 51 14 60 15
            "
            fill="none"
            stroke="#ffffff"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.85"
          />
        </>
      )}

      {/* ================================================================ */}
      {/* MOLAR                                                             */}
      {/* ================================================================ */}

      {type === "molar" && (
        <>
          <path
            d="
              M28 68
              C25 86 22 104 24 121
              C26 140 31 157 39 169
              C43 174 48 168 50 158
              L60 88
              Z
            "
            fill={`url(#${id}-root)`}
            stroke="#858e97"
            strokeWidth="1.5"
            filter={`url(#${id}-shadow)`}
          />

          <path
            d="
              M60 88
              L70 158
              C72 168 77 174 81 169
              C89 157 94 140 96 121
              C98 104 95 86 92 68
              Z
            "
            fill={`url(#${id}-root)`}
            stroke="#858e97"
            strokeWidth="1.5"
            filter={`url(#${id}-shadow)`}
          />

          <path
            d="
              M19 17
              C25 10 36 8 46 10
              C52 11 56 14 60 18
              C64 14 68 11 74 10
              C84 8 95 10 101 17
              C107 25 105 39 102 49
              C99 60 92 69 83 76
              C75 82 67 85 60 85
              C53 85 45 82 37 76
              C28 69 21 60 18 49
              C15 39 13 25 19 17
              Z
            "
            fill={`url(#${id}-crown-light)`}
            stroke="#858e97"
            strokeWidth="1.8"
            filter={`url(#${id}-shadow)`}
          />

          <ellipse
            cx="38"
            cy="30"
            rx="14"
            ry="11"
            fill="#ffffff"
            opacity="0.62"
          />

          <ellipse
            cx="82"
            cy="30"
            rx="14"
            ry="11"
            fill="#ffffff"
            opacity="0.58"
          />

          <ellipse
            cx="40"
            cy="54"
            rx="13"
            ry="10"
            fill="#dfe4e8"
            opacity="0.8"
          />

          <ellipse
            cx="80"
            cy="54"
            rx="13"
            ry="10"
            fill="#d9dfe3"
            opacity="0.8"
          />

          <path
            d="
              M28 29
              C37 37 47 42 60 43
              C73 42 83 37 92 29

              M35 54
              C44 47 51 45 60 44
              C69 45 76 47 85 54
            "
            fill="none"
            stroke="#8e98a1"
            strokeWidth="1.7"
            strokeLinecap="round"
          />

          <path
            d="
              M60 25
              C57 33 56 39 60 44
              C64 49 63 56 60 64
            "
            fill="none"
            stroke="#7e8892"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.7"
          />

          <path
            d="
              M25 19
              C36 13 48 14 59 17
            "
            fill="none"
            stroke="#ffffff"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.9"
          />
        </>
      )}

      {/* ================================================================ */}
      {/* CARIES                                                            */}
      {/* ================================================================ */}

      {status === "caries" && !missing && (
        <>
          <ellipse
            cx="78"
            cy="43"
            rx="9"
            ry="8"
            fill="#704333"
            opacity="0.9"
          />

          <ellipse
            cx="76"
            cy="41"
            rx="4"
            ry="3"
            fill="#3c241b"
          />

          <path
            d="
              M72 47
              C77 50 83 49 86 45
            "
            fill="none"
            stroke="#4e2d22"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      )}

      {/* ================================================================ */}
      {/* FILLING                                                           */}
      {/* ================================================================ */}

      {status === "filling" && !missing && (
        <>
          <ellipse
            cx="60"
            cy="45"
            rx="16"
            ry="11"
            fill="#aeb7bf"
            stroke="#7c858e"
            strokeWidth="1.4"
          />

          <ellipse
            cx="56"
            cy="42"
            rx="8"
            ry="4"
            fill="#e4e8eb"
            opacity="0.6"
          />
        </>
      )}

      {/* ================================================================ */}
      {/* CROWN                                                             */}
      {/* ================================================================ */}

      {status === "crown" && !missing && (
        <>
          <path
            d="
              M25 19
              C34 10 86 10 95 19
              L91 61
              C82 74 71 82 60 83
              C49 82 38 74 29 61
              Z
            "
            fill="none"
            stroke="#d6b553"
            strokeWidth="3.2"
            opacity="0.95"
          />

          <path
            d="
              M32 21
              C44 15 76 15 88 21
            "
            fill="none"
            stroke="#fff1a6"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.85"
          />
        </>
      )}

      {/* ================================================================ */}
      {/* ROOT CANAL                                                        */}
      {/* ================================================================ */}

      {status === "root" && !missing && (
        <>
          <path
            d="
              M60 72
              C55 88 53 105 54 123
            "
            fill="none"
            stroke="#b96762"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          <path
            d="
              M60 72
              C65 88 67 105 66 123
            "
            fill="none"
            stroke="#b96762"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          <circle
            cx="60"
            cy="72"
            r="4"
            fill="#d98a82"
            opacity="0.9"
          />
        </>
      )}

      {/* ================================================================ */}
      {/* IMPLANT                                                           */}
      {/* ================================================================ */}

      {status === "implant" && !missing && (
        <>
          <rect
            x="52"
            y="86"
            width="16"
            height="59"
            rx="4"
            fill="#707983"
            stroke="#4d565f"
            strokeWidth="1.5"
          />

          <path
            d="
              M52 94 H68
              M52 103 H68
              M52 112 H68
              M52 121 H68
              M52 130 H68
              M52 139 H68
            "
            stroke="#e2e6e9"
            strokeWidth="1.5"
            opacity="0.9"
          />

          <path
            d="
              M49 83
              L71 83
              L68 89
              L52 89
              Z
            "
            fill="#c7cdd2"
            stroke="#68727b"
            strokeWidth="1"
          />
        </>
      )}

      {/* ================================================================ */}
      {/* EXTRACTED                                                         */}
      {/* ================================================================ */}

      {status === "extracted" && (
        <>
          <path
            d="M30 21 L90 75"
            stroke="#bd5555"
            strokeWidth="5"
            strokeLinecap="round"
          />

          <path
            d="M90 21 L30 75"
            stroke="#bd5555"
            strokeWidth="5"
            strokeLinecap="round"
          />

          <circle
            cx="60"
            cy="48"
            r="20"
            fill="none"
            stroke="#bd5555"
            strokeWidth="1.5"
            opacity="0.35"
          />
        </>
      )}

      {/* ================================================================ */}
      {/* MISSING                                                           */}
      {/* ================================================================ */}

      {missing && (
        <>
          <path
            d="
              M25 20
              C33 10 46 8 60 10
              C74 8 87 10 95 20
              C103 33 97 56 83 70
              C75 78 67 83 60 83
              C53 83 45 78 37 70
              C23 56 17 33 25 20
              Z
            "
            fill="none"
            stroke="var(--tooth-missing)"
            strokeWidth="2.2"
            strokeDasharray="6 5"
          />

          <path
            d="
              M34 28
              L86 66

              M86 28
              L34 66
            "
            stroke="var(--tooth-missing)"
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity="0.7"
          />
        </>
      )}

      {/* ================================================================ */}
      {/* HEALTHY ENAMEL HIGHLIGHT                                          */}
      {/* ================================================================ */}

      {!missing && status === "healthy" && (
        <>
          <path
            d="
              M31 22
              C35 16 43 14 51 14
            "
            fill="none"
            stroke="#ffffff"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.9"
          />

          <ellipse
            cx="42"
            cy="27"
            rx="7"
            ry="13"
            fill="#ffffff"
            opacity="0.12"
          />
        </>
      )}
    </svg>
  );
}

/* ========================================================================= */
/* TOOTH                                                                     */
/* ========================================================================= */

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
        min-w-[66px]
        flex-col
        items-center
        justify-center
        rounded-2xl
        px-0.5
        py-1
        transition-all
        duration-300
        focus:outline-none
        focus-visible:ring-2
        focus-visible:ring-primary/50
        ${
          selected
            ? "bg-primary-soft/70 shadow-[0_0_25px_rgba(0,150,255,0.18)]"
            : "hover:bg-primary-soft/30"
        }
      `}
      aria-label={`Tooth ${number}, ${statusLabel[status]}`}
    >
      {!isLower && (
        <span
          className={`
            mb-1
            text-[10px]
            font-semibold
            tabular-nums
            transition-colors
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
            mt-1
            text-[10px]
            font-semibold
            tabular-nums
            transition-colors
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
    </button>
  );
}

/* ========================================================================= */
/* DENTAL CHART                                                              */
/* ========================================================================= */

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
  const [mode, setMode] = useState<
    "adult" | "child"
  >("adult");

  const [view, setView] = useState<
    "all" | "current"
  >("all");

  const statusMap = useMemo(
    () => initialStatus,
    [],
  );

  const upperTeeth: ToothData[] =
    upperRow.map((number) => ({
      number,
      type: getToothType(number),
      status:
        statusMap[number] ?? "healthy",
    }));

  const lowerTeeth: ToothData[] =
    lowerRow.map((number) => ({
      number,
      type: getToothType(number),
      status:
        statusMap[number] ?? "healthy",
    }));

  const handleSelect = (
    tooth: ToothData,
  ) => {
    onSelect(
      tooth.number,
      tooth.status,
    );
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
      {/* ================================================================ */}
      {/* HEADER                                                            */}
      {/* ================================================================ */}

      <div className="border-b border-border px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-semibold tracking-tight">
                Dental Chart
              </h2>

              <span className="rounded-full border border-border bg-muted px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                FDI
              </span>
            </div>

            <p className="mt-1 text-xs text-muted-foreground">
              Clinical tooth chart & treatment status
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Dentition */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                Dentition
              </span>

              <div className="inline-flex rounded-xl border border-border bg-muted/70 p-1">
                {(
                  ["adult", "child"] as const
                ).map((item) => (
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
                ))}
              </div>
            </div>

            {/* View */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                View
              </span>

              <div className="inline-flex rounded-xl border border-border bg-muted/70 p-1">
                {(
                  ["all", "current"] as const
                ).map((item) => (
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
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================================================================ */}
      {/* BODY                                                              */}
      {/* ================================================================ */}

      <div className="p-6">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_190px]">
          {/* ============================================================ */}
          {/* JAW                                                            */}
          {/* ============================================================ */}

          <div
            className="
              relative
              overflow-x-auto
              rounded-3xl
              border
              border-border
              bg-gradient-to-b
              from-primary-soft/20
              via-background
              to-primary-soft/10
              p-5
            "
          >
            {/* Upper label */}
            <div className="mb-4 flex items-center justify-center gap-3">
              <div className="h-px w-16 bg-border" />

              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                Upper Jaw
              </span>

              <div className="h-px w-16 bg-border" />
            </div>

            {/* Upper teeth */}
            <div className="flex min-w-[1080px] items-end justify-center gap-0.5">
              {upperTeeth.map((tooth) => (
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
                    handleSelect(tooth)
                  }
                />
              ))}
            </div>

            {/* Midline */}
            <div className="my-2 flex items-center gap-3 px-8">
              <div className="h-px flex-1 bg-border" />

              <div className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card text-[9px] font-bold text-muted-foreground">
                MID
              </div>

              <div className="h-px flex-1 bg-border" />
            </div>

            {/* Lower teeth */}
            <div className="flex min-w-[1080px] items-start justify-center gap-0.5">
              {lowerTeeth.map((tooth) => (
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
                    handleSelect(tooth)
                  }
                />
              ))}
            </div>

            {/* Lower label */}
            <div className="mt-4 flex items-center justify-center gap-3">
              <div className="h-px w-16 bg-border" />

              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                Lower Jaw
              </span>

              <div className="h-px w-16 bg-border" />
            </div>

            {/* Direction */}
            <div className="mt-5 flex justify-center">
              <div className="rounded-full border border-border bg-card px-4 py-2 text-[10px] text-muted-foreground shadow-sm">
                Patient's right

                <span className="mx-3 text-border">
                  •
                </span>

                Patient's left
              </div>
            </div>
          </div>

          {/* ============================================================ */}
          {/* LEGEND                                                         */}
          {/* ============================================================ */}

          <div className="rounded-2xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                Tooth Status
              </h3>

              <span className="text-[10px] text-muted-foreground">
                {Object.keys(initialStatus).length}{" "}
                affected
              </span>
            </div>

            <ul className="mt-4 space-y-3">
              {legend.map((item) => (
                <li
                  key={item.key}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`
                        h-3
                        w-3
                        shrink-0
                        rounded-full
                        ${item.dot}
                      `}
                    />

                    <span className="text-xs text-foreground/80">
                      {statusLabel[item.key]}
                    </span>
                  </div>

                  <span className="text-[10px] tabular-nums text-muted-foreground">
                    {
                      Object.values(
                        statusMap,
                      ).filter(
                        (status) =>
                          status ===
                          item.key,
                      ).length
                    }
                  </span>
                </li>
              ))}
            </ul>

            <div className="my-5 h-px bg-border" />

            {/* Selected */}
            <div className="rounded-xl border border-border bg-card p-3">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Selected Tooth
              </span>

              <div className="mt-1 flex items-center justify-between">
                <span className="text-sm font-semibold">
                  {selectedTooth
                    ? `#${selectedTooth}`
                    : "None"}
                </span>

                {selectedTooth && (
                  <span className="rounded-full bg-primary-soft px-2 py-1 text-[10px] font-medium text-primary">
                    {
                      statusLabel[
                        statusMap[
                          selectedTooth
                        ] ??
                          "healthy"
                      ]
                    }
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* ACTION                                                          */}
        {/* ============================================================== */}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-4">
          <div>
            <p className="text-sm font-medium">
              {selectedTooth
                ? `Tooth #${selectedTooth} selected`
                : "Select a tooth to continue"}
            </p>

            <p className="mt-0.5 text-xs text-muted-foreground">
              Click any tooth to view or add
              clinical treatment.
            </p>
          </div>

          <button
            type="button"
            disabled={!selectedTooth}
            className="
              inline-flex
              items-center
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
            <span className="text-base">
              +
            </span>

            Add Treatment
          </button>
        </div>
      </div>
    </div>
  );
}

/* ========================================================================= */
/* EXPORTS                                                                   */
/* ========================================================================= */

export {
  statusLabel,
  statusColors,
  treatmentLog,
  getToothType,
};