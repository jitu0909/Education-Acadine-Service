"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { TopicProgressList } from "@/components/student/TopicProgress";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Badge, PageHeader, Table, TableCell, TableRow } from "@/components/ui/Table";
import { StatCard } from "@/components/ui/StatCard";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/services/api";
import type { ExamResult, TopicPerformance } from "@/types";
import { AlertTriangle, BarChart3, ExternalLink, TrendingUp } from "lucide-react";
import { publicReportHref } from "@/lib/report-url";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function ResultsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [results, setResults] = useState<ExamResult[]>([]);
  const [topics, setTopics] = useState<TopicPerformance[]>([]);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (user?.studentId) {
      api.getStudentResults(user.studentId).then(setResults).catch(console.error);
      api.getWeakTopics(user.studentId).then(setTopics).catch(console.error);
    }
  }, [user]);

  if (loading || !user) return <AuthLoadingScreen />;

  const avg =
    results.length > 0
      ? Math.round(results.reduce((s, r) => s + (r.percentage ?? 0), 0) / results.length)
      : 0;
  const weakCount = topics.filter((t) => t.weak).length;

  return (
    <DashboardLayout title="My Results">
      <PageHeader
        iconKey="results"
        title="My Results & Growth"
        description="Track scores, grades, and topic-wise progress from your institute"
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Tests completed" value={results.length} icon={TrendingUp} theme="blue" />
        <StatCard label="Average score" value={`${avg}%`} icon={TrendingUp} theme="emerald" />
        <StatCard label="Focus topics" value={weakCount} icon={AlertTriangle} theme="amber" />
      </div>

      <TopicProgressList topics={topics} />

      <div className={topics.length > 0 ? "mt-6" : ""}>
        <Table
          headers={["Test", "Topic", "Score", "Grade", "Report"]}
          isEmpty={results.length === 0}
          emptyMessage="No published results yet — your institute will share scores here"
          emptyIcon={BarChart3}
          emptyTone="emerald"
        >
          {results.map((r) => {
            const reportHref = publicReportHref(r.publicReportToken);
            return (
              <TableRow key={r.id}>
                <TableCell className="font-medium">{r.testTitle}</TableCell>
                <TableCell>{r.topic || "—"}</TableCell>
                <TableCell>
                  {r.marksObtained}/{r.maxMarks} ({r.percentage}%)
                </TableCell>
                <TableCell>{r.grade || "—"}</TableCell>
                <TableCell>
                  {reportHref ? (
                    <Link
                      href={reportHref}
                      className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-primary"
                    >
                      Open report
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  ) : (
                    <Badge variant="success">{r.status}</Badge>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </Table>
      </div>
    </DashboardLayout>
  );
}
