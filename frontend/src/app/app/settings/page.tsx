"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/Table";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { api } from "@/services/api";
import type { Tenant } from "@/types";
import { useEffect, useState } from "react";

export default function SettingsPage() {
  const { user, loading } = useRequireAuth(["INSTITUTE_ADMIN"]);
  const [profile, setProfile] = useState<Tenant | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    logoUrl: "",
    primaryColor: "#2563EB",
  });

  useEffect(() => {
    if (user?.role === "INSTITUTE_ADMIN") {
      api.getInstituteProfile().then((p) => {
        setProfile(p);
        setForm({
          name: p.name || "",
          email: p.email || "",
          phone: p.phone || "",
          address: p.address || "",
          logoUrl: p.logoUrl || "",
          primaryColor: p.primaryColor || "#2563EB",
        });
      }).catch(console.error);
    }
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    setMessage("");
    try {
      const updated = await api.updateInstituteProfile(form);
      setProfile(updated);
      setMessage("Institute profile saved.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) return null;

  return (
    <DashboardLayout title="Settings">
      <PageHeader
        title="Institute Settings"
        description="Update your institute profile and branding"
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <h3 className="text-sm font-bold text-foreground">Profile & branding</h3>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input label="Institute Name" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Contact Email" type="email" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Phone" value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="Address" value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <Input label="Logo URL" value={form.logoUrl}
            onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} />
          <Input label="Primary Color" type="color" value={form.primaryColor}
            onChange={(e) => setForm({ ...form, primaryColor: e.target.value })} />
          {profile?.planName && (
            <p className="text-sm text-muted-foreground">Plan: {profile.planName}</p>
          )}
          {message && <p className="text-sm font-medium text-foreground">{message}</p>}
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
