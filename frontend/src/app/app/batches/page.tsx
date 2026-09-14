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
import { api } from "@/services/api";
import { fromTimeInputValue, toTimeInputValue, validateClassTimeRange } from "@/lib/time-format";
import type { Batch, BatchSubjectTeacher, Course, Student, Subject, Teacher } from "@/types";
import { Pencil, Plus, Trash2, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function BatchesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { confirm } = useConfirm();
  const notify = useNotify();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [assignModal, setAssignModal] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([]);
  const [editing, setEditing] = useState<Batch | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [courseSubjects, setCourseSubjects] = useState<Subject[]>([]);
  const [subjectTeachers, setSubjectTeachers] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    name: "",
    courseId: "",
    startDate: "",
    endDate: "",
    classStartTime: "",
    classEndTime: "",
  });

  const formatSubjectTeachers = (batch: Batch) => {
    const rows = batch.subjectTeachers?.filter((row) => row.teacherName) ?? [];
    if (rows.length === 0) return "—";
    return rows
      .map((row) => `${row.subjectName ?? "Subject"}: ${row.teacherName}`)
      .join(" · ");
  };

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  const load = () => {
    api.getBatches().then(setBatches).catch(console.error);
    if (user?.role === "INSTITUTE_ADMIN") {
      api.getCourses().then(setCourses).catch(console.error);
      api.getTeachers(undefined, "ACTIVE").then(setTeachers).catch(console.error);
      api.getAllStudents().then(setStudents).catch(console.error);
    }
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  const loadSubjectsForCourse = async (
    courseId: string,
    existingAssignments?: BatchSubjectTeacher[]
  ) => {
    if (!courseId) {
      setCourseSubjects([]);
      setSubjectTeachers({});
      return;
    }
    const subjects = await api.getSubjects(Number(courseId));
    setCourseSubjects(subjects);
    const nextTeachers: Record<string, string> = {};
    for (const subject of subjects) {
      const match = existingAssignments?.find((row) => row.subjectId === subject.id);
      nextTeachers[String(subject.id)] = match?.teacherId ? String(match.teacherId) : "";
    }
    setSubjectTeachers(nextTeachers);
  };

  useEffect(() => {
    if (!modalOpen || !form.courseId) {
      if (!modalOpen) {
        setCourseSubjects([]);
        setSubjectTeachers({});
      }
      return;
    }
    loadSubjectsForCourse(form.courseId, editing?.subjectTeachers).catch(console.error);
  }, [modalOpen, form.courseId, editing?.id]);

  const openCreate = () => {
    const now = new Date();
    const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
    setEditing(null);
    setCourseSubjects([]);
    setSubjectTeachers({});
    setForm({
      name: "",
      courseId: "",
      startDate: monthStart,
      endDate: "",
      classStartTime: "",
      classEndTime: "",
    });
    setModalOpen(true);
  };

  const openEdit = async (b: Batch) => {
    setEditing(b);
    setForm({
      name: b.name,
      courseId: String(b.courseId),
      startDate: b.startDate || "",
      endDate: b.endDate || "",
      classStartTime: toTimeInputValue(b.classStartTime),
      classEndTime: toTimeInputValue(b.classEndTime),
    });
    setModalOpen(true);
    try {
      await loadSubjectsForCourse(String(b.courseId), b.subjectTeachers);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async () => {
    const timeError = validateClassTimeRange(form.classStartTime, form.classEndTime);
    if (timeError) {
      notify.error("Invalid class times", timeError);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        courseId: Number(form.courseId),
        startDate: form.startDate || null,
        endDate: form.endDate || null,
        classStartTime: fromTimeInputValue(form.classStartTime) || null,
        classEndTime: fromTimeInputValue(form.classEndTime) || null,
        subjectTeachers: courseSubjects.map((subject) => ({
          subjectId: subject.id,
          teacherId: subjectTeachers[String(subject.id)]
            ? Number(subjectTeachers[String(subject.id)])
            : null,
        })),
      };
      if (editing) await api.updateBatch(editing.id, payload);
      else await api.createBatch(payload);
      setModalOpen(false);
      load();
    } catch (err) {
      notify.error("Failed to save batch", err instanceof Error ? err.message : "Failed");
    } finally {
      setSubmitting(false);
    }
  };

  const activeStudents = students.filter((s) => s.status === "ACTIVE");

  const isEnrolledInBatch = (student: Student, batchId: number) =>
    student.status === "ACTIVE" &&
    (student.enrolledBatchIds?.includes(batchId) ?? student.batchId === batchId);

  const openAssign = (batch: Batch) => {
    setSelectedBatch(batch);
    setSelectedStudentIds(activeStudents.filter((s) => isEnrolledInBatch(s, batch.id)).map((s) => s.id));
    setAssignModal(true);
  };

  const handleAssign = async () => {
    if (!selectedBatch) return;
    setSubmitting(true);
    try {
      await api.assignStudentsToBatch(selectedBatch.id, selectedStudentIds);
      setAssignModal(false);
      load();
    } catch (err) {
      notify.error("Failed to assign students", err instanceof Error ? err.message : "Failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivateBatch = async (batch: Batch) => {
    const ok = await confirm({
      title: "Deactivate batch?",
      description: `"${batch.name}" will be hidden from active lists. Student enrollments are kept.`,
      confirmLabel: "Deactivate",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await api.deleteBatch(batch.id);
      load();
      notify.success("Batch deactivated");
    } catch (err) {
      notify.error("Failed to deactivate batch", err instanceof Error ? err.message : "Failed");
    }
  };

  const toggleStudent = (id: number) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  if (loading || !user) return <AuthLoadingScreen />;

  const isAdmin = user.role === "INSTITUTE_ADMIN";

  return (
    <DashboardLayout title={isAdmin ? "Batches" : "My Batches"}>
      <PageHeader
        iconKey="batches"
        title={isAdmin ? "Batches" : "My Batches"}
        description={isAdmin ? "Manage class batches" : "Batches assigned to you"}
        action={
          isAdmin ? (
            <Button onClick={openCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Add Batch
            </Button>
          ) : undefined
        }
      />

      <Table
        headers={
          isAdmin
            ? ["Name", "Course", "Subject teachers", "Students", "Actions"]
            : ["Name", "Course", "Students"]
        }
        isEmpty={batches.length === 0}
      >
        {batches.map((b) => (
          <TableRow key={b.id}>
            <TableCell className="font-medium">{b.name}</TableCell>
            <TableCell>{b.courseName || "—"}</TableCell>
            {isAdmin && (
              <TableCell className="max-w-xs">
                <span className="block truncate" title={formatSubjectTeachers(b)}>
                  {formatSubjectTeachers(b)}
                </span>
              </TableCell>
            )}
            <TableCell>{b.studentCount}</TableCell>
            {isAdmin && (
              <TableCell>
                <div className="flex gap-1">
                  <button
                    onClick={() => openAssign(b)}
                    className={tableActionClass("primary")}
                    title="Assign students"
                  >
                    <UserPlus className="h-4 w-4" />
                  </button>
                  <button onClick={() => openEdit(b)} className={tableActionClass("primary")} title="Edit batch">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDeactivateBatch(b)}
                    className={tableActionClass("danger")}
                    title="Deactivate batch"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </TableCell>
            )}
          </TableRow>
        ))}
      </Table>

      {isAdmin && (
        <>
          <Modal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            title={editing ? "Edit Batch" : "Add Batch"}
            footer={
              <ModalFooter
                onCancel={() => setModalOpen(false)}
                onSubmit={handleSubmit}
                loading={submitting}
              />
            }
          >
            <div className="space-y-4">
              <Input
                label="Batch Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Morning Batch — 12th Science"
              />
              <Select
                label="Course"
                value={form.courseId}
                onChange={(v) => setForm({ ...form, courseId: v })}
                options={courses.map((c) => ({ value: String(c.id), label: c.name }))}
              />
              {form.courseId && (
                <div className="space-y-3 rounded-lg border border-border bg-muted/20 p-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">Subject teachers</p>
                    <p className="text-xs text-muted-foreground">
                      Assign a teacher for each subject in the selected course.
                    </p>
                  </div>
                  {courseSubjects.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No subjects found for this course. Add subjects under Courses first.
                    </p>
                  ) : (
                    courseSubjects.map((subject) => (
                      <Select
                        key={subject.id}
                        label={subject.name}
                        value={subjectTeachers[String(subject.id)] || ""}
                        onChange={(v) =>
                          setSubjectTeachers((prev) => ({ ...prev, [String(subject.id)]: v }))
                        }
                        options={teachers.map((t) => ({ value: String(t.id), label: t.name }))}
                        placeholder="Select teacher"
                      />
                    ))
                  )}
                </div>
              )}
              <Input
                label="Start Date"
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              />
              <Input
                label="End Date"
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              />
              <Input
                label="Class Start Time"
                type="time"
                value={form.classStartTime}
                onChange={(e) => setForm({ ...form, classStartTime: e.target.value })}
              />
              <Input
                label="Class End Time"
                type="time"
                value={form.classEndTime}
                min={form.classStartTime || undefined}
                onChange={(e) => setForm({ ...form, classEndTime: e.target.value })}
              />
            </div>
          </Modal>

          <Modal
            open={assignModal}
            onClose={() => setAssignModal(false)}
            title={`Assign Students — ${selectedBatch?.name}`}
            footer={
              <ModalFooter
                onCancel={() => setAssignModal(false)}
                onSubmit={handleAssign}
                loading={submitting}
                submitLabel="Assign"
              />
            }
          >
            <p className="mb-3 text-sm text-muted-foreground">
              Select students for this batch. A student can attend multiple batches in the same
              institute — for example, morning Chemistry and afternoon Physics.
            </p>
            <div className="max-h-64 space-y-2 overflow-y-auto">
              {activeStudents.map((s) => {
                const inThisBatch = selectedBatch ? isEnrolledInBatch(s, selectedBatch.id) : false;
                const otherBatchNames = (s.enrolledBatchIds ?? (s.batchId ? [s.batchId] : []))
                  .filter((id) => id !== selectedBatch?.id)
                  .map((id) => batches.find((b) => b.id === id)?.name)
                  .filter(Boolean);
                return (
                <label
                  key={s.id}
                  className="flex items-center gap-3 rounded-md border border-border bg-card px-3 py-2 hover:bg-accent/50"
                >
                  <input
                    type="checkbox"
                    checked={selectedStudentIds.includes(s.id)}
                    onChange={() => toggleStudent(s.id)}
                  />
                  <span className="text-sm">{s.name}</span>
                  {inThisBatch && (
                    <span className="text-xs text-emerald-700">(already in this batch)</span>
                  )}
                  {!inThisBatch && otherBatchNames.length > 0 && (
                    <span className="text-xs text-muted-foreground">
                      (also in {otherBatchNames.join(", ")})
                    </span>
                  )}
                </label>
              );
              })}
              {activeStudents.length === 0 && (
                <p className="text-sm text-muted-foreground">No active students yet. Add or reactivate students first.</p>
              )}
            </div>
          </Modal>
        </>
      )}
    </DashboardLayout>
  );
}
