"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/ui/StatCard";
import { Badge, PageHeader, Table, TableCell, TableRow } from "@/components/ui/Table";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { api } from "@/services/api";
import type { ParentChildDashboard } from "@/types";
import { AlertTriangle, IndianRupee, TrendingUp, UserCheck, UserX } from "lucide-react";
import { useEffect, useState } from "react";

function TopicBar({ topic, pct, weak }: { topic: string; pct: number; weak: boolean }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="font-medium">{topic}</span>
        <span className={weak ? "text-amber-600" : "text-emerald-600"}>{pct}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${weak ? "bg-amber-500" : "bg-emerald-500"}`}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
    </div>
  );
}

export default function MyChildPage() {
  const { user, loading } = useRequireAuth(["PARENT"]);
  const [dashboard, setDashboard] = useState<ParentChildDashboard | null>(null);
  const [studentId, setStudentId] = useState<number | null>(null);

  useEffect(() => {
    if (!user) return;
    api.getParentChildren().then((children) => {
      if (children.length > 0) {
        setStudentId(children[0].studentId);
      }
    }).catch(console.error);
  }, [user]);

  useEffect(() => {
    if (studentId) {
      api.getParentChildDashboard(studentId).then(setDashboard).catch(console.error);
    }
  }, [studentId]);

  if (loading || !user) return null;

  return (
    <DashboardLayout
      title="My Child"
      subtitle={dashboard ? `${dashboard.studentName} · ${dashboard.batchName ?? "No batch"}` : undefined}
    >
      <PageHeader
        title="Child Overview"
        description="Attendance, fees, test results, and growth areas"
      />

      {!dashboard ? (
        <p className="text-sm text-muted-foreground">No child linked to your account yet.</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Present (30 days)"
              value={dashboard.attendance.presentCount}
              icon={UserCheck}
              theme="emerald"
            />
            <StatCard
              label="Absent (30 days)"
              value={dashboard.attendance.absentCount}
              icon={UserX}
              theme="violet"
            />
            <StatCard
              label="Avg Test Score"
              value={dashboard.averageScorePercentage != null ? `${dashboard.averageScorePercentage}%` : "—"}
              icon={TrendingUp}
              theme="blue"
            />
            <StatCard
              label="Pending Fees"
              value={`Rs ${dashboard.pendingFeeBalance}`}
              hint={`${dashboard.pendingFeeCount} open`}
              icon={IndianRupee}
              theme="amber"
            />
          </div>

          {dashboard.topicPerformance.length > 0 && (
            <div className="bento-card mt-6">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-base font-bold">Growth & Weak Areas</h3>
                {dashboard.weakTopicCount > 0 && (
                  <Badge variant="warning">{dashboard.weakTopicCount} need focus</Badge>
                )}
              </div>
              <div className="mt-4 space-y-4">
                {dashboard.topicPerformance.map((t) => (
                  <TopicBar
                    key={t.topic}
                    topic={t.topic}
                    pct={Number(t.averagePercentage)}
                    weak={t.weak}
                  />
                ))}
              </div>
              {dashboard.weakTopicCount > 0 && (
                <p className="mt-4 flex items-start gap-2 text-sm text-amber-700">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  Topics below 60% average — encourage revision in these areas.
                </p>
              )}
            </div>
          )}

          <div className="bento-card mt-6">
            <h3 className="font-display text-base font-bold">Recent Test Results</h3>
            <Table
              headers={["Test", "Topic", "Score", "Grade"]}
              isEmpty={dashboard.recentResults.length === 0}
              emptyMessage="No test results published yet"
            >
              {dashboard.recentResults.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.testTitle}</TableCell>
                  <TableCell>{r.topic || "—"}</TableCell>
                  <TableCell>
                    {r.marksObtained}/{r.maxMarks} ({r.percentage}%)
                  </TableCell>
                  <TableCell>{r.grade || "—"}</TableCell>
                </TableRow>
              ))}
            </Table>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
