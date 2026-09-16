"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Select } from "@/components/ui/Modal";
import { Badge, PageHeader, Table, TableCell, TableRow } from "@/components/ui/Table";
import { useAuth } from "@/hooks/useAuth";
import { useNotify } from "@/hooks/useNotify";
import { getApiErrorMessage } from "@/lib/validation";
import { api } from "@/services/api";
import type { Batch, BatchAttendance, Course, StudentAttendanceHistory } from "@/types";
import { Check, RotateCcw, Save, X } from "lucide-react";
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
  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [courseId, setCourseId] = useState("");
  const [batchId, setBatchId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [subjectOptions, setSubjectOptions] = useState<{ value: string; label: string }[]>([]);
  const [date, setDate] = useState(localToday());
  const [attendance, setAttendance] = useState<BatchAttendance | null>(null);
  const [myAttendance, setMyAttendance] = useState<StudentAttendanceHistory | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth());
  const [selectedCourseKey, setSelectedCourseKey] = useState("all");
  const [selectedBatchKey, setSelectedBatchKey] = useState("all");
  const [statuses, setStatuses] = useState<Record<number, string>>({});
  const [saving, setSaving] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  const selectedBatch = useMemo(
    () => batches.find((b) => String(b.id) === batchId),
    [batches, batchId]
  );

  const courseOptions = useMemo(() => {
    const seen = new Map<string, string>();
    batches.forEach((b) => {
      seen.set(String(b.courseId), b.courseName ?? `Course ${b.courseId}`);
    });
    if (user?.role === "INSTITUTE_ADMIN") {
      courses.forEach((c) => {
        seen.set(String(c.id), c.name);
      });
    }
    return Array.from(seen.entries()).map(([value, label]) => ({ value, label }));
  }, [batches, courses, user?.role]);

  const batchesForCourse = useMemo(
    () => (courseId ? batches.filter((b) => String(b.courseId) === courseId) : []),
    [batches, courseId]
  );

  const batchSections = useMemo(() => myAttendance?.batches ?? [], [myAttendance?.batches]);

  const studentCourseOptions = useMemo(() => {
    const seen = new Map<number, string>();
    batchSections.forEach((section) => {
      if (section.courseId != null && !seen.has(section.courseId)) {
        seen.set(section.courseId, section.courseName ?? `Course ${section.courseId}`);
      }
    });
    return Array.from(seen.entries()).map(([id, name]) => ({
      value: String(id),
      label: name,
    }));
  }, [batchSections]);

  const sectionsForCourse = useMemo(() => {
    if (selectedCourseKey === "all") return batchSections;
    return batchSections.filter((section) => String(section.courseId) === selectedCourseKey);
  }, [batchSections, selectedCourseKey]);

  const activeSection = useMemo(() => {
    if (selectedBatchKey === "all") return null;
    return sectionsForCourse.find((section) => String(section.batchId) === selectedBatchKey) ?? null;
  }, [sectionsForCourse, selectedBatchKey]);

  const monthRecords = useMemo(() => {
    let sourceRecords: {
      date: string;
      status: string;
      subjectName?: string;
    }[];
    if (selectedBatchKey === "all") {
      const allowedBatchIds = new Set(
        sectionsForCourse.map((section) => section.batchId).filter(Boolean)
      );
      sourceRecords = (myAttendance?.records ?? []).filter(
        (record) => !record.batchId || allowedBatchIds.has(record.batchId)
      );
    } else {
      sourceRecords = activeSection?.records ?? [];
    }
    const todayStr = localToday();
    return sourceRecords
      .filter((record) => record.date.startsWith(selectedMonth) && record.date <= todayStr)
      .sort((a, b) => b.date.localeCompare(a.date) || (a.subjectName ?? "").localeCompare(b.subjectName ?? ""));
  }, [selectedMonth, myAttendance?.records, activeSection?.records, selectedBatchKey, sectionsForCourse]);

  const summaryCounts = useMemo(() => {
    if (selectedBatchKey !== "all") {
      return {
        present: activeSection?.presentCount ?? 0,
        absent: activeSection?.absentCount ?? 0,
        late: activeSection?.lateCount ?? 0,
      };
    }
    if (selectedCourseKey === "all") {
      return {
        present: myAttendance?.presentCount ?? 0,
        absent: myAttendance?.absentCount ?? 0,
        late: myAttendance?.lateCount ?? 0,
      };
    }
    return sectionsForCourse.reduce(
      (totals, section) => ({
        present: totals.present + section.presentCount,
        absent: totals.absent + section.absentCount,
        late: totals.late + section.lateCount,
      }),
      { present: 0, absent: 0, late: 0 }
    );
  }, [selectedBatchKey, selectedCourseKey, myAttendance, activeSection, sectionsForCourse]);

  const dateMin = batchId ? batchEarliestDate(selectedBatch) : undefined;
  const dateMax = localToday();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user || isStudent) return;
    api.getBatches().then(setBatches).catch(console.error);
    if (user.role === "INSTITUTE_ADMIN") {
      api.getCourses().then(setCourses).catch(console.error);
    }
  }, [user, isStudent]);

  useEffect(() => {
    if (isStudent || courseOptions.length !== 1 || courseId) return;
    setCourseId(courseOptions[0].value);
  }, [isStudent, courseOptions, courseId]);

  useEffect(() => {
    if (!user || !isStudent) return;
    const { from, to } = monthRange(selectedMonth);
    setLoadingData(true);
    api
      .getMyAttendance(from, to)
      .then((data) => {
        setMyAttendance(data);
        setSelectedCourseKey("all");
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

  useEffect(() => {
    if (isStudent || !batchId) {
      setSubjectOptions([]);
      setSubjectId("");
      return;
    }

    let cancelled = false;
    api
      .getAttendanceSubjects(Number(batchId))
      .then((subjects) => {
        if (cancelled) return;
        const options = subjects.map((subject) => ({
          value: String(subject.id),
          label: subject.name,
        }));
        setSubjectOptions(options);
        setSubjectId((current) => {
          if (current && options.some((option) => option.value === current)) return current;
          return options.length === 1 ? options[0].value : "";
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setSubjectOptions([]);
        setSubjectId("");
        const message = getApiErrorMessage(err, "");
        if (message && !/no subjects/i.test(message)) {
          notify.error("Could not load subjects", message);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [batchId, isStudent, notify]);

  const handleCourseChange = (nextCourseId: string) => {
    setCourseId(nextCourseId);
    setBatchId("");
    setSubjectId("");
    setSubjectOptions([]);
    setAttendance(null);
    setStatuses({});
  };

  const handleBatchChange = (nextBatchId: string) => {
    setBatchId(nextBatchId);
    setSubjectId("");
    setAttendance(null);
    setStatuses({});
    const batch = batches.find((b) => String(b.id) === nextBatchId);
    const min = batchEarliestDate(batch);
    setDate((current) => clampDate(current, min, dateMax));
  };

  const handleSubjectChange = (nextSubjectId: string) => {
    setSubjectId(nextSubjectId);
    setAttendance(null);
    setStatuses({});
  };

  const handleDateChange = (nextDate: string) => {
    setDate(clampDate(nextDate, dateMin, dateMax));
  };

  const loadAttendance = async (bId: string, sId: string, d: string) => {
    if (!bId || !sId || !d) return;
    setLoadingData(true);
    try {
      const data = await api.getBatchAttendance(Number(bId), Number(sId), d);
      setAttendance(data);
      const map: Record<number, string> = {};
      data.records.forEach((r) => {
        map[r.studentId] = r.status;
      });
      setStatuses(map);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load attendance";
      notify.error("Could not load attendance", message);
      setAttendance(null);
      setStatuses({});
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (isStudent || !batchId || !subjectId || !date) return;
    loadAttendance(batchId, subjectId, date);
  }, [batchId, subjectId, date, isStudent]);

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
    if (!batchId || !subjectId || !attendance) return;

    const records = attendance.records.map((r) => ({
      studentId: r.studentId,
      status: statuses[r.studentId] || "UNMARKED",
    }));

    const hasMarked = records.some((r) => r.status !== "UNMARKED");
    const hadSavedMarks = attendance.records.some(
      (r) => r.status && r.status !== "UNMARKED" && r.status !== "NOT_MARKED"
    );
    if (!hasMarked && !hadSavedMarks) {
      notify.warning("Mark at least one student, or clear existing marks before saving.");
      return;
    }

    setSaving(true);
    try {
      const saved = await api.saveBatchAttendance(
        Number(batchId),
        Number(subjectId),
        date,
        records
      );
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
        ? selectedCourseKey === "all"
          ? "All courses & batches"
          : studentCourseOptions.find((c) => c.value === selectedCourseKey)?.label ?? "Course"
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

        <div className="filter-bar mb-4 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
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
          {studentCourseOptions.length > 1 && (
            <Select
              label="Course"
              value={selectedCourseKey}
              onChange={(value) => {
                setSelectedCourseKey(value);
                setSelectedBatchKey("all");
              }}
              options={[
                { value: "all", label: "All courses" },
                ...studentCourseOptions,
              ]}
            />
          )}
          {sectionsForCourse.length > 1 && (
            <Select
              label="Batch"
              value={selectedBatchKey}
              onChange={setSelectedBatchKey}
              options={[
                { value: "all", label: "All batches in selection" },
                ...sectionsForCourse.map((section) => ({
                  value: String(section.batchId),
                  label: section.batchName ?? `Batch ${section.batchId}`,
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

        {sectionsForCourse.length > 1 && selectedBatchKey === "all" && (
          <div className="mb-4 grid gap-3 md:grid-cols-2">
            {sectionsForCourse.map((section) => (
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
          headers={["Date", "Subject", "Status"]}
          isEmpty={!loadingData && monthRecords.length === 0}
          emptyMessage={loadingData ? "Loading..." : "No attendance days in this month yet"}
        >
          {monthRecords.map((record) => (
            <TableRow key={`${record.date}-${record.subjectName ?? "general"}-${record.status}`}>
              <TableCell className="font-medium">
                {new Date(`${record.date}T00:00:00`).toLocaleDateString(undefined, {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </TableCell>
              <TableCell>{record.subjectName || "—"}</TableCell>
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
        description="Select course, batch, and subject, then mark daily attendance for enrolled students"
        action={
          attendance && (
            <Button onClick={handleSave} disabled={saving}>
              <Save className="mr-2 h-4 w-4" />
              {saving ? "Saving..." : "Save Attendance"}
            </Button>
          )
        }
      />

      <div className="filter-bar mb-4 grid gap-3 md:grid-cols-2 lg:grid-cols-5">
        <Select
          label="Course"
          value={courseId}
          onChange={handleCourseChange}
          options={courseOptions}
          placeholder="Select course"
        />
        <Select
          label="Batch"
          value={batchId}
          onChange={handleBatchChange}
          options={batchesForCourse.map((b) => ({ value: String(b.id), label: b.name }))}
          placeholder={courseId ? "Select batch" : "Select course first"}
        />
        <Select
          label="Subject"
          value={subjectId}
          onChange={handleSubjectChange}
          options={subjectOptions}
          placeholder={batchId ? "Select subject" : "Select batch first"}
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
            disabled={!batchId || !subjectId}
            onChange={(e) => handleDateChange(e.target.value)}
            className="flex h-11 w-full rounded-md border border-input bg-card px-3 text-base focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-60 sm:h-9 sm:text-sm"
          />
          {!courseId ? (
            <p className="text-xs text-muted-foreground">Select a course first.</p>
          ) : batchesForCourse.length === 0 ? (
            <p className="text-xs text-amber-700">
              No batches for this course yet. Create one under Batches, then return here.
            </p>
          ) : !batchId ? (
            <p className="text-xs text-muted-foreground">Select a batch, then choose a subject.</p>
          ) : subjectOptions.length === 0 ? (
            <p className="text-xs text-amber-700">
              No subjects for this batch. Add subjects under Courses or assign subject teachers in Batches.
            </p>
          ) : !subjectId ? (
            <p className="text-xs text-muted-foreground">Select a subject, then choose a date.</p>
          ) : dateMin ? (
            <p className="text-xs text-muted-foreground">
              Allowed dates: {new Date(`${dateMin}T00:00:00`).toLocaleDateString()} to today
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Mark attendance per subject for each day up to today.
            </p>
          )}
        </div>
        {attendance && (
          <div className="flex flex-col justify-end gap-2 pb-0.5">
            <p className="text-xs font-medium text-foreground">
              {attendance.subjectName ?? "Subject"} · {attendance.batchName}
            </p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="success">{attendance.presentCount} Present</Badge>
              <Badge variant="default">{attendance.lateCount ?? 0} Late</Badge>
              <Badge variant="warning">{attendance.absentCount} Absent</Badge>
            </div>
          </div>
        )}
      </div>

      {batchId && subjectId && (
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
                    <button
                      onClick={() => setStatus(r.studentId, "UNMARKED")}
                      className={`rounded-md p-1.5 ${!statuses[r.studentId] || statuses[r.studentId] === "UNMARKED" ? "bg-slate-100 text-slate-700" : "text-muted-foreground hover:bg-slate-50 hover:text-slate-700"}`}
                      title="Clear mark"
                    >
                      <RotateCcw className="h-4 w-4" />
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
