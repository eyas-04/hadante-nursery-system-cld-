"use client";

// The /settings page: 6 cards in two groups.

import { useState } from "react";
import NextLink from "next/link";
import { Bell, Building2, CreditCard, Database, User, Users, type LucideIcon } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { toISODate } from "@/i18n/format";
import { downloadBlob } from "@/lib/download";
import { settingsService } from "@/services/settings.service";

interface CardContentProps {
  icon: LucideIcon;
  title: string;
  description: string;
  badge?: string; // e.g. "Coming soon"
}

function CardContent({ icon: Icon, title, description, badge }: CardContentProps) {
  return (
    <>
      <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
        <Icon className="size-6" />
      </span>
      <span className="min-w-0 flex-1 text-start">
        <span className="block text-lg font-bold">{title}</span>
        <span className="block text-sm text-muted">{description}</span>
      </span>
      {badge && <span className="rounded-full bg-page px-3 py-1 text-xs font-semibold text-muted">{badge}</span>}
    </>
  );
}

const cardClass =
  "flex w-full items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-sm transition-colors";

export function SettingsHub() {
  const { t } = useLanguage();
  const s = t.settings;
  const [backingUp, setBackingUp] = useState(false);
  const [backupFailed, setBackupFailed] = useState(false);

  async function handleBackup() {
    setBackingUp(true);
    setBackupFailed(false);
    try {
      const data = await settingsService.getBackup();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      downloadBlob(`nursery-backup-${toISODate()}.json`, blob);
    } catch {
      setBackupFailed(true);
    } finally {
      setBackingUp(false);
    }
  }

  const linkCard = (href: string, icon: LucideIcon, card: { title: string; description: string }) => (
    <NextLink href={href} className={`${cardClass} hover:border-primary/40 hover:bg-primary-soft/30`}>
      <CardContent icon={icon} {...card} />
    </NextLink>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">{s.title}</h1>
        <p className="mt-1 text-muted">{s.subtitle}</p>
      </div>

      {backupFailed && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 font-semibold text-absent">
          {s.backupFailed}
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Account */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold">{s.accountSection}</h2>
          {linkCard("/settings/profile", User, s.cards.profile)}
          {linkCard("/settings/my-subscription", CreditCard, s.cards.billing)}
          {/* No design for notifications yet */}
          <button type="button" disabled title={s.comingSoon} className={`${cardClass} cursor-not-allowed opacity-70`}>
            <CardContent icon={Bell} {...s.cards.notifications} badge={s.comingSoon} />
          </button>
        </section>

        {/* Nursery */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold">{s.nurserySection}</h2>
          {linkCard("/settings/facility", Building2, s.cards.facility)}
          {linkCard("/settings/staff", Users, s.cards.staff)}
          {/* Downloads all the data as a .json file */}
          <button
            type="button"
            onClick={handleBackup}
            disabled={backingUp}
            className={`${cardClass} hover:border-primary/40 hover:bg-primary-soft/30 disabled:cursor-wait disabled:opacity-70`}
          >
            <CardContent
              icon={Database}
              title={s.cards.backup.title}
              description={backingUp ? s.backupDownloading : s.cards.backup.description}
            />
          </button>
        </section>
      </div>
    </div>
  );
}