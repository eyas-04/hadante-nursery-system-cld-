// Fake families used ONLY while NEXT_PUBLIC_USE_MOCKS=true.
import type { Family } from "@/types";

// `let` so the fake add / edit can change the list while the page is open.
export let mockFamilies: Family[] = [
  {
    id: "f1",
    address: "عمّان، خلدا",
    father: { id: "p1", name: "أحمد محمد", phone: "0791234567", workplace: "وزارة التربية والتعليم" },
    mother: { id: "p2", name: "فاطمة علي", phone: "0789876543", workplace: "مستشفى الجامعة الأردنية" },
  },
  {
    id: "f2",
    address: "إربد، الحي الشرقي",
    father: { id: "p3", name: "خالد سعيد", phone: "0773210987", workplace: "شركة الكهرباء" },
    mother: { id: "p4", name: "سارة حسن", phone: "0797890123", workplace: null },
  },
  {
    id: "f3",
    address: "الزرقاء، حي الأمير محمد",
    father: { id: "p5", name: "يوسف حسن", phone: "0781122334", workplace: "بنك الإسكان" },
    mother: null,
  },
];

export function saveMockFamily(family: Family) {
  const exists = mockFamilies.some((f) => f.id === family.id);
  mockFamilies = exists
    ? mockFamilies.map((f) => (f.id === family.id ? family : f))
    : [...mockFamilies, family];
}