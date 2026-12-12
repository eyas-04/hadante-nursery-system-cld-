"use client";

import { CalendarDays, Check, CreditCard, Download, History } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { formatDate, formatNumber } from "@/i18n/format";
import { useAsync } from "@/hooks/useAsync";
import { settingsService } from "@/services/settings.service";
import { LoadingBox } from "@/components/dashboard/LoadingBox";
import { SettingsPageHeader } from "./SettingsPageHeader";

export function MySubscriptionView() {
  const { t, lang } = useLanguage();
  const b = t.settings.billing;
  const currency = t.subscriptions.currency;
  const { data, error, reload } = useAsync(() => settingsService.getBilling());

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <SettingsPageHeader title={b.title} subtitle={b.subtitle} />

      {error || !data ? (
        <div className="rounded-2xl border border-line bg-white shadow-sm">
          <LoadingBox error={error} onRetry={reload} />
        </div>
      ) : (
        <>
          {/* Current plan */}
          <section className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-gradient-to-br from-primary to-primary-dark p-8 text-white shadow-lg">
            <div className="space-y-3">
              <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-sm font-bold">
                {b.status[data.status]}
              </span>
              <h2 className="text-3xl font-bold">{data.planName}</h2>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-white/90">
                <span className="flex items-center gap-2">
                  <CalendarDays className="size-5" />
                  {data.status === "active" ? b.activeUntil(formatDate(data.endDate)) : b.expiredOn(formatDate(data.endDate))}
                </span>
                <span className="flex items-center gap-2">
                  <CreditCard className="size-5" />
                  {formatNumber(data.price, lang)} {currency} {b.perYear}
                </span>
              </div>
            </div>
            {/* Payment screen not designed yet */}
            <button
              type="button"
              disabled
              title={t.settings.comingSoon}
              className="cursor-not-allowed rounded-xl bg-white px-8 py-4 text-lg font-bold text-primary-dark opacity-80 shadow-md"
            >
              {b.renew}
            </button>
          </section>

          {/* History */}
          <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
              <History className="size-6 text-primary" />
              {b.history}
            </h2>
            {data.invoices.length === 0 ? (
              <p className="py-10 text-center text-muted">{b.empty}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] whitespace-nowrap">
                  <thead className="text-sm text-muted">
                    <tr className="border-b border-line">
                      <th className="px-4 py-3 text-start font-semibold">{b.columns.plan}</th>
                      <th className="px-4 py-3 text-start font-semibold">{b.columns.date}</th>
                      <th className="px-4 py-3 text-start font-semibold">{b.columns.amount}</th>
                      <th className="px-4 py-3 text-start font-semibold">{b.columns.status}</th>
                      <th className="px-4 py-3 text-start font-semibold">{b.columns.invoice}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {data.invoices.map((inv) => (
                      <tr key={inv.id}>
                        <td className="px-4 py-4 font-bold">{inv.planName}</td>
                        <td className="px-4 py-4 text-muted">{formatDate(inv.date)}</td>
                        <td className="px-4 py-4 font-bold text-primary">
                          {formatNumber(inv.amount, lang)} {currency}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 text-sm font-semibold ${
                              inv.status === "paid" ? "bg-primary-soft text-primary" : "bg-red-50 text-absent"
                            }`}
                          >
                            {inv.status === "paid" && <Check className="size-4" />}
                            {b.invoiceStatus[inv.status]}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className="inline-flex items-center gap-3">
                            <span dir="ltr" className="font-mono text-sm text-muted">{inv.invoiceNumber}</span>
                            {/* Invoice PDFs come from the backend later */}
                            <button
                              type="button"
                              disabled
                              title={`${b.download} (${t.settings.comingSoon})`}
                              className="cursor-not-allowed rounded-lg p-1.5 text-muted opacity-60"
                            >
                              <Download className="size-5" />
                            </button>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}