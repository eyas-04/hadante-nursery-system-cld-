"use client";

import type { ReactNode } from "react";
import NextLink from "next/link";
import { ChevronRight } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";

// Title of a settings sub-page, with a small "back to Settings" link above it.
interface SettingsPageHeaderProps {
  title: string;
  subtitle: string;
  action?: ReactNode; // e.g. a button on the other side
}

export function SettingsPageHeader({ title, subtitle, action }: SettingsPageHeaderProps) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <NextLink
          href="/settings"
          className="mb-2 inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-primary"
        >
          <ChevronRight className="size-4 ltr:rotate-180" />
          {t.settings.backToSettings}
        </NextLink>
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mt-1 text-muted">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}