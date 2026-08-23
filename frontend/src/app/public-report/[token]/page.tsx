"use client";

import type { ApiResponse, PublicReport } from "@/types";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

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

export default function PublicReportPage() {
  const params = useParams<{ token: string }>();
  const token = params.token;
  const [report, setReport] = useState<PublicReport | null>(null);
  const [error, setError] = useState("");
  const [showSummary, setShowSummary] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/v1/public/reports/${token}`)
      .then(async (res) => {
        const data: ApiResponse<PublicReport> = await res.json();
        if (!res.ok || !data.success || !data.data) {
          throw new Error(data.error?.message || "Report not found");
        }
        setReport(data.data);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Report not found"));
  }, [token]);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md rounded-xl border border-red-200 bg-white p-6 text-center">
          <h1 className="text-lg font-bold text-foreground">Report unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm text-muted-foreground">Loading report...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-slate-100 pb-28">
      <header className="sticky top-0 z-10 border-b border-border bg-white px-3 py-3 sm:px-4">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-xs text-muted-foreground">{report.instituteName}</p>
            <h1 className="font-display text-base font-bold sm:text-lg">Result summary</h1>
          </div>
          {report.publicReportUrl && (
            <a
              href={report.publicReportUrl}
              className="text-xs font-semibold text-primary"
              target="_blank"
              rel="noreferrer"
            >
              Share link
            </a>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-4 p-4">
        {!showSummary && report.answerSheetUrl ? (
          <div className="overflow-hidden rounded-xl border border-border bg-white shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={report.answerSheetUrl}
              alt={`Answer sheet for ${report.studentName}`}
              className="w-full object-contain"
            />
          </div>
        ) : !showSummary ? (
          <div className="rounded-xl border border-border bg-white p-6 text-center text-sm text-muted-foreground">
            No answer sheet uploaded for this test yet.
          </div>
        ) : (
          <>
            <div className="rounded-xl border border-border bg-white p-4 shadow-sm">
              <dl className="grid gap-2 text-sm sm:grid-cols-2">
                <div><dt className="text-muted-foreground">Student</dt><dd className="font-medium">{report.studentName}</dd></div>
                <div><dt className="text-muted-foreground">Batch</dt><dd className="font-medium">{report.batchName || "—"}</dd></div>
                <div><dt className="text-muted-foreground">Subject</dt><dd className="font-medium">{report.subjectName || "—"}</dd></div>
                <div><dt className="text-muted-foreground">Test</dt><dd className="font-medium">{report.testTitle}</dd></div>
                {report.batchTimeLabel && (
                  <div className="sm:col-span-2">
                    <dt className="text-muted-foreground">Batch timing</dt>
                    <dd className="font-medium">{report.batchTimeLabel}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-sky-100 bg-sky-50 p-4">
                <p className="text-xs font-semibold uppercase text-sky-800">Marks</p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  {report.marksObtained ?? "—"}/{report.maxMarks ?? "—"}
                </p>
                <p className="text-sm text-sky-800">{report.percentage ?? "—"}%</p>
              </div>
              <div className="rounded-lg border border-amber-100 bg-amber-50 p-4">
                <p className="text-xs font-semibold uppercase text-amber-800">Rank</p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  {report.rank ?? "—"}/{report.totalStudents ?? "—"}
                </p>
                <p className="text-sm text-amber-800">{report.percentileLabel || "—"}</p>
              </div>
              <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-4">
                <p className="text-xs font-semibold uppercase text-emerald-800">Topic</p>
                <p className="mt-1 text-base font-bold text-foreground">{report.topic || report.testTitle}</p>
              </div>
            </div>

            {report.topicPerformance.length > 0 && (
              <div className="rounded-lg border border-border bg-white p-4 shadow-sm">
                <h2 className="font-display text-base font-bold">Topic breakdown</h2>
                <div className="mt-4 space-y-3">
                  {report.topicPerformance.map((topic) => (
                    <TopicBar
                      key={topic.topic}
                      topic={topic.topic}
                      pct={Number(topic.averagePercentage)}
                      weak={topic.weak}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-sky-100 bg-white/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm">
        <label className="mx-auto flex max-w-sm cursor-pointer items-center justify-between gap-4 rounded-lg border border-sky-200 bg-white px-4 py-3 shadow-sm">
          <div>
            <span className="block text-sm font-semibold text-sky-900">Score summary</span>
            <span className="text-[11px] text-muted-foreground">
              {showSummary ? "Switch to answer sheet" : "Showing answer sheet"}
            </span>
          </div>
          <input
            type="checkbox"
            checked={showSummary}
            onChange={(e) => setShowSummary(e.target.checked)}
            className="h-6 w-6 shrink-0 accent-sky-700"
            aria-label="Toggle score summary"
          />
        </label>
      </div>
    </div>
  );
}
