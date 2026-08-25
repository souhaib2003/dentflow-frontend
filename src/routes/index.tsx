import { createFileRoute, Link } from "@tanstack/react-router";
import type { Variants } from "framer-motion";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";

import { AppShell, PageHeader } from "@/components/dental/AppShell";

import KpiGrid from "@/components/dashboard/KpiGrid";
import AppointmentTimeline from "@/components/dashboard/AppointmentTimeline";
import RevenueChart from "@/components/dashboard/RevenueChart";
import AppointmentAnalytics from "@/components/dashboard/AppointmentAnalytics";
import RecentPatients from "@/components/dashboard/RecentPatients";
import PaymentActivity from "@/components/dashboard/PaymentActivity";
import RecentNtf from "@/components/dashboard/RecentNtf";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

const dashboardContainer: Variants = {
  hidden: {
    opacity: 0,
  },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const dashboardItem: Variants = {
  hidden: {
    opacity: 0,
    y: 24,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

function Dashboard() {
  return (
    <AppShell>
      <PageHeader
        title="Good morning, Dr. Yassine"
        description="Here is what's happening at Smile Clinic today."
        actions={
          <Link
            to="/appointments"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-glow hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            New Appointment
          </Link>
        }
      />

      <motion.div
        variants={dashboardContainer}
        initial="hidden"
        animate="show"
        className="space-y-6"
      >
        <motion.div variants={dashboardItem}>
          <KpiGrid />
        </motion.div>

        <motion.div
          variants={dashboardItem}
          className="flex items-stretch gap-6"
        >
          <div className="flex w-[60%]">
            <AppointmentTimeline />
          </div>

          <div className="flex w-[40%]">
            <RevenueChart />
          </div>
        </motion.div>

        <motion.div
          variants={dashboardItem}
          className="flex items-stretch gap-6"
        >
          <div className="flex w-[60%]">
            <AppointmentAnalytics />
          </div>

          <div className="flex w-[40%]">
            <RecentPatients />
          </div>
        </motion.div>

        <motion.div
          variants={dashboardItem}
          className="flex items-stretch gap-6"
        >
          <div className="flex w-[50%]">
            <PaymentActivity />
          </div>

          <div className="flex w-[50%]">
            <RecentNtf />
          </div>
        </motion.div>
      </motion.div>
    </AppShell>
  );
}