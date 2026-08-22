"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/ui/StatCard";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { cn } from "@/lib/utils";
import { api } from "@/services/api";
import type { AdminDashboard, StudentDashboard, TeacherDashboard } from "@/types";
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
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const adminQuickActions = [
  { label: "Add Student", href: "/app/students", icon: Users, color: "text-blue-600" },
  { label: "Add Teacher", href: "/app/teachers", icon: GraduationCap, color: "text-sky-600" },
  { label: "Mark Attendance", href: "/app/attendance", icon: CalendarCheck, color: "text-emerald-600" },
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
  { label: "My Batch", href: "/app/my-batch", icon: Layers, color: "text-violet-600" },
  { label: "My Attendance", href: "/app/attendance", icon: CalendarCheck, color: "text-emerald-600" },
  { label: "Study Material", href: "/app/materials", icon: FileText, color: "text-blue-600" },
  { label: "Notices", href: "/app/notices", icon: Bell, color: "text-amber-600" },
  { label: "My Fees", href: "/app/fees", icon: Wallet, color: "text-emerald-600" },
];

export default function InstituteDashboard() {
  const { user, loading } = useRequireAuth(["INSTITUTE_ADMIN", "TEACHER", "STUDENT"]);
  const [adminStats, setAdminStats] = useState<AdminDashboard | null>(null);
  const [teacherStats, setTeacherStats] = useState<TeacherDashboard | null>(null);
  const [studentStats, setStudentStats] = useState<StudentDashboard | null>(null);

  useEffect(() => {
    if (!user) return;
    if (user.role === "INSTITUTE_ADMIN") {
      api.getAdminDashboard().then(setAdminStats).catch(console.error);
    } else if (user.role === "TEACHER") {
      api.getTeacherDashboard().then(setTeacherStats).catch(console.error);
    } else if (user.role === "STUDENT") {
      api.getStudentDashboard().then(setStudentStats).catch(console.error);
    }
  }, [user]);

  if (loading || !user) return null;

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
    return (
      <DashboardLayout title="Student Dashboard" subtitle={subtitle}>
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
          <StatCard label="Notices" value={studentStats?.noticeCount ?? 0} icon={Bell} theme="amber" />
          <StatCard
            label="Pending Fees"
            value={studentStats?.pendingFeeCount ?? 0}
            hint={
              studentStats?.pendingFeeBalance
                ? `Rs ${studentStats.pendingFeeBalance} due`
                : undefined
            }
            icon={Wallet}
            theme="emerald"
          />
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <div className="bento-card lg:col-span-2">
            <h3 className="font-display text-base font-bold">Quick actions</h3>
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
              <p className="font-medium text-foreground">{studentStats?.batchName ?? "Not enrolled"}</p>
              {studentStats?.courseName && (
                <p className="text-muted-foreground">Course: {studentStats.courseName}</p>
              )}
              {studentStats?.teacherName && (
                <p className="text-muted-foreground">Teacher: {studentStats.teacherName}</p>
              )}
            </div>

            {(studentStats?.recentNotices ?? []).length > 0 && (
              <>
                <h4 className="mt-5 text-sm font-semibold">Recent notices</h4>
                <ul className="mt-2 space-y-2">
                  {studentStats?.recentNotices.map((notice) => (
                    <li key={notice.id} className="rounded-lg bg-slate-50 px-3 py-2 text-sm">
                      {notice.title}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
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
