import * as React from "react";

import { cn } from "@/lib/utils";

const Input = React.forwardRef<
  HTMLInputElement,
  React.ComponentProps<"input">
>(({ className, type, ...props }, ref) => {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        /* ======================================================
           BASE
        ====================================================== */

        "flex w-full",
        "h-10",
        "rounded-xl",
        "border border-input",
        "bg-background",
        "px-3.5 py-2",

        /* ======================================================
           TYPOGRAPHY
        ====================================================== */

        "text-sm",
        "text-foreground",

        /* ======================================================
           PLACEHOLDER
        ====================================================== */

        "placeholder:text-muted-foreground",

        /* ======================================================
           TRANSITIONS
        ====================================================== */

        "transition-all duration-200",

        /* ======================================================
           FOCUS
        ====================================================== */

        "outline-none",
        "focus:border-primary/60",
        "focus:ring-2",
        "focus:ring-primary/10",

        /* ======================================================
           FILE INPUT
        ====================================================== */

        "file:border-0",
        "file:bg-transparent",
        "file:text-sm",
        "file:font-medium",
        "file:text-foreground",

        /* ======================================================
           DISABLED
        ====================================================== */

        "disabled:cursor-not-allowed",
        "disabled:opacity-50",
        "disabled:bg-muted/50",

        /* ======================================================
           INVALID
        ====================================================== */

        "aria-invalid:border-destructive/60",
        "aria-invalid:ring-2",
        "aria-invalid:ring-destructive/10",

        className,
      )}
      {...props}
    />
  );
});

Input.displayName = "Input";

export { Input };