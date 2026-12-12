// Fake schedule used ONLY while NEXT_PUBLIC_USE_MOCKS=true.
import type { DayProgram, ScheduleItem } from "@/types";

// `let` so the fake save can change them while the page is open.
export let mockDailySchedule: ScheduleItem[] = [
  { id: "a1", time: "08:00", activity: "الاستقبال" },
  { id: "a2", time: "09:00", activity: "حلقة الصباح" },
  { id: "a3", time: "10:00", activity: "الفطور" },
  { id: "a4", time: "10:30", activity: "اللعب الحر" },
  { id: "a5", time: "12:30", activity: "الغداء" },
  { id: "a6", time: "13:00", activity: "القيلولة" },
];

export let mockWeeklyProgram: DayProgram[] = [
  { day: "sunday", mainEvent: "الإسراء والمعراج", notes: "يرجى ارتداء ملابس بيضاء" },
  { day: "monday", mainEvent: "فطور جماعي", notes: "الرجاء إحضار طبق صحي للمشاركة" },
  { day: "tuesday", mainEvent: "يوم الألوان", notes: "ارتداء اللون الأحمر" },
  { day: "wednesday", mainEvent: "نشاط رياضي", notes: "يرجى ارتداء حذاء رياضي مريح" },
  { day: "thursday", mainEvent: "رحلة الحديقة", notes: "إحضار قبعة وماء" },
];

export function setMockDailySchedule(items: ScheduleItem[]) {
  mockDailySchedule = items;
}

export function setMockWeeklyProgram(days: DayProgram[]) {
  mockWeeklyProgram = days;
}