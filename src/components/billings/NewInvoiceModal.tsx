import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

import {
  CalendarDays,
  FileText,
  Plus,
  Trash2,
  User,
  Receipt,
  Calculator,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import api from "@/lib/api";

import type { Patient } from "@/types/billing";

/* ============================================================================
   TYPES
============================================================================ */

type NewInvoiceModalProps = {
  open?: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  patients: Patient[];
};

type InvoiceItem = {
  id: string;
  name: string;
  quantity: string;
  unit_price: string;
};

/* ============================================================================
   HELPERS
============================================================================ */

function toNumber(value: unknown): number {
  const parsed = Number(value);

  return Number.isFinite(parsed) ? parsed : 0;
}

function formatMoney(value: number): string {
  return `${value.toLocaleString("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} MAD`;
}

function getToday(): string {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getPatientName(patient: Patient): string {
  if (patient.full_name) {
    return patient.full_name;
  }

  if (patient.name) {
    return patient.name;
  }

  const fullName = [
    patient.first_name,
    patient.last_name,
  ]
    .filter(Boolean)
    .join(" ");

  return fullName || `Patient #${patient.id}`;
}

function getApiError(
  error: any,
  fallback: string,
): string {
  const validationErrors =
    error?.response?.data?.errors;

  if (
    validationErrors &&
    typeof validationErrors === "object"
  ) {
    const messages = Object.values(
      validationErrors,
    )
      .flat()
      .filter(
        (message): message is string =>
          typeof message === "string",
      );

    if (messages.length > 0) {
      return messages.join(" ");
    }
  }

  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
}

function createItem(): InvoiceItem {
  return {
    id: `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}`,
    name: "",
    quantity: "1",
    unit_price: "",
  };
}

/* ============================================================================
   COMPONENT
============================================================================ */

export function NewInvoiceModal({
  open = true,
  onClose,
  onSuccess,
  patients,
}: NewInvoiceModalProps) {
  const [patientId, setPatientId] = useState("");

  const [items, setItems] = useState<InvoiceItem[]>([
    createItem(),
  ]);

  const [discount, setDiscount] = useState("0");

  const [tax, setTax] = useState("0");

  const [issuedAt, setIssuedAt] = useState(getToday());

  const [dueDate, setDueDate] = useState("");

  const [notes, setNotes] = useState("");

  /*
   * IMPORTANT
   * New invoices start as draft.
   */
  const [status, setStatus] = useState("draft");

  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState<string | null>(null);

  /* ==========================================================================
     SELECTED PATIENT
  ========================================================================== */

  const selectedPatient = useMemo(() => {
    return patients.find(
      (patient) =>
        String(patient.id) === patientId,
    );
  }, [patients, patientId]);

  /* ==========================================================================
     SUBTOTAL
  ========================================================================== */

  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => {
      const quantity = Math.max(
        0,
        toNumber(item.quantity),
      );

      const unitPrice = Math.max(
        0,
        toNumber(item.unit_price),
      );

      return sum + quantity * unitPrice;
    }, 0);
  }, [items]);

  /* ==========================================================================
     TOTAL
  ========================================================================== */

  const discountValue = useMemo(() => {
    return Math.max(0, toNumber(discount));
  }, [discount]);

  const taxValue = useMemo(() => {
    return Math.max(0, toNumber(tax));
  }, [tax]);

  const total = useMemo(() => {
    return Math.max(
      0,
      subtotal -
        discountValue +
        taxValue,
    );
  }, [
    subtotal,
    discountValue,
    taxValue,
  ]);

  /* ==========================================================================
     RESET
  ========================================================================== */

  useEffect(() => {
    if (!open) {
      setError(null);
    }
  }, [open]);

  /* ==========================================================================
     ITEM UPDATE
  ========================================================================== */

  const updateItem = (
    id: string,
    field: keyof InvoiceItem,
    value: string,
  ) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: value,
            }
          : item,
      ),
    );

    setError(null);
  };

  /* ==========================================================================
     ADD ITEM
  ========================================================================== */

  const addItem = () => {
    setItems((current) => [
      ...current,
      createItem(),
    ]);

    setError(null);
  };

  /* ==========================================================================
     REMOVE ITEM
  ========================================================================== */

  const removeItem = (id: string) => {
    setItems((current) => {
      if (current.length <= 1) {
        return current;
      }

      return current.filter(
        (item) => item.id !== id,
      );
    });

    setError(null);
  };

  /* ==========================================================================
     SUBMIT
  ========================================================================== */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setError(null);

    /* ------------------------------------------------------------------------
       PATIENT
    ------------------------------------------------------------------------ */

    if (!patientId) {
      setError(
        "Please select a patient.",
      );
      return;
    }

    /* ------------------------------------------------------------------------
       ITEMS
    ------------------------------------------------------------------------ */

    if (!items.length) {
      setError(
        "Please add at least one invoice item.",
      );
      return;
    }

    const cleanedItems = items.map(
      (item) => ({
        name: item.name.trim(),
        quantity: Math.max(
          1,
          toNumber(item.quantity),
        ),
        unit_price: Math.max(
          0,
          toNumber(item.unit_price),
        ),
      }),
    );

    const missingName = cleanedItems.find(
      (item) => !item.name,
    );

    if (missingName) {
      setError(
        "Every invoice item must have a name.",
      );
      return;
    }

    const invalidQuantity =
      cleanedItems.find(
        (item) => item.quantity <= 0,
      );

    if (invalidQuantity) {
      setError(
        "Item quantity must be greater than 0.",
      );
      return;
    }

    /* ------------------------------------------------------------------------
       SUBTOTAL
    ------------------------------------------------------------------------ */

    if (subtotal <= 0) {
      setError(
        "Invoice subtotal must be greater than 0.",
      );
      return;
    }

    /* ------------------------------------------------------------------------
       DATES
    ------------------------------------------------------------------------ */

    if (
      issuedAt &&
      dueDate &&
      dueDate < issuedAt
    ) {
      setError(
        "Due date must be on or after issued at.",
      );
      return;
    }

    /* ------------------------------------------------------------------------
       PAYLOAD
    ------------------------------------------------------------------------ */

    const payload = {
      patient_id: Number(patientId),

      /*
       * Backend requires items[].name
       */
      items: cleanedItems,

      subtotal: Number(
        subtotal.toFixed(2),
      ),

      discount: Number(
        discountValue.toFixed(2),
      ),

      tax: Number(
        taxValue.toFixed(2),
      ),

      total: Number(
        total.toFixed(2),
      ),

      /*
       * IMPORTANT:
       * New invoice = draft
       */
      status: "draft",

      issued_at: issuedAt || null,

      due_date: dueDate || null,

      notes: notes.trim() || null,
    };

    try {
      setSubmitting(true);

      console.log(
        "[Dentflow] Creating invoice:",
        payload,
      );

      const response = await api.post(
        "/invoices",
        payload,
      );

      console.log(
        "[Dentflow] Invoice created:",
        response.data,
      );

      onSuccess?.();

      onClose();
    } catch (err: any) {
      console.error(
        "[Dentflow] Create invoice error:",
        err?.response?.data || err,
      );

      setError(
        getApiError(
          err,
          "Unable to create invoice.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* ==========================================================================
     RENDER
  ========================================================================== */

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (
          !value &&
          !submitting
        ) {
          onClose();
        }
      }}
    >
      <DialogContent
        className="
          z-[200]
          flex
          max-h-[92vh]
          w-[calc(100%-2rem)]
          flex-col
          overflow-hidden
          rounded-2xl
          border-border
          bg-card
          p-0
          shadow-2xl
          sm:max-w-3xl
        "
      >
        {/* ====================================================================
            HEADER
        ==================================================================== */}

        <DialogHeader
          className="
            shrink-0
            border-b
            border-border
            px-6
            py-5
          "
        >
          <div className="flex items-start gap-3">
            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                border
                border-primary/15
                bg-primary/10
                text-primary
              "
            >
              <Receipt className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <DialogTitle
                className="
                  text-lg
                  font-semibold
                  tracking-tight
                "
              >
                New Invoice
              </DialogTitle>

              <DialogDescription
                className="
                  mt-1
                  text-xs
                  leading-5
                "
              >
                Create a professional invoice
                for your patient.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* ====================================================================
            BODY
        ==================================================================== */}

        <div
          className="
            min-h-0
            flex-1
            overflow-y-auto
            px-6
            py-6
          "
        >
          <form
            id="invoice-form"
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            {/* ERROR */}

            {error && (
              <div
                className="
                  flex
                  items-start
                  gap-3
                  rounded-xl
                  border
                  border-red-500/20
                  bg-red-500/[0.06]
                  px-4
                  py-3
                  text-xs
                  font-medium
                  leading-5
                  text-red-600
                "
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />

                <span>{error}</span>
              </div>
            )}

            {/* =================================================================
                PATIENT
            ================================================================= */}

            <section
              className="
                rounded-2xl
                border
                border-border
                bg-background/40
                p-5
              "
            >
              <div className="mb-4">
                <p className="text-sm font-semibold">
                  Patient
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  Select the patient receiving
                  this invoice.
                </p>
              </div>

              <div className="relative">
                <User
                  className="
                    pointer-events-none
                    absolute
                    left-3
                    top-1/2
                    h-4
                    w-4
                    -translate-y-1/2
                    text-muted-foreground
                  "
                />

                <select
                  value={patientId}
                  onChange={(event) => {
                    setPatientId(
                      event.target.value,
                    );

                    setError(null);
                  }}
                  className="
                    h-11
                    w-full
                    rounded-xl
                    border
                    border-border/80
                    bg-background
                    pl-10
                    pr-3
                    text-sm
                    font-medium
                    outline-none
                    transition
                    focus:border-primary/60
                    focus:ring-4
                    focus:ring-primary/5
                  "
                  required
                >
                  <option value="">
                    Select patient
                  </option>

                  {patients.map(
                    (patient) => (
                      <option
                        key={patient.id}
                        value={patient.id}
                      >
                        {getPatientName(
                          patient,
                        )}
                      </option>
                    ),
                  )}
                </select>
              </div>

              {selectedPatient && (
                <div
                  className="
                    mt-3
                    flex
                    items-center
                    gap-3
                    rounded-xl
                    border
                    border-primary/10
                    bg-primary/[0.04]
                    px-4
                    py-3
                  "
                >
                  <div
                    className="
                      flex
                      h-8
                      w-8
                      items-center
                      justify-center
                      rounded-lg
                      bg-primary/10
                      text-primary
                    "
                  >
                    <User className="h-4 w-4" />
                  </div>

                  <div>
                    <p className="text-[9px] font-medium uppercase tracking-wider text-muted-foreground">
                      Selected patient
                    </p>

                    <p className="mt-0.5 text-sm font-semibold">
                      {getPatientName(
                        selectedPatient,
                      )}
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* =================================================================
                ITEMS
            ================================================================= */}

            <section
              className="
                overflow-hidden
                rounded-2xl
                border
                border-border
              "
            >
              <div
                className="
                  flex
                  items-center
                  justify-between
                  border-b
                  border-border
                  px-5
                  py-4
                "
              >
                <div>
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />

                    <p className="text-sm font-semibold">
                      Invoice items
                    </p>
                  </div>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Add treatments or services
                    included in this invoice.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addItem}
                  className="
                    inline-flex
                    h-9
                    items-center
                    gap-2
                    rounded-xl
                    border
                    border-primary/20
                    bg-primary/5
                    px-3
                    text-xs
                    font-semibold
                    text-primary
                    transition
                    hover:bg-primary/10
                  "
                >
                  <Plus className="h-3.5 w-3.5" />

                  Add item
                </button>
              </div>

              <div className="divide-y divide-border">
                {items.map(
                  (item, index) => {
                    const quantity =
                      Math.max(
                        0,
                        toNumber(
                          item.quantity,
                        ),
                      );

                    const unitPrice =
                      Math.max(
                        0,
                        toNumber(
                          item.unit_price,
                        ),
                      );

                    const lineTotal =
                      quantity *
                      unitPrice;

                    return (
                      <div
                        key={item.id}
                        className="p-5"
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span
                              className="
                                flex
                                h-6
                                w-6
                                items-center
                                justify-center
                                rounded-lg
                                bg-muted
                                text-[10px]
                                font-bold
                              "
                            >
                              {index + 1}
                            </span>

                            <span className="text-xs font-semibold">
                              Item {index + 1}
                            </span>
                          </div>

                          {items.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                removeItem(
                                  item.id,
                                )
                              }
                              className="
                                inline-flex
                                h-8
                                w-8
                                items-center
                                justify-center
                                rounded-lg
                                text-muted-foreground
                                transition
                                hover:bg-red-500/10
                                hover:text-red-600
                              "
                              title="Remove item"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>

                        <div
                          className="
                            grid
                            gap-4
                            sm:grid-cols-[1fr_120px_150px_120px]
                          "
                        >
                          {/* NAME */}

                          <div>
                            <label className="mb-2 block text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                              Item name
                            </label>

                            <input
                              type="text"
                              value={item.name}
                              onChange={(
                                event,
                              ) =>
                                updateItem(
                                  item.id,
                                  "name",
                                  event
                                    .target
                                    .value,
                                )
                              }
                              placeholder="e.g. Dental cleaning"
                              className="
                                h-11
                                w-full
                                rounded-xl
                                border
                                border-border/80
                                bg-background
                                px-3
                                text-sm
                                outline-none
                                transition
                                focus:border-primary/60
                                focus:ring-4
                                focus:ring-primary/5
                              "
                              required
                            />
                          </div>

                          {/* QUANTITY */}

                          <div>
                            <label className="mb-2 block text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                              Quantity
                            </label>

                            <input
                              type="number"
                              min="1"
                              step="1"
                              value={
                                item.quantity
                              }
                              onChange={(
                                event,
                              ) =>
                                updateItem(
                                  item.id,
                                  "quantity",
                                  event
                                    .target
                                    .value,
                                )
                              }
                              className="
                                h-11
                                w-full
                                rounded-xl
                                border
                                border-border/80
                                bg-background
                                px-3
                                text-sm
                                outline-none
                                transition
                                focus:border-primary/60
                                focus:ring-4
                                focus:ring-primary/5
                              "
                              required
                            />
                          </div>

                          {/* UNIT PRICE */}

                          <div>
                            <label className="mb-2 block text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                              Unit price
                            </label>

                            <div className="relative">
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={
                                  item.unit_price
                                }
                                onChange={(
                                  event,
                                ) =>
                                  updateItem(
                                    item.id,
                                    "unit_price",
                                    event
                                      .target
                                      .value,
                                  )
                                }
                                placeholder="0.00"
                                className="
                                  h-11
                                  w-full
                                  rounded-xl
                                  border
                                  border-border/80
                                  bg-background
                                  px-3
                                  pr-12
                                  text-sm
                                  outline-none
                                  transition
                                  focus:border-primary/60
                                  focus:ring-4
                                  focus:ring-primary/5
                                "
                                required
                              />

                              <span
                                className="
                                  absolute
                                  right-3
                                  top-1/2
                                  -translate-y-1/2
                                  text-[9px]
                                  font-bold
                                  text-muted-foreground
                                "
                              >
                                MAD
                              </span>
                            </div>
                          </div>

                          {/* LINE TOTAL */}

                          <div>
                            <label className="mb-2 block text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                              Total
                            </label>

                            <div
                              className="
                                flex
                                h-11
                                items-center
                                rounded-xl
                                border
                                border-border
                                bg-muted/40
                                px-3
                                text-sm
                                font-bold
                              "
                            >
                              {formatMoney(
                                lineTotal,
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  },
                )}
              </div>
            </section>

            {/* =================================================================
                FINANCIAL
            ================================================================= */}

            <section
              className="
                rounded-2xl
                border
                border-border
                p-5
              "
            >
              <div className="mb-5 flex items-center gap-2">
                <Calculator className="h-4 w-4 text-primary" />

                <div>
                  <p className="text-sm font-semibold">
                    Financial details
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Adjust discount and tax if
                    needed.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <MoneyInput
                  label="Subtotal"
                  value={String(subtotal)}
                  onChange={() => {}}
                  readOnly
                />

                <MoneyInput
                  label="Discount"
                  value={discount}
                  onChange={setDiscount}
                />

                <MoneyInput
                  label="Tax"
                  value={tax}
                  onChange={setTax}
                />
              </div>

              <div
                className="
                  mt-5
                  rounded-2xl
                  border
                  border-primary/15
                  bg-primary/[0.04]
                  p-5
                "
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                      Invoice total
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Subtotal − discount + tax
                    </p>
                  </div>

                  <p className="text-2xl font-bold tracking-tight text-primary">
                    {formatMoney(total)}
                  </p>
                </div>
              </div>
            </section>

            {/* =================================================================
                STATUS
            ================================================================= */}

            <section
              className="
                rounded-2xl
                border
                border-border
                p-5
              "
            >
              <div className="mb-4">
                <p className="text-sm font-semibold">
                  Invoice status
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  New invoices are saved as drafts.
                </p>
              </div>

              <select
                value={status}
                onChange={(event) =>
                  setStatus(
                    event.target.value,
                  )
                }
                className="
                  h-11
                  w-full
                  rounded-xl
                  border
                  border-border/80
                  bg-background
                  px-3
                  text-sm
                  font-medium
                  outline-none
                  transition
                  focus:border-primary/60
                  focus:ring-4
                  focus:ring-primary/5
                "
              >
                <option value="draft">
                  Draft
                </option>

                <option value="pending">
                  Pending
                </option>

                <option value="sent">
                  Sent
                </option>

                <option value="paid">
                  Paid
                </option>
              </select>
            </section>

            {/* =================================================================
                DATES
            ================================================================= */}

            <section
              className="
                rounded-2xl
                border
                border-border
                p-5
              "
            >
              <div className="mb-5">
                <p className="text-sm font-semibold">
                  Invoice dates
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  Set the issue and payment due
                  dates.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <DateInput
                  label="Issued at"
                  value={issuedAt}
                  onChange={(value) => {
                    setIssuedAt(value);

                    if (
                      dueDate &&
                      value &&
                      dueDate < value
                    ) {
                      setDueDate("");
                    }

                    setError(null);
                  }}
                />

                <DateInput
                  label="Due date"
                  value={dueDate}
                  min={issuedAt}
                  onChange={(value) => {
                    setDueDate(value);

                    if (
                      issuedAt &&
                      value &&
                      value < issuedAt
                    ) {
                      setError(
                        "Due date must be on or after issued at.",
                      );
                    } else {
                      setError(null);
                    }
                  }}
                />
              </div>
            </section>

            {/* =================================================================
                NOTES
            ================================================================= */}

            <section>
              <label className="mb-2 block text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                Notes
              </label>

              <textarea
                value={notes}
                onChange={(event) =>
                  setNotes(
                    event.target.value,
                  )
                }
                rows={4}
                placeholder="Optional notes for this invoice..."
                className="
                  w-full
                  resize-none
                  rounded-xl
                  border
                  border-border/80
                  bg-background
                  px-3
                  py-3
                  text-sm
                  outline-none
                  transition
                  focus:border-primary/60
                  focus:ring-4
                  focus:ring-primary/5
                "
              />
            </section>
          </form>
        </div>

        {/* ====================================================================
            FOOTER
        ==================================================================== */}

        <DialogFooter
          className="
            shrink-0
            border-t
            border-border
            bg-background/80
            px-6
            py-4
            backdrop-blur-sm
          "
        >
          <div className="flex w-full items-center justify-between gap-3">
            <div className="hidden items-center gap-2 text-[10px] text-muted-foreground sm:flex">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />

              Saved as draft
            </div>

            <div className="ml-auto flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={submitting}
                className="rounded-xl"
              >
                Cancel
              </Button>

              <Button
                type="submit"
                form="invoice-form"
                disabled={submitting}
                className="
                  rounded-xl
                  px-5
                  shadow-sm
                "
              >
                {submitting
                  ? "Creating..."
                  : "Create Draft"}
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ============================================================================
   MONEY INPUT
============================================================================ */

function MoneyInput({
  label,
  value,
  onChange,
  readOnly = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
}) {
  return (
    <div>
      <label
        className="
          mb-2
          block
          text-[9px]
          font-bold
          uppercase
          tracking-[0.14em]
          text-muted-foreground
        "
      >
        {label}
      </label>

      <div className="relative">
        <input
          type="number"
          min="0"
          step="0.01"
          value={value}
          onChange={(event) =>
            onChange(
              event.target.value,
            )
          }
          readOnly={readOnly}
          className={`
            h-11
            w-full
            rounded-xl
            border
            border-border/80
            ${
              readOnly
                ? "bg-muted/40"
                : "bg-background"
            }
            px-3
            pr-12
            text-sm
            outline-none
            transition
            focus:border-primary/60
            focus:ring-4
            focus:ring-primary/5
          `}
        />

        <span
          className="
            absolute
            right-3
            top-1/2
            -translate-y-1/2
            text-[9px]
            font-bold
            text-muted-foreground
          "
        >
          MAD
        </span>
      </div>
    </div>
  );
}

/* ============================================================================
   DATE INPUT
============================================================================ */

function DateInput({
  label,
  value,
  onChange,
  min,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
}) {
  return (
    <div>
      <label
        className="
          mb-2
          block
          text-[9px]
          font-bold
          uppercase
          tracking-[0.14em]
          text-muted-foreground
        "
      >
        {label}
      </label>

      <div className="relative">
        <CalendarDays
          className="
            pointer-events-none
            absolute
            left-3
            top-1/2
            h-4
            w-4
            -translate-y-1/2
            text-muted-foreground
          "
        />

        <input
          type="date"
          value={value}
          min={min}
          onChange={(event) =>
            onChange(
              event.target.value,
            )
          }
          className="
            h-11
            w-full
            rounded-xl
            border
            border-border/80
            bg-background
            px-3
            pl-10
            text-sm
            outline-none
            transition
            focus:border-primary/60
            focus:ring-4
            focus:ring-primary/5
          "
        />
      </div>
    </div>
  );
}