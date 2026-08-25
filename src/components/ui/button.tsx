import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import {
  cva,
  type VariantProps,
} from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center",
    "gap-2 whitespace-nowrap",
    "rounded-xl",
    "text-sm font-semibold",
    "cursor-pointer",
    "select-none",
    "transition-all duration-200 ease-out",
    "outline-none",
    "focus-visible:ring-2",
    "focus-visible:ring-primary/25",
    "focus-visible:ring-offset-2",
    "focus-visible:ring-offset-background",
    "disabled:pointer-events-none",
    "disabled:cursor-not-allowed",
    "disabled:opacity-50",
    "active:scale-[0.98]",
    "[&_svg]:pointer-events-none",
    "[&_svg]:size-4",
    "[&_svg]:shrink-0",
  ].join(" "),
  {
    variants: {
      variant: {
        default: [
          "bg-primary",
          "text-primary-foreground",
          "shadow-sm",
          "hover:bg-primary/90",
          "hover:shadow-md",
          "active:bg-primary/85",
        ].join(" "),

        destructive: [
          "bg-destructive",
          "text-destructive-foreground",
          "shadow-sm",
          "hover:bg-destructive/90",
          "hover:shadow-md",
        ].join(" "),

        outline: [
          "border border-border",
          "bg-background",
          "text-foreground",
          "shadow-sm",
          "hover:bg-muted",
          "hover:border-primary/30",
          "hover:text-foreground",
        ].join(" "),

        secondary: [
          "bg-secondary",
          "text-secondary-foreground",
          "shadow-sm",
          "hover:bg-secondary/80",
          "hover:shadow",
        ].join(" "),

        ghost: [
          "text-muted-foreground",
          "hover:bg-muted",
          "hover:text-foreground",
        ].join(" "),

        link: [
          "text-primary",
          "underline-offset-4",
          "hover:underline",
        ].join(" "),

        success: [
          "bg-emerald-600",
          "text-white",
          "shadow-sm",
          "hover:bg-emerald-700",
          "hover:shadow-md",
        ].join(" "),

        soft: [
          "bg-primary/10",
          "text-primary",
          "hover:bg-primary/15",
          "hover:text-primary",
        ].join(" "),
      },

      size: {
        default: "h-10 px-4",
        sm: "h-9 rounded-lg px-3.5 text-xs",
        lg: "h-11 rounded-xl px-6",
        xl: "h-12 rounded-xl px-7 text-sm",
        icon: "h-10 w-10 rounded-xl",
        "icon-sm": "h-9 w-9 rounded-lg",
      },
    },

    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<
  HTMLButtonElement,
  ButtonProps
>(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      ref={ref}
      className={cn(
        buttonVariants({
          variant,
          size,
          className,
        }),
      )}
      {...props}
    />
  );
});

Button.displayName = "Button";

export { Button, buttonVariants };