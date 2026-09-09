"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { InstituteContactCard } from "@/components/dashboard/InstituteContactCard";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { Input } from "@/components/ui/Input";
import { StatCard } from "@/components/ui/StatCard";
import { useAuth } from "@/hooks/useAuth";
import { getApiErrorMessage } from "@/lib/validation";
import { api } from "@/services/api";
import type { Student, StudentDashboard } from "@/types";
import { BookOpen, GraduationCap, Layers, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function MyBatchPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<Student | null>(null);
  const [dashboard, setDashboard] = useState<StudentDashboard | null>(null);
  const [mobile, setMobile] = useState("");
  const [savingMobile, setSavingMobile] = useState(false);
  const [mobileMessage, setMobileMessage] = useState("");
  const [mobileVariant, setMobileVariant] = useState<"error" | "success">("success");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
    if (user && user.role !== "STUDENT") router.replace("/app");
  }, [user, loading, router]);

  useEffect(() => {
    if (user?.role === "STUDENT") {
      api.getMyProfile().then((p) => {
        setProfile(p);
        setMobile(p.mobile ?? "");
      }).catch(console.error);
      api.getStudentDashboard().then(setDashboard).catch(console.error);
    }
  }, [user]);

  const handleSaveMobile = async () => {
    setMobileMessage("");
    setSavingMobile(true);
    try {
      const updated = await api.updateMyProfile({ mobile: mobile.trim() });
      setProfile(updated);
      setMobile(updated.mobile ?? "");
      setMobileVariant("success");
      setMobileMessage("Mobile number saved.");
    } catch (err) {
      setMobileVariant("error");
      setMobileMessage(getApiErrorMessage(err, "Failed to save mobile number"));
    } finally {
      setSavingMobile(false);
    }
  };

  if (loading || !user || user.role !== "STUDENT") return <AuthLoadingScreen />;

  return (
    <DashboardLayout title="My Batch">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Batch" value={dashboard?.batchName ?? "—"} icon={Layers} theme="violet" />
        <StatCard label="Course" value={dashboard?.courseName ?? "—"} icon={BookOpen} theme="blue" />
        <StatCard label="Teacher" value={dashboard?.teacherName ?? "—"} icon={GraduationCap} theme="indigo" />
        <StatCard
          label="Classmates"
          value={dashboard?.classmateCount ?? 0}
          icon={Users}
          theme="emerald"
        />
      </div>

      <div className="bento-card mt-6">
        <h3 className="font-display text-base font-bold">Enrollment details</h3>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Student name</dt>
            <dd className="font-medium">{profile?.name ?? user.firstName}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Batch</dt>
            <dd className="font-medium">{profile?.batchName ?? dashboard?.batchName ?? "Not assigned"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Course</dt>
            <dd className="font-medium">{dashboard?.courseName ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Admission date</dt>
            <dd className="font-medium">{profile?.admissionDate ?? "—"}</dd>
          </div>
        </dl>
        {dashboard?.courseDescription && (
          <p className="mt-4 text-sm text-muted-foreground">{dashboard.courseDescription}</p>
        )}
      </div>

      <div className="bento-card mt-6">
        <h3 className="font-display text-base font-bold">My batches</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          All batches you are enrolled in at this institute.
        </p>
        {(dashboard?.batches?.length ?? 0) > 0 ? (
          <ul className="mt-4 space-y-3">
            {dashboard?.batches?.map((batch) => (
              <li
                key={batch.id}
                className="rounded-xl border border-border px-4 py-3 text-sm"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{batch.name ?? `Batch #${batch.id}`}</p>
                  {batch.primary ? (
                    <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-sky-800">
                      Primary
                    </span>
                  ) : null}
                </div>
                {batch.courseName ? (
                  <p className="mt-1 text-muted-foreground">Course: {batch.courseName}</p>
                ) : null}
                {batch.teacherName ? (
                  <p className="text-muted-foreground">Teacher: {batch.teacherName}</p>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">
            {dashboard?.batchName ?? "Not assigned to a batch yet"}
          </p>
        )}
      </div>

      <InstituteContactCard
        className="mt-6"
        teacherName={dashboard?.teacherName}
        teacherEmail={dashboard?.teacherEmail}
        teacherMobile={dashboard?.teacherMobile}
      />

      <div className="bento-card mt-6 max-w-xl">
        <h3 className="font-display text-base font-bold">My contact number</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Add or update your mobile number for institute records.
        </p>
        <div className="mt-4 space-y-3">
          <FormAlert message={mobileMessage} variant={mobileVariant} />
          <Input
            label="Mobile"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="Enter your mobile number"
          />
          <Button onClick={handleSaveMobile} disabled={savingMobile}>
            {savingMobile ? "Saving..." : "Save Mobile"}
          </Button>
        </div>
      </div>

      {(dashboard?.subjects?.length ?? 0) > 0 && (
        <div className="bento-card mt-6">
          <h3 className="font-display text-base font-bold">Subjects in your course</h3>
          <ul className="mt-4 space-y-3">
            {dashboard?.subjects?.map((subject) => (
              <li key={subject.id} className="rounded-xl border border-border px-4 py-3">
                <p className="font-medium">{subject.name}</p>
                {subject.description && (
                  <p className="mt-1 text-sm text-muted-foreground">{subject.description}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </DashboardLayout>
  );
}
