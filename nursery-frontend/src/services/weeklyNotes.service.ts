// Weekly notes. Route strings must match the backend's routes.

import { api } from "@/lib/api/client";
import { config } from "@/lib/config";
import { delay } from "@/mocks/delay";
import { mockChildren } from "@/mocks/children";
import { mockWeeklyNotes, saveMockWeeklyNote } from "@/mocks/weeklyNotes";
import type { ID, WeeklyNote, WeeklyNoteInput } from "@/types";

function mockNoteFromInput(id: ID, input: WeeklyNoteInput): WeeklyNote {
  const child = mockChildren.find((c) => c.id === input.childId);
  return {
    id,
    child: { id: input.childId, name: child ? `${child.firstName} ${child.lastName}` : "" },
    weekStart: input.weekStart,
    scores: input.scores,
    skills: input.skills,
    behaviorProgress: input.behaviorProgress,
    recommendations: input.recommendations,
    updatedAt: new Date().toISOString(),
  };
}

export const weeklyNotesService = {
  // GET /weekly-notes?childId=...&weekStart=...  -> [] or [note]
  // The same route without weekStart gives ALL notes of a child (used by the mobile app).
  async list(filters: { childId?: ID; weekStart?: string } = {}): Promise<WeeklyNote[]> {
    if (config.useMocks) {
      await delay();
      return mockWeeklyNotes.filter(
        (n) =>
          (!filters.childId || n.child.id === filters.childId) &&
          (!filters.weekStart || n.weekStart === filters.weekStart),
      );
    }
    return api.get<WeeklyNote[]>("/weekly-notes", filters);
  },

  // The note of one child for one week, or null if there is none yet.
  async getForWeek(childId: ID, weekStart: string): Promise<WeeklyNote | null> {
    const notes = await weeklyNotesService.list({ childId, weekStart });
    return notes[0] ?? null;
  },

  // POST /weekly-notes
  async create(input: WeeklyNoteInput): Promise<WeeklyNote> {
    if (config.useMocks) {
      await delay(500);
      const note = mockNoteFromInput(crypto.randomUUID(), input);
      saveMockWeeklyNote(note);
      return note;
    }
    return api.post<WeeklyNote>("/weekly-notes", input);
  },

  // PUT /weekly-notes/:id
  async update(id: ID, input: WeeklyNoteInput): Promise<WeeklyNote> {
    if (config.useMocks) {
      await delay(500);
      const note = mockNoteFromInput(id, input);
      saveMockWeeklyNote(note);
      return note;
    }
    return api.put<WeeklyNote>(`/weekly-notes/${id}`, input);
  },
};