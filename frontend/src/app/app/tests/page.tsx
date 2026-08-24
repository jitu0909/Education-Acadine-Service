"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { Input } from "@/components/ui/Input";
import { Modal, ModalFooter, Select } from "@/components/ui/Modal";
import { Badge, PageHeader, Table, TableCell, TableRow } from "@/components/ui/Table";
import { useAuth } from "@/hooks/useAuth";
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
import type { Batch, Exam, Student } from "@/types";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

function validateCreateExam(form: {
  batchId: string;
  title: string;
  maxMarks: string;
}): FieldErrors {
  const errors: FieldErrors = {};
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
  const router = useRouter();
  const isAdminOrTeacher = user?.role === "INSTITUTE_ADMIN" || user?.role === "TEACHER";
  const [exams, setExams] = useState<Exam[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [resultsOpen, setResultsOpen] = useState(false);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [resultRows, setResultRows] = useState<Record<number, string>>({});
  const [answerSheetRows, setAnswerSheetRows] = useState<Record<number, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [createErrors, setCreateErrors] = useState<FieldErrors>({});
  const [createFormError, setCreateFormError] = useState("");
  const [resultsErrors, setResultsErrors] = useState<FieldErrors>({});
  const [resultsFormError, setResultsFormError] = useState("");
  const [form, setForm] = useState({
    batchId: "",
    title: "",
    topic: "",
    maxMarks: "",
    publishNow: false,
  });

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
    if (user && !isAdminOrTeacher) router.replace("/app/results");
  }, [user, loading, router, isAdminOrTeacher]);

  const load = () => api.getExams().then(setExams).catch(console.error);

  useEffect(() => {
    if (user && isAdminOrTeacher) {
      load();
      api.getBatches().then(setBatches).catch(console.error);
    }
  }, [user, isAdminOrTeacher]);

  const openCreateModal = () => {
    setCreateErrors({});
    setCreateFormError("");
    setCreateOpen(true);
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
        title: form.title.trim(),
        topic: form.topic.trim() || null,
        maxMarks: Number(form.maxMarks),
        status: form.publishNow ? "PUBLISHED" : "DRAFT",
      });
      if (form.publishNow && created.status !== "PUBLISHED") {
        await api.publishExam(created.id);
      }
      setCreateOpen(false);
      setForm({ batchId: "", title: "", topic: "", maxMarks: "", publishNow: false });
      load();
    } catch (err) {
      setCreateErrors(mergeFieldErrors({}, getApiFieldErrors(err)));
      setCreateFormError(getApiErrorMessage(err, "Failed to create test"));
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
        alert(`Results saved. Parent links sent via SMS/WhatsApp when enabled.\n\n${links}`);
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
        headers={["Title", "Topic", "Batch", "Max Marks", "Results", "Status", "Actions"]}
        isEmpty={exams.length === 0}
        emptyMessage="No tests created yet"
      >
        {exams.map((exam) => (
          <TableRow key={exam.id}>
            <TableCell className="font-medium">{exam.title}</TableCell>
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
              <div className="flex gap-2">
                {exam.status === "DRAFT" && (
                  <Button size="sm" variant="secondary" onClick={() => api.publishExam(exam.id).then(load)}>
                    Publish
                  </Button>
                )}
                <Button size="sm" onClick={() => openResults(exam)}>
                  Upload Marks
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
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
            label="Batch *"
            value={form.batchId}
            onChange={(v) => setForm({ ...form, batchId: v })}
            options={batches.map((b) => ({ value: String(b.id), label: b.name }))}
            placeholder="Select batch"
            error={createErrors.batchId}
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
