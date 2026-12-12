"use client";

// "Weekly program" tab: one card per day (Sunday - Thursday).

import { CircleAlert, Star } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import type { DayProgram, WeekDay } from "@/types";

interface WeeklyProgramEditorProps {
  days: DayProgram[];
  onChange: (days: DayProgram[]) => void;
}

export function WeeklyProgramEditor({ days, onChange }: WeeklyProgramEditorProps) {
  const { t } = useLanguage();
  const s = t.schedule;

  function update(day: WeekDay, changes: Partial<DayProgram>) {
    onChange(days.map((d) => (d.day === day ? { ...d, ...changes } : d)));
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {days.map((d) => (
        <article key={d.day} className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
          <h2 className="relative overflow-hidden bg-primary py-5 text-center text-xl font-bold text-white">
            {/* decorative circle like the design */}
            <span className="absolute -end-6 -top-6 size-16 rounded-full bg-white/15" />
            {s.days[d.day]}
          </h2>
          <div className="space-y-5 p-5">
            <label className="block space-y-2">
              <span className="flex items-center gap-2 text-sm font-bold text-primary">
                <Star className="size-4 fill-current" />
                {s.mainEvent}
              </span>
              <textarea
                value={d.mainEvent}
                onChange={(e) => update(d.day, { mainEvent: e.target.value })}
                placeholder={s.mainEventPlaceholder}
                rows={3}
                className="w-full resize-none rounded-xl border border-primary/20 bg-primary-soft/40 p-3 font-bold outline-none focus:border-primary"
              />
            </label>
            <label className="block space-y-2">
              <span className="flex items-center gap-2 text-sm font-bold text-stat-orange">
                <CircleAlert className="size-4" />
                {s.notes}
              </span>
              <textarea
                value={d.notes}
                onChange={(e) => update(d.day, { notes: e.target.value })}
                placeholder={s.notesPlaceholder}
                rows={4}
                className="w-full resize-none rounded-xl border border-orange-100 bg-orange-50/40 p-3 outline-none focus:border-stat-orange"
              />
            </label>
          </div>
        </article>
      ))}
    </div>
  );
}