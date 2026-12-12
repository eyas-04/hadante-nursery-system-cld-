// Settings: profile, facility, the nursery's own plan, and backup.
// Route strings must match the backend's routes.

import { api } from "@/lib/api/client";
import { config } from "@/lib/config";
import { delay } from "@/mocks/delay";
import { mockCurrentUser, setMockCurrentUser } from "@/mocks/auth";
import { mockChildren } from "@/mocks/children";
import { mockDailyReports } from "@/mocks/dailyReports";
import { mockFamilies } from "@/mocks/families";
import { mockGroups } from "@/mocks/groups";
import { mockDailySchedule, mockWeeklyProgram } from "@/mocks/schedule";
import { mockBilling, mockFacility, mockStaff, setMockFacility } from "@/mocks/settings";
import { mockSubscriptions } from "@/mocks/subscriptions";
import { mockWeeklyNotes } from "@/mocks/weeklyNotes";
import type { BillingInfo, Facility, ProfileInput, User } from "@/types";

// Reads a picked image as a "data:" URL (only used with mocks)
function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export const settingsService = {
  // PUT /auth/me  -> returns the updated user
  async updateProfile(input: ProfileInput): Promise<User> {
    if (config.useMocks) {
      await delay(500);
      const user = { ...mockCurrentUser, name: input.name, email: input.email };
      setMockCurrentUser(user); // the password is not kept in mocks
      return user;
    }
    return api.put<User>("/auth/me", input);
  },

  // GET /facility
  async getFacility(): Promise<Facility> {
    if (config.useMocks) {
      await delay();
      return mockFacility;
    }
    return api.get<Facility>("/facility");
  },

  // PUT /facility
  async updateFacility(facility: Facility): Promise<Facility> {
    if (config.useMocks) {
      await delay(500);
      setMockFacility(facility);
      return facility;
    }
    return api.put<Facility>("/facility", facility);
  },

  // POST /facility/logo  (multipart form, field name "logo") -> { logoUrl }
  async uploadLogo(file: File): Promise<string> {
    if (config.useMocks) {
      await delay(300);
      return readAsDataUrl(file);
    }
    const form = new FormData();
    form.append("logo", file);
    const res = await api.post<{ logoUrl: string }>("/facility/logo", form);
    return res.logoUrl;
  },

  // GET /billing  -> the nursery's plan + invoices
  async getBilling(): Promise<BillingInfo> {
    if (config.useMocks) {
      await delay();
      return mockBilling;
    }
    return api.get<BillingInfo>("/billing");
  },

  // GET /backup  -> all the nursery's data as one JSON object
  async getBackup(): Promise<unknown> {
    if (config.useMocks) {
      await delay(600);
      return {
        createdAt: new Date().toISOString(),
        facility: mockFacility,
        groups: mockGroups,
        children: mockChildren,
        families: mockFamilies,
        subscriptions: mockSubscriptions,
        dailyReports: mockDailyReports,
        weeklyNotes: mockWeeklyNotes,
        schedule: { daily: mockDailySchedule, weekly: mockWeeklyProgram },
        staff: mockStaff,
      };
    }
    return api.get<unknown>("/backup");
  },
};