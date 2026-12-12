import { api } from "@/lib/api/client";
import { config } from "@/lib/config";
import { delay } from "@/mocks/delay";
import {
  getMockActivities,
  getMockAttendance,
  getMockRevenue,
  getMockStats,
} from "@/mocks/dashboard";
import type { Activity, AttendanceSummary, DashboardStats, RevenuePoint } from "@/types";

export const dashboardService = {
  async getStats(): Promise<DashboardStats> {
    if (config.useMocks) {
      await delay();
      return getMockStats();
    }
    return api.get<DashboardStats>("/dashboard/stats");
  },

  async getRevenue(months: number): Promise<RevenuePoint[]> {
    if (config.useMocks) {
      await delay();
      return getMockRevenue(months);
    }
    return api.get<RevenuePoint[]>("/dashboard/revenue", { months });
  },

  async getTodayAttendance(): Promise<AttendanceSummary> {
    if (config.useMocks) {
      await delay();
      return getMockAttendance();
    }
    return api.get<AttendanceSummary>("/dashboard/attendance/today");
  },

  async getRecentActivities(limit = 4): Promise<Activity[]> {
    if (config.useMocks) {
      await delay();
      return getMockActivities().slice(0, limit);
    }
    return api.get<Activity[]>("/dashboard/activities", { limit });
  },
};