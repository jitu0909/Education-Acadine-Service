"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal, ModalFooter, Select } from "@/components/ui/Modal";
import { PageHeader, Table, TableCell, TableRow } from "@/components/ui/Table";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/services/api";
import type { Batch, Course, StudyMaterial, Subject } from "@/types";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function MaterialsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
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

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await api.createMaterial({
        title: form.title,
        description: form.description || null,
        courseId: form.courseId ? Number(form.courseId) : null,
        subjectId: form.subjectId ? Number(form.subjectId) : null,
        batchId: form.batchId ? Number(form.batchId) : null,
        fileUrl: form.fileUrl,
      });
      setModalOpen(false);
      setForm({ title: "", description: "", courseId: "", subjectId: "", batchId: "", fileUrl: "" });
      load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to upload");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this material?")) return;
    await api.deleteMaterial(id);
    load();
  };

  if (loading || !user) return <AuthLoadingScreen />;

  return (
    <DashboardLayout title="Study Material">
      <PageHeader
        iconKey="materials"
        title="Study Material"
        description={
          isAdminOrTeacher
            ? "Upload notes, PDFs, and resources for students"
            : "Notes and resources shared by your teachers"
        }
        action={
          isAdminOrTeacher ? (
            <Button onClick={() => setModalOpen(true)}>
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
              <Link
                href={m.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
              >
                Open <ExternalLink className="h-3 w-3" />
              </Link>
            </TableCell>
            {isAdminOrTeacher && (
              <TableCell>
                <button
                  onClick={() => handleDelete(m.id)}
                  className="rounded p-1.5 text-muted-foreground hover:bg-red-50 hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </TableCell>
            )}
          </TableRow>
        ))}
      </Table>

      {isAdminOrTeacher && (
        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title="Add Study Material"
          footer={
            <ModalFooter
              onCancel={() => setModalOpen(false)}
              onSubmit={handleSubmit}
              loading={submitting}
              submitLabel="Upload"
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
            <Input
              label="File URL"
              value={form.fileUrl}
              onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
              placeholder="https://drive.google.com/... or PDF link"
            />
            <p className="text-xs text-muted-foreground">
              Paste a Google Drive, Dropbox, or any public file link. File upload coming later.
            </p>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
}
