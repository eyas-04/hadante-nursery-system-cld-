// Fake subscriptions used ONLY while NEXT_PUBLIC_USE_MOCKS=true.
// Dates are relative to today, so the statuses always look realistic.

import type { Subscription } from "@/types";

// A date as local "YYYY-MM-DD".
export function localDay(d: Date) {
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

// "YYYY-MM-DD" for today + `days` (negative = in the past).
export function dayFromToday(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return localDay(d);
}

// Date-time `days` ago, used for paidAt.
function paidDaysAgo(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

// The status is NOT stored here: the service calculates it from the dates,
// the same way the backend should.
export type MockSubscription = Omit<Subscription, "status">;

// `let` so the fake "confirm payment" can change the list while the page is open.
export let mockSubscriptions: MockSubscription[] = [
  {
    id: "s1", invoiceNumber: "SUB-001",
    child: { id: "1024", name: "سارة أحمد" },
    parent: { id: "p1", name: "أحمد محمد", phone: "0791234567" },
    plan: "full_time", amount: 140,
    startDate: dayFromToday(-10), endDate: dayFromToday(20), paidAt: paidDaysAgo(10),
  },
  {
    id: "s2", invoiceNumber: "SUB-002",
    child: { id: "2024", name: "عمر خالد" },
    parent: { id: "p3", name: "خالد سعيد", phone: "0773210987" },
    plan: "part_time", amount: 100,
    startDate: dayFromToday(-26), endDate: dayFromToday(4), paidAt: paidDaysAgo(26),
  },
  {
    id: "s3", invoiceNumber: "SUB-003",
    child: { id: "3024", name: "ليلى يوسف" },
    parent: { id: "p5", name: "يوسف حسن", phone: "0781122334" },
    plan: "full_time", amount: 140,
    startDate: dayFromToday(-40), endDate: dayFromToday(-10), paidAt: paidDaysAgo(40),
  },
  {
    id: "s4", invoiceNumber: "SUB-004",
    child: { id: "4024", name: "ياسر فهد" },
    parent: { id: "p6", name: "فهد ناصر", phone: "0796677889" },
    plan: "daily", amount: 8,
    startDate: dayFromToday(0), endDate: dayFromToday(0), paidAt: null,
  },
  {
    id: "s5", invoiceNumber: "SUB-005",
    child: { id: "5024", name: "نورة سالم" },
    parent: { id: "p7", name: "سالم عبدالله", phone: "0779988776" },
    plan: "full_time", amount: 150,
    startDate: dayFromToday(-45), endDate: dayFromToday(-15), paidAt: paidDaysAgo(45),
  },
  {
    id: "s6", invoiceNumber: "SUB-006",
    child: { id: "6024", name: "محمد علي" },
    parent: { id: "p2", name: "فاطمة علي", phone: "0789876543" },
    plan: "part_time", amount: 100,
    startDate: dayFromToday(1), endDate: dayFromToday(31), paidAt: null,
  },
  {
    id: "s7", invoiceNumber: "SUB-007",
    child: { id: "7024", name: "جنى خالد" },
    parent: { id: "p3", name: "خالد سعيد", phone: "0773210987" },
    plan: "full_time", amount: 160,
    startDate: dayFromToday(-3), endDate: dayFromToday(27), paidAt: paidDaysAgo(3),
  },
];

export function markMockSubscriptionPaid(id: string) {
  const now = new Date().toISOString();
  mockSubscriptions = mockSubscriptions.map((s) => (s.id === id ? { ...s, paidAt: now } : s));
}