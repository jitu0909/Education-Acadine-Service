"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Select } from "@/components/ui/Modal";
import { Badge, PageHeader, Table, TableCell, TableRow } from "@/components/ui/Table";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/services/api";
import type { Batch, BatchAttendance, StudentAttendanceHistory } from "@/types";
import { Check, Save, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

const today = () => new Date().toISOString().split("T")[0];

function statusLabel(status: string | undefined) {
  if (!status || status === "UNMARKED") return "Unmarked";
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
  const isStudent = user?.role === "STUDENT";
  const [batches, setBatches] = useState<Batch[]>([]);
  const [batchId, setBatchId] = useState("");
  const [date, setDate] = useState(today());
  const [attendance, setAttendance] = useState<BatchAttendance | null>(null);
  const [myAttendance, setMyAttendance] = useState<StudentAttendanceHistory | null>(null);
  const [statuses, setStatuses] = useState<Record<number, string>>({});
  const [saving, setSaving] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  const selectedBatch = useMemo(
    () => batches.find((b) => String(b.id) === batchId),
    [batches, batchId]
  );

  const dateMin = selectedBatch?.startDate || undefined;
  const dateMax = today();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user || isStudent) return;
    api.getBatches().then(setBatches).catch(console.error);
  }, [user, isStudent]);

  useEffect(() => {
    if (!user || !isStudent) return;
    setLoadingData(true);
    api
      .getMyAttendance()
      .then(setMyAttendance)
      .catch(console.error)
      .finally(() => setLoadingData(false));
  }, [user, isStudent]);

  useEffect(() => {
    if (!selectedBatch?.startDate || !date) return;
    if (date < selectedBatch.startDate) {
      setDate(selectedBatch.startDate);
    } else if (date > dateMax) {
      setDate(dateMax);
    }
  }, [selectedBatch?.startDate, date, dateMax]);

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
      console.error(err);
      setAttendance(null);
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
      alert("Mark at least one student before saving.");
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
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) return <AuthLoadingScreen />;

  if (isStudent) {
    return (
      <DashboardLayout title="My Attendance">
        <PageHeader
          iconKey="attendance"
          title="My Attendance"
          description={
            myAttendance?.batchName
              ? `${myAttendance.batchName} · last 30 days`
              : "Your attendance history"
          }
        />

        <div className="mb-4 flex gap-2">
          <Badge variant="success">{myAttendance?.presentCount ?? 0} Present</Badge>
          <Badge variant="warning">{myAttendance?.absentCount ?? 0} Absent</Badge>
          <Badge variant="default">{myAttendance?.lateCount ?? 0} Late</Badge>
        </div>

        <Table
          headers={["Date", "Status"]}
          isEmpty={!loadingData && (myAttendance?.records.length ?? 0) === 0}
          emptyMessage={loadingData ? "Loading..." : "No attendance records yet"}
        >
          {myAttendance?.records.map((record) => (
            <TableRow key={record.date}>
              <TableCell className="font-medium">{record.date}</TableCell>
              <TableCell>
                <Badge
                  variant={
                    record.status === "PRESENT"
                      ? "success"
                      : record.status === "LATE"
                      ? "warning"
                      : "default"
                  }
                >
                  {record.status}
                </Badge>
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
          onChange={setBatchId}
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
            onChange={(e) => setDate(e.target.value)}
            className="flex h-11 w-full rounded-md border border-input bg-card px-3 text-base focus:outline-none focus:ring-2 focus:ring-ring sm:h-9 sm:text-sm"
          />
        </div>
        {attendance && (
          <div className="flex items-end gap-2 pb-0.5">
            <Badge variant="success">{attendance.presentCount} Present</Badge>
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
