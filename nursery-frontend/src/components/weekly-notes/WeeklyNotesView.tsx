"use client";

import { useState } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useAsync } from "@/hooks/useAsync";
import { weekStartOf } from "@/lib/week";
import { childrenService } from "@/services/children.service";
import { weeklyNotesService } from "@/services/weeklyNotes.service";
import type { Child, ID } from "@/types";
import { LoadingBox } from "@/components/dashboard/LoadingBox";
import { WeekPicker } from "./WeekPicker";
import { WeeklyNoteForm } from "./WeeklyNoteForm";
import { WeeklyNotesHeader } from "./WeeklyNotesHeader";

export function WeeklyNotesView() {
  const { t } = useLanguage();
  const w = t.weeklyNotes;

  // Only children who attend (status "active")
  const children = useAsync(() => childrenService.list({ status: "active" }));
  const [pickedChildId, setPickedChildId] = useState<ID | null>(null);
  const childId = pickedChildId ?? children.data?.[0]?.id ?? null; // first child until one is picked
  const [weekStart, setWeekStart] = useState(weekStartOf());

  // The saved note for this child + week (or null)
  const note = useAsync(
    () => (childId ? weeklyNotesService.getForWeek(childId, weekStart) : Promise.resolve(null)),
    [childId, weekStart],
  );

  const selectors = (
    <section className="space-y-5 rounded-2xl border border-line bg-white p-6 shadow-sm">
      <div className="space-y-2">
        <label htmlFor="weekly-child" className="block font-bold">
          {w.pickChild}
        </label>
        <select
          id="weekly-child"
          value={childId ?? ""}
          onChange={(e) => setPickedChildId(e.target.value)}
          disabled={!children.data?.length}
          className="h-14 w-full rounded-xl border border-line bg-white px-4 font-semibold outline-none focus:border-primary"
        >
          {!children.data?.length && <option value="">{w.noChildren}</option>}
          {children.data?.map((c: Child) => (
            <option key={c.id} value={c.id}>
              {c.firstName} {c.lastName}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <p className="font-bold">{w.week}</p>
        <WeekPicker value={weekStart} onChange={setWeekStart} />
      </div>
    </section>
  );

  // Still loading (or failed): show the page with a loading box instead of the form
  if (children.error || note.error || !children.data || note.loading || !childId) {
    const error = children.error ?? note.error;
    const retry = children.error ? children.reload : note.reload;
    return (
      <div className="space-y-6">
        <WeeklyNotesHeader disabled />
        <div className="grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[24rem_minmax(0,1fr)]">
          {selectors}
          <div className="rounded-2xl border border-line bg-white shadow-sm">
            {children.data && children.data.length === 0 ? (
              <p className="py-16 text-center text-muted">{w.noChildren}</p>
            ) : (
              <LoadingBox error={error} onRetry={retry} />
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <WeeklyNoteForm
      key={`${childId}|${weekStart}`}
      childId={childId}
      weekStart={weekStart}
      note={note.data}
      selectors={selectors}
    />
  );
}
