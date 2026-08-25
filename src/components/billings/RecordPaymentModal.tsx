import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

import {
  Banknote,
  Building2,
  CheckCircle2,
  CreditCard,
  FileText,
  Wallet,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import api from "@/lib/api";

import type {
  Invoice,
} from "@/types/billing";

/* ============================================================================
   TYPES
============================================================================ */

type PaymentMethod =
  | "cash"
  | "card"
  | "bank_transfer"
  | "other";

type RecordPaymentModalProps = {
  open?: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  invoices: Invoice[];
};

/* ============================================================================
   HELPERS
============================================================================ */

function toNumber(value: unknown): number {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return 0;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed)
    ? parsed
    : 0;
}

function formatMoney(
  value: number,
): string {
  return `${value.toLocaleString("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} MAD`;
}

/* ============================================================================
   PATIENT NAME
============================================================================ */

function getPatientName(
  invoice: Invoice,
): string {
  const invoiceAny =
    invoice as any;

  const patient =
    invoiceAny.patient;

  if (patient) {
    if (patient.full_name) {
      return String(
        patient.full_name,
      );
    }

    if (patient.name) {
      return String(
        patient.name,
      );
    }

    const fullName = [
      patient.first_name,
      patient.last_name,
    ]
      .filter(Boolean)
      .join(" ");

    if (fullName) {
      return fullName;
    }
  }

  if (
    invoiceAny.patient_name
  ) {
    return String(
      invoiceAny.patient_name,
    );
  }

  return `Patient #${invoiceAny.patient_id ?? invoice.id}`;
}

/* ============================================================================
   INVOICE NUMBER
============================================================================ */

function getInvoiceNumber(
  invoice: Invoice,
): string {
  const invoiceAny =
    invoice as any;

  if (
    invoiceAny.invoice_number
  ) {
    return String(
      invoiceAny.invoice_number,
    );
  }

  if (invoiceAny.number) {
    return String(
      invoiceAny.number,
    );
  }

  if (invoiceAny.reference) {
    return String(
      invoiceAny.reference,
    );
  }

  return `INV-${String(
    invoice.id,
  ).padStart(6, "0")}`;
}

/* ============================================================================
   STATUS
============================================================================ */

function getInvoiceStatus(
  invoice: Invoice,
): string {
  const invoiceAny =
    invoice as any;

  const status =
    invoiceAny.status ??
    invoiceAny.invoice_status ??
    invoiceAny.state ??
    "";

  return String(status)
    .trim()
    .toLowerCase();
}

/* ============================================================================
   TOTAL
============================================================================ */

function getInvoiceTotal(
  invoice: Invoice,
): number {
  const invoiceAny =
    invoice as any;

  return toNumber(
    invoiceAny.total ??
      invoiceAny.invoice_total ??
      invoiceAny.amount ??
      0,
  );
}

/* ============================================================================
   PAID
============================================================================ */

function getPaidAmount(
  invoice: Invoice,
): number {
  const invoiceAny =
    invoice as any;

  /*
   * Direct API fields
   */

  const directPaid =
    invoiceAny.paid_amount ??
    invoiceAny.amount_paid ??
    invoiceAny.total_paid ??
    invoiceAny.payments_total ??
    invoiceAny.paid;

  if (
    directPaid !== undefined &&
    directPaid !== null
  ) {
    return Math.max(
      0,
      toNumber(directPaid),
    );
  }

  /*
   * If invoice contains payments[]
   */

  if (
    Array.isArray(
      invoiceAny.payments,
    )
  ) {
    return invoiceAny.payments.reduce(
      (
        total: number,
        payment: any,
      ) => {
        return (
          total +
          toNumber(
            payment?.amount,
          )
        );
      },
      0,
    );
  }

  return 0;
}

/* ============================================================================
   REMAINING
============================================================================ */

function getRemaining(
  invoice: Invoice,
): number {
  const invoiceAny =
    invoice as any;

  /*
   * Prefer backend calculated remaining
   */

  if (
    invoiceAny.remaining !==
      undefined &&
    invoiceAny.remaining !== null
  ) {
    return Math.max(
      0,
      toNumber(
        invoiceAny.remaining,
      ),
    );
  }

  if (
    invoiceAny.remaining_amount !==
      undefined &&
    invoiceAny.remaining_amount !==
      null
  ) {
    return Math.max(
      0,
      toNumber(
        invoiceAny.remaining_amount,
      ),
    );
  }

  /*
   * Otherwise calculate locally.
   */

  const total =
    getInvoiceTotal(invoice);

  const paid =
    getPaidAmount(invoice);

  return Math.max(
    0,
    total - paid,
  );
}

/* ============================================================================
   API ERROR
============================================================================ */

function getApiError(
  error: any,
  fallback: string,
): string {
  const validationErrors =
    error?.response?.data?.errors;

  if (
    validationErrors &&
    typeof validationErrors ===
      "object"
  ) {
    const firstError =
      Object.values(
        validationErrors,
      )
        .flat()
        .find(
          (message) =>
            typeof message ===
            "string",
        );

    if (firstError) {
      return String(
        firstError,
      );
    }
  }

  return (
    error?.response?.data
      ?.message ||
    error?.response?.data
      ?.error ||
    error?.message ||
    fallback
  );
}

/* ============================================================================
   COMPONENT
============================================================================ */

export function RecordPaymentModal({
  open = true,
  onClose,
  onSuccess,
  invoices,
}: RecordPaymentModalProps) {
  const [
    invoiceId,
    setInvoiceId,
  ] = useState("");

  const [
    amount,
    setAmount,
  ] = useState("");

  const [
    paymentMethod,
    setPaymentMethod,
  ] =
    useState<PaymentMethod>(
      "cash",
    );

  const [
    submitting,
    setSubmitting,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState<string | null>(
    null,
  );

  /* ==========================================================================
     PAYABLE INVOICES

     IMPORTANT:
     Draft invoices are excluded.
  ========================================================================== */

  const payableInvoices =
    useMemo(() => {
      return invoices.filter(
        (invoice) => {
          const status =
            getInvoiceStatus(
              invoice,
            );

          /*
           * Draft invoices cannot receive payments.
           */

          if (
            status === "draft"
          ) {
            return false;
          }

          const remaining =
            getRemaining(
              invoice,
            );

          /*
           * Invoice with balance
           */

          return remaining > 0;
        },
      );
    }, [invoices]);

  /* ==========================================================================
     SELECTED INVOICE
  ========================================================================== */

  const selectedInvoice =
    useMemo(() => {
      return payableInvoices.find(
        (invoice) =>
          String(
            invoice.id,
          ) === invoiceId,
      );
    }, [
      payableInvoices,
      invoiceId,
    ]);

  /* ==========================================================================
     REMAINING
  ========================================================================== */

  const remaining =
    useMemo(() => {
      if (!selectedInvoice) {
        return 0;
      }

      return getRemaining(
        selectedInvoice,
      );
    }, [selectedInvoice]);

  /* ==========================================================================
     RESET
  ========================================================================== */

  useEffect(() => {
    if (!open) {
      setInvoiceId("");
      setAmount("");
      setPaymentMethod(
        "cash",
      );
      setError(null);
      setSubmitting(false);
    }
  }, [open]);

  /* ==========================================================================
     AUTO SELECT FIRST INVOICE

     If there is only one payable invoice,
     automatically select it.
  ========================================================================== */

  useEffect(() => {
    if (!open) {
      return;
    }

    if (
      !invoiceId &&
      payableInvoices.length === 1
    ) {
      const invoice =
        payableInvoices[0];

      setInvoiceId(
        String(invoice.id),
      );

      setAmount(
        String(
          getRemaining(
            invoice,
          ),
        ),
      );
    }
  }, [
    open,
    invoiceId,
    payableInvoices,
  ]);

  /* ==========================================================================
     CHANGE INVOICE
  ========================================================================== */

  const handleInvoiceChange =
    (
      value: string,
    ) => {
      setInvoiceId(value);

      setError(null);

      const invoice =
        payableInvoices.find(
          (item) =>
            String(
              item.id,
            ) === value,
        );

      if (!invoice) {
        setAmount("");
        return;
      }

      const invoiceRemaining =
        getRemaining(
          invoice,
        );

      setAmount(
        String(
          invoiceRemaining,
        ),
      );
    };

  /* ==========================================================================
     PAY FULL
  ========================================================================== */

  const handlePayFull =
    () => {
      if (!selectedInvoice) {
        return;
      }

      setAmount(
        String(
          getRemaining(
            selectedInvoice,
          ),
        ),
      );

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

    /* Invoice */

    if (!invoiceId) {
      setError(
        "Please select an invoice.",
      );

      return;
    }

    if (!selectedInvoice) {
      setError(
        "Please select a valid invoice.",
      );

      return;
    }

    /* Draft protection */

    const status =
      getInvoiceStatus(
        selectedInvoice,
      );

    if (
      status === "draft"
    ) {
      setError(
        "Draft invoices cannot receive payments. Issue the invoice first.",
      );

      return;
    }

    /* Remaining */

    const currentRemaining =
      getRemaining(
        selectedInvoice,
      );

    if (
      currentRemaining <= 0
    ) {
      setError(
        "This invoice has no remaining balance.",
      );

      return;
    }

    /* Amount */

    const paymentAmount =
      toNumber(amount);

    if (
      paymentAmount <= 0
    ) {
      setError(
        "Payment amount must be greater than 0.",
      );

      return;
    }

    if (
      paymentAmount >
      currentRemaining
    ) {
      setError(
        `Payment cannot exceed the remaining balance of ${formatMoney(
          currentRemaining,
        )}.`,
      );

      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        invoice_id:
          Number(invoiceId),

        amount:
          paymentAmount,

        payment_method:
          paymentMethod,

        status:
          "completed",

        paid_at:
          new Date().toISOString(),
      };

      console.log(
        "Creating payment:",
        payload,
      );

      await api.post(
        "/payments",
        payload,
      );

      onSuccess?.();

      onClose();
    } catch (err: any) {
      console.error(
        "Create payment error:",
        err,
      );

      setError(
        getApiError(
          err,
          "Unable to record payment.",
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
          sm:max-w-2xl
        "
      >
        {/* HEADER */}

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
              <CreditCard className="h-5 w-5" />
            </div>

            <div>
              <DialogTitle
                className="
                  text-lg
                  font-semibold
                  tracking-tight
                "
              >
                Record Payment
              </DialogTitle>

              <DialogDescription
                className="
                  mt-1
                  text-xs
                  leading-5
                  text-muted-foreground
                "
              >
                Register a completed
                payment against an
                issued invoice.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* BODY */}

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
            id="payment-form"
            onSubmit={
              handleSubmit
            }
            className="space-y-6"
          >
            {/* ERROR */}

            {error && (
              <div
                className="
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
                {error}
              </div>
            )}

            {/* INFO */}

            <div
              className="
                flex
                gap-3
                rounded-xl
                border
                border-primary/10
                bg-primary/[0.04]
                px-4
                py-3
              "
            >
              <FileText
                className="
                  mt-0.5
                  h-4
                  w-4
                  shrink-0
                  text-primary
                "
              />

              <div>
                <p className="text-xs font-semibold">
                  Payment eligibility
                </p>

                <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
                  Draft invoices cannot
                  receive payments.
                  Issue the invoice
                  first.
                </p>
              </div>
            </div>

            {/* INVOICE */}

            <section>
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
                Invoice
              </label>

              <div className="relative">
                <FileText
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
                  value={
                    invoiceId
                  }
                  onChange={(
                    event,
                  ) =>
                    handleInvoiceChange(
                      event.target
                        .value,
                    )
                  }
                  className="
                    h-12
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
                    Select invoice
                  </option>

                  {payableInvoices.map(
                    (
                      invoice,
                    ) => (
                      <option
                        key={
                          invoice.id
                        }
                        value={
                          invoice.id
                        }
                      >
                        {getInvoiceNumber(
                          invoice,
                        )}{" "}
                        —{" "}
                        {getPatientName(
                          invoice,
                        )}{" "}
                        — Remaining{" "}
                        {formatMoney(
                          getRemaining(
                            invoice,
                          ),
                        )}
                      </option>
                    ),
                  )}
                </select>
              </div>

              {payableInvoices.length ===
                0 && (
                <p className="mt-2 text-[10px] text-muted-foreground">
                  No issued invoices
                  with an
                  outstanding balance
                  are available.
                </p>
              )}
            </section>

            {/* SELECTED INVOICE */}

            {selectedInvoice && (
              <section
                className="
                  rounded-2xl
                  border
                  border-border
                  bg-background/50
                  p-5
                "
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                      Invoice
                    </p>

                    <p className="mt-1 text-sm font-semibold">
                      {getInvoiceNumber(
                        selectedInvoice,
                      )}
                    </p>

                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {getPatientName(
                        selectedInvoice,
                      )}
                    </p>
                  </div>

                  <span
                    className="
                      inline-flex
                      shrink-0
                      rounded-full
                      border
                      border-emerald-500/15
                      bg-emerald-500/10
                      px-2.5
                      py-1
                      text-[9px]
                      font-bold
                      capitalize
                      text-emerald-600
                    "
                  >
                    {getInvoiceStatus(
                      selectedInvoice,
                    ) || "issued"}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div
                    className="
                      rounded-xl
                      border
                      border-border
                      bg-card
                      p-4
                    "
                  >
                    <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                      Invoice total
                    </p>

                    <p className="mt-2 text-lg font-bold">
                      {formatMoney(
                        getInvoiceTotal(
                          selectedInvoice,
                        ),
                      )}
                    </p>
                  </div>

                  <div
                    className="
                      rounded-xl
                      border
                      border-primary/15
                      bg-primary/[0.04]
                      p-4
                    "
                  >
                    <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                      Remaining
                    </p>

                    <p className="mt-2 text-lg font-bold text-primary">
                      {formatMoney(
                        remaining,
                      )}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* AMOUNT */}

            <section>
              <div className="mb-2 flex items-center justify-between">
                <label
                  className="
                    block
                    text-[9px]
                    font-bold
                    uppercase
                    tracking-[0.14em]
                    text-muted-foreground
                  "
                >
                  Payment amount
                </label>

                {selectedInvoice && (
                  <button
                    type="button"
                    onClick={
                      handlePayFull
                    }
                    className="
                      text-[10px]
                      font-semibold
                      text-primary
                      transition
                      hover:underline
                    "
                  >
                    Pay full remaining
                    balance
                  </button>
                )}
              </div>

              <div className="relative">
                <Wallet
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
                  type="number"
                  min="0.01"
                  max={
                    remaining > 0
                      ? remaining
                      : undefined
                  }
                  step="0.01"
                  value={amount}
                  onChange={(
                    event,
                  ) => {
                    setAmount(
                      event.target
                        .value,
                    );

                    setError(
                      null,
                    );
                  }}
                  placeholder="0.00"
                  disabled={
                    !selectedInvoice
                  }
                  className="
                    h-12
                    w-full
                    rounded-xl
                    border
                    border-border/80
                    bg-background
                    pl-10
                    pr-14
                    text-sm
                    font-semibold
                    outline-none
                    transition
                    focus:border-primary/60
                    focus:ring-4
                    focus:ring-primary/5
                    disabled:cursor-not-allowed
                    disabled:opacity-50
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

              {selectedInvoice && (
                <div className="mt-2 flex justify-between text-[10px] text-muted-foreground">
                  <span>
                    Maximum payment
                  </span>

                  <span className="font-semibold">
                    {formatMoney(
                      remaining,
                    )}
                  </span>
                </div>
              )}
            </section>

            {/* PAYMENT METHOD */}

            <section>
              <label
                className="
                  mb-3
                  block
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.14em]
                  text-muted-foreground
                "
              >
                Payment method
              </label>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <PaymentMethodButton
                  active={
                    paymentMethod ===
                    "cash"
                  }
                  onClick={() =>
                    setPaymentMethod(
                      "cash",
                    )
                  }
                  icon={Banknote}
                  label="Cash"
                />

                <PaymentMethodButton
                  active={
                    paymentMethod ===
                    "card"
                  }
                  onClick={() =>
                    setPaymentMethod(
                      "card",
                    )
                  }
                  icon={CreditCard}
                  label="Card"
                />

                <PaymentMethodButton
                  active={
                    paymentMethod ===
                    "bank_transfer"
                  }
                  onClick={() =>
                    setPaymentMethod(
                      "bank_transfer",
                    )
                  }
                  icon={Building2}
                  label="Bank"
                />

                <PaymentMethodButton
                  active={
                    paymentMethod ===
                    "other"
                  }
                  onClick={() =>
                    setPaymentMethod(
                      "other",
                    )
                  }
                  icon={Wallet}
                  label="Other"
                />
              </div>
            </section>

            {/* SUMMARY */}

            {selectedInvoice &&
              amount &&
              toNumber(amount) >
                0 && (
                <section
                  className="
                    rounded-2xl
                    border
                    border-emerald-500/15
                    bg-emerald-500/[0.04]
                    p-5
                  "
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />

                    <p className="text-xs font-semibold">
                      Payment summary
                    </p>
                  </div>

                  <div className="mt-4 space-y-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Payment
                      </span>

                      <span className="font-semibold">
                        {formatMoney(
                          toNumber(
                            amount,
                          ),
                        )}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Balance after payment
                      </span>

                      <span className="font-semibold text-emerald-600">
                        {formatMoney(
                          Math.max(
                            0,
                            remaining -
                              toNumber(
                                amount,
                              ),
                          ),
                        )}
                      </span>
                    </div>
                  </div>
                </section>
              )}
          </form>
        </div>

        {/* FOOTER */}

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
          <div className="flex w-full items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={
                submitting
              }
              className="rounded-xl"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              form="payment-form"
              disabled={
                submitting ||
                !selectedInvoice
              }
              className="
                rounded-xl
                px-5
                shadow-sm
              "
            >
              {submitting
                ? "Recording..."
                : "Record Payment"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ============================================================================
   PAYMENT METHOD BUTTON
============================================================================ */

function PaymentMethodButton({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof CreditCard;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        flex
        h-20
        flex-col
        items-center
        justify-center
        gap-2
        rounded-xl
        border
        text-xs
        font-semibold
        transition
        ${
          active
            ? "border-primary/30 bg-primary/10 text-primary shadow-sm"
            : "border-border bg-background text-muted-foreground hover:bg-muted/50 hover:text-foreground"
        }
      `}
    >
      <Icon className="h-4 w-4" />

      <span>{label}</span>
    </button>
  );
}