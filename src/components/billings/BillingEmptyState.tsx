import type { LucideIcon } from "lucide-react";

export function BillingEmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="relative flex flex-col items-center justify-center px-5 py-14 text-center">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-3xl" />

      <div className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-primary/10 bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>

      <h4 className="relative mt-3 text-xs font-semibold">
        {title}
      </h4>

      <p className="relative mt-1 max-w-xs text-[10px] leading-5 text-muted-foreground">
        {description}
      </p>
    </div>
  );
}