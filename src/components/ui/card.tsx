import * as React from "react";

import { cn } from "@/lib/utils";

/* ============================================================
   CARD
============================================================ */

const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-2xl",
      "border border-border/70",
      "bg-card text-card-foreground",
      "shadow-card",
      "transition-[box-shadow,border-color,transform]",
      "duration-200",
      className,
    )}
    {...props}
  />
));

Card.displayName = "Card";

/* ============================================================
   CARD HEADER
============================================================ */

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex flex-col space-y-1.5",
      "px-6 py-5",
      className,
    )}
    {...props}
  />
));

CardHeader.displayName = "CardHeader";

/* ============================================================
   CARD TITLE
============================================================ */

const CardTitle = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "text-base font-semibold",
      "leading-tight tracking-tight",
      "text-card-foreground",
      className,
    )}
    {...props}
  />
));

CardTitle.displayName = "CardTitle";

/* ============================================================
   CARD DESCRIPTION
============================================================ */

const CardDescription = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "text-sm leading-relaxed",
      "text-muted-foreground",
      className,
    )}
    {...props}
  />
));

CardDescription.displayName = "CardDescription";

/* ============================================================
   CARD CONTENT
============================================================ */

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "px-6 pb-6",
      className,
    )}
    {...props}
  />
));

CardContent.displayName = "CardContent";

/* ============================================================
   CARD FOOTER
============================================================ */

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex items-center",
      "px-6 pb-6",
      className,
    )}
    {...props}
  />
));

CardFooter.displayName = "CardFooter";

/* ============================================================
   EXPORTS
============================================================ */

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
};