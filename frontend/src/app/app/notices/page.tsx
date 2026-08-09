"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal, ModalFooter, Select } from "@/components/ui/Modal";
import { Badge, PageHeader } from "@/components/ui/Table";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/services/api";
import type { Batch, Notice } from "@/types";
import { Megaphone, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function NoticesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Notice | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: "",
    content: "",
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
      }
    }
  }, [user, isAdminOrTeacher]);

  const openCreate = () => {
    setEditing(null);
    setForm({ title: "", content: "", batchId: "", publishNow: false });
    setModalOpen(true);
  };

  const openEdit = (n: Notice) => {
    setEditing(n);
    setForm({
      title: n.title,
      content: n.content,
      batchId: n.batchId ? String(n.batchId) : "",
      publishNow: false,
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        title: form.title,
        content: form.content,
        batchId: form.batchId ? Number(form.batchId) : null,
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
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublish = async (id: number) => {
    await api.publishNotice(id);
    load();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this notice?")) return;
    await api.deleteNotice(id);
    load();
  };

  if (loading || !user) return null;

  return (
    <DashboardLayout title="Notices">
      <PageHeader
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
        <div className="rounded-xl border border-dashed border-slate-200 py-16 text-center text-slate-400">
          No notices yet
        </div>
      ) : (
        <div className="space-y-4">
          {notices.map((n) => (
            <div
              key={n.id}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <Megaphone className="h-5 w-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-slate-900">{n.title}</h3>
                    <Badge variant={n.status === "PUBLISHED" ? "success" : "warning"}>
                      {n.status}
                    </Badge>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-sm text-slate-600">{n.content}</p>
                  <div className="mt-3 flex gap-4 text-xs text-slate-400">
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
                    <button onClick={() => openEdit(n)} className="text-slate-400 hover:text-blue-600">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(n.id)} className="text-slate-400 hover:text-red-600">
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
              <label className="block text-sm font-medium text-slate-700">Content</label>
              <textarea
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                rows={4}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Institute will remain closed on..."
              />
            </div>
            <Select
              label="Target Audience"
              value={form.batchId}
              onChange={(v) => setForm({ ...form, batchId: v })}
              options={batches.map((b) => ({ value: String(b.id), label: b.name }))}
              placeholder="All students"
            />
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
