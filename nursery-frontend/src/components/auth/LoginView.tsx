"use client";

import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import NextImage from "next/image";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Globe, Lock, Phone, PhoneCall } from "lucide-react";
import type { Dictionary } from "@/i18n/ar";
import { useLanguage } from "@/i18n/LanguageProvider";
import { ApiError } from "@/lib/api/client";
import { SUPPORT_PHONE } from "@/lib/constants";
import { authService } from "@/services/auth.service";

// Jordanian mobile numbers: 077 / 078 / 079 + 7 digits
const PHONE_REGEX = /^07[789]\d{7}$/;

const subscribe = () => () => {};

type ErrorKey = keyof Dictionary["auth"]["errors"];

export function LoginView() {
  const { t, toggleLanguage } = useLanguage();
  const router = useRouter();

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  // We store the error *names* (not the text) so they translate when the language changes.
  const [errors, setErrors] = useState<{ phone?: ErrorKey; password?: ErrorKey; form?: ErrorKey }>({});
  const [submitting, setSubmitting] = useState(false);

  // If the user is already logged in, go straight to the dashboard.
  const loggedIn = useSyncExternalStore(subscribe, () => authService.isLoggedIn(), () => false);
  useEffect(() => {
    if (loggedIn) router.replace("/dashboard");
  }, [loggedIn, router]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    // 1) Check the fields before calling the backend
    const cleanPhone = phone.replace(/\s+/g, "");
    const newErrors: typeof errors = {};
    if (!cleanPhone) newErrors.phone = "phoneRequired";
    else if (!PHONE_REGEX.test(cleanPhone)) newErrors.phone = "phoneInvalid";
    if (!password) newErrors.password = "passwordRequired";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    // 2) Call the backend (or the mock)
    setSubmitting(true);
    try {
      await authService.login({ phone: cleanPhone, password });
      router.replace("/dashboard");
    } catch (err) {
      const wrongCredentials = err instanceof ApiError && (err.status === 401 || err.status === 400);
      setErrors({ form: wrongCredentials ? "invalidCredentials" : "generic" });
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-page px-4 py-8">
      {/* Logo: put the image file at public/hadante-logo.png */}
      <NextImage
        src="/hadante-logo.png"
        alt={t.appName}
        width={420}
        height={150}
        priority
        className="mb-8 h-auto w-64 sm:w-80"
      />

      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-line bg-white shadow-lg">
        {/* ----- Form ----- */}
        <form onSubmit={handleSubmit} noValidate className="space-y-5 p-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold">{t.auth.title}</h1>
            <p className="mt-2 text-muted">{t.auth.subtitle}</p>
          </div>

          {/* Phone */}
          <div>
            <label htmlFor="phone" className="mb-2 block font-bold">
              {t.auth.phoneLabel}
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute inset-y-0 start-4 my-auto size-5 text-muted" />
              <input
                id="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                dir="ltr"
                placeholder={t.auth.phonePlaceholder}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                aria-invalid={!!errors.phone}
                className="h-14 w-full rounded-xl border border-line bg-page text-left outline-none focus:border-brand ltr:pl-12 ltr:pr-4 rtl:pl-4 rtl:pr-12"
              />
            </div>
            {errors.phone && <p className="mt-1 text-sm text-absent">{t.auth.errors[errors.phone]}</p>}
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="mb-2 block font-bold">
              {t.auth.passwordLabel}
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute inset-y-0 start-4 my-auto size-5 text-muted" />
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                dir="ltr"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={!!errors.password}
                className="h-14 w-full rounded-xl border border-line bg-page text-left outline-none focus:border-brand ltr:pl-12 ltr:pr-4 rtl:pl-4 rtl:pr-12"
              />
            </div>
            {errors.password && <p className="mt-1 text-sm text-absent">{t.auth.errors[errors.password]}</p>}
          </div>

          <div className="flex justify-end">
            <NextLink href="/forgot-password" className="font-bold text-brand hover:underline">
              {t.auth.forgotPassword}
            </NextLink>
          </div>

          {errors.form && (
            <p className="rounded-lg bg-red-50 p-3 text-center text-sm text-absent">{t.auth.errors[errors.form]}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-brand text-lg font-bold text-white shadow-lg transition-colors hover:bg-brand-dark disabled:opacity-70"
          >
            <span>{submitting ? t.auth.submitting : t.auth.submit}</span>
            {/* arrow points left in Arabic, right in English */}
            <ArrowRight className="size-5 rtl:rotate-180" />
          </button>
        </form>

        {/* ----- Support + language ----- */}
        <div className="space-y-4 border-t border-line bg-page p-6 text-center">
          <p className="flex items-center justify-center gap-2 text-lg font-bold text-brand">
            <PhoneCall className="size-5" />
            {t.auth.support}
          </p>
          <a
            href={`tel:${SUPPORT_PHONE}`}
            dir="ltr"
            className="block text-lg font-bold tracking-wider text-ink"
          >
            {SUPPORT_PHONE}
          </a>
          <hr className="mx-auto w-1/2 border-line" />
          <button
            type="button"
            onClick={toggleLanguage}
            className="inline-flex items-center gap-2 font-semibold text-muted hover:text-ink"
          >
            <Globe className="size-5" />
            <span>{t.common.switchLanguage}</span>
          </button>
        </div>
      </div>

      <p className="mt-8 text-sm text-muted">
        © 2026 {t.auth.rightsReserved}
      </p>
    </div>
  );
}
