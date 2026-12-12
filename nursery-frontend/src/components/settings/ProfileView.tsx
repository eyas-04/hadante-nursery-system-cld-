"use client";

import { useState, type FormEvent } from "react";
import { KeyRound, Lock, Mail, Save, User as UserIcon } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useAsync } from "@/hooks/useAsync";
import { MIN_PASSWORD_LENGTH } from "@/lib/validation";
import { authService } from "@/services/auth.service";
import { settingsService } from "@/services/settings.service";
import type { User } from "@/types";
import { LoadingBox } from "@/components/dashboard/LoadingBox";
import { FormMessage } from "./FormMessage";
import { IconField } from "./IconField";
import { SettingsPageHeader } from "./SettingsPageHeader";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
type ErrorKey = "nameRequired" | "emailInvalid" | "passwordShort" | "passwordMismatch" | "saveFailed";

function ProfileForm({ user }: { user: User }) {
  const { t } = useLanguage();
  const p = t.settings.profile;

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email ?? "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<ErrorKey | null>(null);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaved(false);
    if (!name.trim()) return setError("nameRequired");
    if (!EMAIL_REGEX.test(email.trim())) return setError("emailInvalid");
    if (password || confirm) {
      if (password.length < MIN_PASSWORD_LENGTH) return setError("passwordShort");
      if (password !== confirm) return setError("passwordMismatch");
    }

    setError(null);
    setSaving(true);
    try {
      await settingsService.updateProfile({
        name: name.trim(),
        email: email.trim(),
        ...(password ? { password } : {}), // only send a password when one was typed
      });
      setPassword("");
      setConfirm("");
      setSaved(true);
    } catch {
      setError("saveFailed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} onChange={() => setError(null)} noValidate className="space-y-6 rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
      {saved && <FormMessage type="success" text={t.settings.saved} onClose={() => setSaved(false)} />}
      {error && <FormMessage type="error" text={p.errors[error]} />}

      <IconField id="profile-name" label={p.name} icon={UserIcon} value={name} onChange={(e) => setName(e.target.value)} invalid={error === "nameRequired"} autoComplete="name" />
      <IconField id="profile-email" label={p.email} icon={Mail} type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} invalid={error === "emailInvalid"} autoComplete="email" className="text-start rtl:text-right" />

      <hr className="border-line" />
      <p className="rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm font-semibold text-yellow-700">{p.passwordHint}</p>

      <IconField id="profile-password" label={p.password} icon={Lock} type="password" value={password} onChange={(e) => setPassword(e.target.value)} invalid={error === "passwordShort"} autoComplete="new-password" />
      <IconField id="profile-confirm" label={p.confirmPassword} icon={KeyRound} type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} invalid={error === "passwordMismatch"} autoComplete="new-password" />

      <button type="submit" disabled={saving} className="flex h-14 items-center gap-2 rounded-xl bg-primary px-8 text-lg font-bold text-white shadow-md hover:bg-primary/90 disabled:opacity-60">
        <Save className="size-5" />
        {saving ? t.settings.saving : t.settings.save}
      </button>
    </form>
  );
}

export function ProfileView() {
  const { t } = useLanguage();
  const { data, error, reload } = useAsync(() => authService.getCurrentUser());

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <SettingsPageHeader title={t.settings.profile.title} subtitle={t.settings.profile.subtitle} />
      {error || !data ? (
        <div className="rounded-2xl border border-line bg-white shadow-sm">
          <LoadingBox error={error} onRetry={reload} />
        </div>
      ) : (
        <ProfileForm key={data.id} user={data} />
      )}
    </div>
  );
}