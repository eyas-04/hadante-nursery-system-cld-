// Fake settings data used ONLY while NEXT_PUBLIC_USE_MOCKS=true.
import type { BillingInfo, Facility, Staff } from "@/types";

// Birth date for someone who is `years` old today
function bornYearsAgo(years: number) {
  const d = new Date();
  d.setFullYear(d.getFullYear() - years);
  d.setMonth(d.getMonth() - 3);
  return d.toISOString().slice(0, 10);
}

// `let` so the fake save can change it while the page is open.
export let mockFacility: Facility = {
  name: "حضانتي النموذجية",
  phone: "0795551234",
  address: "عمّان، الجبيهة، شارع الجامعة",
  logoUrl: null,
  primaryColor: "#3e9b6f",
};

export function setMockFacility(facility: Facility) {
  mockFacility = facility;
}

export const mockBilling: BillingInfo = {
  planName: "الباقة الاحترافية",
  status: "active",
  price: 600,
  endDate: "2026-12-31",
  invoices: [
    { id: "i3", invoiceNumber: "INV-2026-001", planName: "الباقة الاحترافية", date: "2026-01-01", amount: 600, status: "paid" },
    { id: "i2", invoiceNumber: "INV-2025-001", planName: "الباقة الأساسية", date: "2025-01-01", amount: 450, status: "paid" },
    { id: "i1", invoiceNumber: "INV-2024-001", planName: "الباقة الأساسية", date: "2024-01-01", amount: 450, status: "paid" },
  ],
};

export const mockStaff: Staff[] = [
  { id: "s1", name: "خالد العمري", role: "headTeacher", dateOfBirth: bornYearsAgo(34), area: "عمّان، خلدا", phone: "0791112233" },
  { id: "s2", name: "نورة الزعبي", role: "nurse", dateOfBirth: bornYearsAgo(28), area: "عمّان، الصويفية", phone: "0782223344" },
  { id: "t1", name: "منى الخطيب", role: "teacher", dateOfBirth: bornYearsAgo(31), area: "عمّان، الجبيهة", phone: "0773334455" },
  { id: "t2", name: "سارة الأحمد", role: "teacher", dateOfBirth: bornYearsAgo(26), area: "عمّان، تلاع العلي", phone: "0794445566" },
  { id: "t3", name: "ليلى سعيد", role: "teacher", dateOfBirth: bornYearsAgo(29), area: "عمّان، شفا بدران", phone: "0785556677" },
  { id: "t4", name: "هبة يوسف", role: "assistant", dateOfBirth: bornYearsAgo(23), area: "عمّان، صويلح", phone: "0776667788" },
  { id: "s3", name: "أم محمد", role: "cook", dateOfBirth: bornYearsAgo(45), area: "عمّان، الجبيهة", phone: "0797778899" },
  { id: "s4", name: "أبو علي", role: "driver", dateOfBirth: bornYearsAgo(50), area: "عمّان، طبربور", phone: "0788889900" },
];