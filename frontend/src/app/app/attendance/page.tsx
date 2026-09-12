"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Select } from "@/components/ui/Modal";
import { Badge, PageHeader, Table, TableCell, TableRow } from "@/components/ui/Table";
import { useAuth } from "@/hooks/useAuth";
import { useNotify } from "@/hooks/useNotify";
import { api } from "@/services/api";
import type { Batch, BatchAttendance, StudentAttendanceHistory } from "@/types";
import { Check, Save, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

const localToday = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

/** Earliest selectable date: only when batch has an explicit start date (ED-017). */
function batchEarliestDate(batch?: Batch | null): string | undefined {
  if (!batch?.startDate) return undefined;
  return batch.startDate;
}

function clampDate(value: string, min?: string, max?: string): string {
  let next = value;
  if (min && next < min) next = min;
  if (max && next > max) next = max;
  return next;
}

const currentMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

function monthRange(month: string): { from: string; to: string } {
  const [year, monthNum] = month.split("-").map(Number);
  const from = `${month}-01`;
  const lastDay = new Date(year, monthNum, 0).getDate();
  const monthEnd = `${month}-${String(lastDay).padStart(2, "0")}`;
  const todayStr = localToday();
  return { from, to: monthEnd > todayStr ? todayStr : monthEnd };
}

function formatMonthLabel(month: string) {
  const [year, monthNum] = month.split("-").map(Number);
  return new Date(year, monthNum - 1, 1).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
}

function buildMonthRecords(month: string, records: { date: string; status: string }[]) {
  const byDate = new Map(records.map((record) => [record.date, record.status]));
  const [year, monthNum] = month.split("-").map(Number);
  const lastDay = new Date(year, monthNum, 0).getDate();
  const todayStr = localToday();
  const rows: { date: string; status: string }[] = [];

  for (let day = 1; day <= lastDay; day += 1) {
    const date = `${month}-${String(day).padStart(2, "0")}`;
    if (date > todayStr) break;
    rows.push({ date, status: byDate.get(date) ?? "NOT_MARKED" });
  }

  return rows.reverse();
}

function statusLabel(status: string | undefined) {
  if (!status || status === "UNMARKED" || status === "NOT_MARKED") return "Not marked";
  return status;
}

function statusVariant(status: string | undefined) {
  if (status === "PRESENT") return "success" as const;
  if (status === "LATE") return "warning" as const;
  if (status === "ABSENT") return "default" as const;
  return "default" as const;
}

export default function AttendancePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const notify = useNotify();
  const isStudent = user?.role === "STUDENT";
  const [batches, setBatches] = useState<Batch[]>([]);
  const [batchId, setBatchId] = useState("");
  const [date, setDate] = useState(localToday());
  const [attendance, setAttendance] = useState<BatchAttendance | null>(null);
  const [myAttendance, setMyAttendance] = useState<StudentAttendanceHistory | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth());
  const [selectedBatchKey, setSelectedBatchKey] = useState("all");
  const [statuses, setStatuses] = useState<Record<number, string>>({});
  const [saving, setSaving] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  const selectedBatch = useMemo(
    () => batches.find((b) => String(b.id) === batchId),
    [batches, batchId]
  );

  const batchSections = useMemo(() => myAttendance?.batches ?? [], [myAttendance?.batches]);

  const activeSection = useMemo(() => {
    if (selectedBatchKey === "all") return null;
    return batchSections.find((section) => String(section.batchId) === selectedBatchKey) ?? null;
  }, [batchSections, selectedBatchKey]);

  const monthRecords = useMemo(() => {
    const sourceRecords =
      selectedBatchKey === "all"
        ? myAttendance?.records ?? []
        : activeSection?.records ?? [];
    return buildMonthRecords(selectedMonth, sourceRecords);
  }, [selectedMonth, myAttendance?.records, activeSection?.records, selectedBatchKey]);

  const summaryCounts = useMemo(() => {
    if (selectedBatchKey === "all") {
      return {
        present: myAttendance?.presentCount ?? 0,
        absent: myAttendance?.absentCount ?? 0,
        late: myAttendance?.lateCount ?? 0,
      };
    }
    return {
      present: activeSection?.presentCount ?? 0,
      absent: activeSection?.absentCount ?? 0,
      late: activeSection?.lateCount ?? 0,
    };
  }, [selectedBatchKey, myAttendance, activeSection]);

  const dateMin = batchId ? batchEarliestDate(selectedBatch) : undefined;
  const dateMax = localToday();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user || isStudent) return;
    api.getBatches().then(setBatches).catch(console.error);
  }, [user, isStudent]);

  useEffect(() => {
    if (!user || !isStudent) return;
    const { from, to } = monthRange(selectedMonth);
    setLoadingData(true);
    api
      .getMyAttendance(from, to)
      .then((data) => {
        setMyAttendance(data);
        if (data.batches && data.batches.length === 1) {
          setSelectedBatchKey(String(data.batches[0].batchId));
        } else {
          setSelectedBatchKey("all");
        }
      })
      .catch(console.error)
      .finally(() => setLoadingData(false));
  }, [user, isStudent, selectedMonth]);

  useEffect(() => {
    if (!batchId) return;
    setDate((current) => clampDate(current, dateMin, dateMax));
  }, [batchId, dateMin, dateMax]);

  const handleBatchChange = (nextBatchId: string) => {
    setBatchId(nextBatchId);
    const batch = batches.find((b) => String(b.id) === nextBatchId);
    const min = batchEarliestDate(batch);
    setDate((current) => clampDate(current, min, dateMax));
  };

  const handleDateChange = (nextDate: string) => {
    setDate(clampDate(nextDate, dateMin, dateMax));
  };

  const loadAttendance = async (bId: string, d: string) => {
    if (!bId || !d) return;
    setLoadingData(true);
    try {
      const data = await api.getBatchAttendance(Number(bId), d);
      setAttendance(data);
      const map: Record<number, string> = {};
      data.records.forEach((r) => {
        map[r.studentId] = r.status;
      });
      setStatuses(map);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load attendance";
      notify.error("Invalid attendance date", message);
      setAttendance(null);
      setStatuses({});
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (isStudent || !batchId || !date) return;
    loadAttendance(batchId, date);
  }, [batchId, date, isStudent]);

  const setStatus = (studentId: number, status: string) => {
    setStatuses((prev) => ({ ...prev, [studentId]: status }));
  };

  const markAll = (status: string) => {
    if (!attendance) return;
    const map: Record<number, string> = {};
    attendance.records.forEach((r) => {
      map[r.studentId] = status;
    });
    setStatuses(map);
  };

  const handleSave = async () => {
    if (!batchId || !attendance) return;

    const records = attendance.records
      .filter((r) => {
        const status = statuses[r.studentId];
        return status && status !== "UNMARKED";
      })
      .map((r) => ({
        studentId: r.studentId,
        status: statuses[r.studentId],
      }));

    if (records.length === 0) {
      notify.warning("Mark at least one student before saving.");
      return;
    }

    setSaving(true);
    try {
      const saved = await api.saveBatchAttendance(Number(batchId), date, records);
      setAttendance(saved);
      const map: Record<number, string> = {};
      saved.records.forEach((r) => {
        map[r.studentId] = r.status;
      });
      setStatuses(map);
      notify.success("Attendance saved");
    } catch (err) {
      notify.error("Failed to save attendance", err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) return <AuthLoadingScreen />;

  if (isStudent) {
    const sectionLabel =
      selectedBatchKey === "all"
        ? "All batches"
        : activeSection
          ? activeSection.courseName
            ? `${activeSection.courseName} · ${activeSection.batchName ?? "Batch"}`
            : activeSection.batchName ?? "Batch"
          : "Batch";

    return (
      <DashboardLayout title="My Attendance">
        <PageHeader
          iconKey="attendance"
          title="My Attendance"
          description={`${sectionLabel} · ${formatMonthLabel(selectedMonth)}`}
        />

        <div className="filter-bar mb-4 grid gap-3 md:grid-cols-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Month
            </label>
            <input
              type="month"
              value={selectedMonth}
              max={currentMonth()}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="flex h-11 w-full rounded-md border border-input bg-card px-3 text-base focus:outline-none focus:ring-2 focus:ring-ring sm:h-9 sm:text-sm"
            />
          </div>
          {batchSections.length > 1 && (
            <Select
              label="Batch / course"
              value={selectedBatchKey}
              onChange={setSelectedBatchKey}
              options={[
                { value: "all", label: "All batches (combined)" },
                ...batchSections.map((section) => ({
                  value: String(section.batchId),
                  label: section.courseName
                    ? `${section.courseName} · ${section.batchName ?? "Batch"}`
                    : section.batchName ?? `Batch ${section.batchId}`,
                })),
              ]}
            />
          )}
          <div className="flex items-end gap-2 pb-0.5">
            <Badge variant="success">{summaryCounts.present} Present</Badge>
            <Badge variant="warning">{summaryCounts.absent} Absent</Badge>
            <Badge variant="default">{summaryCounts.late} Late</Badge>
          </div>
        </div>

        {batchSections.length > 1 && selectedBatchKey === "all" && (
          <div className="mb-4 grid gap-3 md:grid-cols-2">
            {batchSections.map((section) => (
              <div
                key={section.batchId}
                className="rounded-xl border border-border bg-card p-4 shadow-sm"
              >
                <p className="font-semibold text-foreground">
                  {section.courseName ?? section.batchName ?? "Batch"}
                </p>
                {section.courseName && section.batchName && (
                  <p className="text-sm text-muted-foreground">{section.batchName}</p>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge variant="success">{section.presentCount} Present</Badge>
                  <Badge variant="warning">{section.absentCount} Absent</Badge>
                  <Badge variant="default">{section.lateCount} Late</Badge>
                </div>
              </div>
            ))}
          </div>
        )}

        <Table
          headers={["Date", "Status"]}
          isEmpty={!loadingData && monthRecords.length === 0}
          emptyMessage={loadingData ? "Loading..." : "No attendance days in this month yet"}
        >
          {monthRecords.map((record) => (
            <TableRow key={`${record.date}-${record.status}`}>
              <TableCell className="font-medium">
                {new Date(`${record.date}T00:00:00`).toLocaleDateString(undefined, {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </TableCell>
              <TableCell>
                <Badge variant={statusVariant(record.status)}>{statusLabel(record.status)}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </Table>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Attendance">
      <PageHeader
        iconKey="attendance"
        title="Attendance"
        description="Mark daily attendance for a batch"
        action={
          attendance && (
            <Button onClick={handleSave} disabled={saving}>
              <Save className="mr-2 h-4 w-4" />
              {saving ? "Saving..." : "Save Attendance"}
            </Button>
          )
        }
      />

      <div className="filter-bar mb-4 grid gap-3 md:grid-cols-3">
        <Select
          label="Batch"
          value={batchId}
          onChange={handleBatchChange}
          options={batches.map((b) => ({ value: String(b.id), label: b.name }))}
          placeholder="Select batch"
        />
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Date
          </label>
          <input
            type="date"
            value={date}
            min={dateMin}
            max={dateMax}
            disabled={!batchId}
            onChange={(e) => handleDateChange(e.target.value)}
            className="flex h-11 w-full rounded-md border border-input bg-card px-3 text-base focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-60 sm:h-9 sm:text-sm"
          />
          {!batchId ? (
            <p className="text-xs text-muted-foreground">Select a batch first, then choose a date.</p>
          ) : dateMin ? (
            <p className="text-xs text-muted-foreground">
              Allowed dates: {new Date(`${dateMin}T00:00:00`).toLocaleDateString()} to today
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              You can mark or edit attendance for any past date up to today. Set a batch start date in
              Batches to block dates before the batch began.
            </p>
          )}
        </div>
        {attendance && (
          <div className="flex items-end gap-2 pb-0.5">
            <Badge variant="success">{attendance.presentCount} Present</Badge>
            <Badge variant="default">{attendance.lateCount ?? 0} Late</Badge>
            <Badge variant="warning">{attendance.absentCount} Absent</Badge>
          </div>
        )}
      </div>

      {batchId && (
        <>
          <div className="mb-4 flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => markAll("PRESENT")}>
              Mark All Present
            </Button>
            <Button size="sm" variant="secondary" onClick={() => markAll("ABSENT")}>
              Mark All Absent
            </Button>
          </div>

          <Table
            headers={["Student", "Status", "Actions"]}
            isEmpty={!loadingData && (!attendance || attendance.records.length === 0)}
            emptyMessage={loadingData ? "Loading..." : "No students in this batch"}
          >
            {attendance?.records.map((r) => (
              <TableRow key={r.studentId}>
                <TableCell className="font-medium">{r.studentName}</TableCell>
                <TableCell>
                  <Badge variant={statusVariant(statuses[r.studentId])}>
                    {statusLabel(statuses[r.studentId])}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setStatus(r.studentId, "PRESENT")}
                      className={`rounded-md p-1.5 ${statuses[r.studentId] === "PRESENT" ? "bg-emerald-100 text-emerald-700" : "text-muted-foreground hover:bg-emerald-50 hover:text-emerald-700"}`}
                      title="Present"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setStatus(r.studentId, "ABSENT")}
                      className={`rounded-md p-1.5 ${statuses[r.studentId] === "ABSENT" ? "bg-red-100 text-red-700" : "text-muted-foreground hover:bg-red-50 hover:text-red-700"}`}
                      title="Absent"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setStatus(r.studentId, "LATE")}
                      className={`rounded-md px-2 py-1 text-xs font-semibold ${statuses[r.studentId] === "LATE" ? "bg-amber-100 text-amber-700" : "text-muted-foreground hover:bg-amber-50 hover:text-amber-700"}`}
                    >
                      Late
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </Table>
        </>
      )}
    </DashboardLayout>
  );
}
