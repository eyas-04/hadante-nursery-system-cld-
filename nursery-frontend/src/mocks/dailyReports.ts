// Fake daily reports used ONLY while NEXT_PUBLIC_USE_MOCKS=true.
// Reports "sent" from the website are kept here until the page is reloaded.
import type { DailyReport } from "@/types";

export let mockDailyReports: DailyReport[] = [];

export function addMockDailyReports(reports: DailyReport[]) {
  mockDailyReports = [...mockDailyReports, ...reports];
}