"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { Input } from "@/components/ui/Input";
import { Modal, ModalFooter, Select } from "@/components/ui/Modal";
import { Badge, PageHeader, Table, TableCell, TableRow, tableActionClass } from "@/components/ui/Table";
import { useAuth } from "@/hooks/useAuth";
import { useConfirm } from "@/hooks/useConfirm";
import { useNotify } from "@/hooks/useNotify";
import {
  FieldErrors,
  getApiErrorMessage,
  getApiFieldErrors,
  hasFieldErrors,
  mergeFieldErrors,
  validatePositiveNumber,
  validateRequired,
} from "@/lib/validation";
import { publicReportShareUrl } from "@/lib/report-url";
import { api } from "@/services/api";
import type { Batch, Course, Exam, Student, Subject } from "@/types";
import { CheckCircle2, ClipboardList, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

function validateCreateExam(form: {
  courseId: string;
  batchId: string;
  title: string;
  maxMarks: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  if (!form.courseId) errors.courseId = "Please select a course";
  if (!form.batchId) errors.batchId = "Please select a batch";
  const titleError = validateRequired(form.title, "Test title");
  if (titleError) errors.title = titleError;
  const marksError = validatePositiveNumber(form.maxMarks, "Max marks");
  if (marksError) errors.maxMarks = marksError;
  return errors;
}

function validateResults(
  students: Student[],
  resultRows: Record<number, string>,
  maxMarks?: number | null
): { errors: FieldErrors; formError?: string } {
  const errors: FieldErrors = {};
  let filledCount = 0;

  for (const student of students) {
    const raw = resultRows[student.id];
    if (!raw || raw.trim() === "") continue;
    filledCount += 1;

    const num = Number(raw);
    if (Number.isNaN(num)) {
      errors[`student-${student.id}`] = "Enter a valid number";
      continue;
    }
    if (num < 0) {
      errors[`student-${student.id}`] = "Marks cannot be negative";
      continue;
    }
    if (maxMarks != null && num > maxMarks) {
      errors[`student-${student.id}`] = `Marks cannot exceed ${maxMarks}`;
    }
  }

  if (filledCount === 0) {
    return { errors, formError: "Enter marks for at least one student" };
  }

  return { errors };
}

export default function TestsPage() {
  const { user, loading } = useAuth();
  const { confirm } = useConfirm();
  const notify = useNotify();
  const router = useRouter();
  const isAdminOrTeacher = user?.role === "INSTITUTE_ADMIN" || user?.role === "TEACHER";
  const [exams, setExams] = useState<Exam[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [resultsOpen, setResultsOpen] = useState(false);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [resultRows, setResultRows] = useState<Record<number, string>>({});
  const [answerSheetRows, setAnswerSheetRows] = useState<Record<number, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [createErrors, setCreateErrors] = useState<FieldErrors>({});
  const [createFormError, setCreateFormError] = useState("");
  const [editErrors, setEditErrors] = useState<FieldErrors>({});
  const [editFormError, setEditFormError] = useState("");
  const [resultsErrors, setResultsErrors] = useState<FieldErrors>({});
  const [resultsFormError, setResultsFormError] = useState("");
  const [form, setForm] = useState({
    courseId: "",
    batchId: "",
    subjectId: "",
    title: "",
    topic: "",
    maxMarks: "",
    publishNow: false,
  });
  const [editForm, setEditForm] = useState({
    courseId: "",
    batchId: "",
    subjectId: "",
    title: "",
    topic: "",
    maxMarks: "",
  });

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
    if (user && !isAdminOrTeacher) router.replace("/app/results");
  }, [user, loading, router, isAdminOrTeacher]);

  const load = () => api.getExams().then(setExams).catch(console.error);

  useEffect(() => {
    if (user && isAdminOrTeacher) {
      load();
      api.getCourses().then(setCourses).catch(console.error);
      api.getBatches().then(setBatches).catch(console.error);
    }
  }, [user, isAdminOrTeacher]);

  const batchesForCourse = (courseId: string) =>
    courseId ? batches.filter((b) => String(b.courseId) === courseId) : batches;

  const loadSubjectsForBatch = async (batchId: string) => {
    if (!batchId) {
      setSubjects([]);
      return;
    }
    const batch = batches.find((b) => String(b.id) === batchId);
    if (!batch) return;
    const rows = await api.getSubjects(batch.courseId);
    setSubjects(rows);
  };

  useEffect(() => {
    if (createOpen || editOpen) {
      const batchId = createOpen ? form.batchId : editForm.batchId;
      loadSubjectsForBatch(batchId).catch(console.error);
    }
  }, [form.batchId, editForm.batchId, createOpen, editOpen, batches]);

  const openCreateModal = () => {
    setCreateErrors({});
    setCreateFormError("");
    setForm({ courseId: "", batchId: "", subjectId: "", title: "", topic: "", maxMarks: "", publishNow: false });
    setCreateOpen(true);
  };

  const openEditModal = async (exam: Exam) => {
    setSelectedExam(exam);
    setEditErrors({});
    setEditFormError("");
    const batch = batches.find((b) => b.id === exam.batchId);
    setEditForm({
      courseId: batch ? String(batch.courseId) : "",
      batchId: String(exam.batchId),
      subjectId: exam.subjectId ? String(exam.subjectId) : "",
      title: exam.title,
      topic: exam.topic || "",
      maxMarks: exam.maxMarks != null ? String(exam.maxMarks) : "",
    });
    if (batch) {
      try {
        const rows = await api.getSubjects(batch.courseId);
        setSubjects(rows);
      } catch {
        setSubjects([]);
      }
    }
    setEditOpen(true);
  };

  const handleCreate = async () => {
    const clientErrors = validateCreateExam(form);
    setCreateErrors(clientErrors);
    setCreateFormError("");
    if (hasFieldErrors(clientErrors)) return;

    setSubmitting(true);
    try {
      const created = await api.createExam({
        batchId: Number(form.batchId),
        subjectId: form.subjectId ? Number(form.subjectId) : null,
        title: form.title.trim(),
        topic: form.topic.trim() || null,
        maxMarks: Number(form.maxMarks),
        status: form.publishNow ? "PUBLISHED" : "DRAFT",
      });
      if (form.publishNow && created.status !== "PUBLISHED") {
        await api.publishExam(created.id);
      }
      setCreateOpen(false);
      setForm({ courseId: "", batchId: "", subjectId: "", title: "", topic: "", maxMarks: "", publishNow: false });
      load();
    } catch (err) {
      setCreateErrors(mergeFieldErrors({}, getApiFieldErrors(err)));
      setCreateFormError(getApiErrorMessage(err, "Failed to create test"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async () => {
    if (!selectedExam) return;
    const clientErrors = validateCreateExam(editForm);
    setEditErrors(clientErrors);
    setEditFormError("");
    if (hasFieldErrors(clientErrors)) return;

    setSubmitting(true);
    try {
      await api.updateExam(selectedExam.id, {
        batchId: Number(editForm.batchId),
        subjectId: editForm.subjectId ? Number(editForm.subjectId) : null,
        title: editForm.title.trim(),
        topic: editForm.topic.trim() || null,
        maxMarks: Number(editForm.maxMarks),
        status: selectedExam.status,
      });
      setEditOpen(false);
      load();
    } catch (err) {
      setEditErrors(mergeFieldErrors({}, getApiFieldErrors(err)));
      setEditFormError(getApiErrorMessage(err, "Failed to update test"));
    } finally {
      setSubmitting(false);
    }
  };

  const openResults = async (exam: Exam) => {
    setSelectedExam(exam);
    setResultsErrors({});
    setResultsFormError("");
    setResultsOpen(true);
    try {
      const batchStudents = await api.getStudents(0, undefined, exam.batchId);
      setStudents(batchStudents.content);
      const existing = await api.getExamResults(exam.id);
      const map: Record<number, string> = {};
      const sheetMap: Record<number, string> = {};
      existing.forEach((r) => {
        if (r.marksObtained != null) map[r.studentId] = String(r.marksObtained);
        if (r.answerSheetUrl) sheetMap[r.studentId] = r.answerSheetUrl;
      });
      setResultRows(map);
      setAnswerSheetRows(sheetMap);
    } catch (err) {
      setResultsFormError(getApiErrorMessage(err, "Could not load students for this test"));
    }
  };

  const handlePublish = async (exam: Exam) => {
    try {
      await api.publishExam(exam.id);
      load();
      notify.success("Test published");
    } catch (err) {
      notify.error("Failed to publish test", getApiErrorMessage(err, "Failed to publish test"));
    }
  };

  const handleDelete = async (exam: Exam) => {
    const ok = await confirm({
      title: "Delete test?",
      description: `"${exam.title}" and all uploaded marks will be removed permanently.`,
      confirmLabel: "Delete",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await api.deleteExam(exam.id);
      load();
      notify.success("Test deleted");
    } catch (err) {
      notify.error("Failed to delete test", getApiErrorMessage(err, "Failed to delete test"));
    }
  };

  const handleSaveResults = async () => {
    if (!selectedExam) return;

    const { errors, formError } = validateResults(students, resultRows, selectedExam.maxMarks);
    setResultsErrors(errors);
    setResultsFormError(formError || "");
    if (formError || hasFieldErrors(errors)) return;

    setSubmitting(true);
    try {
      const results = students
        .filter((s) => resultRows[s.id] && resultRows[s.id].trim() !== "")
        .map((s) => ({
          studentId: s.id,
          marksObtained: Number(resultRows[s.id]),
          answerSheetUrl: answerSheetRows[s.id]?.trim() || null,
        }));
      const saved = await api.saveExamResults(selectedExam.id, results);
      const links = saved
        .filter((r) => r.publicReportToken)
        .map((r) => publicReportShareUrl(r.publicReportToken!, r.publicReportUrl))
        .join("\n");
      setResultsOpen(false);
      load();
      if (links) {
        notify.success(
          "Results saved",
          `Parent links sent via SMS/WhatsApp when enabled.\n\n${links}`
        );
      } else {
        notify.success("Results saved");
      }
    } catch (err) {
      setResultsErrors(mergeFieldErrors({}, getApiFieldErrors(err)));
      setResultsFormError(getApiErrorMessage(err, "Failed to save results"));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user || !isAdminOrTeacher) return <AuthLoadingScreen />;

  return (
    <DashboardLayout title="Tests & Results">
      <PageHeader
        iconKey="tests"
        title="Tests & Results"
        description="Create tests and upload marks — visible to students and parents"
        action={
          <Button onClick={openCreateModal}>
            <Plus className="mr-2 h-4 w-4" />
            New Test
          </Button>
        }
      />

      <Table
        headers={["Title", "Course", "Subject", "Topic", "Batch", "Max Marks", "Results", "Status", "Actions"]}
        isEmpty={exams.length === 0}
        emptyMessage="No tests created yet"
      >
        {exams.map((exam) => {
          const batch = batches.find((b) => b.id === exam.batchId);
          const courseName =
            batch?.courseName ??
            courses.find((c) => c.id === batch?.courseId)?.name ??
            "—";
          return (
          <TableRow key={exam.id}>
            <TableCell className="font-medium">{exam.title}</TableCell>
            <TableCell>{courseName}</TableCell>
            <TableCell>{exam.subjectName || "—"}</TableCell>
            <TableCell>{exam.topic || "—"}</TableCell>
            <TableCell>{exam.batchName || "—"}</TableCell>
            <TableCell>{exam.maxMarks ?? "—"}</TableCell>
            <TableCell>{exam.resultCount ?? 0}</TableCell>
            <TableCell>
              <Badge variant={exam.status === "PUBLISHED" ? "success" : "default"}>
                {exam.status}
              </Badge>
            </TableCell>
            <TableCell>
              <div className="flex flex-nowrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => openEditModal(exam)}
                  className={tableActionClass("primary")}
                  title="Edit test"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                {exam.status === "DRAFT" && (
                  <button
                    type="button"
                    onClick={() => handlePublish(exam)}
                    className={tableActionClass("primary")}
                    title="Publish test"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openResults(exam)}
                  className={tableActionClass("primary")}
                  title="Upload marks"
                >
                  <ClipboardList className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(exam)}
                  className={tableActionClass("danger")}
                  title="Delete test"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </TableCell>
          </TableRow>
          );
        })}
      </Table>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Test"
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
          <FormAlert message={createFormError} />
          <Select
            label="Course *"
            value={form.courseId}
            onChange={(v) => setForm({ ...form, courseId: v, batchId: "", subjectId: "" })}
            options={courses.map((c) => ({ value: String(c.id), label: c.name }))}
            placeholder="Select course"
            error={createErrors.courseId}
          />
          <Select
            label="Batch *"
            value={form.batchId}
            onChange={(v) => setForm({ ...form, batchId: v, subjectId: "" })}
            options={batchesForCourse(form.courseId).map((b) => ({ value: String(b.id), label: b.name }))}
            placeholder={form.courseId ? "Select batch" : "Select course first"}
            error={createErrors.batchId}
          />
          <Select
            label="Subject"
            value={form.subjectId}
            onChange={(v) => setForm({ ...form, subjectId: v })}
            options={subjects.map((s) => ({ value: String(s.id), label: s.name }))}
            placeholder={form.batchId ? "Select subject" : "Select batch first"}
          />
          <Input
            label="Test Title *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            error={createErrors.title}
          />
          <Input
            label="Topic (for analytics)"
            value={form.topic}
            onChange={(e) => setForm({ ...form, topic: e.target.value })}
            placeholder="Thermodynamics"
          />
          <Input
            label="Max Marks *"
            type="number"
            min="1"
            value={form.maxMarks}
            onChange={(e) => setForm({ ...form, maxMarks: e.target.value })}
            error={createErrors.maxMarks}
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

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={`Edit Test — ${selectedExam?.title ?? ""}`}
        footer={
          <ModalFooter
            onCancel={() => setEditOpen(false)}
            onSubmit={handleEdit}
            loading={submitting}
            submitLabel="Save Changes"
          />
        }
      >
        <div className="space-y-4">
          <FormAlert message={editFormError} />
          <Select
            label="Course *"
            value={editForm.courseId}
            onChange={(v) => setEditForm({ ...editForm, courseId: v, batchId: "", subjectId: "" })}
            options={courses.map((c) => ({ value: String(c.id), label: c.name }))}
            placeholder="Select course"
          />
          <Select
            label="Batch *"
            value={editForm.batchId}
            onChange={(v) => setEditForm({ ...editForm, batchId: v, subjectId: "" })}
            options={batchesForCourse(editForm.courseId).map((b) => ({ value: String(b.id), label: b.name }))}
            placeholder={editForm.courseId ? "Select batch" : "Select course first"}
            error={editErrors.batchId}
          />
          <Select
            label="Subject"
            value={editForm.subjectId}
            onChange={(v) => setEditForm({ ...editForm, subjectId: v })}
            options={subjects.map((s) => ({ value: String(s.id), label: s.name }))}
            placeholder={editForm.batchId ? "Select subject" : "Select batch first"}
          />
          <Input
            label="Test Title *"
            value={editForm.title}
            onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
            error={editErrors.title}
          />
          <Input
            label="Topic (for analytics)"
            value={editForm.topic}
            onChange={(e) => setEditForm({ ...editForm, topic: e.target.value })}
          />
          <Input
            label="Max Marks *"
            type="number"
            min="1"
            value={editForm.maxMarks}
            onChange={(e) => setEditForm({ ...editForm, maxMarks: e.target.value })}
            error={editErrors.maxMarks}
          />
        </div>
      </Modal>

      <Modal
        open={resultsOpen}
        onClose={() => setResultsOpen(false)}
        title={`Upload Marks — ${selectedExam?.title ?? ""}`}
        footer={
          <ModalFooter
            onCancel={() => setResultsOpen(false)}
            onSubmit={handleSaveResults}
            loading={submitting}
            submitLabel="Save Results"
          />
        }
      >
        <div className="max-h-80 space-y-3 overflow-y-auto">
          <FormAlert message={resultsFormError} />
          {students.length === 0 ? (
            <p className="text-sm text-muted-foreground">No students found in this batch.</p>
          ) : (
            students.map((s) => (
              <div key={s.id} className="space-y-2 rounded-lg border border-border p-3">
                <p className="text-sm font-medium">{s.name}</p>
                <Input
                  type="number"
                  label="Marks"
                  min="0"
                  max={selectedExam?.maxMarks ?? undefined}
                  value={resultRows[s.id] || ""}
                  onChange={(e) => setResultRows({ ...resultRows, [s.id]: e.target.value })}
                  placeholder={` / ${selectedExam?.maxMarks ?? "?"}`}
                  error={resultsErrors[`student-${s.id}`]}
                />
                <Input
                  label="Answer sheet image URL (optional)"
                  value={answerSheetRows[s.id] || ""}
                  onChange={(e) => setAnswerSheetRows({ ...answerSheetRows, [s.id]: e.target.value })}
                  placeholder="https://.../answersheet.jpg"
                />
              </div>
            ))
          )}
        </div>
      </Modal>
    </DashboardLayout>
  );
}
