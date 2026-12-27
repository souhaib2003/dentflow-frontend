import { FormEvent, useCallback, useEffect, useRef, useState } from "react";

type PriceRequest = {
  procedure: string;
  tooth?: number | string;
  defaultPrice?: number;
};

type DialogProps = PriceRequest & { onClose: (price: number | null) => void };

function PriceDialog({ procedure, tooth, defaultPrice, onClose }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [value, setValue] = useState(defaultPrice?.toString() ?? "");

  // showModal() kay3ti focus trap, backdrop w Escape b la bibliothèque
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  const price = Number(value.replace(",", "."));
  const valid = value.trim() !== "" && Number.isFinite(price) && price >= 0;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (valid) onClose(price);
  };

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose(null);
      }}
      aria-labelledby="price-title"
      className="m-auto w-[min(92vw,24rem)] rounded-2xl border border-border bg-card p-6 text-foreground shadow-xl backdrop:bg-black/40"
    >
      <form onSubmit={submit} noValidate>
        <h2 id="price-title" className="text-lg font-semibold">{procedure}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {tooth ? `Tooth ${tooth}` : "Whole mouth"}
        </p>

        <label htmlFor="price" className="mt-5 block text-sm font-medium">Price</label>
        <div className="mt-1.5 flex items-center rounded-xl border border-border focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
          <input
            id="price"
            autoFocus
            inputMode="decimal"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="0,00"
            className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-lg tabular-nums outline-none"
          />
          <span className="pr-3 text-sm text-muted-foreground">MAD</span>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={() => onClose(null)} className="rounded-xl px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted">
            Cancel
          </button>
          <button type="submit" disabled={!valid} className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-40">
            Add procedure
          </button>
        </div>
      </form>
    </dialog>
  );
}

export function usePricePrompt() {
  const [request, setRequest] = useState<PriceRequest | null>(null);
  const resolver = useRef<((price: number | null) => void) | undefined>(undefined);

  const askPrice = useCallback((next: PriceRequest) => {
    resolver.current?.(null);
    setRequest(next);
    return new Promise<number | null>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const close = (price: number | null) => {
    resolver.current?.(price);
    resolver.current = undefined;
    setRequest(null);
  };

  const priceDialog = request ? <PriceDialog {...request} onClose={close} /> : null;

  return { askPrice, priceDialog };
}