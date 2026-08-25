/* ============================================================================
   BILLING TYPES
============================================================================ */

export type BillingTab =
  | "overview"
  | "invoices"
  | "payments";

export type Patient = {
  id: number;

  full_name?: string;
  name?: string;

  first_name?: string;
  last_name?: string;
};

export type Payment = {
  id: number;

  invoice_id: number;

  amount: number | string;

  payment_method: string;

  status: string;

  paid_at?: string | null;

  payment_date?: string | null;

  date?: string | null;

  created_at?: string | null;
  updated_at?: string | null;

  transaction_reference?: string | null;

  notes?: string | null;
};

export type Invoice = {
  id: number;

  invoice_number: string;

  patient_id?: number;

  patient?: Patient;

  subtotal: number | string;

  discount: number | string;

  tax: number | string;

  total: number | string;

  paid?: number | string;

  paid_amount?: number | string;

  remaining?: number | string;

  status: string;

  issued_at?: string | null;

  issue_date?: string | null;

  due_date?: string | null;

  created_at?: string | null;
  updated_at?: string | null;

  notes?: string | null;

  payments?: Payment[];
};

/* ============================================================================
   BILLING SUMMARY
============================================================================ */

export type BillingSummary = {
  totalInvoiced: number;
  collected: number;
  outstanding: number;

  pending: number;
  overdue: number;

  paidInvoiceCount: number;
  pendingInvoiceCount: number;
  overdueInvoiceCount: number;

  collectionRate: number;
};

/* ============================================================================
   PAGINATION
============================================================================ */

export type PaginatedResponse<T> = {
  data: T[];

  current_page?: number;
  last_page?: number;

  per_page?: number;
  total?: number;

  from?: number | null;
  to?: number | null;

  first_page_url?: string | null;
  last_page_url?: string | null;

  next_page_url?: string | null;
  prev_page_url?: string | null;

  path?: string;
};