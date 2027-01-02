import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, type Variants } from "framer-motion";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";

import { AppShell, PageHeader } from "@/components/dental/AppShell";
import KpiGrid from "@/components/dashboard/KpiGrid";
import AppointmentTimeline from "@/components/dashboard/AppointmentTimeline";
import RevenueChart from "@/components/dashboard/RevenueChart";
import AppointmentAnalytics from "@/components/dashboard/AppointmentAnalytics";
import RecentPatients from "@/components/dashboard/RecentPatients";
import PaymentActivity from "@/components/dashboard/PaymentActivity";
import RecentNtf from "@/components/dashboard/RecentNtf";
import { getClinicSettings } from "@/features/auth/api";
import api from "@/lib/api";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

const container: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.12 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

// Deux colonnes sur grand écran, une seule sur mobile
const wide = "grid gap-6 xl:grid-cols-[3fr_2fr] [&>*]:flex [&>*]:min-w-0";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  return hour < 18 ? "Good afternoon" : "Good evening";
}

function Dashboard() {
  const [name, setName] = useState("");
  const [clinic, setClinic] = useState("");

  useEffect(() => {
    api
      .get("/me")
      .then((res) => setName((res.data?.user ?? res.data?.data ?? res.data)?.name ?? ""))
      .catch(console.error);

    getClinicSettings()
      .then((res) => setClinic(res.clinic?.name ?? ""))
      .catch(console.error);
  }, []);

  return (
    <AppShell>
      <PageHeader
        title={name ? `${greeting()}, ${name}` : greeting()}
        description={`Here is what's happening at ${clinic || "your clinic"} today.`}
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

      <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
        <motion.div variants={item}>
          <KpiGrid />
        </motion.div>

        <motion.div variants={item} className={wide}>
          <div><AppointmentTimeline /></div>
          <div><RevenueChart /></div>
        </motion.div>

        <motion.div variants={item} className={wide}>
          <div><AppointmentAnalytics /></div>
          <div><RecentPatients /></div>
        </motion.div>

        <motion.div variants={item} className="grid gap-6 xl:grid-cols-2 [&>*]:flex [&>*]:min-w-0">
          <div><PaymentActivity /></div>
          <div><RecentNtf /></div>
        </motion.div>
      </motion.div>
    </AppShell>
  );
}