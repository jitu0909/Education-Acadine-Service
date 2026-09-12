"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { FormAlert } from "@/components/ui/FormAlert";
import { PageHeader } from "@/components/ui/Table";
import { useAuth } from "@/hooks/useAuth";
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
  const { user: authUser } = useAuth();
  const [profile, setProfile] = useState<Tenant | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageVariant, setMessageVariant] = useState<"error" | "success">("success");
  const [profileErrors, setProfileErrors] = useState<FieldErrors>({});
  const [userProfileMessage, setUserProfileMessage] = useState("");
  const [userProfileVariant, setUserProfileVariant] = useState<"error" | "success">("success");
  const [userProfileSaving, setUserProfileSaving] = useState(false);
  const [userProfileForm, setUserProfileForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [notifSettings, setNotifSettings] = useState({
    absentSmsEnabled: true,
    smsEnabled: true,
    emailEnabled: true,
    whatsappEnabled: false,
    resultNotificationsEnabled: true,
    serverEmailConfigured: false,
    serverSmsConfigured: false,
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
      api.getNotificationSettings().then((s) =>
        setNotifSettings({
          absentSmsEnabled: s.absentSmsEnabled,
          smsEnabled: s.smsEnabled,
          emailEnabled: s.emailEnabled,
          whatsappEnabled: s.whatsappEnabled,
          resultNotificationsEnabled: s.resultNotificationsEnabled,
          serverEmailConfigured: s.serverEmailConfigured ?? false,
          serverSmsConfigured: s.serverSmsConfigured ?? false,
        })
      ).catch(console.error);
    }
  }, [user]);

  useEffect(() => {
    if (authUser) {
      setUserProfileForm((prev) => ({
        ...prev,
        firstName: authUser.firstName || "",
        lastName: authUser.lastName || "",
        email: authUser.email || "",
      }));
    }
  }, [authUser]);

  const handleSaveUserProfile = async () => {
    setUserProfileMessage("");
    const emailError = validateEmail(userProfileForm.email);
    if (emailError) {
      setUserProfileVariant("error");
      setUserProfileMessage(emailError);
      return;
    }
    if (userProfileForm.newPassword && userProfileForm.newPassword !== userProfileForm.confirmPassword) {
      setUserProfileVariant("error");
      setUserProfileMessage("New passwords do not match");
      return;
    }
    setUserProfileSaving(true);
    try {
      const updated = await api.updateProfile({
        firstName: userProfileForm.firstName.trim(),
        lastName: userProfileForm.lastName.trim(),
        email: userProfileForm.email.trim(),
        currentPassword: userProfileForm.currentPassword || undefined,
        newPassword: userProfileForm.newPassword || undefined,
      });
      setUserProfileVariant("success");
      setUserProfileMessage("Profile updated.");
      setUserProfileForm((prev) => ({
        ...prev,
        firstName: updated.firstName || prev.firstName,
        lastName: updated.lastName || prev.lastName,
        email: updated.email || prev.email,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }));
    } catch (err) {
      setUserProfileVariant("error");
      setUserProfileMessage(getApiErrorMessage(err, "Failed to update profile"));
    } finally {
      setUserProfileSaving(false);
    }
  };

  const handleSaveNotifications = async () => {
    setNotifMessage("");
    try {
      const { serverEmailConfigured, serverSmsConfigured, ...payload } = notifSettings;
      const saved = await api.updateNotificationSettings(payload);
      setNotifSettings({
        absentSmsEnabled: saved.absentSmsEnabled,
        smsEnabled: saved.smsEnabled,
        emailEnabled: saved.emailEnabled,
        whatsappEnabled: saved.whatsappEnabled,
        resultNotificationsEnabled: saved.resultNotificationsEnabled,
        serverEmailConfigured: saved.serverEmailConfigured ?? false,
        serverSmsConfigured: saved.serverSmsConfigured ?? false,
      });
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
          <h3 className="text-sm font-bold text-foreground">My Profile</h3>
          <p className="text-xs text-muted-foreground">Update your admin account details</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <FormAlert message={userProfileMessage} variant={userProfileVariant} />
          <Input
            label="First Name"
            value={userProfileForm.firstName}
            onChange={(e) => setUserProfileForm({ ...userProfileForm, firstName: e.target.value })}
          />
          <Input
            label="Last Name"
            value={userProfileForm.lastName}
            onChange={(e) => setUserProfileForm({ ...userProfileForm, lastName: e.target.value })}
          />
          <Input
            label="Login Email"
            type="email"
            value={userProfileForm.email}
            onChange={(e) => setUserProfileForm({ ...userProfileForm, email: e.target.value })}
          />
          <Input
            label="Current Password"
            type="text"
            value="••••••••"
            readOnly
            disabled
          />
          <p className="text-xs text-muted-foreground">
            Your password is hidden for security. Enter your current password below only when changing it.
          </p>
          <Input
            label="Current Password (required to change password)"
            type="password"
            value={userProfileForm.currentPassword}
            onChange={(e) => setUserProfileForm({ ...userProfileForm, currentPassword: e.target.value })}
            placeholder="Enter current password to set a new one"
          />
          <Input
            label="New Password"
            type="password"
            value={userProfileForm.newPassword}
            onChange={(e) => setUserProfileForm({ ...userProfileForm, newPassword: e.target.value })}
          />
          <Input
            label="Confirm New Password"
            type="password"
            value={userProfileForm.confirmPassword}
            onChange={(e) => setUserProfileForm({ ...userProfileForm, confirmPassword: e.target.value })}
          />
          <Button onClick={handleSaveUserProfile} disabled={userProfileSaving}>
            {userProfileSaving ? "Saving..." : "Save Profile"}
          </Button>
        </CardContent>
      </Card>

      <Card className="mt-6 max-w-2xl">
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
            Parents receive SMS on their mobile and email when a student is marked absent or when
            test marks are uploaded. In-app alerts always go to linked parent logins.
          </p>
          {!notifSettings.serverEmailConfigured || !notifSettings.serverSmsConfigured ? (
            <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              Server setup required on Render:
              {!notifSettings.serverEmailConfigured && (
                <span className="block mt-1">Email: set EMAIL_PROVIDER=smtp, SMTP_* and EMAIL_FROM</span>
              )}
              {!notifSettings.serverSmsConfigured && (
                <span className="block mt-1">SMS: set SMS_PROVIDER=msg91 (or http) with gateway keys</span>
              )}
            </div>
          ) : (
            <p className="mt-2 text-xs font-medium text-emerald-700">
              Email and SMS providers are configured on the server.
            </p>
          )}
        </CardHeader>
        <CardContent className="space-y-3">
          <FormAlert message={notifMessage} variant={notifVariant} />
          {[
            { key: "smsEnabled", label: "Send SMS to parent mobile (results + absent)" },
            { key: "absentSmsEnabled", label: "Include absent alerts in SMS" },
            { key: "emailEnabled", label: "Send email to parent email (results + absent)" },
            { key: "whatsappEnabled", label: "Enable WhatsApp notifications (stub)" },
            { key: "resultNotificationsEnabled", label: "Notify when teacher/admin uploads test marks" },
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
