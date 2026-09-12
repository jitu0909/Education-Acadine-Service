"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal, ModalFooter, Select } from "@/components/ui/Modal";
import { PageHeader, Table, TableCell, TableRow, tableActionClass } from "@/components/ui/Table";
import { useAuth } from "@/hooks/useAuth";
import { useConfirm } from "@/hooks/useConfirm";
import { useNotify } from "@/hooks/useNotify";
import { getApiErrorMessage } from "@/lib/validation";
import { api } from "@/services/api";
import type { Batch, Course, StudyMaterial, Subject } from "@/types";
import { normalizeStoredFileUrl, openAuthenticatedFile } from "@/lib/file-url";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function MaterialsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { confirm } = useConfirm();
  const notify = useNotify();
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StudyMaterial | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    courseId: "",
    subjectId: "",
    batchId: "",
    fileUrl: "",
  });

  const isAdminOrTeacher =
    user?.role === "INSTITUTE_ADMIN" || user?.role === "TEACHER";

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  const load = () => api.getMaterials().then(setMaterials).catch(console.error);

  useEffect(() => {
    if (user) {
      load();
      if (isAdminOrTeacher) {
        api.getCourses().then(setCourses).catch(console.error);
        api.getBatches().then(setBatches).catch(console.error);
      }
    }
  }, [user, isAdminOrTeacher]);

  useEffect(() => {
    if (form.courseId) {
      api.getSubjects(Number(form.courseId)).then(setSubjects).catch(console.error);
    } else {
      setSubjects([]);
    }
  }, [form.courseId]);

  const resetForm = () => {
    setForm({ title: "", description: "", courseId: "", subjectId: "", batchId: "", fileUrl: "" });
    setEditing(null);
  };

  const openCreate = () => {
    resetForm();
    setModalOpen(true);
  };

  const openEdit = (material: StudyMaterial) => {
    setEditing(material);
    setForm({
      title: material.title,
      description: material.description || "",
      courseId: material.courseId ? String(material.courseId) : "",
      subjectId: material.subjectId ? String(material.subjectId) : "",
      batchId: material.batchId ? String(material.batchId) : "",
      fileUrl: material.fileUrl,
    });
    setModalOpen(true);
  };

  const handleFileUpload = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await api.uploadFile(file);
      setForm((prev) => ({ ...prev, fileUrl: normalizeStoredFileUrl(uploaded.url) }));
    } catch (err) {
      notify.error("Upload failed", getApiErrorMessage(err, "Upload failed"));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      notify.warning("Title is required");
      return;
    }
    if (!form.fileUrl.trim()) {
      notify.warning("Upload a PDF/image or paste a file URL");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description || null,
        courseId: form.courseId ? Number(form.courseId) : null,
        subjectId: form.subjectId ? Number(form.subjectId) : null,
        batchId: form.batchId ? Number(form.batchId) : null,
        fileUrl: normalizeStoredFileUrl(form.fileUrl),
      };
      if (editing) await api.updateMaterial(editing.id, payload);
      else await api.createMaterial(payload);
      setModalOpen(false);
      resetForm();
      load();
      notify.success(editing ? "Material updated" : "Material added");
    } catch (err) {
      notify.error("Failed to save material", getApiErrorMessage(err, "Failed to save material"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    const ok = await confirm({
      title: "Delete material?",
      description: "This study material will be removed permanently.",
      confirmLabel: "Delete",
      tone: "danger",
    });
    if (!ok) return;
    await api.deleteMaterial(id);
    load();
    notify.success("Material deleted");
  };

  if (loading || !user) return <AuthLoadingScreen />;

  return (
    <DashboardLayout title="Study Material">
      <PageHeader
        iconKey="materials"
        title="Study Material"
        description={
          isAdminOrTeacher
            ? "Upload PDFs, images, and resources for students"
            : "Notes and resources shared by your teachers"
        }
        action={
          isAdminOrTeacher ? (
            <Button onClick={openCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Add Material
            </Button>
          ) : undefined
        }
      />

      <Table
        headers={["Title", "Course", "Subject", "Batch", "Link", ...(isAdminOrTeacher ? ["Actions"] : [])]}
        isEmpty={materials.length === 0}
        emptyMessage="No study material uploaded yet"
      >
        {materials.map((m) => (
          <TableRow key={m.id}>
            <TableCell>
              <div>
                <p className="font-medium text-foreground">{m.title}</p>
                {m.description && (
                  <p className="text-xs text-muted-foreground">{m.description}</p>
                )}
              </div>
            </TableCell>
            <TableCell>{m.courseName || "—"}</TableCell>
            <TableCell>{m.subjectName || "—"}</TableCell>
            <TableCell>{m.batchName || "All"}</TableCell>
            <TableCell>
              <button
                type="button"
                onClick={() =>
                  openAuthenticatedFile(m.fileUrl).catch((err) =>
                    notify.error("Could not open file", err instanceof Error ? err.message : "Could not open file")
                  )
                }
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
              >
                Open <ExternalLink className="h-3 w-3" />
              </button>
            </TableCell>
            {isAdminOrTeacher && (
              <TableCell>
                <div className="flex gap-1">
                  <button
                    onClick={() => openEdit(m)}
                    className={tableActionClass("primary")}
                    title="Edit material"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(m.id)}
                    className={tableActionClass("danger")}
                    title="Delete material"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </TableCell>
            )}
          </TableRow>
        ))}
      </Table>

      {isAdminOrTeacher && (
        <Modal
          open={modalOpen}
          onClose={() => { setModalOpen(false); resetForm(); }}
          title={editing ? "Edit Study Material" : "Add Study Material"}
          footer={
            <ModalFooter
              onCancel={() => { setModalOpen(false); resetForm(); }}
              onSubmit={handleSubmit}
              loading={submitting}
              submitLabel={editing ? "Save Changes" : "Upload"}
            />
          }
        >
          <div className="space-y-4">
            <Input
              label="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Chapter 1 — Electrostatics Notes"
            />
            <Input
              label="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <Select
              label="Course"
              value={form.courseId}
              onChange={(v) => setForm({ ...form, courseId: v, subjectId: "" })}
              options={courses.map((c) => ({ value: String(c.id), label: c.name }))}
            />
            <Select
              label="Subject"
              value={form.subjectId}
              onChange={(v) => setForm({ ...form, subjectId: v })}
              options={subjects.map((s) => ({ value: String(s.id), label: s.name }))}
              placeholder={form.courseId ? "Select subject" : "Select course first"}
            />
            <Select
              label="Batch (optional)"
              value={form.batchId}
              onChange={(v) => setForm({ ...form, batchId: v })}
              options={batches.map((b) => ({ value: String(b.id), label: b.name }))}
              placeholder="All batches"
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Upload PDF or image
              </label>
              <input
                type="file"
                accept=".pdf,application/pdf,.png,.jpg,.jpeg,.gif,.webp,image/*"
                onChange={(e) => handleFileUpload(e.target.files?.[0] ?? null)}
                className="block w-full text-sm"
              />
              {uploading && <p className="text-xs text-muted-foreground">Uploading...</p>}
            </div>
            <Input
              label="File URL"
              value={form.fileUrl}
              onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
              placeholder="Upload a PDF/image or paste a public link"
            />
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
}
