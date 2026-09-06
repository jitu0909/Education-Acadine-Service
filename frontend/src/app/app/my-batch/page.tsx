"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { StatCard } from "@/components/ui/StatCard";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/services/api";
import type { Student, StudentDashboard } from "@/types";
import { BookOpen, GraduationCap, Layers, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function MyBatchPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<Student | null>(null);
  const [dashboard, setDashboard] = useState<StudentDashboard | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
    if (user && user.role !== "STUDENT") router.replace("/app");
  }, [user, loading, router]);

  useEffect(() => {
    if (user?.role === "STUDENT") {
      api.getMyProfile().then(setProfile).catch(console.error);
      api.getStudentDashboard().then(setDashboard).catch(console.error);
    }
  }, [user]);

  if (loading || !user || user.role !== "STUDENT") return <AuthLoadingScreen />;

  return (
    <DashboardLayout title="My Batch">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Batch" value={dashboard?.batchName ?? "—"} icon={Layers} theme="violet" />
        <StatCard label="Course" value={dashboard?.courseName ?? "—"} icon={BookOpen} theme="blue" />
        <StatCard label="Teacher" value={dashboard?.teacherName ?? "—"} icon={GraduationCap} theme="indigo" />
        <StatCard label="Classmates" value="—" icon={Users} theme="emerald" />
      </div>

      <div className="bento-card mt-6">
        <h3 className="font-display text-base font-bold">Enrollment details</h3>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Student name</dt>
            <dd className="font-medium">{profile?.name ?? user.firstName}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Batch</dt>
            <dd className="font-medium">{profile?.batchName ?? dashboard?.batchName ?? "Not assigned"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Course</dt>
            <dd className="font-medium">{dashboard?.courseName ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Mobile</dt>
            <dd className="font-medium">{profile?.mobile ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Admission date</dt>
            <dd className="font-medium">{profile?.admissionDate ?? "—"}</dd>
          </div>
        </dl>
        {dashboard?.courseDescription && (
          <p className="mt-4 text-sm text-muted-foreground">{dashboard.courseDescription}</p>
        )}
      </div>

      {(dashboard?.subjects?.length ?? 0) > 0 && (
        <div className="bento-card mt-6">
          <h3 className="font-display text-base font-bold">Subjects in your course</h3>
          <ul className="mt-4 space-y-3">
            {dashboard?.subjects?.map((subject) => (
              <li key={subject.id} className="rounded-xl border border-border px-4 py-3">
                <p className="font-medium">{subject.name}</p>
                {subject.description && (
                  <p className="mt-1 text-sm text-muted-foreground">{subject.description}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </DashboardLayout>
  );
}
