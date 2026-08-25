import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export interface KpiCardProps {
  title: string;
  value: string | number;

  icon: LucideIcon;

  iconClassName?: string;
  cardClassName?: string;

  badges?: ReactNode;
}

export default function KpiCard({
  title,
  value,
  icon: Icon,
  iconClassName = "bg-primary/10 text-primary",
  cardClassName = "bg-card",
  badges,
}: KpiCardProps) {
  return (
    <div
      className={`
        group
        relative
        overflow-hidden
        rounded-2xl
        border
        border-border/80
        p-5
        shadow-soft
        transition-all
        duration-300
        hover:-translate-y-0.5
        hover:shadow-card
        ${cardClassName}
      `}
    >
      {/* Soft light */}
      <div
        className="
          pointer-events-none
          absolute
          -right-12
          -top-12
          h-32
          w-32
          rounded-full
          bg-white/50
          blur-3xl
          transition-all
          duration-300
          group-hover:scale-110
          group-hover:opacity-80
        "
      />

      {/* Header */}
      <div className="relative flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">
          {title}
        </p>

        <div
          className={`
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-xl
            ${iconClassName}
          `}
        >
          <Icon
            className="h-[18px] w-[18px]"
            strokeWidth={2}
          />
        </div>
      </div>

      {/* Main value */}
      <div className="relative mt-6">
        <p
          className="
            text-[32px]
            font-bold
            leading-none
            tracking-tight
            text-foreground
          "
        >
          {value}
        </p>
      </div>

      {/* Badges / status */}
      {badges && (
        <div
          className="
            relative
            mt-4
            flex
            min-h-5
            flex-wrap
            items-center
            gap-x-2
            gap-y-1
          "
        >
          {badges}
        </div>
      )}
    </div>
  );
}