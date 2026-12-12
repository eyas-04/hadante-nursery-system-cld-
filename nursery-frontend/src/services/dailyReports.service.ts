// Daily reports. Route strings must match the backend's routes.

import { api } from "@/lib/api/client";
import { config } from "@/lib/config";
import { delay } from "@/mocks/delay";
import { mockChildren } from "@/mocks/children";
import { addMockDailyReports, mockDailyReports } from "@/mocks/dailyReports";
import type { DailyReport, DailyReportInput, ID } from "@/types";

export const dailyReportsService = {
  // POST /daily-reports  -> one report for many children, returns one saved report per child
  async send(input: DailyReportInput): Promise<DailyReport[]> {
    if (config.useMocks) {
      await delay(600);
      const createdAt = new Date().toISOString();
      const reports: DailyReport[] = input.childIds.map((childId) => {
        const child = mockChildren.find((c) => c.id === childId);
        return {
          id: crypto.randomUUID(),
          child: { id: childId, name: child ? `${child.firstName} ${child.lastName}` : "" },
          date: input.date,
          meals: input.meals,
          nap: input.nap,
          mood: input.mood,
          notes: input.notes,
          createdAt,
        };
      });
      addMockDailyReports(reports);
      return reports;
    }
    return api.post<DailyReport[]>("/daily-reports", input);
  },

  // GET /daily-reports?childId=...&date=YYYY-MM-DD
  // (this is the route the parents' mobile app reads; the website doesn't show it yet)
  async list(filters: { childId?: ID; date?: string } = {}): Promise<DailyReport[]> {
    if (config.useMocks) {
      await delay();
      return mockDailyReports.filter(
        (r) =>
          (!filters.childId || r.child.id === filters.childId) &&
          (!filters.date || r.date === filters.date),
      );
    }
    return api.get<DailyReport[]>("/daily-reports", filters);
  },
};