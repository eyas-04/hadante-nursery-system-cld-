"use client";

import { useState } from "react";
import { Check, CircleAlert, Clock, Download, Plus } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { formatDate, formatNumber } from "@/i18n/format";
import { useAsync } from "@/hooks/useAsync";
import { useDebounce } from "@/hooks/useDebounce";
import { downloadCsv } from "@/lib/csv";
import { subscriptionsService } from "@/services/subscriptions.service";
import type { ID, Subscription, SubscriptionStatus } from "@/types";
import { LoadingBox } from "@/components/dashboard/LoadingBox";
import { SearchInput } from "@/components/ui/SearchInput";
import { SubscriptionStatCard } from "./SubscriptionStatCard";
import { SubscriptionsTable } from "./SubscriptionsTable";

const STATUSES: SubscriptionStatus[] = ["active", "expiring", "expired", "pending"];

export function SubscriptionsView() {
  const { t, lang } = useLanguage();
  const s = t.subscriptions;

  // Filters
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<SubscriptionStatus | "">("");
  const [date, setDate] = useState(""); // "YYYY-MM-DD" or ""
  const debouncedSearch = useDebounce(search);

  // Data
  const stats = useAsync(() => subscriptionsService.getStats());
  const list = useAsync(
    () =>
      subscriptionsService.list({
        search: debouncedSearch,
        status: status || undefined,
        date: date || undefined,
      }),
    [debouncedSearch, status, date],
  );

  // Confirm payment
  const [confirmingId, setConfirmingId] = useState<ID | null>(null);

  async function handleConfirmPayment(sub: Subscription) {
    if (!window.confirm(s.confirmPaymentQuestion(sub.invoiceNumber, sub.child.name))) return;
    setConfirmingId(sub.id);
    try {
      await subscriptionsService.confirmPayment(sub.id);
      list.reload();
      stats.reload();
    } catch {
      window.alert(s.confirmPaymentError);
    } finally {
      setConfirmingId(null);
    }
  }

  // Export the rows currently shown (with the current filters) as a CSV file
  function handleExport() {
    if (!list.data) return;
    const header = [
      s.columns.invoice,
      s.columns.child,
      s.columns.parent,
      s.columns.plan,
      `${s.columns.amount} (${s.currency})`,
      s.columns.startDate,
      s.columns.endDate,
      s.columns.status,
    ];
    const rows = list.data.map((sub) => [
      sub.invoiceNumber,
      sub.child.name,
      sub.parent.name,
      s.plans[sub.plan],
      sub.amount,
      formatDate(sub.startDate),
      formatDate(sub.endDate),
      s.status[sub.status],
    ]);
    const today = new Date().toISOString().slice(0, 10);
    // File name stays in English: some browsers drop Arabic file names
    downloadCsv(`subscriptions-report-${today}`, [header, ...rows]);
  }

  const statValue = (n: number | undefined) => (n === undefined ? "—" : formatNumber(n, lang));

  return (
    <div className="space-y-6">
      {/* Title + buttons */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{s.title}</h1>
          <p className="mt-1 text-muted">{s.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            disabled={!list.data || list.data.length === 0}
            className="flex items-center gap-2 rounded-xl border border-line bg-white px-6 py-3 text-lg font-bold shadow-sm transition-colors hover:bg-page disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Download className="size-5" />
            {s.exportReport}
          </button>
          {/* The "new subscription" screen is not built yet, so this is disabled for now */}
          <button
            type="button"
            disabled
            title={s.comingSoon}
            className="flex cursor-not-allowed items-center gap-2 rounded-xl bg-primary px-6 py-3 text-lg font-bold text-white opacity-60 shadow-md"
          >
            <Plus className="size-5" />
            {s.newSubscription}
          </button>
        </div>
      </div>

      {/* Stat cards */}
      {stats.error ? (
        <div className="rounded-2xl border border-line bg-white shadow-sm">
          <LoadingBox error={stats.error} onRetry={stats.reload} />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          <SubscriptionStatCard
            label={s.stats.collectedThisMonth}
            value={
              stats.data
                ? `${formatNumber(stats.data.collectedThisMonth, lang)} ${s.currency}`
                : "—"
            }
            icon={Check}
            iconClass="bg-primary-soft text-primary"
          />
          <SubscriptionStatCard
            label={s.stats.pending}
            value={statValue(stats.data?.pendingCount)}
            icon={CircleAlert}
            iconClass="bg-blue-50 text-stat-blue"
          />
          <SubscriptionStatCard
            label={s.stats.overdue}
            value={statValue(stats.data?.overdueCount)}
            icon={Clock}
            iconClass="bg-red-50 text-absent"
          />
        </div>
      )}

      {/* Search + filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-5 shadow-sm">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder={s.searchPlaceholder}
          className="min-w-60 flex-1"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as SubscriptionStatus | "")}
          aria-label={s.statusFilter}
          className="h-12 min-w-44 rounded-xl border border-line bg-white px-4 font-semibold outline-none focus:border-primary"
        >
          <option value="">{s.allStatuses}</option>
          {STATUSES.map((st) => (
            <option key={st} value={st}>
              {s.status[st]}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          aria-label={s.dateFilter}
          title={s.dateFilter}
          className="h-12 min-w-44 rounded-xl border border-line bg-white px-4 font-semibold outline-none focus:border-primary"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
        {list.error || !list.data ? (
          <LoadingBox error={list.error} onRetry={list.reload} />
        ) : list.data.length === 0 ? (
          <p className="py-16 text-center text-muted">{s.empty}</p>
        ) : (
          <div className={list.loading ? "opacity-60 transition-opacity" : "transition-opacity"}>
            <SubscriptionsTable
              items={list.data}
              confirmingId={confirmingId}
              onConfirmPayment={handleConfirmPayment}
            />
          </div>
        )}
      </div>
    </div>
  );
}