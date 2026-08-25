import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/* ============================================================
   BADGE VARIANTS
============================================================ */

const badgeVariants = cva(
  [
    "inline-flex items-center justify-center",
    "gap-1.5",
    "whitespace-nowrap",
    "rounded-full",
    "border",
    "px-2.5 py-1",
    "text-[11px]",
    "font-semibold",
    "leading-none",
    "tracking-[0.01em]",
    "transition-all duration-200",
    "focus:outline-none",
    "focus:ring-2",
    "focus:ring-ring/30",
    "focus:ring-offset-2",
    "focus:ring-offset-background",
  ].join(" "),
  {
    variants: {
      variant: {
        /* ======================================================
           PRIMARY
        ====================================================== */

        default:
          [
            "border-primary/15",
            "bg-primary/10",
            "text-primary",
            "hover:bg-primary/15",
          ].join(" "),

        /* ======================================================
           SECONDARY
        ====================================================== */

        secondary:
          [
            "border-border/70",
            "bg-secondary",
            "text-secondary-foreground",
            "hover:bg-secondary/80",
          ].join(" "),

        /* ======================================================
           DESTRUCTIVE
        ====================================================== */

        destructive:
          [
            "border-red-500/15",
            "bg-red-500/10",
            "text-red-600",
            "hover:bg-red-500/15",
            "dark:text-red-400",
          ].join(" "),

        /* ======================================================
           OUTLINE
        ====================================================== */

        outline:
          [
            "border-border",
            "bg-transparent",
            "text-foreground",
            "hover:bg-accent",
            "hover:text-accent-foreground",
          ].join(" "),
      },
    },

    defaultVariants: {
      variant: "default",
    },
  },
);

/* ============================================================
   TYPES
============================================================ */

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

/* ============================================================
   COMPONENT
============================================================ */

function Badge({
  className,
  variant,
  ...props
}: BadgeProps) {
  return (
    <div
      className={cn(
        badgeVariants({
          variant,
        }),
        className,
      )}
      {...props}
    />
  );
}

/* ============================================================
   EXPORTS
============================================================ */

export {
  Badge,
  badgeVariants,
};