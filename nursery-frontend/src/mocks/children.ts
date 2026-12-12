// Fake data used ONLY while NEXT_PUBLIC_USE_MOCKS=true.
// Components never import this file directly; services do.

import type { Child, GroupSummary } from "@/types";
import { mockGroups } from "./groups";

// Short { id, name } copies of the 4 mock classes
const [birdsOfParadise, buds, creatives, cubs]: GroupSummary[] = mockGroups.map((g) => ({
  id: g.id,
  name: g.name,
}));

// Birth date for a child who is `years` old today (plus 2 months).
function bornYearsAgo(years: number) {
  const d = new Date();
  d.setFullYear(d.getFullYear() - years);
  d.setMonth(d.getMonth() - 2);
  return d.toISOString().slice(0, 10);
}

// `let` so the fake delete can remove items while the page is open.
export let mockChildren: Child[] = [
  {
    id: "1024", firstName: "سارة", lastName: "أحمد", dateOfBirth: bornYearsAgo(3),
    status: "active", group: birdsOfParadise,
    parent: { id: "p1", name: "أحمد محمد", phone: "0791234567" },
  },
  {
    id: "2024", firstName: "عمر", lastName: "خالد", dateOfBirth: bornYearsAgo(4),
    status: "active", group: buds,
    parent: { id: "p3", name: "خالد سعيد", phone: "0773210987" },
  },
  {
    id: "3024", firstName: "ليلى", lastName: "يوسف", dateOfBirth: bornYearsAgo(2),
    status: "inactive", group: creatives,
    parent: { id: "p5", name: "يوسف حسن", phone: "0781122334" },
  },
  {
    id: "4024", firstName: "ياسر", lastName: "فهد", dateOfBirth: bornYearsAgo(5),
    status: "active", group: cubs,
    parent: { id: "p6", name: "فهد ناصر", phone: "0796677889" },
  },
  {
    id: "5024", firstName: "نورة", lastName: "سالم", dateOfBirth: bornYearsAgo(3),
    status: "expired", group: birdsOfParadise,
    parent: { id: "p7", name: "سالم عبدالله", phone: "0779988776" },
  },
  {
    id: "6024", firstName: "محمد", lastName: "علي", dateOfBirth: bornYearsAgo(1),
    status: "active", group: buds,
    parent: { id: "p2", name: "فاطمة علي", phone: "0789876543" },
  },
  {
    id: "7024", firstName: "جنى", lastName: "خالد", dateOfBirth: bornYearsAgo(3),
    status: "active", group: creatives,
    parent: { id: "p3", name: "خالد سعيد", phone: "0773210987" },
  },
  {
    id: "8024", firstName: "آدم", lastName: "حسن", dateOfBirth: bornYearsAgo(2),
    status: "active", group: creatives,
    parent: { id: "p8", name: "حسن إبراهيم", phone: "0795544332" },
  },
  {
    id: "9024", firstName: "ريم", lastName: "سعيد", dateOfBirth: bornYearsAgo(4),
    status: "active", group: cubs,
    parent: { id: "p9", name: "سعيد مصطفى", phone: "0786655443" },
  },
  {
    id: "1124", firstName: "كريم", lastName: "محمود", dateOfBirth: bornYearsAgo(1),
    status: "active", group: buds,
    parent: { id: "p10", name: "محمود عيسى", phone: "0777766554" },
  },
  {
    id: "1224", firstName: "لانا", lastName: "عمر", dateOfBirth: bornYearsAgo(0),
    status: "active", group: birdsOfParadise,
    parent: { id: "p11", name: "عمر زياد", phone: "0798877665" },
  },
  {
    id: "1324", firstName: "تيم", lastName: "رامي", dateOfBirth: bornYearsAgo(3),
    status: "active", group: creatives,
    parent: { id: "p12", name: "رامي نبيل", phone: "0789988771" },
  },
];

export function removeMockChild(id: string) {
  mockChildren = mockChildren.filter((c) => c.id !== id);
}