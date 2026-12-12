// Subscriptions. Route strings must match the backend's routes.

import { api } from "@/lib/api/client";
import { config } from "@/lib/config";
import { delay } from "@/mocks/delay";
import {
  dayFromToday,
  localDay,
  markMockSubscriptionPaid,
  mockSubscriptions,
  type MockSubscription,
} from "@/mocks/subscriptions";
import type {
  ID,
  Subscription,
  SubscriptionFilters,
  SubscriptionStats,
  SubscriptionStatus,
} from "@/types";

// A paid subscription is "expiring" when it ends within this many days.
export const EXPIRING_SOON_DAYS = 7;

// Same rules the backend should use (dates are "YYYY-MM-DD", so they compare as text).
function statusOf(sub: MockSubscription): SubscriptionStatus {
  if (!sub.paidAt) return "pending";
  const today = dayFromToday(0);
  if (sub.endDate < today) return "expired";
  if (sub.endDate <= dayFromToday(EXPIRING_SOON_DAYS)) return "expiring";
  return "active";
}

function withStatus(sub: MockSubscription): Subscription {
  return { ...sub, status: statusOf(sub) };
}

function matchesFilters(sub: Subscription, filters: SubscriptionFilters) {
  const search = filters.search?.trim().toLowerCase();
  if (search) {
    const text = `${sub.child.name} ${sub.parent.name} ${sub.invoiceNumber}`.toLowerCase();
    if (!text.includes(search)) return false;
  }
  if (filters.status && sub.status !== filters.status) return false;
  if (filters.date && (filters.date < sub.startDate || filters.date > sub.endDate)) return false;
  return true;
}

export const subscriptionsService = {
  // GET /subscriptions?search=...&status=...&date=YYYY-MM-DD
  async list(filters: SubscriptionFilters = {}): Promise<Subscription[]> {
    if (config.useMocks) {
      await delay();
      return mockSubscriptions.map(withStatus).filter((s) => matchesFilters(s, filters));
    }
    return api.get<Subscription[]>("/subscriptions", {
      search: filters.search?.trim() || undefined,
      status: filters.status,
      date: filters.date || undefined,
    });
  },

  // GET /subscriptions/stats
  async getStats(): Promise<SubscriptionStats> {
    if (config.useMocks) {
      await delay();
      const all = mockSubscriptions.map(withStatus);
      const thisMonth = dayFromToday(0).slice(0, 7); // "YYYY-MM"
      const paidThisMonth = all.filter((s) => s.paidAt && localDay(new Date(s.paidAt)).startsWith(thisMonth));
      return {
        collectedThisMonth: paidThisMonth.reduce((sum, s) => sum + s.amount, 0),
        pendingCount: all.filter((s) => s.status === "pending").length,
        overdueCount: all.filter((s) => s.status === "expired").length,
      };
    }
    return api.get<SubscriptionStats>("/subscriptions/stats");
  },

  // POST /subscriptions/:id/confirm-payment  -> returns the updated subscription
  async confirmPayment(id: ID): Promise<Subscription> {
    if (config.useMocks) {
      await delay();
      markMockSubscriptionPaid(id);
      const sub = mockSubscriptions.find((s) => s.id === id);
      if (!sub) throw new Error("Subscription not found");
      return withStatus(sub);
    }
    return api.post<Subscription>(`/subscriptions/${id}/confirm-payment`);
  },
};