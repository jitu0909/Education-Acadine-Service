"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { Input } from "@/components/ui/Input";
import { Modal, ModalFooter } from "@/components/ui/Modal";
import { PageHeader, Table, TableCell, TableRow, TableActions, tableActionClass } from "@/components/ui/Table";
import { useConfirm } from "@/hooks/useConfirm";
import { useNotify } from "@/hooks/useNotify";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { api } from "@/services/api";
import type { Course, Subject } from "@/types";
import { cn } from "@/lib/utils";
import { BookOpen, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

export default function CoursesPage() {
  const { user, loading } = useRequireAuth(["INSTITUTE_ADMIN"]);
  const { confirm } = useConfirm();
  const notify = useNotify();
  const [courses, setCourses] = useState<Course[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [courseModal, setCourseModal] = useState(false);
  const [subjectModal, setSubjectModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [courseFormMessage, setCourseFormMessage] = useState("");
  const [subjectFormMessage, setSubjectFormMessage] = useState("");
  const [courseForm, setCourseForm] = useState({ name: "", description: "" });
  const [subjectForm, setSubjectForm] = useState({ name: "", description: "" });

  const loadSubjects = (courseId: number) => {
    api.getSubjects(courseId).then(setSubjects).catch(console.error);
  };

  const openSubjects = (course: Course) => {
    setSelectedCourse(course);
    loadSubjects(course.id);
  };

  const openAddSubject = () => {
    const course = selectedCourse ?? courses[0];
    if (!course) return;
    if (!selectedCourse) setSelectedCourse(course);
    setEditingSubject(null);
    setSubjectFormMessage("");
    setSubjectForm({ name: "", description: "" });
    setSubjectModal(true);
  };

  useEffect(() => {
    if (!user) return;
    api.getCourses()
      .then((data) => {
        setCourses(data);
        if (data.length === 0) {
          setSelectedCourse(null);
          setSubjects([]);
          return;
        }
        setSelectedCourse((prev) => {
          const active =
            prev && data.some((course) => course.id === prev.id)
              ? data.find((course) => course.id === prev.id)!
              : data[0];
          loadSubjects(active.id);
          return active;
        });
      })
      .catch(console.error);
  }, [user]);

  const load = () => {
    api.getCourses()
      .then((data) => {
        setCourses(data);
        if (data.length === 0) {
          setSelectedCourse(null);
          setSubjects([]);
          return;
        }
        setSelectedCourse((prev) => {
          const active =
            prev && data.some((course) => course.id === prev.id)
              ? data.find((course) => course.id === prev.id)!
              : data[0];
          loadSubjects(active.id);
          return active;
        });
      })
      .catch(console.error);
  };

  const handleCourseSubmit = async () => {
    if (!courseForm.name.trim()) {
      setCourseFormMessage("Course name is required");
      return;
    }
    setCourseFormMessage("");
    setSubmitting(true);
    try {
      if (editingCourse) await api.updateCourse(editingCourse.id, courseForm);
      else await api.createCourse(courseForm);
      setCourseModal(false);
      load();
    } catch (err) {
      setCourseFormMessage(err instanceof Error ? err.message : "Failed to save course");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubjectSubmit = async () => {
    const course = selectedCourse ?? courses[0];
    if (!course) return;
    if (!subjectForm.name.trim()) {
      setSubjectFormMessage("Subject name is required");
      return;
    }
    setSubjectFormMessage("");
    setSubmitting(true);
    try {
      if (editingSubject) {
        await api.updateSubject(editingSubject.id, subjectForm);
      } else {
        await api.createSubject(course.id, subjectForm);
      }
      setSubjectModal(false);
      setSelectedCourse(course);
      loadSubjects(course.id);
      load();
    } catch (err) {
      setSubjectFormMessage(err instanceof Error ? err.message : "Failed to save subject");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivateCourse = async (course: Course) => {
    const ok = await confirm({
      title: "Deactivate course?",
      description: `"${course.name}" and all ${course.subjectCount} subject(s) under it will be deactivated.`,
      confirmLabel: "Deactivate",
      tone: "danger",
    });
    if (!ok) return;
    await api.deleteCourse(course.id);
    load();
    notify.success("Course deactivated");
  };

  const handleDeactivateSubject = async (subject: Subject) => {
    const ok = await confirm({
      title: "Deactivate subject?",
      description: `"${subject.name}" will be hidden from active lists.`,
      confirmLabel: "Deactivate",
      tone: "danger",
    });
    if (!ok) return;
    await api.deleteSubject(subject.id);
    if (selectedCourse) loadSubjects(selectedCourse.id);
    load();
    notify.success("Subject deactivated");
  };

  if (loading || !user) return <AuthLoadingScreen />;

  const activeCourse = selectedCourse ?? courses[0] ?? null;

  return (
    <DashboardLayout title="Courses">
      <PageHeader
        iconKey="courses"
        title="Courses & Subjects"
        description="Set up your program structure before creating batches"
      />

      <div className="mb-4 rounded-xl border border-sky-100 bg-sky-50/60 p-4 text-sm text-muted-foreground">
        <p className="font-semibold text-foreground">How courses, subjects, and batches work</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>Create a <strong>course</strong> for your program (e.g. 12th Science).</li>
          <li>Add <strong>subjects</strong> under that course (Physics, Chemistry, Maths).</li>
          <li>Create a <strong>batch</strong> from Batches using the course, then assign a teacher and students.</li>
        </ol>
        <p className="mt-2 text-xs">
          Subjects always belong to a course. Batches run one course with one main teacher and a schedule.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="section-title mb-0">Courses</div>
            <Button
              size="sm"
              onClick={() => {
                setEditingCourse(null);
                setCourseFormMessage("");
                setCourseForm({ name: "", description: "" });
                setCourseModal(true);
              }}
            >
              <Plus className="mr-1 h-3 w-3" />
              Add Course
            </Button>
          </div>
          <p className="mb-3 text-xs text-muted-foreground">
            Click a course row to manage its subjects on the right.
          </p>
          <Table headers={["Name", "Description", "Subjects", "Actions"]} isEmpty={courses.length === 0}>
            {courses.map((c) => (
              <TableRow
                key={c.id}
                className={cn(
                  "cursor-pointer",
                  selectedCourse?.id === c.id && "bg-sky-100/70 ring-1 ring-inset ring-sky-200"
                )}
                onClick={() => openSubjects(c)}
              >
                <TableCell className="font-medium">{c.name}</TableCell>
                <TableCell className="max-w-[200px] truncate">{c.description || "—"}</TableCell>
                <TableCell>{c.subjectCount}</TableCell>
                <TableCell>
                  <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                    <button onClick={() => openSubjects(c)} className={tableActionClass("primary")} title="Manage subjects">
                      <BookOpen className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => { setEditingCourse(c); setCourseFormMessage(""); setCourseForm({ name: c.name, description: c.description || "" }); setCourseModal(true); }}
                      className={tableActionClass("primary")}
                      title="Edit course"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeactivateCourse(c)}
                      className={tableActionClass("danger")}
                      title="Deactivate course"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </Table>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="section-title mb-0 flex-1">
              {activeCourse ? `Subjects — ${activeCourse.name}` : "Subjects"}
            </div>
            {activeCourse && (
              <Button size="sm" onClick={openAddSubject}>
                <Plus className="mr-1 h-3 w-3" />
                Add Subject
              </Button>
            )}
          </div>
          {!activeCourse && (
            <p className="mb-3 text-xs text-muted-foreground">
              Add a course first, then add subjects under it.
            </p>
          )}
          {activeCourse && (
            <p className="mb-3 text-xs text-muted-foreground">
              Adding subjects for <strong>{activeCourse.name}</strong>. Click another course row to switch.
            </p>
          )}
          <Table headers={["Name", "Description", "Actions"]} isEmpty={!activeCourse || subjects.length === 0}
            emptyMessage={activeCourse ? "No subjects yet — click Add Subject above" : "Select a course to view subjects"}>
            {subjects.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium">{s.name}</TableCell>
                <TableCell className="max-w-[200px] truncate">{s.description || "—"}</TableCell>
                <TableCell>
                  <TableActions>
                    <button
                      onClick={() => { setEditingSubject(s); setSubjectFormMessage(""); setSubjectForm({ name: s.name, description: s.description || "" }); setSubjectModal(true); }}
                      className={tableActionClass("primary")}
                      title="Edit subject"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeactivateSubject(s)}
                      className={tableActionClass("danger")}
                      title="Deactivate subject"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </TableActions>
                </TableCell>
              </TableRow>
            ))}
          </Table>
        </div>
      </div>

      <Modal open={courseModal} onClose={() => setCourseModal(false)} title={editingCourse ? "Edit Course" : "Add Course"}
        footer={<ModalFooter onCancel={() => setCourseModal(false)} onSubmit={handleCourseSubmit} loading={submitting} />}>
        <div className="space-y-4">
          <FormAlert message={courseFormMessage} />
          <Input label="Course Name *" value={courseForm.name} onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })} />
          <Input label="Description" value={courseForm.description} onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })} />
        </div>
      </Modal>

      <Modal open={subjectModal} onClose={() => setSubjectModal(false)} title={editingSubject ? "Edit Subject" : "Add Subject"}
        footer={<ModalFooter onCancel={() => setSubjectModal(false)} onSubmit={handleSubjectSubmit} loading={submitting} />}>
        <div className="space-y-4">
          <FormAlert message={subjectFormMessage} />
          <Input label="Subject Name *" value={subjectForm.name} onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })} />
          <Input label="Description" value={subjectForm.description} onChange={(e) => setSubjectForm({ ...subjectForm, description: e.target.value })} />
        </div>
      </Modal>
    </DashboardLayout>
  );
}
