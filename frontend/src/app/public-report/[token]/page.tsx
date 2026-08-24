"use client";

import { AnimatedIcon } from "@/components/ui/AnimatedIcon";
import { EmptyState } from "@/components/ui/EmptyState";
import { MetricTile } from "@/components/ui/MetricTile";
import { PageTabs } from "@/components/ui/PageTabs";
import { PanelCard } from "@/components/ui/PanelCard";
import { TopicBar } from "@/components/ui/TopicBar";
import type { ApiResponse, PublicReport } from "@/types";
import {
  AlertTriangle,
  Award,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  Share2,
  TrendingUp,
} from "lucide-react";
import { copyTextToClipboard, shareLink } from "@/lib/clipboard";
import { publicReportShareUrl } from "@/lib/report-url";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

type ReportTab = "summary" | "details" | "answers";

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border py-3 last:border-0">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-right text-sm font-semibold text-foreground">{value}</dd>
    </div>
  );
}

export default function PublicReportPage() {
  const params = useParams<{ token: string }>();
  const token = params.token;
  const [report, setReport] = useState<PublicReport | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<ReportTab>("summary");
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState("");

  useEffect(() => {
    fetch(`${API_BASE}/api/v1/public/reports/${token}`)
      .then(async (res) => {
        const data: ApiResponse<PublicReport> = await res.json();
        if (!res.ok || !data.success || !data.data) {
          throw new Error(data.error?.message || "Report not found");
        }
        setReport(data.data);
      })
      .catch((err) =>
        setError(
          err instanceof Error && err.message === "Failed to fetch"
            ? "Could not load report — check you are on the same Wi‑Fi as the server"
            : err instanceof Error
              ? err.message
              : "Report not found"
        )
      );
  }, [token]);

  const shareUrl = token
    ? publicReportShareUrl(token, report?.publicReportUrl)
    : "";

  const copyLink = async () => {
    if (!shareUrl) return;
    const ok = await copyTextToClipboard(shareUrl);
    if (ok) {
      setCopied(true);
      setShareNote("");
      window.setTimeout(() => setCopied(false), 2000);
    } else {
      setShareNote("Could not copy — long-press the address bar to copy the link");
      window.setTimeout(() => setShareNote(""), 4000);
    }
  };

  const shareReport = async () => {
    if (!shareUrl || !report) return;
    const outcome = await shareLink({
      url: shareUrl,
      title: `${report.studentName} — ${report.testTitle}`,
      text: `Result summary for ${report.studentName}`,
    });
    if (outcome === "shared") {
      setShareNote("Shared");
    } else if (outcome === "copied") {
      setCopied(true);
      setShareNote("Link copied — paste in WhatsApp or SMS");
    } else if (outcome === "failed") {
      setShareNote("Share unavailable — use Copy link instead");
    } else {
      setShareNote("");
      return;
    }
    window.setTimeout(() => {
      setShareNote("");
      setCopied(false);
    }, 3000);
  };

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <PanelCard className="max-w-md text-center" hover={false}>
          <AnimatedIcon icon={AlertTriangle} tone="amber" motion="wiggle" size="lg" variant="soft" />
          <h1 className="mt-4 text-lg font-bold text-foreground">Report unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        </PanelCard>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="text-center">
          <AnimatedIcon icon={BarChart3} tone="sky" motion="pulse" size="lg" variant="ring" className="mx-auto" />
          <p className="mt-4 text-sm text-muted-foreground">Loading report…</p>
        </div>
      </div>
    );
  }

  const hasAnswerSheet = Boolean(report.answerSheetUrl);
  const performanceLabel =
    report.percentage != null
      ? report.percentage >= 75
        ? "Strong performance"
        : report.percentage >= 60
          ? "On track — keep practising"
          : "Focus areas identified"
      : null;

  return (
    <div className="min-h-[100dvh] bg-slate-100 pb-28">
      <header className="sticky top-0 z-10 border-b border-border bg-white px-3 py-3 sm:px-4">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <AnimatedIcon icon={BarChart3} tone="emerald" motion="float" size="md" variant="ring" className="hidden shrink-0 sm:flex" />
            <div className="min-w-0">
              <p className="truncate text-xs text-muted-foreground">{report.instituteName}</p>
              <h1 className="font-display text-base font-bold sm:text-lg">Result summary</h1>
            </div>
          </div>
          <div className="flex w-full shrink-0 flex-col items-stretch gap-2 sm:w-auto sm:items-end">
            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              {shareUrl && (
                <button
                  type="button"
                  onClick={copyLink}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800 transition-colors hover:bg-sky-100 active:scale-[0.98]"
                >
                  {copied ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy link"}
                </button>
              )}
              {shareUrl && (
                <button
                  type="button"
                  onClick={shareReport}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-primary/20 bg-primary px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary/90 active:scale-[0.98]"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Share
                </button>
              )}
            </div>
            {shareNote && (
              <p className="text-[11px] font-medium text-emerald-700 sm:text-right">{shareNote}</p>
            )}
          </div>
        </div>

        <PageTabs
          className="mx-auto mt-3 max-w-3xl"
          active={tab}
          onChange={(id) => setTab(id as ReportTab)}
          tabs={[
            { id: "summary", label: "Summary" },
            { id: "details", label: "Details" },
            { id: "answers", label: "Answer sheet", disabled: !hasAnswerSheet },
          ]}
        />
      </header>

      <main className="mx-auto max-w-3xl space-y-4 p-4">
        {tab === "answers" && (
          <>
            {hasAnswerSheet ? (
              <PanelCard className="overflow-hidden p-0" hover={false}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={report.answerSheetUrl}
                  alt={`Answer sheet for ${report.studentName}`}
                  className="w-full object-contain"
                />
              </PanelCard>
            ) : (
              <EmptyState
                title="No answer sheet uploaded"
                description="Your institute has not shared the scanned answer sheet for this test yet."
                icon={FileText}
                tone="slate"
              />
            )}
          </>
        )}

        {tab === "summary" && (
          <>
            <PanelCard hover={false}>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Student</dt>
                  <dd className="font-semibold text-foreground">{report.studentName}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Batch</dt>
                  <dd className="font-semibold text-foreground">{report.batchName || "—"}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Subject</dt>
                  <dd className="font-semibold text-foreground">{report.subjectName || "—"}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Test</dt>
                  <dd className="font-semibold text-foreground">{report.testTitle}</dd>
                </div>
                {report.batchTimeLabel && (
                  <div className="sm:col-span-2">
                    <dt className="text-muted-foreground">Batch timing</dt>
                    <dd className="font-semibold text-foreground">{report.batchTimeLabel}</dd>
                  </div>
                )}
              </dl>
            </PanelCard>

            <div className="grid gap-3 sm:grid-cols-3">
              <MetricTile
                label="Marks"
                tone="sky"
                icon={TrendingUp}
                value={
                  <>
                    {report.marksObtained ?? "—"}/{report.maxMarks ?? "—"}
                  </>
                }
                hint={`${report.percentage ?? "—"}%${report.grade ? ` · Grade ${report.grade}` : ""}`}
              />
              <MetricTile
                label="Rank"
                tone="amber"
                icon={Award}
                value={
                  <>
                    {report.rank ?? "—"}/{report.totalStudents ?? "—"}
                  </>
                }
                hint={report.percentileLabel || "—"}
              />
              <MetricTile
                label="Topic"
                tone="emerald"
                icon={BarChart3}
                value={report.topic || report.testTitle}
                hint={
                  report.weakTopicCount != null && report.weakTopicCount > 0
                    ? `${report.weakTopicCount} weak area(s)`
                    : undefined
                }
              />
            </div>

            {performanceLabel && (
              <PanelCard className="flex items-center gap-3 py-3" hover={false}>
                <AnimatedIcon icon={TrendingUp} tone="emerald" motion="pulse" size="sm" variant="soft" />
                <p className="text-sm font-medium text-foreground">{performanceLabel}</p>
              </PanelCard>
            )}

            {report.topicPerformance.length > 0 && (
              <PanelCard hover={false}>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold">Topic breakdown</h2>
                  <button
                    type="button"
                    onClick={() => setTab("details")}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    View full details
                  </button>
                </div>
                <div className="mt-4 space-y-3">
                  {report.topicPerformance.map((topic) => (
                    <TopicBar
                      key={topic.topic}
                      topic={topic.topic}
                      pct={Number(topic.averagePercentage)}
                      weak={topic.weak}
                      animated
                    />
                  ))}
                </div>
              </PanelCard>
            )}
          </>
        )}

        {tab === "details" && (
          <>
            <PanelCard hover={false}>
              <h2 className="font-display text-base font-bold">Test information</h2>
              <dl className="mt-2">
                <DetailRow label="Student" value={report.studentName} />
                <DetailRow label="Institute" value={report.instituteName} />
                <DetailRow label="Batch" value={report.batchName || "—"} />
                <DetailRow label="Subject" value={report.subjectName || "—"} />
                <DetailRow label="Test" value={report.testTitle} />
                <DetailRow label="Topic" value={report.topic || "—"} />
                <DetailRow label="Test date" value={formatDate(report.testDate)} />
                <DetailRow
                  label="Duration"
                  value={report.durationMinutes ? `${report.durationMinutes} minutes` : "—"}
                />
                <DetailRow label="Batch timing" value={report.batchTimeLabel || "—"} />
                <DetailRow label="Grade" value={report.grade || "—"} />
              </dl>
            </PanelCard>

            <PanelCard hover={false}>
              <div className="flex items-center gap-2">
                <AnimatedIcon icon={BarChart3} tone="sky" motion="float" size="sm" variant="soft" />
                <h2 className="font-display text-base font-bold">Score comparison</h2>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <MetricTile
                  label="Your score"
                  tone="sky"
                  value={`${report.percentage ?? "—"}%`}
                  hint={`${report.marksObtained ?? "—"}/${report.maxMarks ?? "—"} marks`}
                />
                <MetricTile
                  label="Class average"
                  tone="slate"
                  value={`${report.classAveragePercentage ?? "—"}%`}
                  hint={`${report.classAverageMarks ?? "—"}/${report.maxMarks ?? "—"} marks`}
                />
                <MetricTile
                  label="Class highest"
                  tone="emerald"
                  value={report.classTopMarks ?? "—"}
                  hint="Top marks in batch"
                />
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-xl border border-border px-3 py-2.5">
                  <AnimatedIcon icon={Award} tone="amber" motion="bounce" size="sm" variant="soft" />
                  <div>
                    <p className="text-xs text-muted-foreground">Rank in test</p>
                    <p className="text-sm font-bold">
                      {report.rank ?? "—"} of {report.totalStudents ?? "—"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-border px-3 py-2.5">
                  <AnimatedIcon icon={Calendar} tone="sky" motion="pulse" size="sm" variant="soft" />
                  <div>
                    <p className="text-xs text-muted-foreground">Percentile band</p>
                    <p className="text-sm font-bold">{report.percentileLabel || "—"}</p>
                  </div>
                </div>
              </div>
            </PanelCard>

            {report.remarks && (
              <PanelCard hover={false}>
                <div className="flex items-center gap-2">
                  <AnimatedIcon icon={FileText} tone="cyan" motion="float" size="sm" variant="soft" />
                  <h2 className="font-display text-base font-bold">Teacher remarks</h2>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-foreground">
                  {report.remarks}
                </p>
              </PanelCard>
            )}

            {report.topicPerformance.length > 0 && (
              <PanelCard hover={false}>
                <h2 className="font-display text-base font-bold">Topic-wise performance</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Based on all published tests for this student
                </p>
                <div className="mt-4 space-y-3">
                  {report.topicPerformance.map((topic) => (
                    <TopicBar
                      key={topic.topic}
                      topic={topic.topic}
                      pct={Number(topic.averagePercentage)}
                      weak={topic.weak}
                      attemptCount={topic.attemptCount}
                      animated
                    />
                  ))}
                </div>
              </PanelCard>
            )}

            {report.durationMinutes && (
              <PanelCard className="flex items-center gap-3 py-3" hover={false}>
                <AnimatedIcon icon={Clock} tone="slate" motion="none" size="sm" variant="soft" />
                <p className="text-sm text-muted-foreground">
                  Test duration: {report.durationMinutes} minutes
                </p>
              </PanelCard>
            )}
          </>
        )}
      </main>

      {tab === "summary" && hasAnswerSheet && (
        <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-sky-100 bg-white/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setTab("answers")}
            className="mx-auto flex w-full max-w-sm items-center justify-between gap-4 rounded-xl border border-sky-200 bg-white px-4 py-3 shadow-sm transition-colors hover:bg-sky-50"
          >
            <div className="text-left">
              <span className="block text-sm font-semibold text-sky-900">Score summary</span>
              <span className="text-[11px] text-muted-foreground">Switch to answer sheet</span>
            </div>
            <AnimatedIcon icon={FileText} tone="sky" motion="bounce" size="sm" variant="soft" />
          </button>
        </div>
      )}
    </div>
  );
}
