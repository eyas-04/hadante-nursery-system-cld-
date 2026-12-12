// Fake weekly notes used ONLY while NEXT_PUBLIC_USE_MOCKS=true.
import type { WeeklyNote } from "@/types";
import { weekStartOf } from "@/lib/week";

// `let` so the fake save can change the list while the page is open.
export let mockWeeklyNotes: WeeklyNote[] = [
  {
    id: "w1",
    child: { id: "1024", name: "سارة أحمد" },
    weekStart: weekStartOf(), // this week
    scores: { participation: 85, focus: 90, behavior: 80 },
    skills: ["تعلّمت العد من 1 إلى 10", "تميّز بين الألوان الأساسية"],
    behaviorProgress: "تحسّن واضح في التفاعل مع زملائها، وأصبحت أكثر صبراً أثناء الأنشطة الجماعية.",
    recommendations: "شجّعوها على الرسم في المنزل، وقراءة قصة قبل النوم ستساعدها على زيادة مفرداتها.",
    updatedAt: new Date().toISOString(),
  },
];

export function saveMockWeeklyNote(note: WeeklyNote) {
  const exists = mockWeeklyNotes.some((n) => n.id === note.id);
  mockWeeklyNotes = exists
    ? mockWeeklyNotes.map((n) => (n.id === note.id ? note : n))
    : [...mockWeeklyNotes, note];
}