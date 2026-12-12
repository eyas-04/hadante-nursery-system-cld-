"use client";

import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { authService } from "@/services/auth.service";
import { navItems } from "./navItems";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await authService.logout();
    router.push("/login");
  }

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={onClose} aria-hidden />
      )}

      <aside
        className={`fixed inset-y-0 start-0 z-40 flex w-64 flex-col border-e border-line bg-white pt-16 transition-transform lg:sticky lg:top-16 lg:z-0 lg:h-[calc(100vh-4rem)] lg:pt-0 ${
          open ? "" : "max-lg:ltr:-translate-x-full max-lg:rtl:translate-x-full"
        }`}
      >
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {navItems.map(({ href, labelKey, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <NextLink
                key={href}
                href={href}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-base transition-colors ${
                  active
                    ? "bg-primary-soft font-semibold text-primary"
                    : "text-ink hover:bg-page"
                }`}
              >
                <Icon className="size-6 shrink-0" strokeWidth={1.75} />
                <span>{t.nav[labelKey]}</span>
              </NextLink>
            );
          })}
        </nav>

        <div className="border-t border-line p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-base text-absent hover:bg-red-50"
          >
            <LogOut className="size-6 shrink-0 rtl:rotate-180" strokeWidth={1.75} />
            <span>{t.nav.logout}</span>
          </button>
        </div>
      </aside>
    </>
  );
}