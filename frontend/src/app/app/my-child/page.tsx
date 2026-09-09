"use client";

import { ProgressRing } from "@/components/dashboard/ProgressRing";
import { InstituteContactCard } from "@/components/dashboard/InstituteContactCard";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { PanelCard } from "@/components/ui/PanelCard";
import { DashboardSkeleton } from "@/components/ui/Skeleton";
import { StatCard } from "@/components/ui/StatCard";
import { Badge, Table, TableCell, TableRow } from "@/components/ui/Table";
import { TopicBar } from "@/components/ui/TopicBar";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { getApiErrorMessage } from "@/lib/validation";
import { api } from "@/services/api";
import type { ParentChildDashboard } from "@/types";
import { AlertTriangle, IndianRupee, TrendingUp, UserCheck, UserX } from "lucide-react";
import { useEffect, useState } from "react";

export default function MyChildPage() {
  const { user, loading } = useRequireAuth(["PARENT"]);
  const [dashboard, setDashboard] = useState<ParentChildDashboard | null>(null);
  const [studentId, setStudentId] = useState<number | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [pageError, setPageError] = useState("");

  useEffect(() => {
    if (!user) return;
    api
      .getParentChildren()
      .then((children) => {
        if (children.length > 0) {
          setStudentId(children[0].studentId);
        } else {
          setPageLoading(false);
        }
      })
      .catch((err) => {
        setPageError(getApiErrorMessage(err, "Could not load linked children"));
        setPageLoading(false);
      });
  }, [user]);

  useEffect(() => {
    if (!studentId) return;
    setPageLoading(true);
    api
      .getParentChildDashboard(studentId)
      .then(setDashboard)
      .catch((err) => {
        setPageError(getApiErrorMessage(err, "Could not load child dashboard"));
        setDashboard(null);
      })
      .finally(() => setPageLoading(false));
  }, [studentId]);

  if (loading || !user) return <AuthLoadingScreen />;

  const totalDays = dashboard
    ? dashboard.attendance.presentCount +
      dashboard.attendance.lateCount +
      dashboard.attendance.absentCount
    : 0;
  const attended = dashboard
    ? dashboard.attendance.presentCount + dashboard.attendance.lateCount
    : 0;
  const attendanceRate =
    dashboard && totalDays > 0 ? Math.round((attended / totalDays) * 100) : 0;
  const weakTopics = dashboard?.topicPerformance.filter((t) => t.weak) ?? [];
  const weakTopicSummary =
    weakTopics.length > 0
      ? weakTopics.map((t) => t.topic).join(", ")
      : null;

  return (
    <DashboardLayout
      title={dashboard?.studentName ?? "My Child"}
      subtitle={
        dashboard
          ? `My Child · ${dashboard.batchName ?? "No batch"}`
          : "Parent dashboard"
      }
    >
      <p className="mb-5 text-sm text-muted-foreground">
        Attendance, fees, test results, and areas to improve
      </p>

      {pageLoading ? (
        <DashboardSkeleton statCount={4} />
      ) : pageError ? (
        <EmptyState
          title="Could not load child data"
          description={pageError}
          icon={AlertTriangle}
          tone="amber"
        />
      ) : !dashboard ? (
        <EmptyState
          title="No child linked yet"
          description="Ask your institute admin to link your parent account to a student profile."
          icon={UserCheck}
          tone="rose"
        />
      ) : (
        <>
          <PanelCard className="mb-4 lg:hidden" hover={false}>
            <ProgressRing
              value={attendanceRate}
              label={`${dashboard.studentName}'s attendance`}
              sublabel="Last 30 days"
              color={attendanceRate >= 75 ? "emerald" : "amber"}
            />
          </PanelCard>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Present (30 days)"
              value={dashboard.attendance.presentCount}
              icon={UserCheck}
              theme="emerald"
              delay={0}
            />
            <StatCard
              label="Absent (30 days)"
              value={dashboard.attendance.absentCount}
              icon={UserX}
              theme="violet"
              delay={80}
            />
            <StatCard
              label="Avg Test Score"
              value={dashboard.averageScorePercentage != null ? `${dashboard.averageScorePercentage}%` : "—"}
              icon={TrendingUp}
              theme="blue"
              delay={160}
              animate={dashboard.averageScorePercentage != null}
            />
            <StatCard
              label="Pending Fees"
              value={`Rs ${dashboard.pendingFeeBalance}`}
              hint={`${dashboard.pendingFeeCount} open`}
              icon={IndianRupee}
              theme="amber"
              delay={240}
              animate={false}
            />
          </div>

          {(dashboard.courseName || dashboard.courseDescription || (dashboard.subjects?.length ?? 0) > 0) && (
            <PanelCard className="mt-6" hover={false}>
              <h3 className="font-display text-base font-bold">Course &amp; subjects</h3>
              {dashboard.courseName && (
                <p className="mt-2 font-medium">{dashboard.courseName}</p>
              )}
              {dashboard.courseDescription && (
                <p className="mt-2 text-sm text-muted-foreground">{dashboard.courseDescription}</p>
              )}
              {(dashboard.subjects?.length ?? 0) > 0 && (
                <ul className="mt-4 space-y-2">
                  {dashboard.subjects?.map((subject) => (
                    <li key={subject.id} className="rounded-xl border border-border px-3 py-2 text-sm">
                      <p className="font-medium">{subject.name}</p>
                      {subject.description && (
                        <p className="mt-1 text-muted-foreground">{subject.description}</p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </PanelCard>
          )}

          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            {dashboard.topicPerformance.length > 0 && (
              <PanelCard className="lg:col-span-2" hover={false}>
                <h3 className="font-display text-base font-bold">Topic performance</h3>
                {weakTopicSummary ? (
                  <p className="mt-2 text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">{dashboard.studentName}</span> can
                    improve in:{" "}
                    <span className="font-medium text-foreground">{weakTopicSummary}</span>
                  </p>
                ) : (
                  <p className="mt-2 text-sm text-muted-foreground">
                    All tracked topics are above 60% — keep up the good work.
                  </p>
                )}
                <div className="mt-4 space-y-3">
                  {dashboard.topicPerformance.map((t) => (
                    <TopicBar
                      key={t.topic}
                      topic={t.topic}
                      pct={Number(t.averagePercentage)}
                      weak={t.weak}
                      showWeakHint={false}
                      animated
                    />
                  ))}
                </div>
              </PanelCard>
            )}

            <PanelCard className="hidden lg:block" hover={false}>
              <ProgressRing
                value={attendanceRate}
                label={`${dashboard.studentName}'s attendance`}
                sublabel="Last 30 days"
                color={attendanceRate >= 75 ? "emerald" : "amber"}
              />
            </PanelCard>
          </div>

          <PanelCard className="mt-6" hover={false}>
            <h3 className="font-display text-base font-bold">Recent Test Results</h3>
            <div className="mt-4">
              <Table
                headers={["Test", "Topic", "Score", "Grade"]}
                isEmpty={dashboard.recentResults.length === 0}
                emptyMessage="No test results published yet"
                emptyIcon={TrendingUp}
                emptyTone="emerald"
              >
                {dashboard.recentResults.map((r) => {
                  const missed = r.outcome === "MISSED" || r.status === "MISSED";
                  return (
                    <TableRow key={`${r.testId}-${r.id ?? "missed"}`}>
                      <TableCell className="font-medium">{r.testTitle}</TableCell>
                      <TableCell>{r.topic || "—"}</TableCell>
                      <TableCell>
                        {missed ? (
                          <Badge variant="warning">Test missed</Badge>
                        ) : (
                          <>
                            {r.marksObtained}/{r.maxMarks} ({r.percentage}%)
                          </>
                        )}
                      </TableCell>
                      <TableCell>{missed ? "—" : r.grade || "—"}</TableCell>
                    </TableRow>
                  );
                })}
              </Table>
            </div>
          </PanelCard>

          <InstituteContactCard className="mt-6" />
        </>
      )}
    </DashboardLayout>
  );
}
