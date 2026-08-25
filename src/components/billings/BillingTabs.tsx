import type { ReactNode } from "react";

import type { BillingTab } from "@/types/billing";

export function BillingTabs({
  activeTab,
  onChange,
}: {
  activeTab: BillingTab;
  onChange: (tab: BillingTab) => void;
}) {
  const tabs: {
    id: BillingTab;
    label: string;
  }[] = [
    {
      id: "overview",
      label: "Overview",
    },
    {
      id: "invoices",
      label: "Invoices",
    },
    {
      id: "payments",
      label: "Payments",
    },
  ];

  return (
    <div className="inline-flex items-center gap-1 rounded-xl border border-border bg-muted/40 p-1">
      {tabs.map((tab) => (
        <Tab
          key={tab.id}
          active={activeTab === tab.id}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </Tab>
      ))}
    </div>
  );
}

function Tab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "rounded-lg px-4 py-2 text-xs font-semibold transition-all",
        active
          ? "bg-card text-foreground shadow-sm"
          : "text-muted-foreground hover:text-foreground",
      ].join(" ")}
    >
      {children}
    </button>
  );
}