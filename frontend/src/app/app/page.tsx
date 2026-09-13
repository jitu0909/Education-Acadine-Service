"use client";

import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { InstituteContactCard } from "@/components/dashboard/InstituteContactCard";
import { ProgressRing } from "@/components/dashboard/ProgressRing";
import { QuickActionGrid } from "@/components/dashboard/QuickActionGrid";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { TopicProgressList } from "@/components/student/TopicProgress";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { PanelCard } from "@/components/ui/PanelCard";
import { DashboardSkeleton } from "@/components/ui/Skeleton";
import { Badge, Table, TableCell, TableRow } from "@/components/ui/Table";
import { StatCard } from "@/components/ui/StatCard";
import { useRequireAuth } from "@/hooks/useRequireAuth";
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
  UserCheck,
  UserX,
  Wallet,
  ClipboardList,
  ExternalLink,
} from "lucide-react";
import { publicReportHref } from "@/lib/report-url";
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

const setupSteps = [
  { t: "Create course & subjects", h: "/app/courses" },
  { t: "Add teachers with login", h: "/app/teachers" },
  { t: "Create batch & enroll students", h: "/app/batches" },
  { t: "Mark today's attendance", h: "/app/attendance" },
  { t: "Assign fees & record payments", h: "/app/fees" },
  { t: "Create tests & upload marks", h: "/app/tests" },
];

export default function InstituteDashboard() {
  const { user, loading } = useRequireAuth(["INSTITUTE_ADMIN", "TEACHER", "STUDENT", "PARENT"]);
  const router = useRouter();
  const [adminStats, setAdminStats] = useState<AdminDashboard | null>(null);
  const [teacherStats, setTeacherStats] = useState<TeacherDashboard | null>(null);
  const [studentStats, setStudentStats] = useState<StudentDashboard | null>(null);
  const [studentResults, setStudentResults] = useState<ExamResult[]>([]);
  const [studentTopics, setStudentTopics] = useState<TopicPerformance[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    if (user.role === "PARENT") {
      router.replace("/app/my-child");
      return;
    }

    setStatsLoading(true);

    if (user.role === "INSTITUTE_ADMIN") {
      api
        .getAdminDashboard()
        .then(setAdminStats)
        .catch(console.error)
        .finally(() => setStatsLoading(false));
    } else if (user.role === "TEACHER") {
      api
        .getTeacherDashboard()
        .then(setTeacherStats)
        .catch(console.error)
        .finally(() => setStatsLoading(false));
    } else if (user.role === "STUDENT") {
      Promise.all([
        api.getStudentDashboard().then(setStudentStats),
        user.studentId
          ? Promise.all([
              api.getStudentResults(user.studentId).then(setStudentResults),
              api.getWeakTopics(user.studentId).then(setStudentTopics),
            ])
          : Promise.resolve(),
      ])
        .catch(console.error)
        .finally(() => setStatsLoading(false));
    }
  }, [user, router]);

  if (loading || !user) return <AuthLoadingScreen />;
  if (user.role === "PARENT") return <AuthLoadingScreen />;

  const subtitle = user.tenantName ? `${user.tenantName} · ${user.firstName}` : user.firstName;

  if (user.role === "TEACHER") {
    const attendanceRate =
      teacherStats && teacherStats.studentCount > 0
        ? Math.round((teacherStats.todayPresentCount / teacherStats.studentCount) * 100)
        : 0;

    return (
      <DashboardLayout title="Teacher Dashboard" subtitle={subtitle}>
        {statsLoading ? (
          <DashboardSkeleton statCount={3} />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <StatCard
                label="My Batches"
                value={teacherStats?.batchCount ?? 0}
                icon={Layers}
                theme="violet"
                delay={0}
              />
              <StatCard
                label="My Students"
                value={teacherStats?.studentCount ?? 0}
                icon={Users}
                theme="blue"
                delay={80}
              />
              <StatCard
                label="Present Today"
                value={teacherStats?.todayPresentCount ?? 0}
                icon={UserCheck}
                theme="emerald"
                delay={160}
                trend={
                  teacherStats && teacherStats.studentCount > 0
                    ? { label: `${attendanceRate}% attendance today`, positive: attendanceRate >= 75 }
                    : undefined
                }
              />
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-3">
              <QuickActionGrid actions={teacherQuickActions} className="lg:col-span-2" />

              <div className="space-y-4">
                <InstituteContactCard />

                <PanelCard hover={false}>
                <h3 className="font-display text-base font-bold">My batches today</h3>
                <p className="mt-1 text-xs text-muted-foreground">Tap a batch to mark attendance faster</p>
                <ul className="mt-4 space-y-2 text-[13px]">
                  {(teacherStats?.batches ?? []).slice(0, 5).map((batch) => (
                    <Link
                      key={batch.id}
                      href="/app/attendance"
                      className="block rounded-xl border border-border px-3 py-2.5 transition-all hover:-translate-y-0.5 hover:border-primary/20 hover:bg-sky-50/50"
                    >
                      <p className="font-medium text-foreground">{batch.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {batch.courseName ?? "Course"} · {batch.studentCount} students · {batch.todayPresentCount} present today
                      </p>
                      {batch.courseDescription && (
                        <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{batch.courseDescription}</p>
                      )}
                    </Link>
                  ))}
                  {(teacherStats?.batches ?? []).length === 0 && (
                    <EmptyState
                      title="No batches assigned yet"
                      icon={Layers}
                      tone="violet"
                      className="py-6"
                    />
                  )}
                </ul>
                </PanelCard>
              </div>
            </div>
          </>
        )}
      </DashboardLayout>
    );
  }

  if (user.role === "STUDENT") {
    const studentSubtitle = studentStats?.batchName
      ? `${studentStats.batchName}${studentStats.courseName ? ` · ${studentStats.courseName}` : ""}`
      : user.tenantName || undefined;
    const avgScore =
      studentResults.filter((r) => r.outcome !== "MISSED" && r.percentage != null).length > 0
        ? Math.round(
            studentResults
              .filter((r) => r.outcome !== "MISSED" && r.percentage != null)
              .reduce((sum, r) => sum + (r.percentage ?? 0), 0) /
              studentResults.filter((r) => r.outcome !== "MISSED" && r.percentage != null).length
          )
        : null;
    const totalDays =
      (studentStats?.presentCount ?? 0) +
      (studentStats?.lateCount ?? 0) +
      (studentStats?.absentCount ?? 0);
    const attended = (studentStats?.presentCount ?? 0) + (studentStats?.lateCount ?? 0);
    const attendanceRate = totalDays > 0 ? Math.round((attended / totalDays) * 100) : 0;

    return (
      <DashboardLayout title="My Dashboard" subtitle={studentSubtitle}>
        {statsLoading ? (
          <DashboardSkeleton statCount={4} />
        ) : (
          <>
            <PanelCard className="mb-4 lg:hidden" hover={false}>
              <ProgressRing
                value={attendanceRate}
                label="Attendance rate"
                sublabel="Last 30 days"
                color={attendanceRate >= 75 ? "emerald" : "amber"}
              />
            </PanelCard>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Present (30 days)"
                value={studentStats?.presentCount ?? 0}
                icon={UserCheck}
                theme="emerald"
                delay={0}
              />
              <StatCard
                label="Absent (30 days)"
                value={studentStats?.absentCount ?? 0}
                icon={UserX}
                theme="violet"
                delay={80}
              />
              <StatCard
                label="Average score"
                value={avgScore != null ? `${avgScore}%` : "—"}
                hint={
                  studentResults.filter((r) => r.outcome !== "MISSED").length > 0
                    ? `${studentResults.filter((r) => r.outcome !== "MISSED").length} tests`
                    : undefined
                }
                icon={ClipboardList}
                theme="blue"
                delay={160}
                animate={avgScore != null}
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
                delay={240}
              />
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-3">
              <QuickActionGrid
                actions={studentQuickActions}
                className="lg:col-span-2"
                description="Everything you need from your institute in one place"
              />

              <div className="space-y-4">
                <PanelCard className="hidden lg:block" hover={false}>
                  <ProgressRing
                    value={attendanceRate}
                    label="Attendance rate"
                    sublabel="Last 30 days"
                    color={attendanceRate >= 75 ? "emerald" : "amber"}
                  />
                </PanelCard>

                <PanelCard hover={false}>
                  <h3 className="font-display text-base font-bold">My batch</h3>
                  <div className="mt-4 space-y-2 text-[13px]">
                    <p className="font-medium text-foreground">
                      {studentStats?.batchName ?? "Not enrolled yet"}
                    </p>
                    {studentStats?.courseName && (
                      <p className="text-muted-foreground">Course: {studentStats.courseName}</p>
                    )}
                    {studentStats?.courseDescription && (
                      <p className="text-muted-foreground">{studentStats.courseDescription}</p>
                    )}
                    {studentStats?.teacherName && (
                      <p className="text-muted-foreground">Teachers: {studentStats.teacherName}</p>
                    )}
                    {(studentStats?.batches?.length ?? 0) > 1 && (
                      <div className="mt-3 space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          All enrolled batches
                        </p>
                        {studentStats?.batches?.map((batch) => (
                          <p key={batch.id} className="text-muted-foreground">
                            {batch.name}
                            {batch.primary ? " (primary)" : ""}
                            {batch.courseName ? ` · ${batch.courseName}` : ""}
                          </p>
                        ))}
                      </div>
                    )}
                    {(studentStats?.subjects?.length ?? 0) > 0 && (
                      <ul className="mt-2 space-y-1">
                        {studentStats?.subjects?.slice(0, 4).map((subject) => (
                          <li key={subject.id} className="text-muted-foreground">
                            <span className="font-medium text-foreground">{subject.name}</span>
                            {subject.description ? ` — ${subject.description}` : ""}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {(studentStats?.recentNotices ?? []).length > 0 && (
                    <>
                      <h4 className="mt-5 text-sm font-semibold">Latest notices</h4>
                      <ul className="mt-2 space-y-2">
                        {studentStats?.recentNotices.slice(0, 4).map((notice) => (
                          <li
                            key={notice.id}
                            className="rounded-lg bg-slate-50 px-3 py-2 text-sm transition-colors hover:bg-sky-50/60"
                          >
                            {notice.title}
                          </li>
                        ))}
                      </ul>
                      <Link
                        href="/app/notices"
                        className="mt-3 inline-block text-xs font-semibold text-primary"
                      >
                        View all notices
                      </Link>
                    </>
                  )}
                </PanelCard>

                <InstituteContactCard
                  teacherName={studentStats?.teacherName}
                  teacherEmail={studentStats?.teacherEmail}
                  teacherMobile={studentStats?.teacherMobile}
                />
              </div>
            </div>

            {studentTopics.length > 0 && (
              <div className="mt-6">
                <TopicProgressList topics={studentTopics} />
              </div>
            )}

            {(studentStats?.upcomingExams?.length ?? 0) > 0 && (
              <div className="mt-6">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold">Upcoming tests</h3>
                  <Link href="/app/results" className="text-xs font-semibold text-primary hover:underline">
                    View results
                  </Link>
                </div>
                <Table headers={["Test", "Batch", "Topic", "When", "Max marks"]} isEmpty={false}>
                  {studentStats?.upcomingExams?.map((exam) => (
                    <TableRow key={exam.id}>
                      <TableCell className="font-medium">{exam.title}</TableCell>
                      <TableCell>{exam.batchName || "—"}</TableCell>
                      <TableCell>{exam.topic || "—"}</TableCell>
                      <TableCell>
                        {exam.scheduledAt
                          ? new Date(exam.scheduledAt).toLocaleString(undefined, {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })
                          : "Date to be announced"}
                      </TableCell>
                      <TableCell>{exam.maxMarks ?? "—"}</TableCell>
                    </TableRow>
                  ))}
                </Table>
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
                    const reportHref = publicReportHref(result.publicReportToken);
                    const missed = result.outcome === "MISSED" || result.status === "MISSED";
                    return (
                      <TableRow key={`${result.testId}-${result.id ?? "missed"}`}>
                        <TableCell className="font-medium">{result.testTitle}</TableCell>
                        <TableCell>
                          {missed ? (
                            <Badge variant="warning">Test missed</Badge>
                          ) : (
                            <>
                              {result.marksObtained}/{result.maxMarks} ({result.percentage}%)
                            </>
                          )}
                        </TableCell>
                        <TableCell>{missed ? "—" : result.grade || "—"}</TableCell>
                        <TableCell>
                          {missed ? (
                            <span className="text-xs text-muted-foreground">No marks entered</span>
                          ) : reportHref ? (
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
          </>
        )}
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Dashboard" subtitle={subtitle}>
      {statsLoading ? (
        <DashboardSkeleton statCount={5} />
      ) : (
        <>
          {(adminStats?.feeAlertMessage) && (
            <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              {adminStats.feeAlertMessage}
              {" — "}
              <Link href="/app/fees" className="font-semibold underline underline-offset-2">
                Review fees
              </Link>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard label="Students" value={adminStats?.studentCount ?? 0} icon={Users} theme="blue" delay={0} />
            <StatCard
              label="Teachers"
              value={adminStats?.teacherCount ?? 0}
              icon={GraduationCap}
              theme="indigo"
              delay={70}
            />
            <StatCard label="Courses" value={adminStats?.courseCount ?? 0} icon={BookOpen} theme="emerald" delay={140} />
            <StatCard label="Batches" value={adminStats?.batchCount ?? 0} icon={Layers} theme="violet" delay={210} />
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
              delay={280}
            />
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <QuickActionGrid actions={adminQuickActions} className="lg:col-span-2" />

            <div className="space-y-4">
              <PanelCard hover={false}>
                <h3 className="font-display text-base font-bold">Setup checklist</h3>
                <p className="mt-1 text-xs text-muted-foreground">Get your institute fully operational</p>
                <ol className="mt-4 space-y-2 text-[13px]">
                  {setupSteps.map((step, i) => (
                    <li key={step.t}>
                      <Link
                        href={step.h}
                        className="group flex items-center gap-2 rounded-lg px-2 py-2 transition-all hover:bg-sky-50"
                      >
                        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-[10px] font-bold text-white transition-transform group-hover:scale-105">
                          {i + 1}
                        </span>
                        <span className="font-medium text-foreground">{step.t}</span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </PanelCard>

              <ActivityFeed />
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
