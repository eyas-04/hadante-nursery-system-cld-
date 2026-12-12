// Fake classes (groups) used ONLY while NEXT_PUBLIC_USE_MOCKS=true.
import type { Group } from "@/types";

// `let` so the fake add / edit can change the list while the page is open.
export let mockGroups: Group[] = [
  {
    id: "g1", name: "عصافير الجنة", minAgeMonths: 3, maxAgeMonths: 12,
    teacher: { id: "t1", name: "منى الخطيب" }, studentsCount: 8, basePrice: 140, extraHours: 0,
  },
  {
    id: "g2", name: "البراعم", minAgeMonths: 12, maxAgeMonths: 24,
    teacher: { id: "t2", name: "سارة الأحمد" }, studentsCount: 12, basePrice: 140, extraHours: 2,
  },
  {
    id: "g3", name: "المبدعون الصغار", minAgeMonths: 24, maxAgeMonths: 36,
    teacher: { id: "t3", name: "ليلى سعيد" }, studentsCount: 15, basePrice: 140, extraHours: 1,
  },
  {
    id: "g4", name: "الأشبال", minAgeMonths: 36, maxAgeMonths: 60,
    teacher: null, studentsCount: 10, basePrice: 140, extraHours: 0,
  },
];

export function saveMockGroup(group: Group) {
  const exists = mockGroups.some((g) => g.id === group.id);
  mockGroups = exists
    ? mockGroups.map((g) => (g.id === group.id ? group : g))
    : [...mockGroups, group];
}