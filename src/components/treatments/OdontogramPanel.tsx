
import { useEffect, useState, type ComponentType } from "react";
import { Loader2, Check, AlertCircle } from "lucide-react";

interface OdontogramPanelProps {
  onUseSelectedTooth: (toothNumber: string) => void;
}

type ChartProps = {
  language: "en";
  numberingSystem: "FDI";
  darkMode: boolean;
};

export default function OdontogramPanel({
  onUseSelectedTooth,
}: OdontogramPanelProps) {
  const [Chart, setChart] =
    useState<ComponentType<ChartProps> | null>(null);

  const [getSelectedTeeth, setGetSelectedTeeth] =
    useState<(() => string[]) | null>(null);

  const [selectedTeeth, setSelectedTeeth] =
    useState<string[]>([]);

  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      import("react-advanced-odontogram"),
      import("react-advanced-odontogram/style.css"),
    ])
      .then(([module]) => {
        if (cancelled) return;

        setChart(() => module.OdontogramShell);

        setGetSelectedTeeth(
          () => module.getSelectedTeeth as unknown as () => string[],
        );
      })
      .catch((err) => {
        console.error("Odontogram loading error:", err);
        if (!cancelled) {
          setError("Unable to load the dental chart.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleUseSelectedTooth = () => {
    if (!getSelectedTeeth) return;

    const teeth = getSelectedTeeth().map(String);

    setSelectedTeeth(teeth);
    setError("");

    if (teeth.length === 0) {
      setError("Please select a tooth first.");
      return;
    }

    if (teeth.length > 1) {
      setError("Please select only one tooth for this procedure.");
      return;
    }

    onUseSelectedTooth(teeth[0]);
  };

  return (
    <section className="overflow-hidden rounded-[28px] border border-border bg-card shadow-sm">
      <div className="flex flex-col gap-3 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h2 className="font-semibold">Dental Odontogram</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Select a tooth using the FDI numbering system.
          </p>
        </div>

        <button
          type="button"
          onClick={handleUseSelectedTooth}
          disabled={!Chart}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Check className="h-4 w-4" />
          Use Selected Tooth
        </button>
      </div>

      <div className="p-3 sm:p-5">
        {!Chart && !error && (
          <div className="flex min-h-40 items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading dental chart...
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-red-500/5 p-3 text-sm text-red-600">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {Chart && (
          <div className="min-w-0 overflow-x-auto">
            <div className="min-w-[650px]">
              <Chart
                language="en"
                numberingSystem="FDI"
                darkMode={false}
              />
            </div>
          </div>
        )}

        {selectedTeeth.length > 0 && (
          <div className="mt-4 rounded-xl border border-primary/20 bg-primary/5 p-3">
            <p className="text-xs text-muted-foreground">
              Selected tooth
            </p>
            <p className="mt-1 font-semibold text-primary">
              {selectedTeeth.join(", ")}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
