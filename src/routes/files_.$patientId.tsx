import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Download, FileImage, FileSignature, FileText, Loader2, Pill, Trash2, Upload, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";

import { AppShell, PageHeader } from "@/components/dental/AppShell";
import api from "@/lib/api";

export const Route = createFileRoute("/files_/$patientId")({
  component: PatientFilesPage,
});

type Category = "document" | "prescription" | "consent" | "attachment" | "xray";

const groups = [
  { key: "document", title: "Documents", icon: FileText, color: "text-primary bg-primary-soft" },
  { key: "prescription", title: "Prescriptions", icon: Pill, color: "text-violet-600 bg-violet-500/10" },
  { key: "consent", title: "Consent Forms", icon: FileSignature, color: "text-emerald-600 bg-emerald-500/10" },
  { key: "attachment", title: "Attachments", icon: FileImage, color: "text-amber-700 bg-amber-500/10" },
] as const;

type PatientFile = {
  id: number;
  category: Category;
  original_name: string;
  mime_type: string;
  size: number;
  created_at: string;
};

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.ceil(bytes / 1024)} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

// Le téléchargement passe par l'API pour envoyer le token
const fetchBlob = async (id: number) =>
  (await api.get(`/patient-files/${id}/download`, { responseType: "blob" })).data as Blob;

function XRayImage({ file }: { file: PatientFile }) {
  const [url, setUrl] = useState("");

  useEffect(() => {
    let active = true;
    let objectUrl = "";

    fetchBlob(file.id)
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch(console.error);

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [file.id]);

  return url ? (
    <img src={url} alt={file.original_name} className="h-full w-full object-contain" />
  ) : (
    <div className="h-full w-full animate-pulse bg-muted/20" />
  );
}

function PatientFilesPage() {
  const { patientId } = Route.useParams();
  const inputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [files, setFiles] = useState<PatientFile[]>([]);
  const target = useRef<Category>("document");
  const [zoom, setZoom] = useState<PatientFile | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const fail = (err: any, fallback: string) =>
    setError(err?.response?.data?.message || fallback);

  const loadFiles = useCallback(async () => {
    try {
      const res = await api.get(`/patients/${patientId}/files`);
      setFiles(res.data.data);
    } catch (err) {
      fail(err, "Failed to load files.");
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    void loadFiles();

    api
      .get(`/patients/${patientId}`)
      .then((res) => {
        const p = res.data?.data ?? res.data;
        setName(`${p.first_name ?? ""} ${p.last_name ?? ""}`.trim());
      })
      .catch(console.error);
  }, [loadFiles, patientId]);

  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // permet de rechoisir le même fichier
    if (!file) return;

    const form = new FormData();
    form.append("file", file);
    form.append("category", target.current);

    setUploading(true);
    setError("");
    try {
      await api.post(`/patients/${patientId}/files`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await loadFiles();
    } catch (err) {
      fail(err, "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const download = async (file: PatientFile) => {
    try {
      const url = URL.createObjectURL(await fetchBlob(file.id));
      const a = document.createElement("a");
      a.href = url;
      a.download = file.original_name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      fail(err, "Download failed.");
    }
  };

  const remove = async (id: number) => {
    // Premier clic : demander confirmation
    if (confirmId !== id) return setConfirmId(id);

    try {
      await api.delete(`/patient-files/${id}`);
      setConfirmId(null);
      await loadFiles();
    } catch (err) {
      fail(err, "Delete failed.");
    }
  };

  const pick = (category: Category) => {
    target.current = category;
    const input = inputRef.current;
    if (!input) return;
    input.accept =
      category === "xray" ? ".jpg,.jpeg,.png,.webp" : ".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp";
    input.click();
  };

  const xrays = files.filter((f) => f.category === "xray");

  const actions = (file: PatientFile) => (
    <div className="flex shrink-0 items-center gap-1">
      <button type="button" onClick={() => void download(file)} aria-label={`Download ${file.original_name}`} className="rounded-lg p-2 text-muted-foreground hover:bg-muted">
        <Download className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => void remove(file.id)}
        onBlur={() => setConfirmId(null)}
        aria-label={`Delete ${file.original_name}`}
        className={`rounded-lg p-2 text-xs font-medium hover:bg-red-500/10 ${confirmId === file.id ? "text-red-600" : "text-muted-foreground"}`}
      >
        {confirmId === file.id ? "Confirm?" : <Trash2 className="h-4 w-4" />}
      </button>
    </div>
  );

  return (
    <AppShell hideHeader>
      <Link to="/files" className="mb-4 mt-3 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> All patients
      </Link>

      <PageHeader
        title={name || "Patient files"}
        description="Every clinical file for this patient"
        actions={
          <button
            type="button"
            disabled={uploading}
            onClick={() => pick("document")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-glow hover:bg-primary/90 disabled:opacity-50"
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            Upload File
          </button>
        }
      />
      <input ref={inputRef} type="file" hidden onChange={upload} />

      {error && <p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}
      {loading && <p className="mb-4 text-sm text-muted-foreground">Loading...</p>}

      <section className="mb-6 rounded-2xl border border-border bg-card p-6 shadow-soft">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-semibold">X-Ray Gallery</h3>
          <button type="button" disabled={uploading} onClick={() => pick("xray")} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-50">
            <Upload className="h-3.5 w-3.5" /> Add X-Ray
          </button>
        </div>

        {xrays.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">No X-rays yet.</p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {xrays.map((file) => (
              <div key={file.id} className="overflow-hidden rounded-xl border border-border/70">
                <button type="button" onClick={() => setZoom(file)} aria-label={`View ${file.original_name}`} className="block aspect-[4/3] w-full cursor-zoom-in bg-black">
                  <XRayImage file={file} />
                </button>
                <div className="flex items-center gap-2 px-3 py-1">
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{file.original_name}</span>
                  {actions(file)}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {groups.map(({ key, title, icon: Icon, color }) => {
          const items = files.filter((f) => f.category === key);
          return (
            <div key={key} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
              <div className="flex items-center gap-2">
                <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${color}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <h3 className="text-base font-semibold">{title}</h3>
                <span className="ml-auto text-[11px] text-muted-foreground">{items.length} files</span>
                <button type="button" disabled={uploading} onClick={() => pick(key)} aria-label={`Upload to ${title}`} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted disabled:opacity-50">
                  <Upload className="h-4 w-4" />
                </button>
              </div>

              <ul className="mt-4 space-y-2">
                {items.map((f) => (
                  <li key={f.id} className="flex items-center gap-3 rounded-xl border border-border/70 bg-surface px-3 py-2.5 transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-soft">
                    <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${color}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{f.original_name}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {formatSize(f.size)} · {new Date(f.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    {actions(f)}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {zoom && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={zoom.original_name}
          onClick={() => setZoom(null)}
          onKeyDown={(e) => e.key === "Escape" && setZoom(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-6"
        >
          <button type="button" autoFocus aria-label="Close" className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white">
            <X className="h-5 w-5" />
          </button>
          <div className="h-[80vh] w-full max-w-4xl">
            <XRayImage file={zoom} />
          </div>
        </div>
      )}
    </AppShell>
  );
}