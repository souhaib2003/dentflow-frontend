import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { AppShell, PageHeader } from "@/components/dental/AppShell";

import PatientTable from "@/components/patients/PatientTable";
import PatientToolbar from "@/components/patients/PatientToolbar";
import AddPatientModal from "@/components/patients/AddPatientModal";
import PatientStats from "@/components/patients/PatientStats";
import PatientDetailsDrawer from "@/components/patients/PatientDetailsDrawer";
import DeletePatientDialog from "@/components/patients/DeletePatientDialog";

import { usePatients } from "@/hooks/usePatients";

export const Route = createFileRoute("/patients")({
  head: () => ({
    meta: [
      {
        title: "Patients — DentFlow",
      },
      {
        name: "description",
        content: "Manage all clinic patients.",
      },
    ],
  }),

  component: PatientsPage,
});

function PatientsPage() {
  /* =====================================================
     FILTERS
  ===================================================== */

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [status, setStatus] = useState("");
  const [gender, setGender] = useState("");
  const [sort, setSort] = useState("newest");

  /* =====================================================
     ADD / EDIT PATIENT
  ===================================================== */

  const [openAddPatient, setOpenAddPatient] =
    useState(false);

  const [editingPatient, setEditingPatient] =
    useState<any>(null);

  /* =====================================================
     PATIENT DETAILS
  ===================================================== */

  const [selectedPatient, setSelectedPatient] =
    useState<any>(null);

  const [openDetails, setOpenDetails] =
    useState(false);

  /* =====================================================
     DELETE PATIENT
  ===================================================== */

  const [openDelete, setOpenDelete] =
    useState(false);

  const [patientToDelete, setPatientToDelete] =
    useState<any>(null);

  /* =====================================================
     PATIENTS API
  ===================================================== */

  const {
    patients,
    loading,
    pagination,
    refresh,
  } = usePatients(
    page,
    search,
    6,
    status,
    gender,
    sort
  );

  /* =====================================================
     HANDLERS
  ===================================================== */

  const handleAddPatient = () => {
    setEditingPatient(null);
    setOpenAddPatient(true);
  };

  const handleEditPatient = (patient: any) => {
    setEditingPatient(patient);
    setOpenAddPatient(true);
  };

  const handleViewPatient = (patient: any) => {
    setSelectedPatient(patient);
    setOpenDetails(true);
  };

  const handleDeletePatient = (patient: any) => {
    setPatientToDelete(patient);
    setOpenDelete(true);
  };

  return (
    <AppShell>
      <div className="space-y-8">

        {/* =================================================
            PAGE HEADER
        ================================================= */}

        <PageHeader
          title="Patients"
          description="Manage your clinic patients, search records and access patient profiles."
        />

        {/* =================================================
            STATS
        ================================================= */}

        <PatientStats />

        {/* =================================================
            TOOLBAR
        ================================================= */}

        <PatientToolbar
          search={search}
          setSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          status={status}
          setStatus={(value) => {
            setStatus(value);
            setPage(1);
          }}
          gender={gender}
          setGender={(value) => {
            setGender(value);
            setPage(1);
          }}
          sort={sort}
          setSort={(value) => {
            setSort(value);
            setPage(1);
          }}
          onAddPatient={handleAddPatient}
        />

        {/* =================================================
            PATIENT TABLE
        ================================================= */}

        <PatientTable
          patients={patients}
          loading={loading}
          pagination={pagination}
          search={search}
          page={page}
          setPage={setPage}
          onView={handleViewPatient}
          onEdit={handleEditPatient}
          onDelete={handleDeletePatient}
          onAddPatient={handleAddPatient}
        />

        {/* =================================================
            PATIENT DETAILS
        ================================================= */}

        <PatientDetailsDrawer
          open={openDetails}
          onClose={() => {
            setOpenDetails(false);
            setSelectedPatient(null);
          }}
          patient={selectedPatient}
        />

        {/* =================================================
            ADD / EDIT PATIENT MODAL
        ================================================= */}

        <AddPatientModal
          open={openAddPatient}
          patient={editingPatient}
          onClose={() => {
            setOpenAddPatient(false);
            setEditingPatient(null);
          }}
          onSuccess={async () => {
            await refresh();

            setOpenAddPatient(false);
            setEditingPatient(null);
          }}
        />

        {/* =================================================
            DELETE PATIENT DIALOG
        ================================================= */}

        <DeletePatientDialog
          open={openDelete}
          patient={patientToDelete}
          onClose={() => {
            setOpenDelete(false);
            setPatientToDelete(null);
          }}
          onSuccess={async () => {
            await refresh();

            setOpenDelete(false);
            setPatientToDelete(null);
          }}
        />

      </div>
    </AppShell>
  );
}