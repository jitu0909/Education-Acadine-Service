"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Select } from "@/components/ui/Modal";
import { Badge, PageHeader, Table, TableCell, TableRow } from "@/components/ui/Table";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/services/api";
import type { Batch, Student } from "@/types";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function MyStudentsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [batchId, setBatchId] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
    if (user && user.role !== "TEACHER") router.replace("/app");
  }, [user, loading, router]);

  useEffect(() => {
    if (user?.role === "TEACHER") {
      api.getBatches().then(setBatches).catch(console.error);
    }
  }, [user]);

  useEffect(() => {
    if (user?.role !== "TEACHER") return;
    setLoadingData(true);
    api
      .getStudents(0, undefined, batchId ? Number(batchId) : undefined)
      .then((res) => setStudents(res.content))
      .catch(console.error)
      .finally(() => setLoadingData(false));
  }, [user, batchId]);

  if (loading || !user || user.role !== "TEACHER") return <AuthLoadingScreen />;

  return (
    <DashboardLayout title="My Students">
      <PageHeader
        iconKey="students"
        title="My Students"
        description="Students enrolled in your batches"
      />

      <div className="filter-bar mb-4 max-w-sm">
        <Select
          label="Filter by batch"
          value={batchId}
          onChange={setBatchId}
          options={batches.map((b) => ({ value: String(b.id), label: b.name }))}
          placeholder="All my batches"
        />
      </div>

      <Table
        headers={["Name", "Mobile", "Batch", "Login"]}
        isEmpty={!loadingData && students.length === 0}
        emptyMessage={loadingData ? "Loading..." : "No students in your batches"}
      >
        {students.map((student) => (
          <TableRow key={student.id}>
            <TableCell className="font-medium">{student.name}</TableCell>
            <TableCell>{student.mobile || "—"}</TableCell>
            <TableCell>{student.batchName || "—"}</TableCell>
            <TableCell>
              <Badge variant={student.hasLogin ? "success" : "default"}>
                {student.hasLogin ? student.loginEmail : "No login"}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </Table>
    </DashboardLayout>
  );
}
