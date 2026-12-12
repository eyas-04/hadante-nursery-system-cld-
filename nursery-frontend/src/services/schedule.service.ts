// Daily schedule + weekly program. Route strings must match the backend's routes.

import { api } from "@/lib/api/client";
import { config } from "@/lib/config";
import { delay } from "@/mocks/delay";
import {
  mockDailySchedule,
  mockWeeklyProgram,
  setMockDailySchedule,
  setMockWeeklyProgram,
} from "@/mocks/schedule";
import type { DayProgram, ScheduleItem, ScheduleItemInput } from "@/types";

// "HH:mm" strings sort correctly as text ("08:00" < "13:00")
export function sortByTime<T extends { time: string }>(items: T[]) {
  return [...items].sort((a, b) => a.time.localeCompare(b.time));
}

export const scheduleService = {
  // GET /schedule/daily  (the mobile app reads this too)
  async getDaily(): Promise<ScheduleItem[]> {
    if (config.useMocks) {
      await delay();
      return mockDailySchedule;
    }
    return api.get<ScheduleItem[]>("/schedule/daily");
  },

  // PUT /schedule/daily  -> replaces the whole list, returns it sorted by time
  async saveDaily(items: ScheduleItemInput[]): Promise<ScheduleItem[]> {
    if (config.useMocks) {
      await delay(500);
      const saved = sortByTime(items).map((item) => ({ id: crypto.randomUUID(), ...item }));
      setMockDailySchedule(saved);
      return saved;
    }
    return api.put<ScheduleItem[]>("/schedule/daily", { items });
  },

  // GET /schedule/weekly  (the mobile app reads this too)
  async getWeekly(): Promise<DayProgram[]> {
    if (config.useMocks) {
      await delay();
      return mockWeeklyProgram;
    }
    return api.get<DayProgram[]>("/schedule/weekly");
  },

  // PUT /schedule/weekly  -> replaces the 5 days
  async saveWeekly(days: DayProgram[]): Promise<DayProgram[]> {
    if (config.useMocks) {
      await delay(500);
      setMockWeeklyProgram(days);
      return days;
    }
    return api.put<DayProgram[]>("/schedule/weekly", { days });
  },
};