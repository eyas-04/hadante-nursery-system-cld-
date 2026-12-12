"use client";

// "Daily schedule" tab: one row per activity (time + name).
// Rows are kept in time order: they are sorted when you leave a time box
// and again when you save, so the list can never show 10:00 above 09:00.

import { useRef } from "react";
import { Clock, Plus, Trash2 } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { sortByTime } from "@/services/schedule.service";
import type { ScheduleItem } from "@/types";

interface DailyScheduleEditorProps {
  items: ScheduleItem[];
  onChange: (items: ScheduleItem[]) => void;
  showErrors: boolean; // true after a save attempt with empty boxes
}

export function DailyScheduleEditor({ items, onChange, showErrors }: DailyScheduleEditorProps) {
  const { t } = useLanguage();
  const s = t.schedule;
  const listRef = useRef<HTMLUListElement>(null);

  function update(id: string, changes: Partial<ScheduleItem>) {
    onChange(items.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  }

  // Sort, but keep rows without a time at the end (still being filled in)
  function sortRows() {
    const withTime = items.filter((i) => i.time);
    const withoutTime = items.filter((i) => !i.time);
    const sorted = [...sortByTime(withTime), ...withoutTime];
    if (sorted.some((item, i) => item.id !== items[i].id)) onChange(sorted); // only if the order changed
  }

  function addRow() {
    onChange([...items, { id: crypto.randomUUID(), time: "", activity: "" }]);
    // Focus the new row's time box after React draws it
    setTimeout(() => {
      const inputs = listRef.current?.querySelectorAll<HTMLInputElement>("input[type=time]");
      inputs?.[inputs.length - 1]?.focus();
    });
  }

  const boxClass = (missing: boolean) =>
    `h-12 w-full rounded-xl border bg-white px-4 outline-none focus:border-primary ${
      missing ? "border-absent" : "border-line"
    }`;

  return (
    <div className="space-y-4">
      <p className="flex items-center gap-2 text-sm text-muted">
        <Clock className="size-4" />
        {s.sortedNote}
      </p>

      {items.length === 0 && <p className="py-8 text-center text-muted">{s.emptyDaily}</p>}

      <ul ref={listRef} className="space-y-4">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex flex-wrap items-end gap-4 rounded-2xl border border-line bg-page p-5 sm:flex-nowrap"
          >
            <label className="w-full space-y-2 sm:w-48 sm:shrink-0">
              <span className="block text-sm font-bold">{s.time}</span>
              <input
                type="time"
                value={item.time}
                onChange={(e) => update(item.id, { time: e.target.value })}
                onBlur={sortRows}
                className={boxClass(showErrors && !item.time)}
              />
            </label>
            <label className="min-w-0 flex-1 space-y-2">
              <span className="block text-sm font-bold">{s.activity}</span>
              <input
                value={item.activity}
                onChange={(e) => update(item.id, { activity: e.target.value })}
                placeholder={s.activityPlaceholder}
                className={boxClass(showErrors && !item.activity.trim())}
              />
            </label>
            <button
              type="button"
              onClick={() => onChange(items.filter((i) => i.id !== item.id))}
              title={s.deleteActivity}
              className="flex size-12 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-red-50 hover:text-absent"
            >
              <Trash2 className="size-5" />
            </button>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={addRow}
        className="flex h-16 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line font-bold text-muted transition-colors hover:border-primary hover:text-primary"
      >
        <Plus className="size-5" />
        {s.addActivity}
      </button>
    </div>
  );
}