"use client";

import { Bell, Globe, Menu, Search, Smile } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useAsync } from "@/hooks/useAsync";
import { authService } from "@/services/auth.service";

// "Ahmed Ali" -> "AA". Arabic names get one letter ("أحمد المدير" -> "أ"),
// because two separate Arabic letters look odd.
function initials(name: string) {
  if (/[\u0600-\u06FF]/.test(name)) return name.trim()[0] ?? "";
  const parts = name.trim().split(/\s+/);
  if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const { t, toggleLanguage } = useLanguage();
  const { data: user } = useAsync(() => authService.getCurrentUser());

  return (
    <header className="sticky top-0 z-50 flex h-16 items-center gap-3 border-b border-line bg-white px-4 lg:px-6">
      {/* Logo (same width as the sidebar on large screens) */}
      <div className="flex items-center gap-2 lg:w-58">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <Smile className="size-6" />
        </span>
        <span className="text-2xl font-bold text-primary">{t.appName}</span>
      </div>

      <button
        type="button"
        onClick={onMenuClick}
        aria-label={t.common.openMenu}
        className="rounded-lg p-2 text-ink hover:bg-page lg:hidden"
      >
        <Menu className="size-6" />
      </button>

      <div className="relative hidden w-full max-w-xs md:block">
        <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-5 text-muted" />
        <input
          type="search"
          placeholder={t.common.searchPlaceholder}
          className="h-11 w-full rounded-xl border border-line bg-page ps-10 pe-4 text-sm outline-none focus:border-primary"
        />
      </div>

      {/* Pushes the rest to the other side */}
      <div className="flex-1" />

      <button
        type="button"
        onClick={toggleLanguage}
        className="flex items-center gap-2 rounded-xl border-2 border-ink px-3 py-1.5 text-sm font-semibold hover:bg-page"
      >
        <span>{t.common.switchLanguage}</span>
        <Globe className="size-5" />
      </button>

      <button
        type="button"
        aria-label={t.common.notifications}
        className="relative rounded-lg p-2 text-muted hover:bg-page"
      >
        <Bell className="size-6" />
        <span className="absolute end-2 top-2 size-2 rounded-full bg-absent" />
      </button>

      {user && (
        <div className="hidden items-center gap-3 border-s border-line ps-4 sm:flex">
          <div className="text-start leading-tight">
            <p className="font-bold">{t.roles[user.role]}</p>
            <p className="text-sm text-muted">{user.name}</p>
          </div>
          <span className="flex size-11 items-center justify-center rounded-full bg-primary-soft font-bold text-primary">
            {initials(user.name)}
          </span>
        </div>
      )}
    </header>
  );
}