import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Check,
  ChevronRight,
  ClipboardList,
  Layers,
  Scissors,
  ShieldCheck,
  Smile,
  Sparkles,
  Stethoscope,
  Wrench,
  X,
} from "lucide-react";
import type { ComponentType } from "react";

type TreatmentItem = {
  name: string;
  icon: ComponentType<{ size?: number; className?: string }>;
};

type TreatmentCategory = {
  id: string;
  label: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  tone: string;
  activeTone: string;
  treatments: TreatmentItem[];
};

type TreatmentCatalogProps = {
  selected: string | null;
  onSelect: (name: string, wholeMouth?: boolean) => void;
  onCancel: () => void;
};

const categories: TreatmentCategory[] = [
  {
    id: "restorative",
    label: "Restorative",
    icon: Layers,
    tone: "text-sky-600 bg-sky-50",
    activeTone: "border-sky-200 bg-sky-50 text-sky-800",
    treatments: [
      { name: "Composite filling", icon: Wrench },
      { name: "Amalgam filling", icon: Wrench },
      { name: "Temporary filling", icon: Wrench },
      { name: "Composite inlay", icon: Layers },
      { name: "Ceramic inlay", icon: Layers },
      { name: "Composite overlay", icon: Layers },
      { name: "Ceramic overlay", icon: Layers },
      { name: "Porcelain veneer", icon: Smile },
      { name: "Zirconia crown", icon: ShieldCheck },
      { name: "Metal-ceramic crown", icon: ShieldCheck },
      { name: "Filling repair", icon: Wrench },
    ],
  },
  {
    id: "surgery",
    label: "Surgery",
    icon: Scissors,
    tone: "text-rose-600 bg-rose-50",
    activeTone: "border-rose-200 bg-rose-50 text-rose-800",
    treatments: [
      { name: "Simple extraction", icon: Scissors },
      { name: "Surgical extraction", icon: Scissors },
      { name: "Healing abutment", icon: ShieldCheck },
      { name: "Definitive abutment", icon: ShieldCheck },
    ],
  },
  {
    id: "endodontics",
    label: "Endodontics",
    icon: Activity,
    tone: "text-violet-600 bg-violet-50",
    activeTone: "border-violet-200 bg-violet-50 text-violet-800",
    treatments: [
      { name: "Single-root endodontics", icon: Activity },
      { name: "Multi-root endodontics", icon: Activity },
    ],
  },
  {
    id: "orthodontics",
    label: "Orthodontics",
    icon: Smile,
    tone: "text-amber-600 bg-amber-50",
    activeTone: "border-amber-200 bg-amber-50 text-amber-800",
    treatments: [
      { name: "Bracket placement", icon: Smile },
      { name: "Bracket replacement", icon: Smile },
    ],
  },
  {
    id: "whole-mouth",
    label: "Whole mouth",
    icon: Stethoscope,
    tone: "text-emerald-600 bg-emerald-50",
    activeTone: "border-emerald-200 bg-emerald-50 text-emerald-800",
    treatments: [
      { name: "First visit", icon: ClipboardList },
      { name: "Dental cleaning", icon: Sparkles },
      { name: "Follow-up", icon: Stethoscope },
      { name: "Occlusal splint", icon: ShieldCheck },
    ],
  },
];

export default function TreatmentCatalog({
  selected,
  onSelect,
  onCancel,
}: TreatmentCatalogProps) {
  const selectedCategoryId = useMemo(
    () =>
      categories.find((category) =>
        category.treatments.some((treatment) => treatment.name === selected),
      )?.id,
    [selected],
  );

  const [activeCategory, setActiveCategory] = useState(
    selectedCategoryId ?? "restorative",
  );

  useEffect(() => {
    if (selectedCategoryId) setActiveCategory(selectedCategoryId);
  }, [selectedCategoryId]);

  const category =
    categories.find((item) => item.id === activeCategory) ?? categories[0];

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <Stethoscope size={18} />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-slate-900">
              Treatment catalog
            </h2>
            <p className="text-xs text-slate-500">
              Choose a treatment category
            </p>
          </div>
        </div>

        {selected && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <X size={14} />
            Cancel
          </button>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto border-b border-slate-100 px-4 py-3 sm:px-5">
        {categories.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === activeCategory;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveCategory(item.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                isActive
                  ? `${item.activeTone} shadow-sm`
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon size={15} />
              {item.label}
              <span className="rounded-md bg-white/80 px-1.5 py-0.5 text-[10px] text-slate-500">
                {item.treatments.length}
              </span>
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="mx-4 mt-3 flex items-center gap-2 rounded-lg border border-violet-100 bg-violet-50 px-3 py-2 sm:mx-5">
          <Check size={15} className="shrink-0 text-violet-600" />
          <p className="min-w-0 text-xs text-violet-800">
            <span className="font-semibold">{selected}</span>
            <span> selected. Choose a tooth on the odontogram.</span>
          </p>
        </div>
      )}

      <div className="p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`flex size-7 items-center justify-center rounded-lg ${category.tone}`}>
              <category.icon size={15} />
            </span>
            <h3 className="text-sm font-semibold text-slate-800">
              {category.label}
            </h3>
          </div>
          <span className="text-[11px] text-slate-400">
            {category.treatments.length} procedures
          </span>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {category.treatments.map((treatment) => {
            const Icon = treatment.icon;
            const isSelected = selected === treatment.name;
            const isWholeMouth = category.id === "whole-mouth";

            return (
              <button
                key={treatment.name}
                type="button"
                onClick={() => onSelect(treatment.name, isWholeMouth)}
                className={`group flex min-h-10 items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition ${
                  isSelected
                    ? `${category.activeTone} border`
                    : "border-slate-100 bg-slate-50/70 text-slate-600 hover:border-slate-200 hover:bg-slate-50"
                }`}
              >
                <span
                  className={`flex size-7 shrink-0 items-center justify-center rounded-lg ${
                    isSelected ? "bg-white/80" : "bg-white text-slate-400 group-hover:text-slate-600"
                  }`}
                >
                  <Icon size={14} />
                </span>
                <span className="min-w-0 flex-1 text-xs font-medium leading-5">
                  {treatment.name}
                </span>
                {isSelected ? (
                  <Check size={15} className="shrink-0" />
                ) : (
                  <ChevronRight
                    size={14}
                    className="shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-500"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 sm:px-5">
        <p className="text-[11px] leading-5 text-slate-500">
          {category.id === "whole-mouth"
            ? "These procedures apply to the whole mouth."
            : "Select a procedure, then choose the tooth on the odontogram."}
        </p>
      </div>
    </section>
  );
}
