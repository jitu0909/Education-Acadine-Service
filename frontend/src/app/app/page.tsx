"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { TopicProgressList } from "@/components/student/TopicProgress";
import { Badge, Table, TableCell, TableRow } from "@/components/ui/Table";
import { StatCard } from "@/components/ui/StatCard";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { cn } from "@/lib/utils";
import { api } from "@/services/api";
import type {
  AdminDashboard,
  ExamResult,
  StudentDashboard,
  TeacherDashboard,
  TopicPerformance,
} from "@/types";
import {
  BookOpen,
  Layers,
  Users,
  GraduationCap,
  CalendarCheck,
  FileText,
  Bell,
  Settings,
  ArrowRight,
  UserCheck,
  UserX,
  Wallet,
  ClipboardList,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const adminQuickActions = [
  { label: "Add Student", href: "/app/students", icon: Users, color: "text-blue-600" },
  { label: "Add Teacher", href: "/app/teachers", icon: GraduationCap, color: "text-sky-600" },
  { label: "Mark Attendance", href: "/app/attendance", icon: CalendarCheck, color: "text-emerald-600" },
  { label: "Tests & Results", href: "/app/tests", icon: ClipboardList, color: "text-sky-700" },
  { label: "Upload Material", href: "/app/materials", icon: FileText, color: "text-blue-600" },
  { label: "Publish Notice", href: "/app/notices", icon: Bell, color: "text-amber-600" },
  { label: "Manage Fees", href: "/app/fees", icon: Wallet, color: "text-emerald-600" },
  { label: "Institute Settings", href: "/app/settings", icon: Settings, color: "text-slate-600" },
];

const teacherQuickActions = [
  { label: "My Students", href: "/app/my-students", icon: Users, color: "text-blue-600" },
  { label: "Mark Attendance", href: "/app/attendance", icon: CalendarCheck, color: "text-emerald-600" },
  { label: "Upload Material", href: "/app/materials", icon: FileText, color: "text-blue-600" },
  { label: "Publish Notice", href: "/app/notices", icon: Bell, color: "text-amber-600" },
];

const studentQuickActions = [
  { label: "My Batch", href: "/app/my-batch", icon: Layers, color: "text-sky-600" },
  { label: "My Attendance", href: "/app/attendance", icon: CalendarCheck, color: "text-emerald-600" },
  { label: "My Results", href: "/app/results", icon: ClipboardList, color: "text-blue-600" },
  { label: "Study Material", href: "/app/materials", icon: FileText, color: "text-blue-600" },
  { label: "Assignments", href: "/app/assignments", icon: ClipboardList, color: "text-indigo-600" },
  { label: "Institute Notices", href: "/app/notices", icon: Bell, color: "text-amber-600" },
  { label: "My Fees", href: "/app/fees", icon: Wallet, color: "text-emerald-600" },
];

export default function InstituteDashboard() {
  const { user, loading } = useRequireAuth(["INSTITUTE_ADMIN", "TEACHER", "STUDENT", "PARENT"]);
  const router = useRouter();
  const [adminStats, setAdminStats] = useState<AdminDashboard | null>(null);
  const [teacherStats, setTeacherStats] = useState<TeacherDashboard | null>(null);
  const [studentStats, setStudentStats] = useState<StudentDashboard | null>(null);
  const [studentResults, setStudentResults] = useState<ExamResult[]>([]);
  const [studentTopics, setStudentTopics] = useState<TopicPerformance[]>([]);

  useEffect(() => {
    if (!user) return;
    if (user.role === "PARENT") {
      router.replace("/app/my-child");
      return;
    }
    if (user.role === "INSTITUTE_ADMIN") {
      api.getAdminDashboard().then(setAdminStats).catch(console.error);
    } else if (user.role === "TEACHER") {
      api.getTeacherDashboard().then(setTeacherStats).catch(console.error);
    } else if (user.role === "STUDENT") {
      api.getStudentDashboard().then(setStudentStats).catch(console.error);
      if (user.studentId) {
        api.getStudentResults(user.studentId).then(setStudentResults).catch(console.error);
        api.getWeakTopics(user.studentId).then(setStudentTopics).catch(console.error);
      }
    }
  }, [user, router]);

  if (loading || !user) return null;
  if (user.role === "PARENT") return null;

  const subtitle = user.tenantName ? `${user.tenantName} · ${user.firstName}` : user.firstName;

  if (user.role === "TEACHER") {
    return (
      <DashboardLayout title="Teacher Dashboard" subtitle={subtitle}>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard label="My Batches" value={teacherStats?.batchCount ?? 0} icon={Layers} theme="violet" />
          <StatCard label="My Students" value={teacherStats?.studentCount ?? 0} icon={Users} theme="blue" />
          <StatCard
            label="Present Today"
            value={teacherStats?.todayPresentCount ?? 0}
            icon={UserCheck}
            theme="emerald"
          />
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <div className="bento-card lg:col-span-2">
            <h3 className="font-display text-base font-bold">Quick actions</h3>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {teacherQuickActions.map((action) => (
                <Link key={action.label} href={action.href} className="quick-action">
                  <action.icon className={cn("h-4 w-4", action.color)} />
                  {action.label}
                  <ArrowRight className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
                </Link>
              ))}
            </div>
          </div>

          <div className="bento-card">
            <h3 className="font-display text-base font-bold">My batches</h3>
            <ul className="mt-4 space-y-2 text-[13px]">
              {(teacherStats?.batches ?? []).slice(0, 5).map((batch) => (
                <li key={batch.id} className="rounded-lg border border-border px-3 py-2">
                  <p className="font-medium text-foreground">{batch.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {batch.studentCount} students · {batch.todayPresentCount} present today
                  </p>
                </li>
              ))}
              {(teacherStats?.batches ?? []).length === 0 && (
                <p className="text-sm text-muted-foreground">No batches assigned yet.</p>
              )}
            </ul>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (user.role === "STUDENT") {
    const studentSubtitle = studentStats?.batchName
      ? `${studentStats.batchName}${studentStats.courseName ? ` · ${studentStats.courseName}` : ""}`
      : user.tenantName || undefined;
    const avgScore =
      studentResults.length > 0
        ? Math.round(
            studentResults.reduce((sum, r) => sum + (r.percentage ?? 0), 0) / studentResults.length
          )
        : null;

    return (
      <DashboardLayout title="My Dashboard" subtitle={studentSubtitle}>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Present (30 days)"
            value={studentStats?.presentCount ?? 0}
            icon={UserCheck}
            theme="emerald"
          />
          <StatCard
            label="Absent (30 days)"
            value={studentStats?.absentCount ?? 0}
            icon={UserX}
            theme="violet"
          />
          <StatCard
            label="Average score"
            value={avgScore != null ? `${avgScore}%` : "—"}
            hint={studentResults.length > 0 ? `${studentResults.length} tests` : undefined}
            icon={ClipboardList}
            theme="blue"
          />
          <StatCard
            label="Pending fees"
            value={studentStats?.pendingFeeCount ?? 0}
            hint={
              studentStats?.pendingFeeBalance
                ? `Rs ${studentStats.pendingFeeBalance} due`
                : undefined
            }
            icon={Wallet}
            theme="amber"
          />
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <div className="bento-card lg:col-span-2">
            <h3 className="font-display text-base font-bold">Quick actions</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Everything you need from your institute in one place
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {studentQuickActions.map((action) => (
                <Link key={action.label} href={action.href} className="quick-action">
                  <action.icon className={cn("h-4 w-4", action.color)} />
                  {action.label}
                  <ArrowRight className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
                </Link>
              ))}
            </div>
          </div>

          <div className="bento-card">
            <h3 className="font-display text-base font-bold">My batch</h3>
            <div className="mt-4 space-y-2 text-[13px]">
              <p className="font-medium text-foreground">{studentStats?.batchName ?? "Not enrolled yet"}</p>
              {studentStats?.courseName && (
                <p className="text-muted-foreground">Course: {studentStats.courseName}</p>
              )}
              {studentStats?.teacherName && (
                <p className="text-muted-foreground">Teacher: {studentStats.teacherName}</p>
              )}
            </div>

            {(studentStats?.recentNotices ?? []).length > 0 && (
              <>
                <h4 className="mt-5 text-sm font-semibold">Latest notices</h4>
                <ul className="mt-2 space-y-2">
                  {studentStats?.recentNotices.slice(0, 4).map((notice) => (
                    <li key={notice.id} className="rounded-lg bg-slate-50 px-3 py-2 text-sm">
                      {notice.title}
                    </li>
                  ))}
                </ul>
                <Link href="/app/notices" className="mt-3 inline-block text-xs font-semibold text-primary">
                  View all notices
                </Link>
              </>
            )}
          </div>
        </div>

        {studentTopics.length > 0 && (
          <div className="mt-6">
            <TopicProgressList topics={studentTopics} />
          </div>
        )}

        {studentResults.length > 0 && (
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold">Latest results</h3>
              <Link href="/app/results" className="text-xs font-semibold text-primary hover:underline">
                See full history
              </Link>
            </div>
            <Table headers={["Test", "Score", "Grade", "Report"]} isEmpty={false}>
              {studentResults.slice(0, 5).map((result) => {
                const reportHref =
                  result.publicReportUrl ||
                  (result.publicReportToken ? `/public-report/${result.publicReportToken}` : null);
                return (
                  <TableRow key={result.id}>
                    <TableCell className="font-medium">{result.testTitle}</TableCell>
                    <TableCell>
                      {result.marksObtained}/{result.maxMarks} ({result.percentage}%)
                    </TableCell>
                    <TableCell>{result.grade || "—"}</TableCell>
                    <TableCell>
                      {reportHref ? (
                        <Link
                          href={reportHref}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-primary"
                        >
                          Report
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      ) : (
                        <Badge variant="success">{result.status}</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </Table>
          </div>
        )}
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Dashboard" subtitle={subtitle}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Students" value={adminStats?.studentCount ?? 0} icon={Users} theme="blue" />
        <StatCard label="Teachers" value={adminStats?.teacherCount ?? 0} icon={GraduationCap} theme="indigo" />
        <StatCard label="Courses" value={adminStats?.courseCount ?? 0} icon={BookOpen} theme="emerald" />
        <StatCard label="Batches" value={adminStats?.batchCount ?? 0} icon={Layers} theme="violet" />
        <StatCard
          label="Pending Fees"
          value={adminStats?.pendingFeeCount ?? 0}
          hint={
            adminStats?.pendingFeeAmount
              ? `Rs ${adminStats.pendingFeeAmount} outstanding`
              : undefined
          }
          icon={Wallet}
          theme="amber"
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="bento-card lg:col-span-2">
          <h3 className="font-display text-base font-bold">Quick actions</h3>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {adminQuickActions.map((action) => (
              <Link key={action.label} href={action.href} className="quick-action">
                <action.icon className={cn("h-4 w-4", action.color)} />
                {action.label}
                <ArrowRight className="ml-auto h-3.5 w-3.5 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </div>

        <div className="bento-card">
          <h3 className="font-display text-base font-bold">Setup checklist</h3>
          <ol className="mt-4 space-y-2 text-[13px]">
            {[
              { t: "Create course & subjects", h: "/app/courses" },
              { t: "Add teachers with login", h: "/app/teachers" },
              { t: "Create batch & enroll students", h: "/app/batches" },
              { t: "Mark today's attendance", h: "/app/attendance" },
              { t: "Assign fees & record payments", h: "/app/fees" },
              { t: "Create tests & upload marks", h: "/app/tests" },
            ].map((step, i) => (
              <li key={step.t}>
                <Link href={step.h} className="flex items-center gap-2 rounded-lg px-2 py-2 transition-colors hover:bg-blue-50">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-[10px] font-bold text-white">
                    {i + 1}
                  </span>
                  <span className="font-medium text-foreground">{step.t}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </DashboardLayout>
  );
}
