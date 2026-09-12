"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal, ModalFooter, Select } from "@/components/ui/Modal";
import { Badge, PageHeader } from "@/components/ui/Table";
import { useAuth } from "@/hooks/useAuth";
import { useConfirm } from "@/hooks/useConfirm";
import { useNotify } from "@/hooks/useNotify";
import { api } from "@/services/api";
import type { Batch, Course, Notice } from "@/types";
import { Megaphone, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function NoticesPage() {
  const { user, loading } = useAuth();
  const { confirm } = useConfirm();
  const notify = useNotify();
  const router = useRouter();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Notice | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: "",
    content: "",
    audience: "all" as "all" | "batch",
    courseId: "",
    batchId: "",
    publishNow: false,
  });

  const isAdminOrTeacher =
    user?.role === "INSTITUTE_ADMIN" || user?.role === "TEACHER";

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  const load = () => api.getNotices().then(setNotices).catch(console.error);

  useEffect(() => {
    if (user) {
      load();
      if (isAdminOrTeacher) {
        api.getBatches().then(setBatches).catch(console.error);
        if (user.role === "INSTITUTE_ADMIN") {
          api.getCourses().then(setCourses).catch(console.error);
        }
      }
    }
  }, [user, isAdminOrTeacher]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      title: "",
      content: "",
      audience: "all",
      courseId: "",
      batchId: "",
      publishNow: false,
    });
    setModalOpen(true);
  };

  const courseOptions =
    courses.length > 0
      ? courses
      : Array.from(
          new Map(
            batches
              .filter((b) => b.courseId)
              .map((b) => [b.courseId, { id: b.courseId, name: b.courseName || `Course ${b.courseId}` }])
          ).values()
        );

  const openEdit = (n: Notice) => {
    setEditing(n);
    const batch = batches.find((b) => b.id === n.batchId);
    setForm({
      title: n.title,
      content: n.content,
      audience: n.batchId ? "batch" : "all",
      courseId: batch?.courseId ? String(batch.courseId) : "",
      batchId: n.batchId ? String(n.batchId) : "",
      publishNow: false,
    });
    setModalOpen(true);
  };

  const batchesForCourse = form.courseId
    ? batches.filter((b) => String(b.courseId) === form.courseId)
    : [];

  const audienceOptions = batchesForCourse.map((b) => ({
    value: String(b.id),
    label: b.name,
  }));

  const handleSubmit = async () => {
    if (form.audience === "batch" && (!form.courseId || !form.batchId)) {
      notify.warning("Select a course and batch, or choose All students.");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        title: form.title,
        content: form.content,
        batchId:
          form.audience === "batch" && form.batchId ? Number(form.batchId) : null,
        status: form.publishNow ? "PUBLISHED" : "DRAFT",
      };
      if (editing) {
        await api.updateNotice(editing.id, payload);
        if (form.publishNow && editing.status !== "PUBLISHED") {
          await api.publishNotice(editing.id);
        }
      } else {
        await api.createNotice(payload);
      }
      setModalOpen(false);
      load();
      notify.success(editing ? "Notice updated" : "Notice created");
    } catch (err) {
      notify.error("Failed to save notice", err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublish = async (id: number) => {
    await api.publishNotice(id);
    load();
  };

  const handleDelete = async (id: number) => {
    const ok = await confirm({
      title: "Delete notice?",
      description: "This notice will be removed permanently.",
      confirmLabel: "Delete",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await api.deleteNotice(id);
      load();
      notify.success("Notice deleted");
    } catch (err) {
      notify.error("Failed to delete notice", err instanceof Error ? err.message : "Failed to delete notice");
    }
  };

  if (loading || !user) return <AuthLoadingScreen />;

  return (
    <DashboardLayout title="Notices">
      <PageHeader
        iconKey="notices"
        title="Notices"
        description={
          isAdminOrTeacher
            ? "Create and publish notices for students"
            : "Announcements from your institute"
        }
        action={
          isAdminOrTeacher ? (
            <Button onClick={openCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Create Notice
            </Button>
          ) : undefined
        }
      />

      {notices.length === 0 ? (
        <div className="panel py-10 text-center text-muted-foreground">
          No notices yet
        </div>
      ) : (
        <div className="space-y-3">
          {notices.map((n) => (
            <div key={n.id} className="notice-card">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Megaphone className="h-4 w-4 text-primary" />
                    <h3 className="text-base font-bold text-foreground">{n.title}</h3>
                    <Badge variant={n.status === "PUBLISHED" ? "success" : "warning"}>
                      {n.status}
                    </Badge>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-[13px] text-muted-foreground">{n.content}</p>
                  <div className="mt-2 flex gap-3 text-[11px] text-muted-foreground">
                    {n.batchName ? <span>Batch: {n.batchName}</span> : <span>All students</span>}
                    {n.publishedAt && (
                      <span>Published: {new Date(n.publishedAt).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
                {isAdminOrTeacher && (
                  <div className="flex shrink-0 gap-2">
                    {n.status === "DRAFT" && (
                      <Button size="sm" onClick={() => handlePublish(n.id)}>
                        Publish
                      </Button>
                    )}
                    <button onClick={() => openEdit(n)} className="rounded p-1.5 text-muted-foreground hover:bg-accent hover:text-primary">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(n.id)} className="rounded p-1.5 text-muted-foreground hover:bg-red-50 hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {isAdminOrTeacher && (
        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editing ? "Edit Notice" : "Create Notice"}
          footer={
            <ModalFooter
              onCancel={() => setModalOpen(false)}
              onSubmit={handleSubmit}
              loading={submitting}
              submitLabel={form.publishNow ? "Save & Publish" : "Save"}
            />
          }
        >
          <div className="space-y-4">
            <Input
              label="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Holiday Notice"
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">Content</label>
              <textarea
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                rows={4}
                className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Institute will remain closed on..."
              />
            </div>
            <Select
              label="Send to"
              value={form.audience}
              onChange={(v) =>
                setForm({
                  ...form,
                  audience: v as "all" | "batch",
                  courseId: v === "all" ? "" : form.courseId,
                  batchId: v === "all" ? "" : form.batchId,
                })
              }
              options={[
                { value: "all", label: "All students (entire institute)" },
                { value: "batch", label: "Specific course batch" },
              ]}
            />
            {form.audience === "batch" && (
              <>
                <Select
                  label="Course"
                  value={form.courseId}
                  onChange={(v) => setForm({ ...form, courseId: v, batchId: "" })}
                  options={courseOptions.map((c) => ({
                    value: String(c.id),
                    label: c.name,
                  }))}
                  placeholder="Select course"
                />
                <Select
                  label="Batch"
                  value={form.batchId}
                  onChange={(v) => setForm({ ...form, batchId: v })}
                  options={audienceOptions}
                  placeholder={form.courseId ? "Select batch" : "Select course first"}
                  error={
                    form.courseId && audienceOptions.length === 0
                      ? "No batches found for this course"
                      : undefined
                  }
                />
              </>
            )}
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.publishNow}
                onChange={(e) => setForm({ ...form, publishNow: e.target.checked })}
              />
              Publish immediately
            </label>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
}
