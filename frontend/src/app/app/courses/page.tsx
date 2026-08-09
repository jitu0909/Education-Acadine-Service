"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal, ModalFooter } from "@/components/ui/Modal";
import { PageHeader, Table, TableCell, TableRow } from "@/components/ui/Table";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/services/api";
import type { Course, Subject } from "@/types";
import { BookOpen, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function CoursesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [courseModal, setCourseModal] = useState(false);
  const [subjectModal, setSubjectModal] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [courseForm, setCourseForm] = useState({ name: "", description: "" });
  const [subjectForm, setSubjectForm] = useState({ name: "", description: "" });

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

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
      if (editing) await api.updateCourse(editing.id, courseForm);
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
      await api.createSubject(selectedCourse.id, subjectForm);
      setSubjectModal(false);
      loadSubjects(selectedCourse.id);
      load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) return null;

  return (
    <DashboardLayout title="Courses">
      <PageHeader
        title="Courses & Subjects"
        description="Manage courses and their subjects"
        action={
          <Button onClick={() => { setEditing(null); setCourseForm({ name: "", description: "" }); setCourseModal(true); }}>
            <Plus className="mr-2 h-4 w-4" />Add Course
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h3 className="mb-3 font-semibold text-slate-900">Courses</h3>
          <Table headers={["Name", "Subjects", "Actions"]} isEmpty={courses.length === 0}>
            {courses.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">{c.name}</TableCell>
                <TableCell>{c.subjectCount}</TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <button onClick={() => openSubjects(c)} className="text-blue-600 hover:text-blue-800" title="View subjects">
                      <BookOpen className="h-4 w-4" />
                    </button>
                    <button onClick={() => { setEditing(c); setCourseForm({ name: c.name, description: c.description || "" }); setCourseModal(true); }} className="text-slate-400 hover:text-blue-600">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={async () => { if (confirm("Deactivate?")) { await api.deleteCourse(c.id); load(); } }} className="text-slate-400 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </Table>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">
              {selectedCourse ? `Subjects — ${selectedCourse.name}` : "Subjects"}
            </h3>
            {selectedCourse && (
              <Button size="sm" onClick={() => { setSubjectForm({ name: "", description: "" }); setSubjectModal(true); }}>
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
                  <button onClick={async () => { if (confirm("Deactivate?")) { await api.deleteSubject(s.id); if (selectedCourse) loadSubjects(selectedCourse.id); load(); } }} className="text-slate-400 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </Table>
        </div>
      </div>

      <Modal open={courseModal} onClose={() => setCourseModal(false)} title={editing ? "Edit Course" : "Add Course"}
        footer={<ModalFooter onCancel={() => setCourseModal(false)} onSubmit={handleCourseSubmit} loading={submitting} />}>
        <div className="space-y-4">
          <Input label="Course Name" value={courseForm.name} onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })} />
          <Input label="Description" value={courseForm.description} onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })} />
        </div>
      </Modal>

      <Modal open={subjectModal} onClose={() => setSubjectModal(false)} title="Add Subject"
        footer={<ModalFooter onCancel={() => setSubjectModal(false)} onSubmit={handleSubjectSubmit} loading={submitting} />}>
        <div className="space-y-4">
          <Input label="Subject Name" value={subjectForm.name} onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })} />
          <Input label="Description" value={subjectForm.description} onChange={(e) => setSubjectForm({ ...subjectForm, description: e.target.value })} />
        </div>
      </Modal>
    </DashboardLayout>
  );
}
