"use client";

import { CreditCard, DollarSign, FileText, Users } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { formatNumber, formatTime } from "@/i18n/format";
import { useAsync } from "@/hooks/useAsync";
import { dashboardService } from "@/services/dashboard.service";
import { AttendanceChart } from "./AttendanceChart";
import { LoadingBox } from "./LoadingBox";
import { QuickActions } from "./QuickActions";
import { RecentActivities } from "./RecentActivities";
import { RevenueChart } from "./RevenueChart";
import { StatCard } from "./StatCard";

export function DashboardView() {
  const { t, lang } = useLanguage();
  const { data: stats, loading, error, reload } = useAsync(() => dashboardService.getStats());

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-3xl font-bold">{t.dashboard.title}</h1>
        {stats && (
          <p className="text-sm text-muted">
            {t.common.lastUpdated} {formatTime(stats.updatedAt, lang)}
          </p>
        )}
      </div>

      {loading || error || !stats ? (
        <LoadingBox error={error} onRetry={reload} />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label={t.dashboard.stats.totalChildren}
            value={formatNumber(stats.totalChildren, lang)}
            change={stats.totalChildrenChange}
            icon={Users}
            iconBg="bg-stat-blue"
          />
          <StatCard
            label={t.dashboard.stats.activeSubscriptions}
            value={formatNumber(stats.activeSubscriptions, lang)}
            change={stats.activeSubscriptionsChange}
            icon={CreditCard}
            iconBg="bg-stat-teal"
          />
          <StatCard
            label={t.dashboard.stats.reportsToday}
            value={`${formatNumber(stats.reportsSentToday, lang)}/${formatNumber(stats.totalChildren, lang)}`}
            change={stats.reportsChange}
            icon={FileText}
            iconBg="bg-stat-orange"
          />
          <StatCard
            label={t.dashboard.stats.monthlyRevenue}
            value={formatNumber(stats.monthlyRevenue, lang)}
            change={stats.monthlyRevenueChange}
            icon={DollarSign}
            iconBg="bg-stat-purple"
          />
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RevenueChart />
        </div>
        <AttendanceChart />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RecentActivities />
        </div>
        <QuickActions />
      </div>
    </div>
  );
}