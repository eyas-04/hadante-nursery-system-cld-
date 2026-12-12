import type { Activity, AttendanceSummary, DashboardStats, RevenuePoint } from "@/types";

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

export function getMockStats(): DashboardStats {
  const updated = new Date();
  updated.setHours(10, 30, 0, 0);
  return {
    totalChildren: 124,
    totalChildrenChange: 12,
    activeSubscriptions: 98,
    activeSubscriptionsChange: 5,
    reportsSentToday: 45,
    reportsChange: 36,
    monthlyRevenue: 42500,
    monthlyRevenueChange: 8,
    updatedAt: updated.toISOString(),
  };
}

const revenue12: RevenuePoint[] = [
  { month: "2025-07", amount: 33000 },
  { month: "2025-08", amount: 31500 },
  { month: "2025-09", amount: 36000 },
  { month: "2025-10", amount: 38200 },
  { month: "2025-11", amount: 37000 },
  { month: "2025-12", amount: 39500 },
  { month: "2026-01", amount: 35000 },
  { month: "2026-02", amount: 41000 },
  { month: "2026-03", amount: 38500 },
  { month: "2026-04", amount: 45000 },
  { month: "2026-05", amount: 42000 },
  { month: "2026-06", amount: 48000 },
];

export function getMockRevenue(months: number): RevenuePoint[] {
  return revenue12.slice(-months);
}

export function getMockAttendance(): AttendanceSummary {
  return {
    date: new Date().toISOString().slice(0, 10),
    present: 105,
    absent: 13,
    excused: 6,
  };
}

export function getMockActivities(): Activity[] {
  return [
    { id: "a1", type: "child_registered", actorName: "Mohammed Ali", createdAt: minutesAgo(15) },
    { id: "a2", type: "subscription_renewed", actorName: "Sarah Ahmed", createdAt: minutesAgo(45) },
    { id: "a3", type: "daily_report_sent", actorName: "Mona Khaled", createdAt: minutesAgo(60) },
    { id: "a4", type: "system_alert", actorName: "System", createdAt: minutesAgo(120) },
  ];
}