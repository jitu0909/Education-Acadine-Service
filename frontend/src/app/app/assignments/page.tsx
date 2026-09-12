"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal, ModalFooter, Select } from "@/components/ui/Modal";
import { Badge, PageHeader, Table, TableCell, TableRow } from "@/components/ui/Table";
import { useAuth } from "@/hooks/useAuth";
import { useConfirm } from "@/hooks/useConfirm";
import { useNotify } from "@/hooks/useNotify";
import { api } from "@/services/api";
import type { Assignment, AssignmentSubmission, Batch } from "@/types";
import { Eye, Plus, Send, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

function statusVariant(status: string) {
  if (status === "PUBLISHED") return "success" as const;
  if (status === "EVALUATED") return "success" as const;
  if (status === "SUBMITTED") return "warning" as const;
  return "default" as const;
}

export default function AssignmentsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { confirm } = useConfirm();
  const notify = useNotify();
  const isAdminOrTeacher =
    user?.role === "INSTITUTE_ADMIN" || user?.role === "TEACHER";
  const isStudent = user?.role === "STUDENT";

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [submissionsOpen, setSubmissionsOpen] = useState(false);
  const [evaluateOpen, setEvaluateOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [selectedSubmission, setSelectedSubmission] = useState<AssignmentSubmission | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createForm, setCreateForm] = useState({
    batchId: "",
    title: "",
    description: "",
    dueDate: "",
    maxMarks: "",
    publishNow: false,
  });
  const [submitForm, setSubmitForm] = useState({ content: "", fileUrl: "" });
  const [evaluateForm, setEvaluateForm] = useState({ marksObtained: "", feedback: "" });

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  const load = () => api.getAssignments().then(setAssignments).catch(console.error);

  useEffect(() => {
    if (user) {
      load();
      if (isAdminOrTeacher) {
        api.getBatches().then(setBatches).catch(console.error);
      }
    }
  }, [user, isAdminOrTeacher]);

  const openCreate = () => {
    setCreateForm({
      batchId: "",
      title: "",
      description: "",
      dueDate: "",
      maxMarks: "",
      publishNow: false,
    });
    setCreateOpen(true);
  };

  const handleCreate = async () => {
    setSubmitting(true);
    try {
      const created = await api.createAssignment({
        batchId: Number(createForm.batchId),
        title: createForm.title,
        description: createForm.description || null,
        dueDate: createForm.dueDate ? `${createForm.dueDate}T23:59:59Z` : null,
        maxMarks: createForm.maxMarks ? Number(createForm.maxMarks) : null,
        status: createForm.publishNow ? "PUBLISHED" : "DRAFT",
      });
      if (createForm.publishNow && created.status !== "PUBLISHED") {
        await api.publishAssignment(created.id);
      }
      setCreateOpen(false);
      load();
    } catch (err) {
      notify.error("Failed to create assignment", err instanceof Error ? err.message : "Failed to create assignment");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublish = async (assignment: Assignment) => {
    try {
      await api.publishAssignment(assignment.id);
      load();
    } catch (err) {
      notify.error("Failed to publish", err instanceof Error ? err.message : "Failed to publish");
    }
  };

  const handleDelete = async (assignment: Assignment) => {
    const ok = await confirm({
      title: "Delete assignment?",
      description: `"${assignment.title}" will be removed permanently.`,
      confirmLabel: "Delete",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await api.deleteAssignment(assignment.id);
      load();
      notify.success("Assignment deleted");
    } catch (err) {
      notify.error("Failed to delete", err instanceof Error ? err.message : "Failed to delete");
    }
  };

  const openSubmit = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setSubmitForm({ content: "", fileUrl: "" });
    setSubmitOpen(true);
  };

  const handleSubmit = async () => {
    if (!selectedAssignment) return;
    setSubmitting(true);
    try {
      await api.submitAssignment(selectedAssignment.id, {
        content: submitForm.content || null,
        fileUrl: submitForm.fileUrl || null,
      });
      setSubmitOpen(false);
      load();
    } catch (err) {
      notify.error("Failed to submit", err instanceof Error ? err.message : "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  };

  const openSubmissions = async (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setSubmissionsOpen(true);
    try {
      const data = await api.getAssignmentSubmissions(assignment.id);
      setSubmissions(data);
    } catch (err) {
      notify.error("Failed to load submissions", err instanceof Error ? err.message : "Failed to load submissions");
    }
  };

  const openEvaluate = (submission: AssignmentSubmission) => {
    setSelectedSubmission(submission);
    setEvaluateForm({
      marksObtained: submission.marksObtained != null ? String(submission.marksObtained) : "",
      feedback: submission.feedback || "",
    });
    setEvaluateOpen(true);
  };

  const handleEvaluate = async () => {
    if (!selectedAssignment || !selectedSubmission) return;
    setSubmitting(true);
    try {
      await api.evaluateSubmission(selectedAssignment.id, selectedSubmission.id, {
        marksObtained: Number(evaluateForm.marksObtained),
        feedback: evaluateForm.feedback || null,
      });
      setEvaluateOpen(false);
      const data = await api.getAssignmentSubmissions(selectedAssignment.id);
      setSubmissions(data);
      load();
    } catch (err) {
      notify.error("Failed to evaluate", err instanceof Error ? err.message : "Failed to evaluate");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) return <AuthLoadingScreen />;

  return (
    <DashboardLayout title="Assignments">
      <PageHeader
        iconKey="assignments"
        title={isStudent ? "My Assignments" : "Assignments"}
        description={
          isStudent
            ? "View and submit homework for your batch"
            : "Create homework, publish to students, and evaluate submissions"
        }
        action={
          isAdminOrTeacher ? (
            <Button onClick={openCreate}>
              <Plus className="mr-2 h-4 w-4" />
              New Assignment
            </Button>
          ) : undefined
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <Badge variant="success">
          {assignments.filter((a) => a.status === "PUBLISHED").length} Published
        </Badge>
        {isAdminOrTeacher && (
          <Badge variant="default">
            {assignments.filter((a) => a.status === "DRAFT").length} Draft
          </Badge>
        )}
      </div>

      <Table
        headers={
          isAdminOrTeacher
            ? ["Title", "Batch", "Due", "Max Marks", "Submissions", "Status", "Actions"]
            : ["Title", "Due", "Max Marks", "Your Status", "Actions"]
        }
        isEmpty={assignments.length === 0}
        emptyMessage={
          isStudent ? "No assignments published for your batch yet" : "No assignments created yet"
        }
      >
        {assignments.map((assignment) => (
          <TableRow key={assignment.id}>
            <TableCell>
              <div>
                <p className="font-medium">{assignment.title}</p>
                {assignment.description && (
                  <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                    {assignment.description}
                  </p>
                )}
              </div>
            </TableCell>
            {isAdminOrTeacher && (
              <TableCell>{assignment.batchName || "—"}</TableCell>
            )}
            <TableCell>
              {assignment.dueDate ? new Date(assignment.dueDate).toLocaleDateString() : "—"}
            </TableCell>
            <TableCell>{assignment.maxMarks ?? "—"}</TableCell>
            {isAdminOrTeacher ? (
              <TableCell>{assignment.submissionCount ?? 0}</TableCell>
            ) : (
              <TableCell>
                {assignment.mySubmission ? (
                  <Badge variant={statusVariant(assignment.mySubmission.status)}>
                    {assignment.mySubmission.status}
                    {assignment.mySubmission.marksObtained != null &&
                      ` · ${assignment.mySubmission.marksObtained}/${assignment.maxMarks ?? "?"}`}
                  </Badge>
                ) : (
                  <Badge variant="default">Not submitted</Badge>
                )}
              </TableCell>
            )}
            <TableCell>
              <Badge variant={statusVariant(assignment.status)}>{assignment.status}</Badge>
            </TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-2">
                {isAdminOrTeacher && (
                  <>
                    {assignment.status === "DRAFT" && (
                      <Button size="sm" variant="secondary" onClick={() => handlePublish(assignment)}>
                        Publish
                      </Button>
                    )}
                    <Button size="sm" variant="secondary" onClick={() => openSubmissions(assignment)}>
                      <Eye className="mr-1 h-3.5 w-3.5" />
                      Submissions
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => handleDelete(assignment)}>
                      <Trash2 className="h-3.5 w-3.5 text-red-500" />
                    </Button>
                  </>
                )}
                {isStudent && assignment.status === "PUBLISHED" && !assignment.mySubmission && (
                  <Button size="sm" onClick={() => openSubmit(assignment)}>
                    <Send className="mr-1 h-3.5 w-3.5" />
                    Submit
                  </Button>
                )}
              </div>
            </TableCell>
          </TableRow>
        ))}
      </Table>

      {isAdminOrTeacher && (
        <>
          <Modal
            open={createOpen}
            onClose={() => setCreateOpen(false)}
            title="Create Assignment"
            footer={
              <ModalFooter
                onCancel={() => setCreateOpen(false)}
                onSubmit={handleCreate}
                loading={submitting}
                submitLabel="Create"
              />
            }
          >
            <div className="space-y-4">
              <Select
                label="Batch"
                value={createForm.batchId}
                onChange={(v) => setCreateForm({ ...createForm, batchId: v })}
                options={batches.map((b) => ({ value: String(b.id), label: b.name }))}
                placeholder="Select batch"
              />
              <Input
                label="Title"
                value={createForm.title}
                onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                placeholder="Chapter 5 — Numerical Problems"
              />
              <Input
                label="Description"
                value={createForm.description}
                onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                placeholder="Solve questions 1–10 from workbook"
              />
              <Input
                label="Due Date"
                type="date"
                value={createForm.dueDate}
                onChange={(e) => setCreateForm({ ...createForm, dueDate: e.target.value })}
              />
              <Input
                label="Max Marks"
                type="number"
                value={createForm.maxMarks}
                onChange={(e) => setCreateForm({ ...createForm, maxMarks: e.target.value })}
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={createForm.publishNow}
                  onChange={(e) => setCreateForm({ ...createForm, publishNow: e.target.checked })}
                />
                Publish immediately
              </label>
            </div>
          </Modal>

          <Modal
            open={submissionsOpen}
            onClose={() => setSubmissionsOpen(false)}
            title={`Submissions — ${selectedAssignment?.title ?? ""}`}
          >
            {submissions.length === 0 ? (
              <p className="text-sm text-muted-foreground">No submissions yet.</p>
            ) : (
              <div className="space-y-3">
                {submissions.map((s) => (
                  <div key={s.id} className="rounded-lg border border-border p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium">{s.studentName || `Student #${s.studentId}`}</p>
                        <p className="mt-1 text-sm text-muted-foreground whitespace-pre-wrap">
                          {s.content || s.fileUrl || "—"}
                        </p>
                        <Badge variant={statusVariant(s.status)} className="mt-2">
                          {s.status}
                          {s.marksObtained != null && ` · ${s.marksObtained} marks`}
                        </Badge>
                      </div>
                      <Button size="sm" variant="secondary" onClick={() => openEvaluate(s)}>
                        Evaluate
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Modal>

          <Modal
            open={evaluateOpen}
            onClose={() => setEvaluateOpen(false)}
            title={`Evaluate — ${selectedSubmission?.studentName ?? ""}`}
            footer={
              <ModalFooter
                onCancel={() => setEvaluateOpen(false)}
                onSubmit={handleEvaluate}
                loading={submitting}
                submitLabel="Save Marks"
              />
            }
          >
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {selectedSubmission?.content || selectedSubmission?.fileUrl}
              </p>
              <Input
                label="Marks Obtained"
                type="number"
                value={evaluateForm.marksObtained}
                onChange={(e) => setEvaluateForm({ ...evaluateForm, marksObtained: e.target.value })}
              />
              <Input
                label="Feedback"
                value={evaluateForm.feedback}
                onChange={(e) => setEvaluateForm({ ...evaluateForm, feedback: e.target.value })}
                placeholder="Good work on problem 3"
              />
            </div>
          </Modal>
        </>
      )}

      {isStudent && (
        <Modal
          open={submitOpen}
          onClose={() => setSubmitOpen(false)}
          title={`Submit — ${selectedAssignment?.title ?? ""}`}
          footer={
            <ModalFooter
              onCancel={() => setSubmitOpen(false)}
              onSubmit={handleSubmit}
              loading={submitting}
              submitLabel="Submit Assignment"
            />
          }
        >
          <div className="space-y-4">
            <Input
              label="Your Answer"
              value={submitForm.content}
              onChange={(e) => setSubmitForm({ ...submitForm, content: e.target.value })}
              placeholder="Type your answer or notes here"
            />
            <Input
              label="File / Link URL (optional)"
              value={submitForm.fileUrl}
              onChange={(e) => setSubmitForm({ ...submitForm, fileUrl: e.target.value })}
              placeholder="https://drive.google.com/..."
            />
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
}
