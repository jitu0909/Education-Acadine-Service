"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal, ModalFooter } from "@/components/ui/Modal";
import { PageHeader, Table, TableCell, TableRow, TableActions, tableActionClass } from "@/components/ui/Table";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { api } from "@/services/api";
import type { Course, Subject } from "@/types";
import { BookOpen, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

export default function CoursesPage() {
  const { user, loading } = useRequireAuth(["INSTITUTE_ADMIN"]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [courseModal, setCourseModal] = useState(false);
  const [subjectModal, setSubjectModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [courseForm, setCourseForm] = useState({ name: "", description: "" });
  const [subjectForm, setSubjectForm] = useState({ name: "", description: "" });

  const load = () => api.getCourses().then(setCourses).catch(console.error);
  useEffect(() => { if (user) load(); }, [user]);

  const loadSubjects = (courseId: number) => {
    api.getSubjects(courseId).then(setSubjects).catch(console.error);
  };

  const openSubjects = (course: Course) => {
    setSelectedCourse(course);
    loadSubjects(course.id);
  };

  const handleCourseSubmit = async () => {
    setSubmitting(true);
    try {
      if (editingCourse) await api.updateCourse(editingCourse.id, courseForm);
      else await api.createCourse(courseForm);
      setCourseModal(false);
      load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubjectSubmit = async () => {
    if (!selectedCourse) return;
    setSubmitting(true);
    try {
      if (editingSubject) {
        await api.updateSubject(editingSubject.id, subjectForm);
      } else {
        await api.createSubject(selectedCourse.id, subjectForm);
      }
      setSubjectModal(false);
      loadSubjects(selectedCourse.id);
      load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) return <AuthLoadingScreen />;

  return (
    <DashboardLayout title="Courses">
      <PageHeader
        iconKey="courses"
        title="Courses & Subjects"
        description="Courses group subjects; batches are created from a course and enroll students"
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <div className="section-title">Courses</div>
          <p className="mb-3 text-xs text-muted-foreground">
            A course is the top-level program (e.g. 12th Science). Subjects belong to a course, and
            batches run a course for a specific teacher and schedule.
          </p>
          <Table headers={["Name", "Description", "Subjects", "Actions"]} isEmpty={courses.length === 0}>
            {courses.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">{c.name}</TableCell>
                <TableCell className="max-w-[200px] truncate">{c.description || "—"}</TableCell>
                <TableCell>{c.subjectCount}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <button onClick={() => openSubjects(c)} className={tableActionClass("primary")} title="View subjects">
                      <BookOpen className="h-4 w-4" />
                    </button>
                    <button onClick={() => { setEditingCourse(c); setCourseForm({ name: c.name, description: c.description || "" }); setCourseModal(true); }} className={tableActionClass("primary")}>
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={async () => {
                        if (
                          confirm(
                            `Deactivate course "${c.name}"? All subjects under this course will also be deactivated.`
                          )
                        ) {
                          await api.deleteCourse(c.id);
                          load();
                        }
                      }}
                      className={tableActionClass("danger")}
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
              {selectedCourse ? `Subjects — ${selectedCourse.name}` : "Subjects"}
            </div>
            {selectedCourse && (
              <Button size="sm" onClick={() => { setEditingSubject(null); setSubjectForm({ name: "", description: "" }); setSubjectModal(true); }}>
                <Plus className="mr-1 h-3 w-3" />Add Subject
              </Button>
            )}
          </div>
          <Table headers={["Name", "Actions"]} isEmpty={!selectedCourse || subjects.length === 0}
            emptyMessage={selectedCourse ? "No subjects yet" : "Select a course to view subjects"}>
            {subjects.map((s) => (
              <TableRow key={s.id}>
                <TableCell>{s.name}</TableCell>
                <TableCell>
                  <TableActions>
                    <button onClick={() => { setEditingSubject(s); setSubjectForm({ name: s.name, description: s.description || "" }); setSubjectModal(true); }} className={tableActionClass("primary")}>
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={async () => { if (confirm("Deactivate?")) { await api.deleteSubject(s.id); if (selectedCourse) loadSubjects(selectedCourse.id); load(); } }} className={tableActionClass("danger")}>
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
          <Input label="Course Name" value={courseForm.name} onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })} />
          <Input label="Description" value={courseForm.description} onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })} />
        </div>
      </Modal>

      <Modal open={subjectModal} onClose={() => setSubjectModal(false)} title={editingSubject ? "Edit Subject" : "Add Subject"}
        footer={<ModalFooter onCancel={() => setSubjectModal(false)} onSubmit={handleSubjectSubmit} loading={submitting} />}>
        <div className="space-y-4">
          <Input label="Subject Name" value={subjectForm.name} onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })} />
          <Input label="Description" value={subjectForm.description} onChange={(e) => setSubjectForm({ ...subjectForm, description: e.target.value })} />
        </div>
      </Modal>
    </DashboardLayout>
  );
}
