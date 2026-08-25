
import {
  CalendarCheck2,
  CalendarDays,
  FileText,
  Mail,
  MapPin,
  Phone,
  Stethoscope,
  User,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

import { Button } from "@/components/ui/button";

interface Props {
  open: boolean;
  onClose: () => void;
  patient: any;
}

export default function PatientDetailsDrawer({
  open,
  onClose,
  patient,
}: Props) {
  if (!patient) {
    return null;
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) {
          onClose();
        }
      }}
    >
      <DialogContent
        className="
          flex
          h-[90vh]
          max-w-6xl
          flex-col
          overflow-hidden
          rounded-2xl
          border
          border-border
          bg-card
          p-0
          shadow-card
        "
      >
        {/* =====================================================
            HEADER
        ====================================================== */}

        <DialogHeader
          className="
            shrink-0
            border-b
            border-border
            bg-card
            px-6
            py-5
          "
        >
          <div className="flex items-center gap-4">
            {/* Avatar */}

            <div
              className="
                flex
                h-12
                w-12
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-primary/10
                text-sm
                font-bold
                text-primary
                ring-1
                ring-primary/10
              "
            >
              {patient.first_name?.charAt(0)}
              {patient.last_name?.charAt(0)}
            </div>

            {/* Patient Info */}

            <div className="min-w-0 flex-1">
              <DialogTitle
                className="
                  truncate
                  text-lg
                  font-semibold
                  tracking-tight
                  text-foreground
                "
              >
                {patient.first_name} {patient.last_name}
              </DialogTitle>

              <DialogDescription
                className="
                  mt-1
                  text-xs
                  text-muted-foreground
                "
              >
                Patient #
                {patient.patient_number ?? patient.id}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* =====================================================
            TABS
        ====================================================== */}

        <Tabs
          defaultValue="overview"
          className="flex min-h-0 flex-1 flex-col"
        >
          {/* TAB NAVIGATION */}

          <TabsList
            className="
              mx-5
              mt-4
              h-10
              shrink-0
              justify-start
              rounded-xl
              border
              border-border
              bg-muted/50
              p-1
            "
          >
            <TabsTrigger
              value="overview"
              className="
                rounded-lg
                px-4
                text-xs
                font-medium
                text-muted-foreground
                transition-all
                data-[state=active]:bg-background
                data-[state=active]:text-foreground
                data-[state=active]:shadow-sm
              "
            >
              Overview
            </TabsTrigger>

            <TabsTrigger
              value="appointments"
              className="
                rounded-lg
                px-4
                text-xs
                font-medium
                text-muted-foreground
                transition-all
                data-[state=active]:bg-background
                data-[state=active]:text-foreground
                data-[state=active]:shadow-sm
              "
            >
              Appointments
            </TabsTrigger>

            <TabsTrigger
              value="treatments"
              className="
                rounded-lg
                px-4
                text-xs
                font-medium
                text-muted-foreground
                transition-all
                data-[state=active]:bg-background
                data-[state=active]:text-foreground
                data-[state=active]:shadow-sm
              "
            >
              Treatments
            </TabsTrigger>

            <TabsTrigger
              value="billing"
              className="
                rounded-lg
                px-4
                text-xs
                font-medium
                text-muted-foreground
                transition-all
                data-[state=active]:bg-background
                data-[state=active]:text-foreground
                data-[state=active]:shadow-sm
              "
            >
              Billing
            </TabsTrigger>

            <TabsTrigger
              value="notes"
              className="
                rounded-lg
                px-4
                text-xs
                font-medium
                text-muted-foreground
                transition-all
                data-[state=active]:bg-background
                data-[state=active]:text-foreground
                data-[state=active]:shadow-sm
              "
            >
              Notes
            </TabsTrigger>
          </TabsList>

          {/* =====================================================
              OVERVIEW
          ====================================================== */}

          <TabsContent
            value="overview"
            className="
              min-h-0
              flex-1
              overflow-y-auto
              px-5
              pb-5
              pt-4
              data-[state=inactive]:hidden
            "
          >
            {/* KPI CARDS */}

            <div
              className="
                grid
                gap-4
                md:grid-cols-2
                xl:grid-cols-4
              "
            >
              <PatientMetric
                title="Total Visits"
                value={patient.total_visits ?? 0}
                icon={CalendarCheck2}
                iconClassName="
                  bg-blue-500/10
                  text-blue-600
                "
                cardClassName="
                  bg-blue-50/40
                  dark:bg-blue-500/[0.04]
                "
              />

              <PatientMetric
                title="Treatments"
                value={patient.total_treatments ?? 0}
                icon={Stethoscope}
                iconClassName="
                  bg-violet-500/10
                  text-violet-600
                "
                cardClassName="
                  bg-violet-50/40
                  dark:bg-violet-500/[0.04]
                "
              />

              <PatientMetric
                title="Total Paid"
                value={`${Number(
                  patient.total_paid ?? 0
                ).toLocaleString()} MAD`}
                icon={Wallet}
                iconClassName="
                  bg-emerald-500/10
                  text-emerald-600
                "
                cardClassName="
                  bg-emerald-50/40
                  dark:bg-emerald-500/[0.04]
                "
              />

              <PatientMetric
                title="Outstanding"
                value={`${Number(
                  patient.balance ?? 0
                ).toLocaleString()} MAD`}
                icon={Wallet}
                iconClassName="
                  bg-amber-500/10
                  text-amber-600
                "
                cardClassName="
                  bg-amber-50/40
                  dark:bg-amber-500/[0.04]
                "
              />
            </div>

            {/* PATIENT INFORMATION */}

            <div className="mt-6">
              <div className="mb-4">
                <h3
                  className="
                    text-sm
                    font-semibold
                    text-foreground
                  "
                >
                  Patient Information
                </h3>

                <p
                  className="
                    mt-1
                    text-xs
                    text-muted-foreground
                  "
                >
                  Personal and contact information.
                </p>
              </div>

              <div
                className="
                  grid
                  gap-3
                  md:grid-cols-2
                "
              >
                <Info
                  icon={Phone}
                  label="Phone"
                  value={patient.phone || "--"}
                />

                <Info
                  icon={Mail}
                  label="Email"
                  value={patient.email || "--"}
                />

                <Info
                  icon={User}
                  label="Gender"
                  value={patient.gender || "--"}
                />

                <Info
                  icon={CalendarDays}
                  label="Birth Date"
                  value={patient.birth_date || "--"}
                />

                <Info
                  icon={MapPin}
                  label="Address"
                  value={patient.address || "--"}
                />

                <Info
                  icon={Wallet}
                  label="Outstanding Balance"
                  value={`${Number(
                    patient.balance ?? 0
                  ).toLocaleString()} MAD`}
                />
              </div>
            </div>
          </TabsContent>

          {/* =====================================================
              APPOINTMENTS
          ====================================================== */}

          <TabsContent
            value="appointments"
            className="
              min-h-0
              flex-1
              overflow-y-auto
              p-5
              data-[state=inactive]:hidden
            "
          >
            <EmptyTab
              icon={CalendarCheck2}
              title="Appointments"
              description="Patient appointments will appear here."
            />
          </TabsContent>

          {/* =====================================================
              TREATMENTS
          ====================================================== */}

          <TabsContent
            value="treatments"
            className="
              min-h-0
              flex-1
              overflow-y-auto
              p-5
              data-[state=inactive]:hidden
            "
          >
            <EmptyTab
              icon={Stethoscope}
              title="Treatments"
              description="Patient treatment history will appear here."
            />
          </TabsContent>

          {/* =====================================================
              BILLING
          ====================================================== */}

          <TabsContent
            value="billing"
            className="
              min-h-0
              flex-1
              overflow-y-auto
              p-5
              data-[state=inactive]:hidden
            "
          >
            <EmptyTab
              icon={Wallet}
              title="Billing"
              description="Invoices and payments will appear here."
            />
          </TabsContent>

          {/* =====================================================
              NOTES
          ====================================================== */}

          <TabsContent
            value="notes"
            className="
              min-h-0
              flex-1
              overflow-y-auto
              p-5
              data-[state=inactive]:hidden
            "
          >
            <EmptyTab
              icon={FileText}
              title="Medical Notes"
              description="Patient medical notes will appear here."
            />
          </TabsContent>
        </Tabs>

        {/* =====================================================
            FOOTER
        ====================================================== */}

        <div
          className="
            flex
            shrink-0
            items-center
            justify-end
            gap-2
            border-t
            border-border
            bg-card
            px-5
            py-3
          "
        >
          <Button
            type="button"
            variant="outline"
            className="
              rounded-xl
              border-border
            "
          >
            Edit Patient
          </Button>

          <Button
            type="button"
            className="
              rounded-xl
              shadow-glow
            "
          >
            Schedule Appointment
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ============================================================
   PATIENT METRIC
============================================================ */

function PatientMetric({
  title,
  value,
  icon: Icon,
  iconClassName,
  cardClassName,
}: {
  title: string;
  value: string | number;
  icon: LucideIcon;
  iconClassName: string;
  cardClassName: string;
}) {
  return (
    <div
      className={`
        group
        relative
        overflow-hidden
        rounded-2xl
        border
        border-border/80
        p-4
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
          -right-10
          -top-10
          h-24
          w-24
          rounded-full
          bg-white/40
          blur-3xl
          transition-all
          duration-300
          group-hover:scale-110
        "
      />

      <div
        className="
          relative
          flex
          items-start
          justify-between
          gap-3
        "
      >
        <div className="min-w-0">
          <p
            className="
              text-xs
              font-medium
              text-muted-foreground
            "
          >
            {title}
          </p>

          <p
            className="
              mt-3
              truncate
              text-xl
              font-bold
              tracking-tight
              text-foreground
            "
          >
            {value}
          </p>
        </div>

        <div
          className={`
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-xl
            ${iconClassName}
          `}
        >
          <Icon
            className="h-4 w-4"
            strokeWidth={2}
          />
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   INFO
============================================================ */

function Info({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div
      className="
        flex
        min-w-0
        items-center
        gap-3
        rounded-xl
        border
        border-border/80
        bg-card
        px-3.5
        py-3
        transition-colors
        hover:bg-muted/30
      "
    >
      <div
        className="
          flex
          h-8
          w-8
          shrink-0
          items-center
          justify-center
          rounded-lg
          bg-muted
          text-muted-foreground
        "
      >
        <Icon
          className="h-3.5 w-3.5"
          strokeWidth={2}
        />
      </div>

      <div className="min-w-0">
        <p
          className="
            text-[10px]
            font-medium
            uppercase
            tracking-wide
            text-muted-foreground
          "
        >
          {label}
        </p>

        <p
          className="
            mt-0.5
            truncate
            text-xs
            font-semibold
            text-foreground
          "
        >
          {value}
        </p>
      </div>
    </div>
  );
}

/* ============================================================
   EMPTY TAB
============================================================ */

function EmptyTab({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div
      className="
        flex
        min-h-[280px]
        flex-col
        items-center
        justify-center
        rounded-2xl
        border
        border-dashed
        border-border
        bg-muted/10
        px-6
        text-center
      "
    >
      <div
        className="
          flex
          h-11
          w-11
          items-center
          justify-center
          rounded-xl
          bg-primary/10
          text-primary
        "
      >
        <Icon
          className="h-5 w-5"
          strokeWidth={2}
        />
      </div>

      <p
        className="
          mt-4
          text-sm
          font-semibold
          text-foreground
        "
      >
        {title}
      </p>

      <p
        className="
          mt-1
          max-w-sm
          text-xs
          leading-5
          text-muted-foreground
        "
      >
        {description}
      </p>
    </div>
  );
}
