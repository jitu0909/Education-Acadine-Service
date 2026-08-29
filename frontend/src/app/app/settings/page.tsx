"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { FormAlert } from "@/components/ui/FormAlert";
import { PageHeader } from "@/components/ui/Table";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import {
  FieldErrors,
  getApiErrorMessage,
  getApiFieldErrors,
  hasFieldErrors,
  mergeFieldErrors,
  validateEmail,
  validateRequired,
} from "@/lib/validation";
import { api } from "@/services/api";
import type { Tenant } from "@/types";
import { useEffect, useState } from "react";

export default function SettingsPage() {
  const { user, loading } = useRequireAuth(["INSTITUTE_ADMIN"]);
  const [profile, setProfile] = useState<Tenant | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageVariant, setMessageVariant] = useState<"error" | "success">("success");
  const [profileErrors, setProfileErrors] = useState<FieldErrors>({});
  const [notifSettings, setNotifSettings] = useState({
    absentSmsEnabled: false,
    smsEnabled: false,
    emailEnabled: false,
    whatsappEnabled: false,
    resultNotificationsEnabled: true,
  });
  const [notifMessage, setNotifMessage] = useState("");
  const [notifVariant, setNotifVariant] = useState<"error" | "success">("success");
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
      api.getNotificationSettings().then(setNotifSettings).catch(console.error);
    }
  }, [user]);

  const handleSaveNotifications = async () => {
    setNotifMessage("");
    try {
      await api.updateNotificationSettings(notifSettings);
      setNotifVariant("success");
      setNotifMessage("Notification settings saved.");
    } catch (err) {
      setNotifVariant("error");
      setNotifMessage(getApiErrorMessage(err, "Failed to save notification settings"));
    }
  };

  const validateProfile = (): FieldErrors => {
    const errors: FieldErrors = {};
    const nameError = validateRequired(form.name, "Institute name");
    if (nameError) errors.name = nameError;
    if (form.email.trim()) {
      const emailError = validateEmail(form.email);
      if (emailError) errors.email = emailError;
    }
    return errors;
  };

  const handleSave = async () => {
    const clientErrors = validateProfile();
    setProfileErrors(clientErrors);
    setMessage("");
    if (hasFieldErrors(clientErrors)) return;

    setSaving(true);
    try {
      const updated = await api.updateInstituteProfile({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
      });
      setProfile(updated);
      setMessageVariant("success");
      setMessage("Institute profile saved.");
    } catch (err) {
      setProfileErrors(mergeFieldErrors({}, getApiFieldErrors(err)));
      setMessageVariant("error");
      setMessage(getApiErrorMessage(err, "Failed to save profile"));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) return <AuthLoadingScreen />;

  return (
    <DashboardLayout title="Settings">
      <PageHeader
        iconKey="settings"
        title="Institute Settings"
        description="Update your institute profile and branding"
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <h3 className="text-sm font-bold text-foreground">Profile & branding</h3>
        </CardHeader>
        <CardContent className="space-y-4">
          <FormAlert message={message} variant={messageVariant} />
          <Input label="Institute Name *" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            error={profileErrors.name} />
          <Input label="Contact Email" type="email" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            error={profileErrors.email} />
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
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </CardContent>
      </Card>

      <Card className="mt-6 max-w-2xl">
        <CardHeader>
          <h3 className="text-sm font-bold text-foreground">Notifications</h3>
          <p className="text-xs text-muted-foreground">
            In-app alerts are always sent to linked parent logins. Enable SMS/email below for
            messages on parent mobile and parent email (configure Gmail SMTP + SMS gateway on the server).
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          <FormAlert message={notifMessage} variant={notifVariant} />
          {[
            { key: "smsEnabled", label: "Enable SMS notifications" },
            { key: "absentSmsEnabled", label: "Send SMS when student is marked absent" },
            { key: "emailEnabled", label: "Enable email notifications (parent email + login email)" },
            { key: "whatsappEnabled", label: "Enable WhatsApp notifications (stub)" },
            { key: "resultNotificationsEnabled", label: "Notify parents when test results are uploaded" },
          ].map((item) => (
            <label key={item.key} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={notifSettings[item.key as keyof typeof notifSettings]}
                onChange={(e) =>
                  setNotifSettings({ ...notifSettings, [item.key]: e.target.checked })
                }
              />
              {item.label}
            </label>
          ))}
          <Button onClick={handleSaveNotifications}>Save Notification Settings</Button>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
